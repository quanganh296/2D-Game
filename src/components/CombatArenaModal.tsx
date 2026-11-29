import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  FastForward,
  Flame,
  LogOut,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Wind,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { ELEMENTS } from '../data/elements';
import { MONSTER_RANKS } from '../data/ranks';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  PixelCombatEngine,
} from '../engine/combatEngine';
import type { CombatHudSnapshot, CombatResult } from '../engine/combatEngine';
import type { DungeonStage, GameState } from '../types/game';
import { PixelElementBadge } from './PixelSprite';

interface CombatRewardDisplay {
  isFirstClear: boolean;
  tinhAn: number;
  gold: number;
  expBooks?: number;
  stones?: number;
  divineEssence?: number;
  skillScrolls?: number;
  skillEssence?: number;
  skillCodex?: number;
  quaterineShard?: number;
}

interface Props {
  stage: DungeonStage;
  state: GameState;
  onBattleFinished: (res: CombatResult) => CombatRewardDisplay | null;
  onClose: () => void;
}

export const CombatArenaModal: React.FC<Props> = ({
  stage,
  state,
  onBattleFinished,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PixelCombatEngine | null>(null);
  const [hud, setHud] = useState<CombatHudSnapshot | null>(null);
  const [autoBattle, setAutoBattle] = useState(true);
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [result, setResult] = useState<CombatResult | null>(null);
  const [reward, setReward] = useState<CombatRewardDisplay | null>(null);
  const [runSeed, setRunSeed] = useState(0);

  const finishCallbackRef = useRef(onBattleFinished);
  useEffect(() => {
    finishCallbackRef.current = onBattleFinished;
  }, [onBattleFinished]);

  useEffect(() => {
    const engine = new PixelCombatEngine(
      stage,
      state.party,
      state.characters,
      state.weapons,
      (res) => {
        setResult(res);
        if (res.victory) {
          const rew = finishCallbackRef.current(res);
          setReward(rew);
        } else {
          setReward(null);
        }
      }
    );
    engine.autoBattle = autoBattle;
    engine.speedMult = speedMult;
    engineRef.current = engine;
    setHud(engine.getHudSnapshot());
    setResult(null);
    setReward(null);

    let rafId = 0;
    let lastTime = performance.now();
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      engine.update(dt);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) engine.render(ctx);
      }
      hudTick += dt;
      if (hudTick >= 0.08) {
        hudTick = 0;
        setHud(engine.getHudSnapshot());
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      engine.keys.add(e.code);
      if (e.code === 'KeyE') engine.triggerSkill();
      if (e.code === 'KeyQ') engine.triggerBurst();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') {
        engine.triggerDash();
      }
      if (e.code === 'Digit1') engine.switchCharacter(0);
      if (e.code === 'Digit2') engine.switchCharacter(1);
      if (e.code === 'Digit3') engine.switchCharacter(2);
      if (e.code === 'Digit4') engine.switchCharacter(3);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engine.keys.delete(e.code);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.id, runSeed]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.autoBattle = autoBattle;
  }, [autoBattle]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.speedMult = speedMult;
  }, [speedMult]);

  const activeMember = hud ? hud.members[hud.activeIndex] : null;
  const activeTemplate = activeMember ? CHARACTERS[activeMember.templateId] : null;
  const stageRank = MONSTER_RANKS[stage.rankIndex] ?? MONSTER_RANKS[0];

  return (
    <div className="modal-backdrop">
      <div
        className="pixel-panel"
        style={{
          width: '100%',
          maxWidth: 940,
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxHeight: '96vh',
          overflowY: 'auto',
        }}
      >
        {/* Top Combat Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              className="badge-pill font-pixel"
              style={{
                background: 'rgba(15,23,42,0.9)',
                color: stageRank.color,
                borderColor: stageRank.borderColor,
              }}
            >
              QUÁI: {stageRank.name.toUpperCase()}
            </span>
            <div>
              <div className="font-pixel" style={{ fontWeight: 700, fontSize: 15 }}>
                {stage.name}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                Đợt {hud ? hud.waveIndex + 1 : 1}/{stage.waves.length} • Phản Ứng Nguyên Tố:{' '}
                <strong style={{ color: '#facc15' }}>{hud?.reactionsTriggered ?? 0}</strong> •
                WASD di chuyển, J/Click đánh, E kỹ năng, Q nộ, 1-4 đổi người
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className={`pixel-btn ${autoBattle ? 'pixel-btn-emerald' : ''}`}
              onClick={() => setAutoBattle((v) => !v)}
              title="Bật/Tắt Tự Động Chiến Đấu"
            >
              <Bot size={15} />
              {autoBattle ? 'Tự Đánh: BẬT' : 'Tự Đánh: TẮT'}
            </button>
            <button
              className={`pixel-btn ${speedMult === 2 ? 'pixel-btn-gold' : ''}`}
              onClick={() => setSpeedMult((v) => (v === 1 ? 2 : 1))}
            >
              <FastForward size={15} />
              {speedMult}x
            </button>
            <button className="pixel-btn pixel-btn-danger" onClick={onClose}>
              <LogOut size={15} />
              Rút Lui
            </button>
          </div>
        </div>

        {/* Boss HP Bar if present */}
        {hud?.boss && (
          <div
            style={{
              background: 'rgba(15, 10, 28, 0.92)',
              border: `2px solid ${MONSTER_RANKS[hud.boss.rankIndex]?.borderColor ?? '#f43f5e'}`,
              borderRadius: 5,
              padding: '6px 10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 4,
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PixelElementBadge element={hud.boss.element} size={16} />
                <span
                  className="font-pixel"
                  style={{
                    color: MONSTER_RANKS[hud.boss.rankIndex]?.color ?? '#fb7185',
                    fontWeight: 700,
                  }}
                >
                  [{MONSTER_RANKS[hud.boss.rankIndex]?.name.toUpperCase()}] {hud.boss.name}
                </span>
                {hud.boss.appliedElement && (
                  <span
                    className="badge-pill"
                    style={{
                      background: ELEMENTS[hud.boss.appliedElement].bgTint,
                      color: ELEMENTS[hud.boss.appliedElement].color,
                    }}
                  >
                    Ấn {ELEMENTS[hud.boss.appliedElement].name}
                  </span>
                )}
              </div>
              <span className="font-mono-num" style={{ color: '#fecaca', fontWeight: 700 }}>
                {hud.boss.hp.toLocaleString()} / {hud.boss.maxHp.toLocaleString()}
              </span>
            </div>
            <div className="progress-track" style={{ height: 10 }}>
              <div
                className="progress-fill"
                style={{
                  width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%`,
                  background: 'linear-gradient(90deg, #dc2626, #f43f5e, #fb923c)',
                }}
              />
            </div>
          </div>
        )}

        {/* Main 2D Pixel Canvas */}
        <div
          style={{
            position: 'relative',
            borderRadius: 6,
            overflow: 'hidden',
            border: '2px solid #3b4b87',
            background: '#050814',
          }}
        >
          <canvas
            ref={canvasRef}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            className="pixel-canvas"
            style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
            onMouseDown={() => engineRef.current?.triggerNormalAttack()}
          />

          {/* Victory / Defeat Overlay */}
          {result && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 9, 20, 0.84)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 16,
              }}
            >
              <div
                className={result.victory ? 'pixel-panel-gold' : 'pixel-panel'}
                style={{
                  width: '100%',
                  maxWidth: 460,
                  padding: 20,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  className="font-pixel"
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: result.victory ? '#fde047' : '#fb7185',
                  }}
                >
                  {result.victory ? '★ CHIẾN THẮNG! ★' : '✖ THẤT BẠI ✖'}
                </div>

                <div style={{ fontSize: 13, color: '#cbd5e1' }}>
                  Tiêu diệt: <strong>{result.monstersKilled}</strong> quái • Phản Ứng Nguyên Tố:{' '}
                  <strong style={{ color: '#38bdf8' }}>{result.reactionsTriggered}</strong> • Thời
                  gian: <strong>{result.elapsedSeconds.toFixed(1)}s</strong>
                </div>

                {result.victory && reward && (
                  <div
                    style={{
                      background: 'rgba(10, 14, 30, 0.85)',
                      border: '1px solid #334155',
                      borderRadius: 6,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    {reward.isFirstClear && reward.tinhAn > 0 && (
                      <div
                        className="font-pixel"
                        style={{
                          color: '#38bdf8',
                          fontWeight: 700,
                          fontSize: 15,
                          background: 'rgba(56, 189, 248, 0.14)',
                          border: '1px solid #38bdf8',
                          borderRadius: 4,
                          padding: '5px 8px',
                        }}
                      >
                        ✦ THƯỞNG VƯỢT ẢI LẦN ĐẦU: +{reward.tinhAn.toLocaleString()} TINH ẤN!
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 8,
                        fontSize: 13,
                      }}
                    >
                      <span className="badge-pill" style={{ color: '#facc15', borderColor: '#ca8a04' }}>
                        +{reward.gold.toLocaleString()} Vàng
                      </span>
                      {reward.expBooks ? (
                        <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
                          +{reward.expBooks} Sách EXP
                        </span>
                      ) : null}
                      {reward.stones ? (
                        <span className="badge-pill" style={{ color: '#c084fc', borderColor: '#7c3aed' }}>
                          +{reward.stones} Đá Đột Phá
                        </span>
                      ) : null}
                      {reward.divineEssence ? (
                        <span className="badge-pill" style={{ color: '#f472b6', borderColor: '#db2777' }}>
                          +{reward.divineEssence} Thần Tinh
                        </span>
                      ) : null}
                      {reward.skillScrolls ? (
                        <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
                          +{reward.skillScrolls} Cuộn Bí Kíp
                        </span>
                      ) : null}
                      {reward.skillEssence ? (
                        <span className="badge-pill" style={{ color: '#38bdf8', borderColor: '#0284c7' }}>
                          +{reward.skillEssence} Tinh Hoa KN
                        </span>
                      ) : null}
                      {reward.skillCodex ? (
                        <span className="badge-pill" style={{ color: '#fde047', borderColor: '#ca8a04' }}>
                          +{reward.skillCodex} Thánh Thư
                        </span>
                      ) : null}
                      {reward.quaterineShard ? (
                        <span className="badge-pill" style={{ color: '#fef08a', borderColor: '#facc15', background: 'rgba(234,179,8,0.2)' }}>
                          ✦ +{reward.quaterineShard} Mảnh Ảnh Hồn · Quaterine!
                        </span>
                      ) : null}
                    </div>
                  </div>
                )}

                {!result.victory && (
                  <p style={{ fontSize: 12, color: '#94a3b8' }}>
                    Gợi ý: Hãy nâng cấp cấp độ, Đột Phá nhân vật, cường hóa vũ khí bằng Vàng hoặc
                    Cầu Nguyện thêm đồng đội hỗ trợ (Healer / Đỡ Đòn)!
                  </p>
                )}

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                  <button
                    className="pixel-btn pixel-btn-cyan"
                    onClick={() => setRunSeed((s) => s + 1)}
                  >
                    <RotateCcw size={15} />
                    Đánh Lại
                  </button>
                  <button className="pixel-btn pixel-btn-gold" onClick={onClose}>
                    Trở Về Sảnh
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom HUD: Party Switcher (1-4) + Action Skill Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 10,
            alignItems: 'center',
          }}
        >
          {/* Party Slots */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {hud?.members.map((m, idx) => {
              const isAct = idx === hud.activeIndex;
              const el = ELEMENTS[m.element];
              return (
                <button
                  key={m.templateId}
                  onClick={() => engineRef.current?.switchCharacter(idx)}
                  disabled={!m.alive}
                  style={{
                    textAlign: 'left',
                    padding: '6px 7px',
                    borderRadius: 5,
                    cursor: m.alive ? 'pointer' : 'not-allowed',
                    background: isAct ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.85)',
                    border: `2px solid ${isAct ? el.color : '#283563'}`,
                    opacity: m.alive ? 1 : 0.4,
                    color: '#f8fafc',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 11,
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      [{idx + 1}] {m.name}
                    </span>
                    <PixelElementBadge element={m.element} size={13} />
                  </div>
                  <div className="progress-track" style={{ height: 5, marginBottom: 3 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${(m.hp / m.maxHp) * 100}%`,
                        background: m.hp / m.maxHp < 0.3 ? '#ef4444' : '#4ade80',
                      }}
                    />
                  </div>
                  <div className="progress-track" style={{ height: 4 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${m.energy}%`,
                        background: m.energy >= 100 ? '#fde047' : el.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Skill Action Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' }}>
            {hud && hud.shieldHp > 0 && (
              <span
                className="badge-pill"
                style={{ background: 'rgba(250,204,21,0.16)', color: '#fde047', borderColor: '#eab308' }}
              >
                <Shield size={13} /> Khiên: {hud.shieldHp}
              </span>
            )}
            <button
              className="pixel-btn"
              onClick={() => engineRef.current?.triggerNormalAttack()}
            >
              <Swords size={15} />
              Đánh [J]
            </button>
            <button
              className="pixel-btn pixel-btn-cyan"
              disabled={!activeMember || activeMember.skillCd > 0}
              onClick={() => engineRef.current?.triggerSkill()}
              title={activeTemplate?.skill.description}
            >
              <Flame size={15} />
              {activeMember && activeMember.skillCd > 0
                ? `Kỹ Năng (${activeMember.skillCd.toFixed(1)}s)`
                : 'Kỹ Năng [E]'}
            </button>
            <button
              className={`pixel-btn ${
                activeMember && activeMember.energy >= 100 && activeMember.burstCd <= 0
                  ? 'pixel-btn-gold pulse-gold'
                  : 'pixel-btn-purple'
              }`}
              disabled={!activeMember || activeMember.energy < 100 || activeMember.burstCd > 0}
              onClick={() => engineRef.current?.triggerBurst()}
              title={activeTemplate?.burst.description}
            >
              <Sparkles size={15} />
              {activeMember
                ? activeMember.energy >= 100
                  ? 'NỘ [Q] SẴN SÀNG!'
                  : `Nộ ${Math.floor(activeMember.energy)}%`
                : 'Nộ [Q]'}
            </button>
            <button
              className="pixel-btn"
              onClick={() => engineRef.current?.triggerDash()}
            >
              <Wind size={15} />
              Né [Shift]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
