export type ElementId =
  | 'ice'
  | 'fire'
  | 'wood'
  | 'geo'
  | 'metal'
  | 'electro'
  | 'hydro'
  | 'anemo'
  | 'dendro'
  | 'light'
  | 'dark';

export type RoleId =
  | 'fighter'      // Đấu Sĩ
  | 'tank'         // Đỡ Đòn
  | 'healer'       // Healer
  | 'mage'         // Pháp Sư
  | 'swordsman'    // Kiếm Sĩ
  | 'warlock'      // Thuật Sư
  | 'archer'       // Cung Thủ
  | 'support'      // Hỗ Trợ
  | 'lancer'       // Thương Sĩ (Thương)
  | 'greatsword'   // Trọng Kiếm Sĩ (Trọng Kiếm)
  | 'gunner'       // Xạ Thủ Súng (Súng)
  | 'witch';       // Phù Thủy

export type WeaponTypeId =
  | 'sword'        // Kiếm
  | 'greatsword'   // Trọng Kiếm
  | 'spear'        // Thương
  | 'bow'          // Cung
  | 'gun'          // Súng
  | 'staff'        // Pháp Trượng
  | 'talisman'     // Pháp Ấn / Thuật Khí
  | 'shield'       // Khiên Giáp
  | 'scepter'      // Thánh Trượng (Healer)
  | 'catalyst'     // Nhạc Cụ / Hỗ Trợ
  | 'gauntlet'     // Quyền Giáp (Đấu Sĩ)
  | 'witch_wand';  // Ma Trượng Phù Thủy

export type TacticalPillar = 'vanguard' | 'dps' | 'arcane' | 'support';

export type Rarity = 3 | 4 | 5;

export interface PixelAppearance {
  skin: string;
  hair: string;
  hairStyle: 'long' | 'spiky' | 'bob' | 'hood' | 'ponytail' | 'crown' | 'twin' | 'witch_hat';
  primary: string;
  secondary: string;
  accent: string;
  cape?: string;
  eyeColor: string;
}

export interface CharacterSkill {
  name: string;
  description: string;
  cooldown: number; // seconds
  multiplier: number; // % of ATK
  radius: number;
  kind: 'slash_wave' | 'nova' | 'projectile_barrage' | 'heal_aura' | 'shield_dome' | 'buff_field' | 'meteor' | 'beam' | 'curse_zone';
}

export interface CharacterTemplate {
  id: string;
  name: string;
  title: string;
  rarity: 4 | 5;
  element: ElementId;
  role: RoleId;
  weaponType: WeaponTypeId;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseCritRate: number; // e.g. 0.08
  baseCritDmg: number;  // e.g. 1.5
  baseSpeed: number;
  normalAttackName: string;
  skill: CharacterSkill;
  burst: CharacterSkill;
  lore: string;
  appearance: PixelAppearance;
}

export interface OwnedCharacter {
  templateId: string;
  level: number; // 1..250 -> 500 -> stays 500 when divine
  breakthrough: number; // 0..11 (11 = Thần -> Cấp Độ Thần Minh!)
  divineTier: number; // 1+ once breakthrough === 11 (Thần Minh)
  constellation: number; // 0..6 (from dupes)
  weaponInstanceId: string | null;
}

export interface WeaponTemplate {
  id: string;
  name: string;
  rarity: Rarity;
  weaponType: WeaponTypeId;
  baseAtk: number;
  subStatType: 'atk_pct' | 'hp_pct' | 'def_pct' | 'crit_rate' | 'crit_dmg' | 'elem_mastery';
  subStatValue: number;
  passiveName: string;
  passiveDesc: string;
  colorPrimary: string;
  colorSecondary: string;
  colorGlow: string;
}

export interface OwnedWeapon {
  instanceId: string;
  templateId: string;
  level: number; // 1..100
  refinement: number; // 1..5
  equippedBy: string | null; // character templateId
}

export type BiomeId =
  | 'meadow'
  | 'forest'
  | 'volcano'
  | 'glacier'
  | 'thunder_spire'
  | 'astral_void'
  | 'pantheon';

export type MonsterBodyType =
  | 'slime'
  | 'goblin'
  | 'wolf'
  | 'orc'
  | 'skeleton'
  | 'golem'
  | 'mage'
  | 'wyvern'
  | 'knight'
  | 'demon'
  | 'titan'
  | 'seraph';

export interface MonsterSpec {
  id: string;
  name: string;
  rankIndex: number; // 0..13 (Năng -> Thần)
  element: ElementId;
  bodyType: MonsterBodyType;
  level: number;
  isBoss?: boolean;
  primaryColor: string;
  accentColor: string;
}

export interface DungeonStage {
  id: string;
  name: string;
  subtitle: string;
  rankIndex: number; // 0..13
  biome: BiomeId;
  recommendedLevel: number;
  recommendedBreakthrough: number;
  isResourceDungeon?: 'gold' | 'exp';
  firstClearTinhAn: number;
  firstClearGold: number;
  repeatGold: number;
  repeatExpBooks: number;
  repeatBreakthroughStones: number;
  repeatDivineEssence: number;
  waves: MonsterSpec[][];
}

export interface StoryDialogue {
  speaker: string;
  portraitCharId?: string;
  portraitMonster?: { bodyType: MonsterBodyType; color: string; accent: string; rankIndex: number };
  text: string;
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  biome: BiomeId;
  dialogues: StoryDialogue[];
  battleStage: DungeonStage;
  rewardTinhAn: number;
  rewardGold: number;
  rewardExpBooks: number;
}

export type BannerKind = 'character_event' | 'weapon_event' | 'standard';

export interface GachaBanner {
  id: string;
  name: string;
  subtitle: string;
  kind: BannerKind;
  featured5StarIds: string[];
  featured4StarIds: string[];
  accentColor: string;
  secondaryColor: string;
  description: string;
}

export interface PullRecord {
  id: string;
  timestamp: number;
  bannerId: string;
  bannerName: string;
  itemType: 'character' | 'weapon';
  itemId: string;
  itemName: string;
  rarity: Rarity;
  isFeatured: boolean;
  isNew: boolean;
  stardustGained: number;
}

export interface BannerPityState {
  pity5: number; // counts pulls since last 5*
  pity4: number; // counts pulls since last 4*
  guaranteedFeatured5: boolean; // Genshin 50/50 guarantee!
  guaranteedFeatured4: boolean;
}

export type QuestCategory = 'daily' | 'weekly';

export interface QuestDef {
  id: string;
  category: QuestCategory;
  title: string;
  description: string;
  metric:
    | 'dungeon_clears'
    | 'monsters_killed'
    | 'reactions_triggered'
    | 'gacha_pulls'
    | 'upgrades_done'
    | 'boss_kills';
  target: number;
  rewardTinhAn: number;
  rewardGold: number;
  rewardStones?: number;
}

export interface TopUpPack {
  id: string;
  name: string;
  tinhAn: number;
  firstTimeBonus: number;
  regularBonus: number;
  displayPriceVnd: string;
  badge?: string;
  color: string;
}

export interface GameStatsTracker {
  dailyDungeonClears: number;
  dailyMonstersKilled: number;
  dailyReactions: number;
  dailyGachaPulls: number;
  dailyUpgrades: number;
  dailyBossKills: number;

  weeklyDungeonClears: number;
  weeklyMonstersKilled: number;
  weeklyReactions: number;
  weeklyGachaPulls: number;
  weeklyUpgrades: number;
  weeklyBossKills: number;

  totalMonstersKilled: number;
  totalReactions: number;
  totalDungeonsCleared: number;
  totalPulls: number;
}

export interface GameState {
  version: number;
  tinhAn: number;          // Tinh Ấn (Gacha currency - 1600 per x10 / 160 per x1)
  gold: number;            // Vàng (Main currency)
  tinhHuy: number;         // Tinh Huy (Starglitter from dupes)
  expBooks: number;        // Sách Kinh Nghiệm (Mỗi cuốn +EXP / Cấp)
  breakthroughStones: number; // Đá Đột Phá
  divineEssence: number;   // Thần Tinh (cho đột phá Huyền Thoại -> Thánh -> Đế -> Thần & Thần Minh)
  weaponCrystals: number;  // Tinh Thể Rèn Vũ Khí

  characters: Record<string, OwnedCharacter>;
  weapons: Record<string, OwnedWeapon>;
  party: string[]; // up to 4 character templateIds

  clearedDungeons: string[]; // tracks first-clear Tinh Ấn!
  clearedStories: string[];

  pity: Record<BannerKind, BannerPityState>;
  pullHistory: PullRecord[];

  claimedDailyQuests: string[];
  claimedDailyAllBonus: boolean;
  claimedWeeklyQuests: string[];
  dailyResetCount: number;

  loginDay: number; // 1..7
  claimedLoginDays: number[];
  claimedEventMilestones: string[];

  purchasedTopUpFirstTime: string[];
  monthlyPassDaysLeft: number;
  monthlyPassClaimedToday: boolean;

  stats: GameStatsTracker;
  muted: boolean;
}

export type ActiveTab =
  | 'battle'
  | 'gacha'
  | 'characters'
  | 'weapons'
  | 'story'
  | 'quests'
  | 'shop'
  | 'codex';

