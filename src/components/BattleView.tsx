import React, { useState } from 'react';
import { CheckCircle2, Coins, Sparkles, Swords, Trophy } from 'lucide-react';
import { DUNGEONS } from '../data/content';
import { ELEMENTS } from '../data/elements';
import { CHARACTER_BREAKTHROUGHS, MONSTER_RANKS } from '../data/ranks';
import type { CombatResult } from '../engine/combatEngine';
import type { DungeonRewardSummary } from '../state/useGameState';
import type { DungeonStage, GameState } from '../types/game';
import { CombatArenaModal } from './CombatArenaModal';
import { PixelElementBadge, PixelMonsterSprite } from './PixelSprite';

interface Props {
  state: GameState;
  onDungeonVictory: (stage: DungeonStage, res: CombatResult) => DungeonRewardSummary;
}

export const BattleView: React.FC<Props> = ({ state, onDungeonVictory }) => {
  const [activeStage, setActiveStage] = useState<DungeonStage | null>(null);
  const [filter, setFilter] = useState<'all' | 'main' | 'resource'>('all');

  const filtered = DUNGEONS.filter((d) => {
    if (filter === 'main') return !d.isResourceDungeon;
    if (filter === 'resource') return Boolean(d.isResourceDungeon);
    return true;
  });

  const clearedMainCount = DUNGEONS.filter(
    (d) => !d.isResourceDungeon && state.clearedDungeons.includes(d.id)
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Banner */}
      <div
        className="pixel-panel"
        style={{
          padding: '14px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <h2 className="font-pixel" style={{ fontSize: 20, color: '#fde047' }}>
            ⚔ PHÓ BẢN CHIẾN ĐẤU — 14 CẤP BẬC QUÁI VẬT
          </h2>
          <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 3 }}>
            Vượt lần đầu mỗi ải nhận thưởng <strong style={{ color: '#38bdf8' }}>Tinh Ấn</strong>{' '}
            cực lớn! Đánh lại nhận <strong style={{ color: '#facc15' }}>Vàng</strong>, Sách Kinh
            Nghiệm, Đá Đột Phá, Nguyên Liệu Kỹ Năng & Thần Tinh.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
            <Trophy size={13} /> Đã chinh phục: {clearedMainCount} / 14 Ải
          </span>
          <button
            className={`pixel-btn ${filter === 'all' ? 'pixel-btn-gold' : ''}`}
            onClick={() => setFilter('all')}
          >
            Tất Cả ({DUNGEONS.length})
          </button>
          <button
            className={`pixel-btn ${filter === 'main' ? 'pixel-btn-cyan' : ''}`}
            onClick={() => setFilter('main')}
          >
            14 Ải Cấp Quái
          </button>
          <button
            className={`pixel-btn ${filter === 'resource' ? 'pixel-btn-emerald' : ''}`}
            onClick={() => setFilter('resource')}
          >
            Phó Bản Farm (Vàng / EXP / Kỹ Năng)
          </button>
        </div>
      </div>

      {/* Monster Rank Ladder strip */}
      <div
        className="pixel-panel"
        style={{
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap' }}>
          Lộ trình 14 bậc quái:
        </span>
        {MONSTER_RANKS.map((r, idx) => (
          <React.Fragment key={r.index}>
            <span
              className="badge-pill font-pixel"
              style={{
                color: r.color,
                borderColor: r.borderColor,
                background: 'rgba(10,14,30,0.8)',
              }}
            >
              {r.name}
            </span>
            {idx < MONSTER_RANKS.length - 1 && (
              <span style={{ color: '#475569', fontSize: 11 }}>→</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Dungeons Grid */}
      <div
        className="grid-cards"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))' }}
      >
        {filtered.map((stage) => {
          const isCleared = state.clearedDungeons.includes(stage.id);
          const rank = MONSTER_RANKS[stage.rankIndex] ?? MONSTER_RANKS[0];
          const recBt =
            CHARACTER_BREAKTHROUGHS[stage.recommendedBreakthrough] ?? CHARACTER_BREAKTHROUGHS[0];
          const bossWave = stage.waves[stage.waves.length - 1];
          const previewMonster = bossWave[bossWave.length - 1];

          return (
            <div
              key={stage.id}
              className={stage.rankIndex >= 10 ? 'pixel-panel-gold' : 'pixel-panel'}
              style={{
                padding: 13,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
                borderColor: stage.isResourceDungeon ? '#16a34a' : rank.borderColor,
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                <div
                  style={{
                    width: 78,
                    height: 78,
                    background: 'rgba(8, 12, 26, 0.85)',
                    border: `2px solid ${rank.borderColor}`,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PixelMonsterSprite
                    bodyType={previewMonster.bodyType}
                    primaryColor={previewMonster.primaryColor}
                    accentColor={previewMonster.accentColor}
                    rankIndex={previewMonster.rankIndex}
                    element={previewMonster.element}
                    size={72}
                    animate={false}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      className="badge-pill font-pixel"
                      style={{
                        color: rank.color,
                        borderColor: rank.borderColor,
                        background: 'rgba(15, 23, 42, 0.9)',
                      }}
                    >
                      BẬC {rank.name.toUpperCase()}
                    </span>
                    <span
                      className="badge-pill"
                      style={{
                        color: ELEMENTS[previewMonster.element].color,
                        background: ELEMENTS[previewMonster.element].bgTint,
                      }}
                    >
                      <PixelElementBadge element={previewMonster.element} size={12} />
                      {ELEMENTS[previewMonster.element].name}
                    </span>
                  </div>

                  <div
                    className="font-pixel"
                    style={{ fontWeight: 700, fontSize: 15, marginTop: 4, color: '#f8fafc' }}
                  >
                    {stage.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
                    {stage.subtitle}
                  </div>
                </div>
              </div>

              {/* Recommendation & Rewards */}
              <div
                style={{
                  background: 'rgba(9, 13, 28, 0.72)',
                  borderRadius: 5,
                  padding: '8px 10px',
                  fontSize: 11.5,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Đề xuất:</span>
                  <span>
                    <strong style={{ color: recBt.color }}>{recBt.name}</strong> •{' '}
                    {recBt.isDivine ? 'Thần Minh' : `Lv.${stage.recommendedLevel}`}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {!isCleared ? (
                    <span
                      className="badge-pill"
                      style={{
                        background: 'rgba(56, 189, 248, 0.18)',
                        color: '#7dd3fc',
                        borderColor: '#38bdf8',
                      }}
                    >
                      <Sparkles size={12} /> Lần đầu: +{stage.firstClearTinhAn} Tinh Ấn & +
                      {stage.firstClearGold.toLocaleString()} Vàng
                    </span>
                  ) : (
                    <span
                      className="badge-pill"
                      style={{
                        background: 'rgba(74, 222, 128, 0.14)',
                        color: '#4ade80',
                        borderColor: '#16a34a',
                      }}
                    >
                      <CheckCircle2 size={12} /> Đã nhận thưởng lần đầu
                    </span>
                  )}

                  <span className="badge-pill" style={{ color: '#facc15' }}>
                    <Coins size={12} /> +{stage.repeatGold.toLocaleString()} Vàng
                  </span>
                  <span className="badge-pill" style={{ color: '#86efac' }}>
                    +{stage.repeatExpBooks} Sách EXP
                  </span>
                  <span className="badge-pill" style={{ color: '#d8b4fe' }}>
                    +{stage.repeatBreakthroughStones} Đá ĐP
                  </span>
                  {(stage.repeatSkillScrolls ?? 0) > 0 && (
                    <span className="badge-pill" style={{ color: '#4ade80' }}>
                      +{stage.repeatSkillScrolls} Cuộn Bí Kíp
                    </span>
                  )}
                  {(stage.repeatSkillEssence ?? 0) > 0 && (
                    <span className="badge-pill" style={{ color: '#38bdf8' }}>
                      +{stage.repeatSkillEssence} Tinh Hoa KN
                    </span>
                  )}
                  {(stage.repeatSkillCodex ?? 0) > 0 && (
                    <span className="badge-pill" style={{ color: '#fde047' }}>
                      +{stage.repeatSkillCodex} Thánh Thư
                    </span>
                  )}
                  {stage.repeatDivineEssence > 0 && (
                    <span className="badge-pill" style={{ color: '#f472b6' }}>
                      +{stage.repeatDivineEssence} Thần Tinh
                    </span>
                  )}
                </div>
              </div>

              <button
                className={`pixel-btn ${!isCleared ? 'pixel-btn-gold' : 'pixel-btn-cyan'}`}
                onClick={() => setActiveStage(stage)}
                style={{ width: '100%' }}
              >
                <Swords size={15} />
                {isCleared ? 'Khiêu Chiến Lại (Farm Tài Nguyên)' : 'Vào Trận (Nhận Tinh Ấn Lần Đầu!)'}
              </button>
            </div>
          );
        })}
      </div>

      {activeStage && (
        <CombatArenaModal
          stage={activeStage}
          state={state}
          onBattleFinished={(res) => onDungeonVictory(activeStage, res)}
          onClose={() => setActiveStage(null)}
        />
      )}
    </div>
  );
};
