import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Coins, Sparkles, Swords } from 'lucide-react';
import { STORY_CHAPTERS } from '../data/content';
import { MONSTER_RANKS } from '../data/ranks';
import type { CombatResult } from '../engine/combatEngine';
import type { GameState, StoryChapter } from '../types/game';
import { CombatArenaModal } from './CombatArenaModal';
import { PixelHeroSprite, PixelMonsterSprite } from './PixelSprite';

interface Props {
  state: GameState;
  onStoryVictory: (
    chapter: StoryChapter,
    res: CombatResult
  ) => {
    isFirstClear: boolean;
    tinhAn: number;
    gold: number;
    quaterineShard: number;
    skillScrolls: number;
    skillEssence: number;
  };
}

export const StoryView: React.FC<Props> = ({ state, onStoryVictory }) => {
  const [cutsceneChapter, setCutsceneChapter] = useState<StoryChapter | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [battleChapter, setBattleChapter] = useState<StoryChapter | null>(null);

  const openChapter = (ch: StoryChapter) => {
    setCutsceneChapter(ch);
    setDialogueIdx(0);
  };

  const advanceDialogue = () => {
    if (!cutsceneChapter) return;
    if (dialogueIdx + 1 < cutsceneChapter.dialogues.length) {
      setDialogueIdx((i) => i + 1);
    } else {
      const target = cutsceneChapter;
      setCutsceneChapter(null);
      setBattleChapter(target);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="pixel-panel" style={{ padding: '14px 16px' }}>
        <h2 className="font-pixel" style={{ fontSize: 20, color: '#fde047' }}>
          📖 CỐT TRUYỆN CHÍNH — HÀNH TRÌNH THẦN MINH CỦA QUATERINE
        </h2>
        <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 3 }}>
          Theo chân nhân vật chính <strong>Quaterine (5★ Đấu Sĩ)</strong> từ lúc khởi đầu với thanh
          Hàn Thiết Kiếm 3★ cho tới trận quyết chiến tại Thần Điện Vĩnh Hằng. Mỗi chương thưởng cực
          nhiều <strong style={{ color: '#38bdf8' }}>Tinh Ấn</strong> &{' '}
          <strong style={{ color: '#facc15' }}>Vàng</strong>!
        </p>
      </div>

      <div
        className="grid-cards"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}
      >
        {STORY_CHAPTERS.map((ch) => {
          const cleared = state.clearedStories.includes(ch.id);
          const rank = MONSTER_RANKS[ch.battleStage.rankIndex] ?? MONSTER_RANKS[0];
          return (
            <div
              key={ch.id}
              className={cleared ? 'pixel-panel' : 'pixel-panel-gold'}
              style={{
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge-pill font-pixel" style={{ color: rank.color, borderColor: rank.borderColor }}>
                    CHƯƠNG {ch.chapterNumber} • BOSS {rank.name.toUpperCase()}
                  </span>
                  {cleared ? (
                    <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
                      <CheckCircle2 size={12} /> Đã Hoàn Thành
                    </span>
                  ) : (
                    <span className="badge-pill" style={{ color: '#38bdf8', borderColor: '#38bdf8' }}>
                      <Sparkles size={12} /> Thưởng Cốt Truyện!
                    </span>
                  )}
                </div>

                <h3 className="font-pixel" style={{ fontSize: 17, marginTop: 8, color: '#fef08a' }}>
                  {ch.title}
                </h3>
                <p style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 4 }}>{ch.subtitle}</p>
              </div>

              <div
                style={{
                  background: 'rgba(9, 13, 28, 0.78)',
                  borderRadius: 5,
                  padding: '8px 10px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  fontSize: 12,
                }}
              >
                <span className="badge-pill" style={{ color: '#38bdf8', borderColor: '#0284c7' }}>
                  <Sparkles size={12} /> +{ch.rewardTinhAn.toLocaleString()} Tinh Ấn
                </span>
                <span className="badge-pill" style={{ color: '#facc15', borderColor: '#ca8a04' }}>
                  <Coins size={12} /> +{ch.rewardGold.toLocaleString()} Vàng
                </span>
                <span className="badge-pill" style={{ color: '#4ade80' }}>
                  +{ch.rewardExpBooks} Sách EXP
                </span>
                {ch.rewardQuaterineShard && (
                  <span className="badge-pill" style={{ color: '#fef08a', borderColor: '#eab308' }}>
                    ✦ +1 Ảnh Hồn · Quaterine
                  </span>
                )}
                {(ch.rewardSkillScrolls ?? 0) > 0 && (
                  <span className="badge-pill" style={{ color: '#86efac' }}>
                    +{ch.rewardSkillScrolls} Cuộn Bí Kíp
                  </span>
                )}
                <span className="badge-pill" style={{ color: '#94a3b8' }}>
                  Đề xuất Lv.{ch.battleStage.recommendedLevel}
                </span>
              </div>

              <button
                className={`pixel-btn ${cleared ? 'pixel-btn-cyan' : 'pixel-btn-gold'}`}
                onClick={() => openChapter(ch)}
              >
                <BookOpen size={15} />
                {cleared ? 'Xem Lại & Tái Chiến' : 'Bắt Đầu Chương Truyện'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Pixel VN Dialogue Cutscene Modal */}
      {cutsceneChapter && (
        <div className="modal-backdrop">
          <div
            className="pixel-panel-gold"
            style={{
              width: '100%',
              maxWidth: 680,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="font-pixel" style={{ color: '#fde047', fontWeight: 700, fontSize: 16 }}>
                {cutsceneChapter.title}
              </span>
              <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                Hội thoại {dialogueIdx + 1} / {cutsceneChapter.dialogues.length}
              </span>
            </div>

            {(() => {
              const line = cutsceneChapter.dialogues[dialogueIdx];
              return (
                <div
                  style={{
                    background: 'rgba(8, 12, 26, 0.92)',
                    border: '2px solid #3b4b87',
                    borderRadius: 6,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 96,
                      height: 96,
                      background: 'rgba(30, 41, 59, 0.7)',
                      border: '2px solid #eab308',
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {line.portraitCharId ? (
                      <PixelHeroSprite charId={line.portraitCharId} size={88} />
                    ) : line.portraitMonster ? (
                      <PixelMonsterSprite
                        bodyType={line.portraitMonster.bodyType}
                        primaryColor={line.portraitMonster.color}
                        accentColor={line.portraitMonster.accent}
                        rankIndex={line.portraitMonster.rankIndex}
                        element="light"
                        size={86}
                      />
                    ) : null}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="font-pixel" style={{ color: '#fde047', fontWeight: 700, fontSize: 16 }}>
                      {line.speaker}
                    </div>
                    <p style={{ color: '#f1f5f9', fontSize: 14, lineHeight: 1.65, marginTop: 6 }}>
                      “{line.text}”
                    </p>
                  </div>
                </div>
              );
            })()}

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button
                className="pixel-btn"
                onClick={() => {
                  const target = cutsceneChapter;
                  setCutsceneChapter(null);
                  setBattleChapter(target);
                }}
              >
                Bỏ Qua Hội Thoại → Vào Trận
              </button>
              <button className="pixel-btn pixel-btn-gold" onClick={advanceDialogue}>
                {dialogueIdx + 1 < cutsceneChapter.dialogues.length ? (
                  <>
                    Tiếp Tục <ChevronRight size={15} />
                  </>
                ) : (
                  <>
                    <Swords size={15} /> Khai Chiến!
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Playable Story Battle */}
      {battleChapter && (
        <CombatArenaModal
          stage={battleChapter.battleStage}
          state={state}
          onBattleFinished={(res) => {
            const rew = onStoryVictory(battleChapter, res);
            return {
              isFirstClear: rew.isFirstClear,
              tinhAn: rew.tinhAn,
              gold: rew.gold,
              expBooks: rew.isFirstClear
                ? battleChapter.rewardExpBooks
                : battleChapter.battleStage.repeatExpBooks,
              stones: battleChapter.battleStage.repeatBreakthroughStones,
              divineEssence: battleChapter.battleStage.repeatDivineEssence,
              skillScrolls: rew.skillScrolls,
              skillEssence: rew.skillEssence,
              quaterineShard: rew.quaterineShard,
            };
          }}
          onClose={() => setBattleChapter(null)}
        />
      )}
    </div>
  );
};
