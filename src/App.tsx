import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Coins,
  FolderCog,
  Gem,
  Gift,
  Library,
  Maximize2,
  RotateCcw,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BattleView } from './components/BattleView';
import { CharacterView } from './components/CharacterView';
import { CodexView } from './components/CodexView';
import { GachaView } from './components/GachaView';
import { PixelHeroSprite } from './components/PixelSprite';
import { QuestEventView } from './components/QuestEventView';
import { ShopView } from './components/ShopView';
import { StorageSettingsModal } from './components/StorageSettingsModal';
import { StoryView } from './components/StoryView';
import { WeaponView } from './components/WeaponView';
import { DAILY_QUESTS, EVENT_MILESTONES, LOGIN_7_DAYS, WEEKLY_QUESTS } from './data/content';
import { CHARACTER_BREAKTHROUGHS, formatCharacterLevel } from './data/ranks';
import { useGameState } from './state/useGameState';
import type { ActiveTab } from './types/game';

export function App() {
  const game = useGameState();
  const { state } = game;
  const [activeTab, setActiveTab] = useState<ActiveTab>('battle');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showStorageModal, setShowStorageModal] = useState(false);
  const needsFirstLaunchSetup = Boolean(
    game.isDesktop && game.storageConfig && !game.storageConfig.configured
  );

  const claimableCount = useMemo(() => {
    let count = 0;
    const s = state.stats;
    for (const q of DAILY_QUESTS) {
      if (state.claimedDailyQuests.includes(q.id)) continue;
      const val =
        q.metric === 'dungeon_clears'
          ? s.dailyDungeonClears
          : q.metric === 'monsters_killed'
            ? s.dailyMonstersKilled
            : q.metric === 'reactions_triggered'
              ? s.dailyReactions
              : q.metric === 'upgrades_done'
                ? s.dailyUpgrades
                : q.metric === 'boss_kills'
                  ? s.dailyBossKills
                  : s.dailyGachaPulls;
      if (val >= q.target) count++;
    }
    if (
      !state.claimedDailyAllBonus &&
      state.claimedDailyQuests.length >= DAILY_QUESTS.length
    ) {
      count++;
    }
    for (const q of WEEKLY_QUESTS) {
      if (state.claimedWeeklyQuests.includes(q.id)) continue;
      const val =
        q.metric === 'dungeon_clears'
          ? s.weeklyDungeonClears
          : q.metric === 'monsters_killed'
            ? s.weeklyMonstersKilled
            : q.metric === 'reactions_triggered'
              ? s.weeklyReactions
              : q.metric === 'upgrades_done'
                ? s.weeklyUpgrades
                : q.metric === 'boss_kills'
                  ? s.weeklyBossKills
                  : s.weeklyGachaPulls;
      if (val >= q.target) count++;
    }
    for (const d of LOGIN_7_DAYS) {
      if (d.day <= state.loginDay && !state.claimedLoginDays.includes(d.day)) count++;
    }
    for (const ms of EVENT_MILESTONES) {
      if (state.claimedEventMilestones.includes(ms.id)) continue;
      const val =
        ms.type === 'quaterine_bt'
          ? state.characters.quaterine?.breakthrough ?? 0
          : ms.type === 'total_reactions'
            ? s.totalReactions
            : ms.type === 'total_dungeons'
              ? s.totalDungeonsCleared
              : s.totalPulls;
      if (val >= ms.target) count++;
    }
    return count;
  }, [state]);

  const quaterine = state.characters.quaterine;
  const quaterineBt = CHARACTER_BREAKTHROUGHS[quaterine?.breakthrough ?? 0];

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    highlight?: boolean;
  }> = [
    { id: 'battle', label: 'Phó Bản', icon: <Swords size={15} /> },
    {
      id: 'gacha',
      label: 'Cầu Nguyện',
      icon: <Sparkles size={15} />,
      badge: state.tinhAn >= 1600 ? 'x10!' : undefined,
      highlight: state.tinhAn >= 1600,
    },
    { id: 'characters', label: 'Nhân Vật & Đội', icon: <Users size={15} /> },
    { id: 'weapons', label: 'Kho Vũ Khí', icon: <Shield size={15} /> },
    { id: 'story', label: 'Cốt Truyện', icon: <BookOpen size={15} /> },
    {
      id: 'quests',
      label: 'Nhiệm Vụ & Sự Kiện',
      icon: <Gift size={15} />,
      badge: claimableCount > 0 ? claimableCount : undefined,
    },
    { id: 'shop', label: 'Nạp & Cửa Hàng', icon: <ShoppingBag size={15} /> },
    { id: 'codex', label: 'Bách Khoa', icon: <Library size={15} /> },
  ];

  return (
    <div className="app-shell">
      {/* Top RPG Header & Resource HUD */}
      <header
        className="pixel-panel-gold"
        style={{
          padding: '10px 14px',
          marginBottom: 12,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 6,
              background: 'rgba(10, 14, 30, 0.9)',
              border: '2px solid #facc15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PixelHeroSprite
              charId="quaterine"
              size={44}
              weaponId={
                quaterine?.weaponInstanceId
                  ? state.weapons[quaterine.weaponInstanceId]?.templateId
                  : 'han_thiet_kiem'
              }
              breakthrough={quaterine?.breakthrough ?? 0}
              animate={false}
            />
          </div>
          <div>
            <h1 className="font-pixel" style={{ fontSize: 19, fontWeight: 800, color: '#fef08a', lineHeight: 1.1 }}>
              ✦ TINH ẤN KÝ · 2D PIXEL RPG
            </h1>
            <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 2 }}>
              Quaterine 5★ •{' '}
              <strong style={{ color: quaterineBt.color }}>{quaterineBt.name}</strong> (
              {formatCharacterLevel(
                quaterine?.level ?? 1,
                quaterine?.breakthrough ?? 0,
                quaterine?.divineTier ?? 1
              )}
              ) • <span style={{ color: '#fde047' }}>Ảnh Hồn {quaterine?.anhHonLevel ?? 0}/6</span>
            </div>
          </div>
        </div>

        {/* Currencies Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div
            onClick={() => setActiveTab('shop')}
            title="Tinh Ấn — Dùng 1600 Tinh Ấn để Roll x10 (Nhấn để Nạp / Kiếm thêm)"
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 10px',
              background: 'rgba(14, 165, 233, 0.16)',
              border: '1.5px solid #38bdf8',
              borderRadius: 5,
            }}
          >
            <Sparkles size={15} style={{ color: '#38bdf8' }} />
            <span className="font-mono-num" style={{ fontWeight: 700, color: '#e0f2fe', fontSize: 13.5 }}>
              {state.tinhAn.toLocaleString()}
            </span>
            <span style={{ fontSize: 11, color: '#7dd3fc' }}>Tinh Ấn</span>
          </div>

          <div
            title="Vàng — Đồng tiền chính nâng cấp nhân vật, vũ khí & đột phá"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 10px',
              background: 'rgba(234, 179, 8, 0.16)',
              border: '1.5px solid #eab308',
              borderRadius: 5,
            }}
          >
            <Coins size={15} style={{ color: '#facc15' }} />
            <span className="font-mono-num" style={{ fontWeight: 700, color: '#fef9c3', fontSize: 13.5 }}>
              {state.gold.toLocaleString()}
            </span>
            <span style={{ fontSize: 11, color: '#fde047' }}>Vàng</span>
          </div>

          <div
            title="Sách Kinh Nghiệm / Đá Đột Phá / Nguyên Liệu Kỹ Năng / Thần Tinh / Tinh Huy"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 10px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid #334155',
              borderRadius: 5,
              fontSize: 11.5,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ color: '#4ade80' }}>
              EXP: <strong>{state.expBooks}</strong>
            </span>
            <span style={{ color: '#c084fc' }}>
              Đá ĐP: <strong>{state.breakthroughStones}</strong>
            </span>
            <span style={{ color: '#86efac' }}>
              Bí Kíp: <strong>{state.skillScrolls}/{state.skillEssence}/{state.skillCodex}</strong>
            </span>
            <span style={{ color: '#f472b6' }}>
              Thần Tinh: <strong>{state.divineEssence}</strong>
            </span>
            <span style={{ color: '#e879f9', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Gem size={12} /> {state.tinhHuy}
            </span>
          </div>

          {game.isDesktop && (
            <>
              <button
                className="pixel-btn pixel-btn-cyan"
                style={{ padding: '6px 9px' }}
                onClick={() => setShowStorageModal(true)}
                title="Đổi thư mục lưu file & dữ liệu game (mặc định là nơi chứa game)"
              >
                <FolderCog size={15} />
              </button>
              <button
                className="pixel-btn"
                style={{ padding: '6px 9px' }}
                onClick={game.toggleFullscreen}
                title="Toàn màn hình (F11)"
              >
                <Maximize2 size={15} />
              </button>
            </>
          )}

          <button
            className="pixel-btn"
            style={{ padding: '6px 9px' }}
            onClick={game.toggleMute}
            title={state.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {state.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <button
            className="pixel-btn"
            style={{ padding: '6px 9px' }}
            onClick={() => setConfirmReset(true)}
            title="Chơi lại từ đầu"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </header>

      {/* Main Navigation Bar */}
      <nav
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 7,
          marginBottom: 14,
        }}
      >
        {navItems.map((item) => {
          const isAct = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`pixel-btn ${
                isAct
                  ? 'pixel-btn-gold'
                  : item.highlight
                    ? 'pixel-btn-purple'
                    : ''
              }`}
              style={{ position: 'relative', padding: '9px 14px' }}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  style={{
                    background: '#ef4444',
                    color: '#ffffff',
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '1px 5px',
                    borderRadius: 99,
                    marginLeft: 2,
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Screen Content */}
      <main>
        {activeTab === 'battle' && (
          <BattleView state={state} onDungeonVictory={game.recordDungeonVictory} />
        )}
        {activeTab === 'gacha' && (
          <GachaView state={state} onPull={game.performGachaPull} />
        )}
        {activeTab === 'characters' && (
          <CharacterView
            state={state}
            onLevelUp={game.levelUpCharacter}
            onBreakthrough={game.breakthroughCharacter}
            onActivateAnhHon={game.activateAnhHon}
            onUpgradeSkill={game.upgradeSkill}
            onCraftSkillMaterial={game.craftSkillMaterial}
            onAscendDivine={game.ascendDivineTier}
            onToggleParty={game.togglePartyMember}
            onEquipWeapon={game.equipWeapon}
          />
        )}
        {activeTab === 'weapons' && (
          <WeaponView
            state={state}
            onEnhanceWeapon={game.enhanceWeapon}
            onRefineWeapon={game.refineWeapon}
          />
        )}
        {activeTab === 'story' && (
          <StoryView state={state} onStoryVictory={game.recordStoryVictory} />
        )}
        {activeTab === 'quests' && (
          <QuestEventView
            state={state}
            onClaimQuest={game.claimQuest}
            onClaimDailyBonus={game.claimDailyAllBonus}
            onAdvanceDay={game.advanceNewDay}
            onAdvanceWeek={game.advanceNewWeek}
            onClaimLoginDay={game.claimLoginDay}
            onClaimEventMilestone={game.claimEventMilestone}
          />
        )}
        {activeTab === 'shop' && (
          <ShopView
            state={state}
            onPurchaseTopUp={game.purchaseTopUpPack}
            onBuyMonthlyPass={game.buyMonthlyPass}
            onClaimMonthlyDaily={game.claimMonthlyPassDaily}
            onBuyGoldItem={game.buyGoldShopItem}
            onExchangeTinhHuy={game.exchangeTinhHuy}
          />
        )}
        {activeTab === 'codex' && <CodexView />}
      </main>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div className="modal-backdrop" onClick={() => setConfirmReset(false)}>
          <div
            className="pixel-panel"
            style={{ width: '100%', maxWidth: 400, padding: 18, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-pixel" style={{ color: '#fb7185', fontSize: 18 }}>
              XÓA DỮ LIỆU & CHƠI LẠI TỪ ĐẦU?
            </h3>
            <p style={{ fontSize: 13, color: '#cbd5e1', marginTop: 8 }}>
              Toàn bộ nhân vật, vũ khí và tiến trình sẽ quay về khởi điểm với Quaterine 5★ và thanh
              Hàn Thiết Kiếm 3★.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
              <button className="pixel-btn" onClick={() => setConfirmReset(false)}>
                Hủy
              </button>
              <button
                className="pixel-btn pixel-btn-danger"
                onClick={() => {
                  game.resetSave();
                  setConfirmReset(false);
                }}
              >
                Xác Nhận Tạo Mới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Storage Folder Setup / Settings Modal */}
      {game.storageConfig && (needsFirstLaunchSetup || showStorageModal) && (
        <StorageSettingsModal
          config={game.storageConfig}
          isFirstLaunch={needsFirstLaunchSetup}
          onPickFolder={game.pickStorageFolder}
          onApplyDir={game.applyStorageDir}
          onOpenFolder={game.openStorageFolder}
          onRelaunch={game.relaunchDesktopApp}
          onClose={() => setShowStorageModal(false)}
        />
      )}

      {/* Toast Notification */}
      {game.toast && <div className="toast-banner font-pixel">{game.toast}</div>}
    </div>
  );
}

export default App;
