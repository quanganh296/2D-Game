import React, { useState } from 'react';
import { Calendar, CheckCircle2, Coins, Gift, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import {
  DAILY_ALL_BONUS,
  DAILY_QUESTS,
  EVENT_MILESTONES,
  LOGIN_7_DAYS,
  WEEKLY_QUESTS,
} from '../data/content';
import type { GameState, QuestDef } from '../types/game';

interface Props {
  state: GameState;
  onClaimQuest: (questId: string) => void;
  onClaimDailyBonus: () => void;
  onAdvanceDay: () => void;
  onAdvanceWeek: () => void;
  onClaimLoginDay: (day: number) => void;
  onClaimEventMilestone: (milestoneId: string) => void;
}

export const QuestEventView: React.FC<Props> = ({
  state,
  onClaimQuest,
  onClaimDailyBonus,
  onAdvanceDay,
  onAdvanceWeek,
  onClaimLoginDay,
  onClaimEventMilestone,
}) => {
  const [subTab, setSubTab] = useState<'daily' | 'weekly' | 'events'>('daily');

  const getQuestProgress = (q: QuestDef): number => {
    const s = state.stats;
    if (q.category === 'daily') {
      switch (q.metric) {
        case 'dungeon_clears': return s.dailyDungeonClears;
        case 'monsters_killed': return s.dailyMonstersKilled;
        case 'reactions_triggered': return s.dailyReactions;
        case 'gacha_pulls': return s.dailyGachaPulls;
        case 'upgrades_done': return s.dailyUpgrades;
        case 'boss_kills': return s.dailyBossKills;
      }
    } else {
      switch (q.metric) {
        case 'dungeon_clears': return s.weeklyDungeonClears;
        case 'monsters_killed': return s.weeklyMonstersKilled;
        case 'reactions_triggered': return s.weeklyReactions;
        case 'gacha_pulls': return s.weeklyGachaPulls;
        case 'upgrades_done': return s.weeklyUpgrades;
        case 'boss_kills': return s.weeklyBossKills;
      }
    }
  };

  const getMilestoneProgress = (type: string): number => {
    switch (type) {
      case 'quaterine_bt': return state.characters.quaterine?.breakthrough ?? 0;
      case 'total_reactions': return state.stats.totalReactions;
      case 'total_dungeons': return state.stats.totalDungeonsCleared;
      case 'total_pulls': return state.stats.totalPulls;
      default: return 0;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Sub-navigation */}
      <div
        className="pixel-panel"
        style={{
          padding: '12px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`pixel-btn ${subTab === 'daily' ? 'pixel-btn-gold' : ''}`}
            onClick={() => setSubTab('daily')}
          >
            <Calendar size={15} /> Nhiệm Vụ Ngày (1600 Tinh Ấn/Ngày)
          </button>
          <button
            className={`pixel-btn ${subTab === 'weekly' ? 'pixel-btn-cyan' : ''}`}
            onClick={() => setSubTab('weekly')}
          >
            <Trophy size={15} /> Nhiệm Vụ Tuần
          </button>
          <button
            className={`pixel-btn ${subTab === 'events' ? 'pixel-btn-purple' : ''}`}
            onClick={() => setSubTab('events')}
          >
            <Gift size={15} /> Sự Kiện & Điểm Danh 7 Ngày
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="pixel-btn pixel-btn-emerald"
            onClick={onAdvanceDay}
            title="Mô phỏng sang ngày mới để làm mới Ủy Thác Ngày, Điểm Danh 7 Ngày và Thẻ Tháng!"
          >
            <RefreshCw size={14} /> Sang Ngày Mới (Ngày {state.dailyResetCount})
          </button>
          <button className="pixel-btn" onClick={onAdvanceWeek}>
            <RefreshCw size={14} /> Tuần Mới
          </button>
        </div>
      </div>

      {/* DAILY QUESTS */}
      {subTab === 'daily' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            className="pixel-panel-gold"
            style={{
              padding: 14,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div className="font-pixel" style={{ fontSize: 17, color: '#fde047', fontWeight: 700 }}>
                🎁 RƯƠNG ỦY THÁC HÀNG NGÀY ({state.claimedDailyQuests.length} / {DAILY_QUESTS.length})
              </div>
              <div style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 3 }}>
                Hoàn thành cả 4 nhiệm vụ ngày nhận thêm +{DAILY_ALL_BONUS.tinhAn} Tinh Ấn, +
                {DAILY_ALL_BONUS.gold.toLocaleString()} Vàng & +{DAILY_ALL_BONUS.stones} Đá Đột Phá!
              </div>
            </div>
            <button
              className={`pixel-btn ${
                state.claimedDailyQuests.length >= DAILY_QUESTS.length && !state.claimedDailyAllBonus
                  ? 'pixel-btn-gold pulse-gold'
                  : ''
              }`}
              disabled={
                state.claimedDailyAllBonus || state.claimedDailyQuests.length < DAILY_QUESTS.length
              }
              onClick={onClaimDailyBonus}
            >
              {state.claimedDailyAllBonus
                ? '✓ Đã Nhận Rương Hôm Nay'
                : 'Nhận Rương Bonus (+640 Tinh Ấn)'}
            </button>
          </div>

          <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {DAILY_QUESTS.map((q) => {
              const prog = getQuestProgress(q);
              const done = prog >= q.target;
              const claimed = state.claimedDailyQuests.includes(q.id);
              return (
                <div key={q.id} className="pixel-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-pixel" style={{ fontWeight: 700, fontSize: 15 }}>
                      {q.title}
                    </span>
                    <span className="font-mono-num" style={{ fontSize: 12.5, color: done ? '#4ade80' : '#facc15', fontWeight: 700 }}>
                      {Math.min(prog, q.target)} / {q.target}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{q.description}</div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, (prog / q.target) * 100)}%`,
                        background: done ? '#4ade80' : '#38bdf8',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge-pill" style={{ color: '#38bdf8' }}>
                        <Sparkles size={11} /> +{q.rewardTinhAn} Tinh Ấn
                      </span>
                      <span className="badge-pill" style={{ color: '#facc15' }}>
                        <Coins size={11} /> +{q.rewardGold.toLocaleString()} Vàng
                      </span>
                    </div>
                    <button
                      className={`pixel-btn ${done && !claimed ? 'pixel-btn-gold' : ''}`}
                      disabled={!done || claimed}
                      onClick={() => onClaimQuest(q.id)}
                    >
                      {claimed ? 'Đã Nhận' : done ? 'Nhận Thưởng' : 'Chưa Xong'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEKLY QUESTS */}
      {subTab === 'weekly' && (
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
          {WEEKLY_QUESTS.map((q) => {
            const prog = getQuestProgress(q);
            const done = prog >= q.target;
            const claimed = state.claimedWeeklyQuests.includes(q.id);
            return (
              <div key={q.id} className="pixel-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-pixel" style={{ fontWeight: 700, fontSize: 15, color: '#fde047' }}>
                    {q.title}
                  </span>
                  <span className="font-mono-num" style={{ fontSize: 12.5, color: done ? '#4ade80' : '#38bdf8', fontWeight: 700 }}>
                    {Math.min(prog, q.target)} / {q.target}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>{q.description}</div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, (prog / q.target) * 100)}%`,
                      background: done ? '#4ade80' : '#c084fc',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge-pill" style={{ color: '#38bdf8' }}>
                      +{q.rewardTinhAn} Tinh Ấn
                    </span>
                    <span className="badge-pill" style={{ color: '#facc15' }}>
                      +{q.rewardGold.toLocaleString()} Vàng
                    </span>
                    {q.rewardStones && (
                      <span className="badge-pill" style={{ color: '#d8b4fe' }}>
                        +{q.rewardStones} Đá ĐP
                      </span>
                    )}
                  </div>
                  <button
                    className={`pixel-btn ${done && !claimed ? 'pixel-btn-gold' : ''}`}
                    disabled={!done || claimed}
                    onClick={() => onClaimQuest(q.id)}
                  >
                    {claimed ? 'Đã Nhận' : done ? 'Nhận Thưởng' : 'Đang Làm'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EVENTS & 7-DAY LOGIN */}
      {subTab === 'events' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* 7-Day Login */}
          <div className="pixel-panel-gold" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div>
                <h3 className="font-pixel" style={{ fontSize: 18, color: '#fde047' }}>
                  🎉 SỰ KIỆN ĐIỂM DANH 7 NGÀY TINH ẤN (Ngày hiện tại: {state.loginDay}/7)
                </h3>
                <p style={{ fontSize: 12, color: '#cbd5e1' }}>
                  Đăng nhập nhận hơn 10.000 Tinh Ấn & 220.000 Vàng! (Bấm "Sang Ngày Mới" phía trên để mở khóa ngày tiếp theo).
                </p>
              </div>
            </div>

            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))' }}>
              {LOGIN_7_DAYS.map((d) => {
                const claimed = state.claimedLoginDays.includes(d.day);
                const available = d.day <= state.loginDay && !claimed;
                return (
                  <div
                    key={d.day}
                    className={d.day === 7 ? 'rarity-5-card' : 'pixel-panel'}
                    style={{
                      padding: 11,
                      borderRadius: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 8,
                      opacity: d.day > state.loginDay ? 0.55 : 1,
                    }}
                  >
                    <div>
                      <div className="font-pixel" style={{ fontWeight: 700, fontSize: 13, color: '#fde047' }}>
                        {d.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700, marginTop: 4 }}>
                        +{d.tinhAn.toLocaleString()} Tinh Ấn
                      </div>
                      <div style={{ fontSize: 11.5, color: '#facc15' }}>
                        +{d.gold.toLocaleString()} Vàng
                      </div>
                      <div style={{ fontSize: 10.5, color: '#cbd5e1', marginTop: 2 }}>
                        +{d.expBooks} EXP • +{d.stones} Đá ĐP
                        {d.divineEssence > 0 ? ` • +${d.divineEssence} Thần Tinh` : ''}
                      </div>
                    </div>
                    <button
                      className={`pixel-btn ${available ? 'pixel-btn-gold pulse-gold' : ''}`}
                      disabled={!available}
                      onClick={() => onClaimLoginDay(d.day)}
                      style={{ width: '100%' }}
                    >
                      {claimed ? (
                        <>
                          <CheckCircle2 size={13} /> Đã Nhận
                        </>
                      ) : available ? (
                        'Nhận Quà!'
                      ) : (
                        `Chờ Ngày ${d.day}`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Special Events Milestones */}
          <div className="pixel-panel" style={{ padding: 16 }}>
            <h3 className="font-pixel" style={{ fontSize: 18, color: '#c084fc', marginBottom: 10 }}>
              ✦ SỰ KIỆN ĐẶC BIỆT: HÀNH TRÌNH QUATERINE & THÍ LUYỆN NGUYÊN TỐ
            </h3>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(315px, 1fr))' }}>
              {EVENT_MILESTONES.map((ms) => {
                const prog = getMilestoneProgress(ms.type);
                const done = prog >= ms.target;
                const claimed = state.claimedEventMilestones.includes(ms.id);
                return (
                  <div
                    key={ms.id}
                    style={{
                      background: 'rgba(10, 14, 30, 0.8)',
                      border: `1.5px solid ${done && !claimed ? '#facc15' : '#2e3b6e'}`,
                      borderRadius: 6,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge-pill" style={{ color: '#c084fc', borderColor: '#7c3aed' }}>
                        {ms.eventName}
                      </span>
                      <span className="font-mono-num" style={{ fontSize: 12, color: done ? '#4ade80' : '#facc15' }}>
                        {Math.min(prog, ms.target)} / {ms.target}
                      </span>
                    </div>
                    <div className="font-pixel" style={{ fontWeight: 700, fontSize: 14 }}>
                      {ms.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#94a3b8' }}>{ms.description}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        <span className="badge-pill" style={{ color: '#38bdf8' }}>
                          +{ms.rewardTinhAn} Tinh Ấn
                        </span>
                        <span className="badge-pill" style={{ color: '#facc15' }}>
                          +{ms.rewardGold.toLocaleString()} Vàng
                        </span>
                        {ms.rewardDivine && (
                          <span className="badge-pill" style={{ color: '#f472b6' }}>
                            +{ms.rewardDivine} Thần Tinh
                          </span>
                        )}
                      </div>
                      <button
                        className={`pixel-btn ${done && !claimed ? 'pixel-btn-gold' : ''}`}
                        disabled={!done || claimed}
                        onClick={() => onClaimEventMilestone(ms.id)}
                      >
                        {claimed ? 'Đã Nhận' : done ? 'Nhận' : 'Chưa Đạt'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
