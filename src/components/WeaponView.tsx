import React, { useMemo, useState } from 'react';
import { ArrowUpCircle, Hammer, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { WEAPON_TYPE_LIST, WEAPON_TYPES } from '../data/roles';
import { WEAPONS } from '../data/weapons';
import { getWeaponAtkAtLevel, getWeaponEnhanceGoldCost } from '../engine/stats';
import type { GameState, WeaponTypeId } from '../types/game';
import { PixelWeaponSprite } from './PixelSprite';

interface Props {
  state: GameState;
  onEnhanceWeapon: (instanceId: string, levels: number) => void;
  onRefineWeapon: (targetId: string, fodderId: string) => void;
}

const SUBSTAT_LABELS: Record<string, string> = {
  atk_pct: 'Tấn Công %',
  hp_pct: 'HP %',
  def_pct: 'Phòng Thủ %',
  crit_rate: 'Tỉ Lệ Chí Mạng',
  crit_dmg: 'ST Chí Mạng',
  elem_mastery: 'Tinh Thông NT',
};

export const WeaponView: React.FC<Props> = ({
  state,
  onEnhanceWeapon,
  onRefineWeapon,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | WeaponTypeId>('all');

  const weaponList = useMemo(() => {
    return Object.values(state.weapons)
      .filter((w) => {
        if (typeFilter === 'all') return true;
        return WEAPONS[w.templateId]?.weaponType === typeFilter;
      })
      .sort((a, b) => {
        const wa = WEAPONS[a.templateId];
        const wb = WEAPONS[b.templateId];
        if (wb.rarity !== wa.rarity) return wb.rarity - wa.rarity;
        return b.level - a.level;
      });
  }, [state.weapons, typeFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="pixel-panel" style={{ padding: '14px 16px' }}>
        <h2 className="font-pixel" style={{ fontSize: 20, color: '#fde047' }}>
          🗡 KHO VŨ KHÍ & RÈN THẦN BINH ({Object.keys(state.weapons).length} VŨ KHÍ)
        </h2>
        <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 3 }}>
          Cường hóa vũ khí bằng <strong style={{ color: '#facc15' }}>Vàng</strong> lên Lv.100 và
          Tinh Luyện vũ khí trùng (R1 → R5) để gia tăng sức mạnh tối đa.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          <button
            className={`pixel-btn ${typeFilter === 'all' ? 'pixel-btn-gold' : ''}`}
            onClick={() => setTypeFilter('all')}
          >
            Tất Cả
          </button>
          {WEAPON_TYPE_LIST.map((wt) => (
            <button
              key={wt.id}
              className={`pixel-btn ${typeFilter === wt.id ? 'pixel-btn-cyan' : ''}`}
              onClick={() => setTypeFilter(wt.id)}
            >
              {wt.name}
            </button>
          ))}
        </div>
      </div>

      <div
        className="grid-cards"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))' }}
      >
        {weaponList.map((w) => {
          const tpl = WEAPONS[w.templateId];
          if (!tpl) return null;
          const atk = getWeaponAtkAtLevel(w.templateId, w.level, w.refinement);
          const goldCost = getWeaponEnhanceGoldCost(w.level, tpl.rarity);
          const fodder = Object.values(state.weapons).find(
            (other) =>
              other.instanceId !== w.instanceId &&
              other.templateId === w.templateId &&
              !other.equippedBy
          );
          const cardCls =
            tpl.rarity === 5
              ? 'rarity-5-card'
              : tpl.rarity === 4
                ? 'rarity-4-card'
                : 'rarity-3-card';

          return (
            <div
              key={w.instanceId}
              className={cardCls}
              style={{
                borderRadius: 6,
                padding: 13,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', gap: 11 }}>
                <div
                  style={{
                    width: 66,
                    height: 66,
                    background: 'rgba(8, 12, 26, 0.85)',
                    borderRadius: 6,
                    border: '1px solid rgba(255,255,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PixelWeaponSprite weaponId={tpl.id} size={56} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ color: tpl.rarity === 5 ? '#fde047' : tpl.rarity === 4 ? '#d8b4fe' : '#7dd3fc', fontSize: 11 }}>
                    {'★'.repeat(tpl.rarity)} • {WEAPON_TYPES[tpl.weaponType].name}
                  </div>
                  <div className="font-pixel" style={{ fontWeight: 700, fontSize: 15 }}>
                    {tpl.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 2 }}>
                    Lv.<strong style={{ color: '#fde047' }}>{w.level}</strong>/100 • Tinh Luyện{' '}
                    <strong style={{ color: '#38bdf8' }}>R{w.refinement}</strong>
                  </div>
                  {w.equippedBy && (
                    <span
                      className="badge-pill"
                      style={{ marginTop: 4, color: '#4ade80', borderColor: '#16a34a' }}
                    >
                      Trang bị: {CHARACTERS[w.equippedBy]?.name}
                    </span>
                  )}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(9, 13, 28, 0.78)',
                  borderRadius: 5,
                  padding: '8px 10px',
                  fontSize: 11.5,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Tấn Công Cơ Bản:</span>
                  <strong style={{ color: '#fb923c' }}>+{atk} ATK</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>
                    {SUBSTAT_LABELS[tpl.subStatType]}:
                  </span>
                  <strong style={{ color: '#fde047' }}>
                    +{Math.round(tpl.subStatValue * (1 + (w.refinement - 1) * 0.15) * 100)}%
                  </strong>
                </div>
                <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 3 }}>
                  <strong style={{ color: '#e2e8f0' }}>{tpl.passiveName}:</strong> {tpl.passiveDesc}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  className="pixel-btn pixel-btn-cyan"
                  style={{ flex: 1 }}
                  disabled={w.level >= 100}
                  onClick={() => onEnhanceWeapon(w.instanceId, 1)}
                >
                  <ArrowUpCircle size={14} /> +1 ({goldCost.toLocaleString()} Vàng)
                </button>
                <button
                  className="pixel-btn pixel-btn-gold"
                  disabled={w.level >= 100}
                  onClick={() => onEnhanceWeapon(w.instanceId, 10)}
                >
                  <Hammer size={14} /> +10
                </button>
                {fodder && w.refinement < 5 && (
                  <button
                    className="pixel-btn pixel-btn-purple"
                    style={{ width: '100%' }}
                    onClick={() => onRefineWeapon(w.instanceId, fodder.instanceId)}
                  >
                    <Sparkles size={14} /> Tinh Luyện R{w.refinement} → R{w.refinement + 1} (Dùng bản trùng)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
