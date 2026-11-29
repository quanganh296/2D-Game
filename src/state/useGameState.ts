import { useCallback, useEffect, useRef, useState } from 'react';
import type { DesktopStorageConfig } from '../types/desktop';
import {
  DAILY_ALL_BONUS,
  DAILY_QUESTS,
  EVENT_MILESTONES,
  LOGIN_7_DAYS,
  TOP_UP_PACKS,
  WEEKLY_QUESTS,
} from '../data/content';
import { CHARACTER_BREAKTHROUGHS } from '../data/ranks';
import { WEAPONS } from '../data/weapons';
import { audio } from '../engine/audio';
import type { CombatResult } from '../engine/combatEngine';
import { executeSinglePull, SINGLE_PULL_COST, TEN_PULL_COST } from '../engine/gacha';
import {
  getDivineAscendCost,
  getLevelUpGoldCost,
  getSkillUpgradeCost,
  getWeaponEnhanceGoldCost,
  MAX_BASE_SKILL_LEVEL,
} from '../engine/stats';
import type {
  DungeonStage,
  GachaBanner,
  GameState,
  OwnedCharacter,
  OwnedWeapon,
  PullRecord,
  SkillSlotId,
  StoryChapter,
} from '../types/game';

const STORAGE_KEY = 'tinh_an_ky_pixel_rpg_v1';

export function createInitialGameState(): GameState {
  // Mới vào: Nhân vật chính Quaterine (5★ Đấu Sĩ) trang bị sẵn 1 thanh Kiếm 3★ (Hàn Thiết Kiếm)!
  const starterWeaponInstanceId = 'starter_sword_quaterine';
  const starterWeapon: OwnedWeapon = {
    instanceId: starterWeaponInstanceId,
    templateId: 'han_thiet_kiem',
    level: 1,
    refinement: 1,
    equippedBy: 'quaterine',
  };

  return {
    version: 1,
    tinhAn: 1600, // Tặng sẵn 1600 Tinh Ấn khởi đầu để người chơi có thể trải nghiệm ngay 1 lần Roll x10!
    gold: 6000,   // Vàng khởi đầu
    tinhHuy: 0,
    expBooks: 18,
    breakthroughStones: 5,
    divineEssence: 0,
    weaponCrystals: 12,
    skillScrolls: 0,
    skillEssence: 0,
    skillCodex: 0,

    characters: {
      quaterine: {
        templateId: 'quaterine',
        level: 1,
        breakthrough: 0, // Thường
        divineTier: 1,
        constellation: 0,
        anhHonLevel: 0,
        anhHonShards: 0,
        skillLevels: { normal: 1, skill: 1, burst: 1 },
        weaponInstanceId: starterWeaponInstanceId,
      },
    },
    weapons: {
      [starterWeaponInstanceId]: starterWeapon,
    },
    party: ['quaterine'],

    clearedDungeons: [],
    clearedStories: [],

    pity: {
      character_event: {
        pity5: 0,
        pity4: 0,
        guaranteedFeatured5: false,
        guaranteedFeatured4: false,
      },
      weapon_event: {
        pity5: 0,
        pity4: 0,
        guaranteedFeatured5: false,
        guaranteedFeatured4: false,
      },
      standard: {
        pity5: 0,
        pity4: 0,
        guaranteedFeatured5: false,
        guaranteedFeatured4: false,
      },
    },
    pullHistory: [],

    claimedDailyQuests: [],
    claimedDailyAllBonus: false,
    claimedWeeklyQuests: [],
    dailyResetCount: 1,

    loginDay: 1,
    claimedLoginDays: [],
    claimedEventMilestones: [],

    purchasedTopUpFirstTime: [],
    monthlyPassDaysLeft: 0,
    monthlyPassClaimedToday: false,

    stats: {
      dailyDungeonClears: 0,
      dailyMonstersKilled: 0,
      dailyReactions: 0,
      dailyGachaPulls: 0,
      dailyUpgrades: 0,
      dailyBossKills: 0,
      weeklyDungeonClears: 0,
      weeklyMonstersKilled: 0,
      weeklyReactions: 0,
      weeklyGachaPulls: 0,
      weeklyUpgrades: 0,
      weeklyBossKills: 0,
      totalMonstersKilled: 0,
      totalReactions: 0,
      totalDungeonsCleared: 0,
      totalPulls: 0,
    },
    muted: false,
  };
}

function normalizeOwnedCharacter(c: OwnedCharacter): OwnedCharacter {
  const anhHonLevel = typeof c.anhHonLevel === 'number' ? c.anhHonLevel : (c.constellation ?? 0);
  return {
    ...c,
    constellation: anhHonLevel,
    anhHonLevel,
    anhHonShards: typeof c.anhHonShards === 'number' ? c.anhHonShards : 0,
    skillLevels: c.skillLevels
      ? {
          normal: c.skillLevels.normal ?? 1,
          skill: c.skillLevels.skill ?? 1,
          burst: c.skillLevels.burst ?? 1,
        }
      : { normal: 1, skill: 1, burst: 1 },
  };
}

function parseSavedState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.characters || !parsed.characters.quaterine) {
      return null;
    }
    const normalizedChars: Record<string, OwnedCharacter> = {};
    for (const [id, ch] of Object.entries(parsed.characters)) {
      normalizedChars[id] = normalizeOwnedCharacter(ch);
    }
    return {
      ...parsed,
      skillScrolls: parsed.skillScrolls ?? 0,
      skillEssence: parsed.skillEssence ?? 0,
      skillCodex: parsed.skillCodex ?? 0,
      characters: normalizedChars,
    };
  } catch {
    return null;
  }
}

function loadFallbackWebState(): GameState {
  if (typeof window !== 'undefined' && window.desktopAPI?.isDesktop) {
    return createInitialGameState();
  }
  try {
    return parseSavedState(localStorage.getItem(STORAGE_KEY)) ?? createInitialGameState();
  } catch {
    return createInitialGameState();
  }
}

export interface DungeonRewardSummary {
  isFirstClear: boolean;
  tinhAn: number;
  gold: number;
  expBooks: number;
  stones: number;
  divineEssence: number;
  skillScrolls: number;
  skillEssence: number;
  skillCodex: number;
  quaterineShard?: number;
}

export function useGameState() {
  const isDesktop = typeof window !== 'undefined' && Boolean(window.desktopAPI?.isDesktop);
  const [state, setState] = useState<GameState>(() => loadFallbackWebState());
  const [toast, setToast] = useState<string | null>(null);
  const [storageConfig, setStorageConfig] = useState<DesktopStorageConfig | null>(null);
  const hydratedRef = useRef(!isDesktop);
  const latestStateRef = useRef(state);
  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!isDesktop || !window.desktopAPI?.onForceFlushSave) return;
    return window.desktopAPI.onForceFlushSave(() => {
      if (hydratedRef.current) {
        window.desktopAPI?.writeSave(JSON.stringify(latestStateRef.current)).catch(() => {});
      }
    });
  }, [isDesktop]);

  // Hydrate save file & storage config from Desktop App (Electron IPC -> User-selected folder, NEVER C:\!)
  useEffect(() => {
    if (!isDesktop || !window.desktopAPI) return;
    let active = true;
    (async () => {
      try {
        const [cfg, rawSave] = await Promise.all([
          window.desktopAPI!.getStorageConfig(),
          window.desktopAPI!.readSave(),
        ]);
        if (!active) return;
        setStorageConfig(cfg);
        const parsed = parseSavedState(rawSave);
        if (parsed) {
          setState(parsed);
        }
      } finally {
        if (active) {
          hydratedRef.current = true;
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [isDesktop]);

  useEffect(() => {
    audio.muted = state.muted;
    if (!hydratedRef.current) return;
    if (isDesktop && window.desktopAPI) {
      window.desktopAPI.writeSave(JSON.stringify(state)).catch(() => {});
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [state, isDesktop]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const pickStorageFolder = useCallback(async (): Promise<string | null> => {
    if (!window.desktopAPI) return null;
    const res = await window.desktopAPI.pickFolder();
    return res.canceled ? null : res.selectedDir;
  }, []);

  const applyStorageDir = useCallback(
    async (dir: string): Promise<DesktopStorageConfig | null> => {
      if (!window.desktopAPI) return null;
      const updated = await window.desktopAPI.setDataDir(dir, true);
      setStorageConfig(updated);
      // Immediately persist current game state into the confirmed folder
      await window.desktopAPI.writeSave(JSON.stringify(state)).catch(() => {});
      notify(`Đã lưu cấu hình thư mục dữ liệu: ${updated.dataDir}`);
      return updated;
    },
    [state, notify]
  );

  const openStorageFolder = useCallback(() => {
    window.desktopAPI?.openDataFolder().catch(() => {});
  }, []);

  const relaunchDesktopApp = useCallback(() => {
    window.desktopAPI?.relaunchApp().catch(() => {});
  }, []);

  const toggleFullscreen = useCallback(() => {
    window.desktopAPI?.toggleFullscreen().catch(() => {});
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const resetSave = useCallback(() => {
    const fresh = createInitialGameState();
    window.desktopAPI?.deleteSave().catch(() => {});
    setState(fresh);
    notify('Đã tạo lại hành trình mới cùng Quaterine 5★!');
  }, [notify]);

  /** Complete Dungeon -> Grant Vàng + EXP + Đá Đột Phá + Nguyên Liệu Kỹ Năng + Lần Đầu Vượt Ải (Tinh Ấn!) */
  const recordDungeonVictory = useCallback(
    (stage: DungeonStage, result: CombatResult): DungeonRewardSummary => {
      const scrolls = stage.repeatSkillScrolls ?? 0;
      const essence = stage.repeatSkillEssence ?? 0;
      const codex = stage.repeatSkillCodex ?? 0;
      let summary: DungeonRewardSummary = {
        isFirstClear: false,
        tinhAn: 0,
        gold: stage.repeatGold,
        expBooks: stage.repeatExpBooks,
        stones: stage.repeatBreakthroughStones,
        divineEssence: stage.repeatDivineEssence,
        skillScrolls: scrolls,
        skillEssence: essence,
        skillCodex: codex,
      };

      setState((prev) => {
        const isFirst = !prev.clearedDungeons.includes(stage.id);
        const tinhAnGain = isFirst ? stage.firstClearTinhAn : 0;
        const goldGain = stage.repeatGold + (isFirst ? stage.firstClearGold : 0);

        summary = {
          isFirstClear: isFirst,
          tinhAn: tinhAnGain,
          gold: goldGain,
          expBooks: stage.repeatExpBooks,
          stones: stage.repeatBreakthroughStones,
          divineEssence: stage.repeatDivineEssence,
          skillScrolls: scrolls,
          skillEssence: essence,
          skillCodex: codex,
        };

        return {
          ...prev,
          tinhAn: prev.tinhAn + tinhAnGain,
          gold: prev.gold + goldGain,
          expBooks: prev.expBooks + stage.repeatExpBooks,
          breakthroughStones: prev.breakthroughStones + stage.repeatBreakthroughStones,
          divineEssence: prev.divineEssence + stage.repeatDivineEssence,
          skillScrolls: prev.skillScrolls + scrolls,
          skillEssence: prev.skillEssence + essence,
          skillCodex: prev.skillCodex + codex,
          weaponCrystals: prev.weaponCrystals + 2 + Math.floor(stage.rankIndex / 2),
          clearedDungeons: isFirst ? [...prev.clearedDungeons, stage.id] : prev.clearedDungeons,
          stats: {
            ...prev.stats,
            dailyDungeonClears: prev.stats.dailyDungeonClears + 1,
            dailyMonstersKilled: prev.stats.dailyMonstersKilled + result.monstersKilled,
            dailyReactions: prev.stats.dailyReactions + result.reactionsTriggered,
            dailyBossKills: prev.stats.dailyBossKills + result.bossKills,
            weeklyDungeonClears: prev.stats.weeklyDungeonClears + 1,
            weeklyMonstersKilled: prev.stats.weeklyMonstersKilled + result.monstersKilled,
            weeklyReactions: prev.stats.weeklyReactions + result.reactionsTriggered,
            weeklyBossKills: prev.stats.weeklyBossKills + result.bossKills,
            totalMonstersKilled: prev.stats.totalMonstersKilled + result.monstersKilled,
            totalReactions: prev.stats.totalReactions + result.reactionsTriggered,
            totalDungeonsCleared: prev.stats.totalDungeonsCleared + 1,
          },
        };
      });

      return summary;
    },
    []
  );

  /** Complete Story Chapter -> Big Tinh Ấn & Vàng reward + Quaterine Ảnh Hồn */
  const recordStoryVictory = useCallback(
    (
      chapter: StoryChapter,
      result: CombatResult
    ): {
      isFirstClear: boolean;
      tinhAn: number;
      gold: number;
      quaterineShard: number;
      skillScrolls: number;
      skillEssence: number;
    } => {
      let out = {
        isFirstClear: false,
        tinhAn: 0,
        gold: chapter.battleStage.repeatGold,
        quaterineShard: 0,
        skillScrolls: chapter.battleStage.repeatSkillScrolls ?? 0,
        skillEssence: chapter.battleStage.repeatSkillEssence ?? 0,
      };
      setState((prev) => {
        const isFirst = !prev.clearedStories.includes(chapter.id);
        const tinhAnGain = isFirst ? chapter.rewardTinhAn : 0;
        const goldGain = isFirst ? chapter.rewardGold : chapter.battleStage.repeatGold;
        const booksGain = isFirst ? chapter.rewardExpBooks : chapter.battleStage.repeatExpBooks;
        const scrollsGain = isFirst
          ? (chapter.rewardSkillScrolls ?? 0)
          : (chapter.battleStage.repeatSkillScrolls ?? 2);
        const essenceGain = isFirst
          ? (chapter.rewardSkillEssence ?? 0)
          : (chapter.battleStage.repeatSkillEssence ?? 0);
        const quatShardGain = isFirst && chapter.rewardQuaterineShard ? 1 : 0;

        out = {
          isFirstClear: isFirst,
          tinhAn: tinhAnGain,
          gold: goldGain,
          quaterineShard: quatShardGain,
          skillScrolls: scrollsGain,
          skillEssence: essenceGain,
        };

        const nextChars = { ...prev.characters };
        let extraTinhHuy = 0;
        if (quatShardGain > 0 && nextChars.quaterine) {
          const q = nextChars.quaterine;
          if (q.anhHonLevel + q.anhHonShards < 6) {
            nextChars.quaterine = { ...q, anhHonShards: q.anhHonShards + quatShardGain };
          } else {
            extraTinhHuy = 25;
          }
        }

        return {
          ...prev,
          tinhAn: prev.tinhAn + tinhAnGain,
          gold: prev.gold + goldGain,
          tinhHuy: prev.tinhHuy + extraTinhHuy,
          expBooks: prev.expBooks + booksGain,
          breakthroughStones: prev.breakthroughStones + chapter.battleStage.repeatBreakthroughStones,
          divineEssence: prev.divineEssence + chapter.battleStage.repeatDivineEssence,
          skillScrolls: prev.skillScrolls + scrollsGain,
          skillEssence: prev.skillEssence + essenceGain,
          characters: nextChars,
          clearedStories: isFirst ? [...prev.clearedStories, chapter.id] : prev.clearedStories,
          stats: {
            ...prev.stats,
            dailyDungeonClears: prev.stats.dailyDungeonClears + 1,
            dailyMonstersKilled: prev.stats.dailyMonstersKilled + result.monstersKilled,
            dailyReactions: prev.stats.dailyReactions + result.reactionsTriggered,
            dailyBossKills: prev.stats.dailyBossKills + result.bossKills,
            weeklyDungeonClears: prev.stats.weeklyDungeonClears + 1,
            weeklyMonstersKilled: prev.stats.weeklyMonstersKilled + result.monstersKilled,
            weeklyReactions: prev.stats.weeklyReactions + result.reactionsTriggered,
            weeklyBossKills: prev.stats.weeklyBossKills + result.bossKills,
            totalMonstersKilled: prev.stats.totalMonstersKilled + result.monstersKilled,
            totalReactions: prev.stats.totalReactions + result.reactionsTriggered,
            totalDungeonsCleared: prev.stats.totalDungeonsCleared + 1,
          },
        };
      });
      return out;
    },
    []
  );

  /** Execute Genshin-style Gacha Pull (1x = 160 Tinh Ấn, 10x = 1600 Tinh Ấn) */
  const performGachaPull = useCallback(
    (banner: GachaBanner, count: 1 | 10): PullRecord[] | null => {
      const cost = count === 10 ? TEN_PULL_COST : SINGLE_PULL_COST;
      if (state.tinhAn < cost) {
        notify(`Không đủ Tinh Ấn! Cần ${cost} Tinh Ấn (hiện có ${state.tinhAn}).`);
        return null;
      }

      const records: PullRecord[] = [];
      let currentPity = { ...state.pity[banner.kind] };
      const ownedChars = new Set(Object.keys(state.characters));
      const ownedWeaponTpls = new Set(
        Object.values(state.weapons).map((w) => w.templateId)
      );

      for (let i = 0; i < count; i++) {
        const outcome = executeSinglePull(banner, currentPity, ownedChars, ownedWeaponTpls);
        currentPity = outcome.nextPity;
        records.push(outcome.record);
        if (outcome.record.itemType === 'character') {
          ownedChars.add(outcome.record.itemId);
        } else {
          ownedWeaponTpls.add(outcome.record.itemId);
        }
      }

      setState((prev) => {
        const nextChars = { ...prev.characters };
        const nextWeapons = { ...prev.weapons };
        let nextParty = [...prev.party];
        let gainedTinhHuy = 0;

        for (const rec of records) {
          gainedTinhHuy += rec.stardustGained;
          if (rec.itemType === 'character') {
            const existing = nextChars[rec.itemId];
            if (existing) {
              // Giống Tinh Hồn trong HSR: roll trùng nhận 1 Mảnh Ảnh Hồn để nâng cấp (tối đa 6 tầng)
              if (existing.anhHonLevel + existing.anhHonShards < 6) {
                nextChars[rec.itemId] = {
                  ...existing,
                  anhHonShards: existing.anhHonShards + 1,
                };
              } else {
                // Đã đủ 6 Ảnh Hồn: chuyển thành Tinh Huy bù thêm
                gainedTinhHuy += rec.rarity === 5 ? 25 : 8;
              }
            } else {
              nextChars[rec.itemId] = {
                templateId: rec.itemId,
                level: 1,
                breakthrough: 0,
                divineTier: 1,
                constellation: 0,
                anhHonLevel: 0,
                anhHonShards: 0,
                skillLevels: { normal: 1, skill: 1, burst: 1 },
                weaponInstanceId: null,
              };
              // Auto-fill party if fewer than 4 slots filled!
              if (nextParty.length < 4 && !nextParty.includes(rec.itemId)) {
                nextParty.push(rec.itemId);
              }
            }
          } else {
            const instId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            nextWeapons[instId] = {
              instanceId: instId,
              templateId: rec.itemId,
              level: 1,
              refinement: 1,
              equippedBy: null,
            };
          }
        }

        return {
          ...prev,
          tinhAn: prev.tinhAn - cost,
          tinhHuy: prev.tinhHuy + gainedTinhHuy,
          characters: nextChars,
          weapons: nextWeapons,
          party: nextParty,
          pity: {
            ...prev.pity,
            [banner.kind]: currentPity,
          },
          pullHistory: [...records.slice().reverse(), ...prev.pullHistory].slice(0, 120),
          stats: {
            ...prev.stats,
            dailyGachaPulls: prev.stats.dailyGachaPulls + count,
            weeklyGachaPulls: prev.stats.weeklyGachaPulls + count,
            totalPulls: prev.stats.totalPulls + count,
          },
        };
      });

      const highestRarity = Math.max(...records.map((r) => r.rarity)) as 3 | 4 | 5;
      audio.playGachaMeteor(highestRarity);
      return records;
    },
    [state, notify]
  );

  /** Level Up Character (1 -> 250, then 250 -> 500 after Huyền Thoại) */
  const levelUpCharacter = useCallback(
    (charId: string, times: number) => {
      const char = state.characters[charId];
      if (!char) return;
      const bt = CHARACTER_BREAKTHROUGHS[char.breakthrough];
      if (bt.isDivine) {
        notify('Nhân vật đã đạt Cấp Độ Thần Minh! Hãy dùng Tu Luyện Thần Lực.');
        return;
      }
      if (char.level >= bt.maxLevel) {
        notify(`Đã chạm giới hạn Lv.${bt.maxLevel}! Hãy Đột Phá lên bậc tiếp theo.`);
        return;
      }

      let curLevel = char.level;
      let goldSpent = 0;
      let booksSpent = 0;
      let gained = 0;

      for (let i = 0; i < times; i++) {
        if (curLevel >= bt.maxLevel) break;
        const costGold = getLevelUpGoldCost(curLevel);
        const costBooks = curLevel > 250 ? 2 : 1;
        if (state.gold - goldSpent < costGold || state.expBooks - booksSpent < costBooks) {
          break;
        }
        goldSpent += costGold;
        booksSpent += costBooks;
        curLevel += 1;
        gained += 1;
      }

      if (gained === 0) {
        notify('Không đủ Vàng hoặc Sách Kinh Nghiệm!');
        return;
      }

      audio.playLevelUp();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - goldSpent,
        expBooks: prev.expBooks - booksSpent,
        characters: {
          ...prev.characters,
          [charId]: { ...prev.characters[charId], level: curLevel },
        },
        stats: {
          ...prev.stats,
          dailyUpgrades: prev.stats.dailyUpgrades + 1,
          weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
        },
      }));
    },
    [state, notify]
  );

  /** Breakthrough Character across 12 Ranks: Thường -> ... -> Huyền Thoại (Mở Lv.500) -> ... -> Thần (Thần Minh!) */
  const breakthroughCharacter = useCallback(
    (charId: string) => {
      const char = state.characters[charId];
      if (!char) return;
      const curBt = CHARACTER_BREAKTHROUGHS[char.breakthrough];
      const nextBt = CHARACTER_BREAKTHROUGHS[char.breakthrough + 1];
      if (!nextBt) return;

      if (char.level < curBt.maxLevel) {
        notify(`Cần đạt Lv.${curBt.maxLevel} trước khi Đột Phá lên ${nextBt.name}!`);
        return;
      }
      if (state.gold < nextBt.goldCostToReach) {
        notify(`Cần ${nextBt.goldCostToReach.toLocaleString()} Vàng để Đột Phá!`);
        return;
      }
      if (state.breakthroughStones < nextBt.stoneCostToReach) {
        notify(`Cần ${nextBt.stoneCostToReach} Đá Đột Phá!`);
        return;
      }
      if (state.divineEssence < nextBt.divineEssenceCostToReach) {
        notify(`Cần ${nextBt.divineEssenceCostToReach} Thần Tinh!`);
        return;
      }

      audio.playBreakthrough();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - nextBt.goldCostToReach,
        breakthroughStones: prev.breakthroughStones - nextBt.stoneCostToReach,
        divineEssence: prev.divineEssence - nextBt.divineEssenceCostToReach,
        characters: {
          ...prev.characters,
          [charId]: {
            ...prev.characters[charId],
            breakthrough: nextBt.stage,
            divineTier: nextBt.isDivine ? 1 : prev.characters[charId].divineTier,
          },
        },
        stats: {
          ...prev.stats,
          dailyUpgrades: prev.stats.dailyUpgrades + 1,
          weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
        },
      }));

      if (nextBt.stage === 8) {
        notify('★ ĐỘT PHÁ HUYỀN THOẠI! Đã mở khóa giới hạn cấp độ lên Lv.500!');
      } else if (nextBt.isDivine) {
        notify('✦ SIÊU VIỆT THÀNH THẦN! Nhân vật đã bước vào Cấp Độ THẦN MINH!');
      } else {
        notify(`Đột phá thành công lên bậc ${nextBt.name} (Giới hạn Lv.${nextBt.maxLevel})!`);
      }
    },
    [state, notify]
  );

  /** Kích hoạt Ảnh Hồn (1 -> 6) giống Tinh Hồn trong HSR */
  const activateAnhHon = useCallback(
    (charId: string, tier: number) => {
      const char = state.characters[charId];
      if (!char) return;
      if (char.anhHonLevel >= 6) {
        notify('Nhân vật đã kích hoạt tối đa 6/6 Ảnh Hồn!');
        return;
      }
      const nextTier = char.anhHonLevel + 1;
      if (tier !== nextTier) {
        notify(`Hãy kích hoạt Ảnh Hồn ${nextTier} trước theo đúng thứ tự!`);
        return;
      }
      if (char.anhHonShards < 1) {
        notify('Cần 1 Mảnh Ảnh Hồn của nhân vật này (nhận khi roll trùng trong Cầu Nguyện hoặc Cốt Truyện Quaterine)!');
        return;
      }

      audio.playBreakthrough();
      setState((prev) => {
        const cur = prev.characters[charId];
        if (!cur || cur.anhHonShards < 1 || cur.anhHonLevel >= 6) return prev;
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [charId]: {
              ...cur,
              anhHonLevel: nextTier,
              constellation: nextTier,
              anhHonShards: cur.anhHonShards - 1,
            },
          },
          stats: {
            ...prev.stats,
            dailyUpgrades: prev.stats.dailyUpgrades + 1,
            weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
          },
        };
      });
      notify(`✦ Kích hoạt thành công Ảnh Hồn ${nextTier} / 6!`);
    },
    [state, notify]
  );

  /** Nâng Cấp Kỹ Năng Nhân Vật (Đánh Thường / Kỹ Năng [E] / Nộ [Q]) bằng Nguyên Liệu Farm */
  const upgradeSkill = useCallback(
    (charId: string, slot: SkillSlotId) => {
      const char = state.characters[charId];
      if (!char) return;
      const curLv = char.skillLevels?.[slot] ?? 1;
      if (curLv >= MAX_BASE_SKILL_LEVEL) {
        notify(`Kỹ năng đã đạt cấp tối đa Lv.${MAX_BASE_SKILL_LEVEL}!`);
        return;
      }
      const cost = getSkillUpgradeCost(curLv);
      if (char.breakthrough < cost.requiredBreakthrough) {
        const reqBt = CHARACTER_BREAKTHROUGHS[cost.requiredBreakthrough];
        notify(`Cần Đột Phá nhân vật lên bậc ${reqBt.name} để nâng kỹ năng tiếp!`);
        return;
      }
      if (state.gold < cost.gold) {
        notify(`Cần ${cost.gold.toLocaleString()} Vàng để nâng cấp kỹ năng!`);
        return;
      }
      if (
        state.skillScrolls < cost.scrolls ||
        state.skillEssence < cost.essence ||
        state.skillCodex < cost.codex
      ) {
        notify('Không đủ nguyên liệu kỹ năng! Hãy farm tại Phó Bản "Đài Cổ Thư Chiến Kỹ".');
        return;
      }

      audio.playLevelUp();
      setState((prev) => {
        const cur = prev.characters[charId];
        if (!cur) return prev;
        const lv = cur.skillLevels?.[slot] ?? 1;
        return {
          ...prev,
          gold: prev.gold - cost.gold,
          skillScrolls: prev.skillScrolls - cost.scrolls,
          skillEssence: prev.skillEssence - cost.essence,
          skillCodex: prev.skillCodex - cost.codex,
          characters: {
            ...prev.characters,
            [charId]: {
              ...cur,
              skillLevels: {
                ...(cur.skillLevels ?? { normal: 1, skill: 1, burst: 1 }),
                [slot]: lv + 1,
              },
            },
          },
          stats: {
            ...prev.stats,
            dailyUpgrades: prev.stats.dailyUpgrades + 1,
            weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
          },
        };
      });
      notify(`Nâng cấp kỹ năng lên Lv.${curLv + 1}!`);
    },
    [state, notify]
  );

  /** Ghép Nguyên Liệu Kỹ Năng (3 bậc thấp -> 1 bậc cao) */
  const craftSkillMaterial = useCallback(
    (target: 'essence' | 'codex') => {
      if (target === 'essence') {
        if (state.skillScrolls < 3 || state.gold < 400) {
          notify('Cần 3 Cuộn Bí Kíp & 400 Vàng để ghép 1 Ấn Ký Tinh Hoa!');
          return;
        }
        audio.playClick();
        setState((prev) => ({
          ...prev,
          gold: prev.gold - 400,
          skillScrolls: prev.skillScrolls - 3,
          skillEssence: prev.skillEssence + 1,
        }));
        notify('Ghép thành công +1 Ấn Ký Tinh Hoa!');
      } else {
        if (state.skillEssence < 3 || state.gold < 1200) {
          notify('Cần 3 Ấn Ký Tinh Hoa & 1.200 Vàng để ghép 1 Thánh Thư Vĩnh Hằng!');
          return;
        }
        audio.playClick();
        setState((prev) => ({
          ...prev,
          gold: prev.gold - 1200,
          skillEssence: prev.skillEssence - 3,
          skillCodex: prev.skillCodex + 1,
        }));
        notify('Ghép thành công +1 Thánh Thư Vĩnh Hằng!');
      }
    },
    [state, notify]
  );

  /** Ascend Divine Tier once character is at Thần (Cấp Độ Thần Minh) */
  const ascendDivineTier = useCallback(
    (charId: string) => {
      const char = state.characters[charId];
      if (!char || char.breakthrough < 11) return;
      const cost = getDivineAscendCost(char.divineTier);
      if (state.gold < cost.gold || state.divineEssence < cost.divineEssence) {
        notify(
          `Cần ${cost.gold.toLocaleString()} Vàng & ${cost.divineEssence} Thần Tinh để thăng cảnh giới Thần Minh!`
        );
        return;
      }
      audio.playBreakthrough();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - cost.gold,
        divineEssence: prev.divineEssence - cost.divineEssence,
        characters: {
          ...prev.characters,
          [charId]: {
            ...prev.characters[charId],
            divineTier: prev.characters[charId].divineTier + 1,
          },
        },
        stats: {
          ...prev.stats,
          dailyUpgrades: prev.stats.dailyUpgrades + 1,
          weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
        },
      }));
      notify('✦ Thần Lực thăng hoa! Cảnh giới Thần Minh tăng thêm 1 trọng!');
    },
    [state, notify]
  );

  /** Party management (max 4) */
  const togglePartyMember = useCallback(
    (charId: string) => {
      setState((prev) => {
        if (!prev.characters[charId]) return prev;
        if (prev.party.includes(charId)) {
          if (prev.party.length <= 1) {
            notify('Đội hình cần ít nhất 1 nhân vật!');
            return prev;
          }
          return { ...prev, party: prev.party.filter((id) => id !== charId) };
        }
        if (prev.party.length >= 4) {
          notify('Đội hình đã đủ 4 nhân vật! Hãy gỡ bớt 1 người trước.');
          return prev;
        }
        audio.playClick();
        return { ...prev, party: [...prev.party, charId] };
      });
    },
    [notify]
  );

  /** Equip Weapon to Character */
  const equipWeapon = useCallback(
    (charId: string, weaponInstanceId: string) => {
      setState((prev) => {
        const char = prev.characters[charId];
        const w = prev.weapons[weaponInstanceId];
        if (!char || !w) return prev;

        const nextChars = { ...prev.characters };
        const nextWeapons = { ...prev.weapons };

        // Unequip old weapon from char
        if (char.weaponInstanceId && nextWeapons[char.weaponInstanceId]) {
          nextWeapons[char.weaponInstanceId] = {
            ...nextWeapons[char.weaponInstanceId],
            equippedBy: null,
          };
        }

        // If target weapon was equipped by another character, unequip it from them
        if (w.equippedBy && nextChars[w.equippedBy]) {
          nextChars[w.equippedBy] = {
            ...nextChars[w.equippedBy],
            weaponInstanceId: null,
          };
        }

        nextChars[charId] = { ...char, weaponInstanceId };
        nextWeapons[weaponInstanceId] = { ...w, equippedBy: charId };
        audio.playClick();
        return { ...prev, characters: nextChars, weapons: nextWeapons };
      });
    },
    []
  );

  /** Enhance Weapon with Gold */
  const enhanceWeapon = useCallback(
    (weaponInstanceId: string, levels: number) => {
      const w = state.weapons[weaponInstanceId];
      if (!w) return;
      const tpl = WEAPONS[w.templateId];
      if (!tpl) return;
      if (w.level >= 100) {
        notify('Vũ khí đã đạt cấp tối đa Lv.100!');
        return;
      }

      let curLv = w.level;
      let goldSpent = 0;
      let gained = 0;
      for (let i = 0; i < levels; i++) {
        if (curLv >= 100) break;
        const cost = getWeaponEnhanceGoldCost(curLv, tpl.rarity);
        if (state.gold - goldSpent < cost) break;
        goldSpent += cost;
        curLv += 1;
        gained += 1;
      }

      if (gained === 0) {
        notify('Không đủ Vàng để cường hóa vũ khí!');
        return;
      }
      audio.playLevelUp();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - goldSpent,
        weapons: {
          ...prev.weapons,
          [weaponInstanceId]: { ...prev.weapons[weaponInstanceId], level: curLv },
        },
        stats: {
          ...prev.stats,
          dailyUpgrades: prev.stats.dailyUpgrades + 1,
          weeklyUpgrades: prev.stats.weeklyUpgrades + 1,
        },
      }));
    },
    [state, notify]
  );

  /** Refine duplicate weapon (Tinh Luyện R1 -> R5) */
  const refineWeapon = useCallback(
    (targetInstanceId: string, fodderInstanceId: string) => {
      const target = state.weapons[targetInstanceId];
      const fodder = state.weapons[fodderInstanceId];
      if (!target || !fodder) return;
      if (target.templateId !== fodder.templateId || target.refinement >= 5) return;
      if (fodder.equippedBy) {
        notify('Hãy tháo trang bị khỏi vũ khí nguyên liệu trước khi Tinh Luyện!');
        return;
      }
      audio.playBreakthrough();
      setState((prev) => {
        const nextWeapons = { ...prev.weapons };
        delete nextWeapons[fodderInstanceId];
        nextWeapons[targetInstanceId] = {
          ...target,
          refinement: Math.min(5, target.refinement + 1),
        };
        return { ...prev, weapons: nextWeapons };
      });
      notify(`Tinh Luyện thành công lên R${target.refinement + 1}!`);
    },
    [state, notify]
  );

  /** Claim Daily / Weekly Quest */
  const claimQuest = useCallback(
    (questId: string) => {
      const all = [...DAILY_QUESTS, ...WEEKLY_QUESTS];
      const q = all.find((x) => x.id === questId);
      if (!q) return;

      const isDaily = q.category === 'daily';
      const already = isDaily
        ? state.claimedDailyQuests.includes(questId)
        : state.claimedWeeklyQuests.includes(questId);
      if (already) return;

      audio.playLevelUp();
      setState((prev) => ({
        ...prev,
        tinhAn: prev.tinhAn + q.rewardTinhAn,
        gold: prev.gold + q.rewardGold,
        breakthroughStones: prev.breakthroughStones + (q.rewardStones ?? 0),
        claimedDailyQuests: isDaily
          ? [...prev.claimedDailyQuests, questId]
          : prev.claimedDailyQuests,
        claimedWeeklyQuests: !isDaily
          ? [...prev.claimedWeeklyQuests, questId]
          : prev.claimedWeeklyQuests,
      }));
      notify(`Nhận thưởng +${q.rewardTinhAn} Tinh Ấn & +${q.rewardGold.toLocaleString()} Vàng!`);
    },
    [state, notify]
  );

  const claimDailyAllBonus = useCallback(() => {
    if (state.claimedDailyAllBonus) return;
    if (state.claimedDailyQuests.length < DAILY_QUESTS.length) return;
    audio.playBreakthrough();
    setState((prev) => ({
      ...prev,
      tinhAn: prev.tinhAn + DAILY_ALL_BONUS.tinhAn,
      gold: prev.gold + DAILY_ALL_BONUS.gold,
      breakthroughStones: prev.breakthroughStones + DAILY_ALL_BONUS.stones,
      claimedDailyAllBonus: true,
    }));
    notify(`Rương Ủy Thác Ngày: +${DAILY_ALL_BONUS.tinhAn} Tinh Ấn & +${DAILY_ALL_BONUS.gold.toLocaleString()} Vàng!`);
  }, [state, notify]);

  /** Simulate New Day (refreshes Daily Quests, advances 7-day login & Monthly Pass!) */
  const advanceNewDay = useCallback(() => {
    audio.playClick();
    setState((prev) => ({
      ...prev,
      claimedDailyQuests: [],
      claimedDailyAllBonus: false,
      dailyResetCount: prev.dailyResetCount + 1,
      loginDay: Math.min(7, prev.loginDay + 1),
      monthlyPassClaimedToday: false,
      stats: {
        ...prev.stats,
        dailyDungeonClears: 0,
        dailyMonstersKilled: 0,
        dailyReactions: 0,
        dailyGachaPulls: 0,
        dailyUpgrades: 0,
        dailyBossKills: 0,
      },
    }));
    notify('Bình minh mới đã tới! Đã làm mới Nhiệm Vụ Ngày, Điểm Danh & Thẻ Tháng.');
  }, [notify]);

  const advanceNewWeek = useCallback(() => {
    audio.playClick();
    setState((prev) => ({
      ...prev,
      claimedWeeklyQuests: [],
      stats: {
        ...prev.stats,
        weeklyDungeonClears: 0,
        weeklyMonstersKilled: 0,
        weeklyReactions: 0,
        weeklyGachaPulls: 0,
        weeklyUpgrades: 0,
        weeklyBossKills: 0,
      },
    }));
    notify('Tuần mới bắt đầu! Đã làm mới toàn bộ Nhiệm Vụ Tuần.');
  }, [notify]);

  /** Claim 7-Day Login Event */
  const claimLoginDay = useCallback(
    (day: number) => {
      if (day > state.loginDay || state.claimedLoginDays.includes(day)) return;
      const rew = LOGIN_7_DAYS.find((d) => d.day === day);
      if (!rew) return;
      audio.playBreakthrough();
      setState((prev) => ({
        ...prev,
        tinhAn: prev.tinhAn + rew.tinhAn,
        gold: prev.gold + rew.gold,
        expBooks: prev.expBooks + rew.expBooks,
        breakthroughStones: prev.breakthroughStones + rew.stones,
        divineEssence: prev.divineEssence + rew.divineEssence,
        claimedLoginDays: [...prev.claimedLoginDays, day],
      }));
      notify(`Điểm Danh Ngày ${day}: +${rew.tinhAn} Tinh Ấn & +${rew.gold.toLocaleString()} Vàng!`);
    },
    [state, notify]
  );

  /** Claim Event Milestone */
  const claimEventMilestone = useCallback(
    (milestoneId: string) => {
      if (state.claimedEventMilestones.includes(milestoneId)) return;
      const ms = EVENT_MILESTONES.find((m) => m.id === milestoneId);
      if (!ms) return;
      audio.playBreakthrough();
      setState((prev) => ({
        ...prev,
        tinhAn: prev.tinhAn + ms.rewardTinhAn,
        gold: prev.gold + ms.rewardGold,
        divineEssence: prev.divineEssence + (ms.rewardDivine ?? 0),
        claimedEventMilestones: [...prev.claimedEventMilestones, milestoneId],
      }));
      notify(`Sự Kiện: +${ms.rewardTinhAn} Tinh Ấn & +${ms.rewardGold.toLocaleString()} Vàng!`);
    },
    [state, notify]
  );

  /** Simulated Top-Up Shop (Nạp Tiền Mô Phỏng — x2 Lần Đầu giống Genshin!) */
  const purchaseTopUpPack = useCallback(
    (packId: string) => {
      const pack = TOP_UP_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      const isFirst = !state.purchasedTopUpFirstTime.includes(packId);
      const total = pack.tinhAn + (isFirst ? pack.firstTimeBonus : pack.regularBonus);
      audio.playGachaMeteor(5);
      setState((prev) => ({
        ...prev,
        tinhAn: prev.tinhAn + total,
        purchasedTopUpFirstTime: isFirst
          ? [...prev.purchasedTopUpFirstTime, packId]
          : prev.purchasedTopUpFirstTime,
      }));
      notify(
        `Nạp thành công (Mô phỏng): +${total.toLocaleString()} Tinh Ấn${isFirst ? ' (Thưởng x2 Lần Đầu!)' : ''}!`
      );
    },
    [state, notify]
  );

  const buyMonthlyPass = useCallback(() => {
    audio.playBreakthrough();
    setState((prev) => ({
      ...prev,
      tinhAn: prev.tinhAn + 480,
      monthlyPassDaysLeft: prev.monthlyPassDaysLeft + 30,
    }));
    notify('Đã kích hoạt Chúc Phúc Tinh Nguyệt! +480 Tinh Ấn ngay & 320 Tinh Ấn mỗi ngày (30 ngày).');
  }, [notify]);

  const claimMonthlyPassDaily = useCallback(() => {
    if (state.monthlyPassDaysLeft <= 0 || state.monthlyPassClaimedToday) return;
    audio.playLevelUp();
    setState((prev) => ({
      ...prev,
      tinhAn: prev.tinhAn + 320,
      monthlyPassDaysLeft: Math.max(0, prev.monthlyPassDaysLeft - 1),
      monthlyPassClaimedToday: true,
    }));
    notify('Chúc Phúc Tinh Nguyệt: +320 Tinh Ấn hôm nay!');
  }, [state, notify]);

  /** Gold Shop & Tinh Huy Exchange */
  const buyGoldShopItem = useCallback(
    (item: 'exp10' | 'stones10' | 'divine5' | 'exp50' | 'stones40') => {
      const catalog = {
        exp10: { cost: 2000, label: '10 Sách Kinh Nghiệm', exp: 10, stones: 0, divine: 0 },
        exp50: { cost: 9000, label: '50 Sách Kinh Nghiệm', exp: 50, stones: 0, divine: 0 },
        stones10: { cost: 3500, label: '10 Đá Đột Phá', exp: 0, stones: 10, divine: 0 },
        stones40: { cost: 12500, label: '40 Đá Đột Phá', exp: 0, stones: 40, divine: 0 },
        divine5: { cost: 25000, label: '5 Thần Tinh', exp: 0, stones: 0, divine: 5 },
      }[item];

      if (state.gold < catalog.cost) {
        notify(`Không đủ Vàng! Cần ${catalog.cost.toLocaleString()} Vàng.`);
        return;
      }
      audio.playClick();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - catalog.cost,
        expBooks: prev.expBooks + catalog.exp,
        breakthroughStones: prev.breakthroughStones + catalog.stones,
        divineEssence: prev.divineEssence + catalog.divine,
      }));
      notify(`Đã mua ${catalog.label}!`);
    },
    [state, notify]
  );

  const exchangeTinhHuy = useCallback(
    (kind: 'tinhAn160' | 'tinhAn1600' | 'divine10') => {
      const catalog = {
        tinhAn160: { cost: 5, tinhAn: 160, divine: 0, label: '160 Tinh Ấn' },
        tinhAn1600: { cost: 45, tinhAn: 1600, divine: 0, label: '1600 Tinh Ấn (x10 Roll)' },
        divine10: { cost: 20, tinhAn: 0, divine: 10, label: '10 Thần Tinh' },
      }[kind];

      if (state.tinhHuy < catalog.cost) {
        notify(`Cần ${catalog.cost} Tinh Huy!`);
        return;
      }
      audio.playLevelUp();
      setState((prev) => ({
        ...prev,
        tinhHuy: prev.tinhHuy - catalog.cost,
        tinhAn: prev.tinhAn + catalog.tinhAn,
        divineEssence: prev.divineEssence + catalog.divine,
      }));
      notify(`Đổi thành công ${catalog.label}!`);
    },
    [state, notify]
  );

  return {
    state,
    toast,
    notify,
    isDesktop,
    storageConfig,
    pickStorageFolder,
    applyStorageDir,
    openStorageFolder,
    relaunchDesktopApp,
    toggleFullscreen,
    toggleMute,
    resetSave,
    recordDungeonVictory,
    recordStoryVictory,
    performGachaPull,
    levelUpCharacter,
    breakthroughCharacter,
    activateAnhHon,
    upgradeSkill,
    craftSkillMaterial,
    ascendDivineTier,
    togglePartyMember,
    equipWeapon,
    enhanceWeapon,
    refineWeapon,
    claimQuest,
    claimDailyAllBonus,
    advanceNewDay,
    advanceNewWeek,
    claimLoginDay,
    claimEventMilestone,
    purchaseTopUpPack,
    buyMonthlyPass,
    claimMonthlyPassDaily,
    buyGoldShopItem,
    exchangeTinhHuy,
  };
}
