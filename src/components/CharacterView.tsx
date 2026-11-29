import React, { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Check,
  Crown,
  Flame,
  Lock,
  Shield,
  Sparkles,
  Star,
  Swords,
  Users,
} from 'lucide-react';
import { getCharacterAnhHonList } from '../data/anhHon';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import { ELEMENTS } from '../data/elements';
import { CHARACTER_BREAKTHROUGHS, formatCharacterLevel } from '../data/ranks';
import { ROLES, WEAPON_TYPES } from '../data/roles';
import { WEAPONS } from '../data/weapons';
import {
  computeHeroStats,
  getActivePartySynergies,
  getDivineAscendCost,
  getLevelUpGoldCost,
  getSkillMultiplierScale,
  getSkillUpgradeCost,
  getSynergyDescriptions,
  getWeaponAtkAtLevel,
  MAX_BASE_SKILL_LEVEL,
} from '../engine/stats';
import type { GameState, SkillSlotId } from '../types/game';
import { PixelElementBadge, PixelHeroSprite, PixelWeaponSprite } from './PixelSprite';

interface Props {
  state: GameState;
  onLevelUp: (charId: string, times: number) => void;
  onBreakthrough: (charId: string) => void;
  onActivateAnhHon: (charId: string, tier: number) => void;
  onUpgradeSkill: (charId: string, slot: SkillSlotId) => void;
  onCraftSkillMaterial: (target: 'essence' | 'codex') => void;
  onAscendDivine: (charId: string) => void;
  onToggleParty: (charId: string) => void;
  onEquipWeapon: (charId: string, weaponInstanceId: string) => void;
}

export const CharacterView: React.FC<Props> = ({
  state,
  onLevelUp,
  onBreakthrough,
  onActivateAnhHon,
  onUpgradeSkill,
  onCraftSkillMaterial,
  onAscendDivine,
  onToggleParty,
  onEquipWeapon,
}) => {
  const [selectedId, setSelectedId] = useState<string>('quaterine');
  const [showWeaponPicker, setShowWeaponPicker] = useState(false);
  const [selectedAnhHonTier, setSelectedAnhHonTier] = useState<number>(1);

  const ownedList = useMemo(() => {
    return Object.values(state.characters).sort((a, b) => {
      if (a.templateId === 'quaterine') return -1;
      if (b.templateId === 'quaterine') return 1;
      const ca = CHARACTERS[a.templateId];
      const cb = CHARACTERS[b.templateId];
      if (cb.rarity !== ca.rarity) return cb.rarity - ca.rarity;
      return b.breakthrough - a.breakthrough || b.level - a.level;
    });
  }, [state.characters]);

  const activeSynergies = useMemo(() => getActivePartySynergies(state.party), [state.party]);
  const synergyDescs = useMemo(() => getSynergyDescriptions(state.party), [state.party]);

  const owned = state.characters[selectedId] ?? state.characters.quaterine;
  const tpl = CHARACTERS[owned.templateId];
  const role = ROLES[tpl.role];
  const el = ELEMENTS[tpl.element];
  const bt = CHARACTER_BREAKTHROUGHS[owned.breakthrough];
  const nextBt = CHARACTER_BREAKTHROUGHS[owned.breakthrough + 1] ?? null;
  const stats = computeHeroStats(owned, state.weapons, activeSynergies);

  const equippedWeapon = owned.weaponInstanceId ? state.weapons[owned.weaponInstanceId] : null;
  const equippedWeaponTpl = equippedWeapon ? WEAPONS[equippedWeapon.templateId] : null;

  const compatibleWeapons = Object.values(state.weapons).filter((w) => {
    const wt = WEAPONS[w.templateId];
    return wt && wt.weaponType === tpl.weaponType;
  });

  const inParty = state.party.includes(owned.templateId);
  const nextLvGold = getLevelUpGoldCost(owned.level);
  const canBreakthrough = Boolean(nextBt && owned.level >= bt.maxLevel);
  const divineCost = getDivineAscendCost(owned.divineTier);

  const anhHonList = useMemo(() => getCharacterAnhHonList(owned.templateId), [owned.templateId]);
  const anhHonLv = owned.anhHonLevel ?? 0;
  const anhHonShards = owned.anhHonShards ?? 0;
  const activeAnhHonNode =
    anhHonList.find((n) => n.tier === selectedAnhHonTier) ?? anhHonList[0] ?? null;

  const baseSkills = owned.skillLevels ?? { normal: 1, skill: 1, burst: 1 };
  const effSkills = stats.effectiveSkills;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Active Party Bar (4 Slots + Role Synergies) */}
      <div className="pixel-panel" style={{ padding: '12px 14px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={17} style={{ color: '#fde047' }} />
            <span className="font-pixel" style={{ fontSize: 16, fontWeight: 700, color: '#fde047' }}>
              ĐỘI HÌNH RA TRẬN ({state.party.length}/4)
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {synergyDescs.length === 0 ? (
              <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                Xếp thêm đồng đội cùng nhóm vai trò hoặc đủ 3+ vai trò để kích hoạt Cộng Hưởng Đội Hình!
              </span>
            ) : (
              synergyDescs.map((syn) => (
                <span
                  key={syn.pillar}
                  className="badge-pill"
                  style={{ color: syn.color, borderColor: syn.color, background: 'rgba(10,14,30,0.85)' }}
                  title={syn.effect}
                >
                  ★ {syn.name}: {syn.effect}
                </span>
              ))
            )}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 8,
          }}
        >
          {[0, 1, 2, 3].map((slotIdx) => {
            const charId = state.party[slotIdx];
            const member = charId ? state.characters[charId] : null;
            const mTpl = charId ? CHARACTERS[charId] : null;
            if (!member || !mTpl) {
              return (
                <div
                  key={slotIdx}
                  style={{
                    border: '2px dashed #2e3b6e',
                    borderRadius: 6,
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#64748b',
                    fontSize: 12,
                    minHeight: 68,
                  }}
                >
                  Ô Đội Hình #{slotIdx + 1} (Trống)
                </div>
              );
            }
            const mBt = CHARACTER_BREAKTHROUGHS[member.breakthrough];
            const mW = member.weaponInstanceId ? state.weapons[member.weaponInstanceId] : null;
            return (
              <div
                key={charId}
                onClick={() => setSelectedId(charId)}
                className={mTpl.rarity === 5 ? 'rarity-5-card' : 'rarity-4-card'}
                style={{
                  borderRadius: 6,
                  padding: '6px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                }}
              >
                <PixelHeroSprite
                  charId={charId}
                  size={52}
                  weaponId={mW?.templateId}
                  breakthrough={member.breakthrough}
                  animate={false}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <PixelElementBadge element={mTpl.element} size={13} />
                    <span className="font-pixel" style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {mTpl.name}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: mBt.color, fontWeight: 700 }}>
                    [{mBt.name}] {formatCharacterLevel(member.level, member.breakthrough, member.divineTier)}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#cbd5e1' }}>
                    {ROLES[mTpl.role].name} • {WEAPON_TYPES[mTpl.weaponType].shortName}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Roster + Right Detail & Breakthrough */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(250px, 310px) minmax(0, 1fr)',
          gap: 14,
          alignItems: 'start',
        }}
      >
        {/* Left Roster List */}
        <div
          className="pixel-panel"
          style={{
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxHeight: 740,
            overflowY: 'auto',
          }}
        >
          <div className="font-pixel" style={{ fontSize: 14, fontWeight: 700, color: '#fde047' }}>
            NHÂN VẬT SỞ HỮU ({ownedList.length} / {CHARACTER_LIST.length})
          </div>
          {ownedList.map((oc) => {
            const c = CHARACTERS[oc.templateId];
            const cBt = CHARACTER_BREAKTHROUGHS[oc.breakthrough];
            const isSel = oc.templateId === owned.templateId;
            const isInTeam = state.party.includes(oc.templateId);
            const w = oc.weaponInstanceId ? state.weapons[oc.weaponInstanceId] : null;
            return (
              <div
                key={oc.templateId}
                onClick={() => {
                  setSelectedId(oc.templateId);
                  setShowWeaponPicker(false);
                  const nextTier = Math.min(6, (oc.anhHonLevel ?? 0) + 1);
                  setSelectedAnhHonTier(nextTier);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '7px 8px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  background: isSel ? 'rgba(56, 189, 248, 0.2)' : 'rgba(10, 14, 30, 0.72)',
                  border: `2px solid ${
                    isSel ? '#38bdf8' : c.rarity === 5 ? 'rgba(250,204,21,0.55)' : 'rgba(168,85,247,0.5)'
                  }`,
                }}
              >
                <PixelHeroSprite
                  charId={c.id}
                  size={48}
                  weaponId={w?.templateId}
                  breakthrough={oc.breakthrough}
                  animate={false}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="font-pixel" style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {c.name}
                    </span>
                    <span style={{ color: c.rarity === 5 ? '#fde047' : '#d8b4fe', fontSize: 10 }}>
                      {'★'.repeat(c.rarity)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#cbd5e1' }}>
                    <PixelElementBadge element={c.element} size={12} />
                    <span>{ROLES[c.role].name}</span>
                    {isInTeam && (
                      <span style={{ color: '#4ade80', fontWeight: 700 }}>• Trong đội</span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: cBt.color, fontWeight: 700 }}>
                    {cBt.name} · {formatCharacterLevel(oc.level, oc.breakthrough, oc.divineTier)} · Ảnh Hồn {oc.anhHonLevel ?? 0}/6
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Character Detail Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            className={bt.isDivine ? 'pixel-panel-gold' : 'pixel-panel'}
            style={{ padding: 16 }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 16,
                alignItems: 'center',
              }}
            >
              {/* Animated Pixel Preview */}
              <div
                style={{
                  background: `radial-gradient(circle, ${el.color}28 0%, rgba(9,13,28,0.92) 72%)`,
                  border: `2px solid ${bt.isDivine ? '#f472b6' : el.color}`,
                  borderRadius: 8,
                  padding: 14,
                  textAlign: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <PixelHeroSprite
                    charId={tpl.id}
                    size={156}
                    weaponId={equippedWeaponTpl?.id}
                    breakthrough={owned.breakthrough}
                  />
                </div>
                <div style={{ color: tpl.rarity === 5 ? '#fde047' : '#d8b4fe', fontSize: 14, letterSpacing: 2 }}>
                  {'★'.repeat(tpl.rarity)}
                </div>
                <h2 className="font-pixel" style={{ fontSize: 22, fontWeight: 700 }}>
                  {tpl.name}
                  <span
                    style={{
                      fontSize: 12.5,
                      color: anhHonLv > 0 ? '#fde047' : '#94a3b8',
                      marginLeft: 8,
                    }}
                  >
                    Ảnh Hồn {anhHonLv}/6
                  </span>
                </h2>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 8 }}>{tpl.title}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span
                    className="badge-pill"
                    style={{ color: el.color, background: el.bgTint, borderColor: el.color }}
                  >
                    <PixelElementBadge element={tpl.element} size={13} />
                    {el.name}
                    {el.isRare ? ' (THUỘC TÍNH HIẾM)' : ''}
                  </span>
                  <span className="badge-pill" style={{ color: role.color, borderColor: role.color }}>
                    Vai Trò: {role.name} ({role.pillarName})
                  </span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    className={`pixel-btn ${inParty ? 'pixel-btn-danger' : 'pixel-btn-emerald'}`}
                    style={{ width: '100%' }}
                    onClick={() => onToggleParty(owned.templateId)}
                  >
                    {inParty ? 'Rút Khỏi Đội Hình' : '+ Đưa Vào Đội Hình'}
                  </button>
                </div>
              </div>

              {/* Core Stats + Leveling + Divine Ascension */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span
                    className="badge-pill font-pixel"
                    style={{
                      fontSize: 13,
                      color: bt.color,
                      background: bt.bgColor,
                      borderColor: bt.color,
                    }}
                  >
                    <Crown size={14} /> BẬC: {bt.name.toUpperCase()}
                  </span>
                  <span className="font-mono-num" style={{ fontSize: 13, color: '#fde047', fontWeight: 700 }}>
                    Lực Chiến: {stats.powerScore.toLocaleString()}
                  </span>
                </div>

                {/* Level Display (1 -> 250 -> 500 -> Cấp Độ Thần Minh!) */}
                <div
                  style={{
                    background: 'rgba(9, 13, 28, 0.85)',
                    border: `2px solid ${bt.isDivine ? '#ec4899' : '#2e3b6e'}`,
                    borderRadius: 6,
                    padding: 12,
                  }}
                >
                  {bt.isDivine ? (
                    <>
                      <div className="font-pixel divine-shimmer" style={{ fontSize: 21, fontWeight: 800 }}>
                        ✦ CẤP ĐỘ THẦN MINH ✦
                      </div>
                      <div style={{ fontSize: 13, color: '#f5d0fe', fontWeight: 700, marginTop: 2 }}>
                        {formatCharacterLevel(owned.level, owned.breakthrough, owned.divineTier)} (Không còn giới hạn cấp độ!)
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <button
                          className="pixel-btn pixel-btn-purple pulse-gold"
                          style={{ width: '100%' }}
                          onClick={() => onAscendDivine(owned.templateId)}
                        >
                          <Sparkles size={15} />
                          Tu Luyện Thần Lực ({divineCost.gold.toLocaleString()} Vàng + {divineCost.divineEssence} Thần Tinh)
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span className="font-pixel" style={{ fontSize: 18, fontWeight: 700, color: '#f8fafc' }}>
                          Cấp Độ: <span style={{ color: '#fde047' }}>{owned.level}</span> / {bt.maxLevel}
                        </span>
                        <span style={{ fontSize: 11, color: bt.isMythicCapUnlocked ? '#facc15' : '#94a3b8' }}>
                          {bt.isMythicCapUnlocked
                            ? '★ Đã mở giới hạn 500 (Huyền Thoại+)'
                            : 'Giới hạn Phàm Trần: 250'}
                        </span>
                      </div>
                      <div className="progress-track" style={{ marginTop: 6, height: 10 }}>
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(owned.level / bt.maxLevel) * 100}%`,
                            background: bt.isMythicCapUnlocked
                              ? 'linear-gradient(90deg, #facc15, #fb7185)'
                              : 'linear-gradient(90deg, #38bdf8, #818cf8)',
                          }}
                        />
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
                        Chi phí +1 cấp: <strong style={{ color: '#facc15' }}>{nextLvGold.toLocaleString()} Vàng</strong> &{' '}
                        <strong style={{ color: '#4ade80' }}>{owned.level > 250 ? 2 : 1} Sách EXP</strong>
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        <button
                          className="pixel-btn pixel-btn-cyan"
                          disabled={owned.level >= bt.maxLevel}
                          onClick={() => onLevelUp(owned.templateId, 1)}
                        >
                          <ArrowUpCircle size={14} /> +1 Cấp
                        </button>
                        <button
                          className="pixel-btn pixel-btn-cyan"
                          disabled={owned.level >= bt.maxLevel}
                          onClick={() => onLevelUp(owned.templateId, 10)}
                        >
                          +10 Cấp
                        </button>
                        <button
                          className="pixel-btn pixel-btn-gold"
                          disabled={owned.level >= bt.maxLevel}
                          onClick={() => onLevelUp(owned.templateId, bt.maxLevel - owned.level)}
                        >
                          Tối Đa Tầng ({bt.maxLevel})
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Stats Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 6,
                    fontSize: 12,
                  }}
                >
                  {[
                    { label: 'HP Tối Đa', value: stats.maxHp.toLocaleString(), color: '#4ade80' },
                    { label: 'Tấn Công', value: stats.atk.toLocaleString(), color: '#fb923c' },
                    { label: 'Phòng Thủ', value: stats.def.toLocaleString(), color: '#60a5fa' },
                    { label: 'Tỉ Lệ Chí Mạng', value: `${(stats.critRate * 100).toFixed(1)}%`, color: '#fde047' },
                    { label: 'ST Chí Mạng', value: `${(stats.critDmg * 100).toFixed(0)}%`, color: '#f43f5e' },
                    { label: 'Tinh Thông NT', value: `${stats.elemMastery}`, color: '#c084fc' },
                  ].map((st) => (
                    <div
                      key={st.label}
                      style={{
                        background: 'rgba(10,14,30,0.75)',
                        border: '1px solid #283563',
                        borderRadius: 5,
                        padding: '6px 8px',
                      }}
                    >
                      <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{st.label}</div>
                      <div className="font-mono-num" style={{ fontWeight: 700, color: st.color, fontSize: 14 }}>
                        {st.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Equipped Weapon Slot */}
                <div
                  style={{
                    background: 'rgba(10, 14, 30, 0.85)',
                    border: '1px solid #3b4b87',
                    borderRadius: 6,
                    padding: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {equippedWeaponTpl ? (
                      <PixelWeaponSprite weaponId={equippedWeaponTpl.id} size={46} />
                    ) : (
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          border: '1px dashed #475569',
                          borderRadius: 4,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#64748b',
                        }}
                      >
                        <Swords size={18} />
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>
                        Vũ Khí Trang Bị ({WEAPON_TYPES[tpl.weaponType].name}):
                      </div>
                      {equippedWeapon && equippedWeaponTpl ? (
                        <div className="font-pixel" style={{ fontWeight: 700, fontSize: 13.5, color: '#fde047' }}>
                          {equippedWeaponTpl.name} ({'★'.repeat(equippedWeaponTpl.rarity)}) · Lv.{equippedWeapon.level} · R{equippedWeapon.refinement}
                          <span style={{ color: '#fb923c', marginLeft: 8, fontSize: 12 }}>
                            +{getWeaponAtkAtLevel(equippedWeapon.templateId, equippedWeapon.level, equippedWeapon.refinement)} ATK
                          </span>
                        </div>
                      ) : (
                        <div style={{ fontSize: 12.5, color: '#fb7185' }}>Chưa trang bị vũ khí</div>
                      )}
                    </div>
                  </div>
                  <button
                    className="pixel-btn pixel-btn-cyan"
                    onClick={() => setShowWeaponPicker((v) => !v)}
                  >
                    Đổi Vũ Khí ({compatibleWeapons.length})
                  </button>
                </div>

                {showWeaponPicker && (
                  <div
                    style={{
                      background: '#0a0f22',
                      border: '2px solid #38bdf8',
                      borderRadius: 6,
                      padding: 10,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                      gap: 8,
                    }}
                  >
                    {compatibleWeapons.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>
                        Chưa có vũ khí loại {WEAPON_TYPES[tpl.weaponType].name} trong kho. Hãy vào Cầu Nguyện để triệu hồi!
                      </div>
                    ) : (
                      compatibleWeapons.map((cw) => {
                        const wt = WEAPONS[cw.templateId];
                        const isEq = cw.instanceId === owned.weaponInstanceId;
                        return (
                          <button
                            key={cw.instanceId}
                            onClick={() => {
                              onEquipWeapon(owned.templateId, cw.instanceId);
                              setShowWeaponPicker(false);
                            }}
                            style={{
                              textAlign: 'left',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: 7,
                              borderRadius: 5,
                              cursor: 'pointer',
                              background: isEq ? 'rgba(74, 222, 128, 0.16)' : '#141c38',
                              border: `1px solid ${isEq ? '#4ade80' : '#334155'}`,
                              color: '#f8fafc',
                            }}
                          >
                            <PixelWeaponSprite weaponId={wt.id} size={36} />
                            <div style={{ fontSize: 11.5 }}>
                              <div style={{ fontWeight: 700, color: wt.rarity === 5 ? '#fde047' : wt.rarity === 4 ? '#d8b4fe' : '#93c5fd' }}>
                                {wt.name}
                              </div>
                              <div style={{ color: '#94a3b8' }}>
                                Lv.{cw.level} · R{cw.refinement} {cw.equippedBy ? `(${CHARACTERS[cw.equippedBy]?.name})` : ''}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 12-Stage Breakthrough Progression Ladder */}
          <div className="pixel-panel" style={{ padding: 14 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                marginBottom: 10,
              }}
            >
              <div>
                <h3 className="font-pixel" style={{ fontSize: 16, color: '#fde047' }}>
                  ✦ ĐỘT PHÁ CẢNH GIỚI NHÂN VẬT (12 BẬC: THƯỜNG → HUYỀN THOẠI [LV.500] → THẦN MINH)
                </h3>
                <p style={{ fontSize: 11.5, color: '#94a3b8' }}>
                  Bậc hiện tại: <strong style={{ color: bt.color }}>{bt.name}</strong> ({bt.titleBonus})
                </p>
              </div>

              {nextBt ? (
                <button
                  className={`pixel-btn ${canBreakthrough ? 'pixel-btn-gold pulse-gold' : ''}`}
                  disabled={!canBreakthrough}
                  onClick={() => onBreakthrough(owned.templateId)}
                >
                  <Sparkles size={15} />
                  Đột Phá → {nextBt.name} ({nextBt.goldCostToReach.toLocaleString()} Vàng,{' '}
                  {nextBt.stoneCostToReach} Đá ĐP
                  {nextBt.divineEssenceCostToReach > 0
                    ? `, ${nextBt.divineEssenceCostToReach} Thần Tinh`
                    : ''}
                  )
                </button>
              ) : (
                <span className="badge-pill divine-shimmer" style={{ fontSize: 13, borderColor: '#ec4899' }}>
                  ✦ ĐÃ ĐẠT ĐỈNH CẤP THẦN MINH ✦
                </span>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: 6,
              }}
            >
              {CHARACTER_BREAKTHROUGHS.map((tier) => {
                const reached = owned.breakthrough >= tier.stage;
                const isCurrent = owned.breakthrough === tier.stage;
                return (
                  <div
                    key={tier.stage}
                    style={{
                      padding: '7px 9px',
                      borderRadius: 5,
                      background: isCurrent
                        ? tier.bgColor
                        : reached
                          ? 'rgba(30, 41, 59, 0.7)'
                          : 'rgba(9, 13, 28, 0.65)',
                      border: `1.5px solid ${
                        isCurrent ? tier.color : reached ? '#475569' : '#1e293b'
                      }`,
                      opacity: reached ? 1 : 0.65,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-pixel" style={{ fontSize: 12.5, fontWeight: 700, color: tier.color }}>
                        {tier.stage + 1}. {tier.name}
                      </span>
                      {reached && <Check size={13} style={{ color: '#4ade80' }} />}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#cbd5e1', marginTop: 2 }}>
                      {tier.isDivine
                        ? 'Cấp Độ: THẦN MINH'
                        : tier.stage === 8
                          ? `Mở khóa Lv.500 (Lv.${tier.maxLevel})`
                          : `Giới hạn Lv.${tier.maxLevel}`}
                    </div>
                    <div style={{ fontSize: 10, color: '#94a3b8' }}>
                      Hệ số: x{tier.statMultiplier}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* MỤC KỸ NĂNG (Nằm ngay PHÍA TRÊN mục Ảnh Hồn + Nâng Cấp bằng Nguyên Liệu Farm) */}
          <div className="pixel-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <h3 className="font-pixel" style={{ fontSize: 16, color: '#38bdf8' }}>
                  ⚔ KỸ NĂNG & NÂNG CẤP CHIẾN KỸ
                </h3>
                <p style={{ fontSize: 11.5, color: '#94a3b8' }}>
                  Dùng Vàng & Nguyên Liệu Kỹ Năng farm từ Phó Bản (đặc biệt ải <strong style={{ color: '#fde047' }}>Đài Cổ Thư Chiến Kỹ</strong>) để nâng cấp sức mạnh kỹ năng.
                </p>
              </div>

              {/* Material Inventory & Quick Synthesis */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
                  <BookOpen size={12} /> Cuộn Bí Kíp: <strong>{state.skillScrolls}</strong>
                </span>
                <span className="badge-pill" style={{ color: '#38bdf8', borderColor: '#0284c7' }}>
                  Ấn Ký Tinh Hoa: <strong>{state.skillEssence}</strong>
                </span>
                <span className="badge-pill" style={{ color: '#facc15', borderColor: '#ca8a04' }}>
                  Thánh Thư Vĩnh Hằng: <strong>{state.skillCodex}</strong>
                </span>
                <button
                  className="pixel-btn"
                  style={{ padding: '4px 8px', fontSize: 11 }}
                  onClick={() => onCraftSkillMaterial('essence')}
                  title="Ghép 3 Cuộn Bí Kíp + 400 Vàng -> 1 Ấn Ký Tinh Hoa"
                >
                  Ghép 3→1 Tinh Hoa
                </button>
                <button
                  className="pixel-btn"
                  style={{ padding: '4px 8px', fontSize: 11 }}
                  onClick={() => onCraftSkillMaterial('codex')}
                  title="Ghép 3 Ấn Ký Tinh Hoa + 1200 Vàng -> 1 Thánh Thư Vĩnh Hằng"
                >
                  Ghép 3→1 Thánh Thư
                </button>
              </div>
            </div>

            {/* Role Passive Pill */}
            <div
              style={{
                background: 'rgba(9, 13, 28, 0.78)',
                border: `1px solid ${role.color}`,
                borderRadius: 5,
                padding: '7px 10px',
                fontSize: 12,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <span className="badge-pill" style={{ color: role.color, borderColor: role.color }}>
                Nội Tại Vai Trò ({role.name})
              </span>
              <strong style={{ color: '#fef08a' }}>{role.passiveName}:</strong>
              <span style={{ color: '#cbd5e1' }}>{role.passiveDesc}</span>
            </div>

            {/* 3 Upgradeable Skills */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 10,
              }}
            >
              {[
                {
                  slot: 'normal' as SkillSlotId,
                  label: 'Đánh Thường [J / Click]',
                  name: tpl.normalAttackName,
                  desc: `Đòn tấn công liên hoàn 3 nhịp, nhịp 3 gắn ấn ${el.name}.`,
                  baseMult: 1.0,
                  cdText: 'Liên tục',
                  accent: '#94a3b8',
                  icon: <Swords size={13} />,
                },
                {
                  slot: 'skill' as SkillSlotId,
                  label: 'Kỹ Năng Nguyên Tố [E]',
                  name: tpl.skill.name,
                  desc: tpl.skill.description,
                  baseMult: tpl.skill.multiplier,
                  cdText: `CD ${tpl.skill.cooldown}s`,
                  accent: el.color,
                  icon: <Flame size={13} />,
                },
                {
                  slot: 'burst' as SkillSlotId,
                  label: 'Kỹ Năng Nộ [Q]',
                  name: tpl.burst.name,
                  desc: tpl.burst.description,
                  baseMult: tpl.burst.multiplier,
                  cdText: `CD ${tpl.burst.cooldown}s`,
                  accent: '#fde047',
                  icon: <Shield size={13} />,
                },
              ].map((sk) => {
                const baseLv = baseSkills[sk.slot] ?? 1;
                const effLv = effSkills[sk.slot] ?? baseLv;
                const bonusLv = effLv - baseLv;
                const isMax = baseLv >= MAX_BASE_SKILL_LEVEL;
                const cost = getSkillUpgradeCost(baseLv);
                const curScale = getSkillMultiplierScale(effLv);
                const nextScale = getSkillMultiplierScale(effLv + 1);
                const curPct = Math.round(sk.baseMult * curScale * 100);
                const nextPct = Math.round(sk.baseMult * nextScale * 100);
                const reqBt = CHARACTER_BREAKTHROUGHS[cost.requiredBreakthrough];
                const btMet = owned.breakthrough >= cost.requiredBreakthrough;
                const hasMats =
                  state.gold >= cost.gold &&
                  state.skillScrolls >= cost.scrolls &&
                  state.skillEssence >= cost.essence &&
                  state.skillCodex >= cost.codex;
                const canUpgrade = !isMax && btMet && hasMats;

                return (
                  <div
                    key={sk.slot}
                    style={{
                      background: 'rgba(9, 13, 28, 0.84)',
                      padding: 11,
                      borderRadius: 6,
                      border: `1.5px solid ${sk.accent}`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
                        <span style={{ color: sk.accent, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                          {sk.icon} {sk.label}
                        </span>
                        <span style={{ color: '#94a3b8' }}>{sk.cdText}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
                        <span className="font-pixel" style={{ fontWeight: 700, fontSize: 14.5, color: '#f8fafc' }}>
                          {sk.name}
                        </span>
                        <span className="font-mono-num" style={{ fontSize: 12.5, fontWeight: 700, color: '#fde047' }}>
                          Lv.{baseLv}
                          {bonusLv > 0 && (
                            <span style={{ color: '#38bdf8' }}> (+{bonusLv})</span>
                          )}
                        </span>
                      </div>

                      <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 4, lineHeight: 1.45 }}>
                        {sk.desc}
                      </div>

                      <div style={{ fontSize: 11.5, marginTop: 6, color: '#fb923c', fontWeight: 700 }}>
                        Uy lực: {curPct}% ATK
                        {!isMax && <span style={{ color: '#4ade80' }}> → {nextPct}% ATK</span>}
                      </div>
                    </div>

                    {isMax ? (
                      <div className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a', justifyContent: 'center' }}>
                        ✓ Đã Đạt Cấp Tối Đa (Lv.10{bonusLv > 0 ? `+${bonusLv}` : ''})
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {cost.scrolls > 0 && (
                            <span style={{ color: state.skillScrolls >= cost.scrolls ? '#4ade80' : '#fb7185' }}>
                              {cost.scrolls} Cuộn Bí Kíp
                            </span>
                          )}
                          {cost.essence > 0 && (
                            <span style={{ color: state.skillEssence >= cost.essence ? '#38bdf8' : '#fb7185' }}>
                              • {cost.essence} Tinh Hoa
                            </span>
                          )}
                          {cost.codex > 0 && (
                            <span style={{ color: state.skillCodex >= cost.codex ? '#facc15' : '#fb7185' }}>
                              • {cost.codex} Thánh Thư
                            </span>
                          )}
                          <span style={{ color: state.gold >= cost.gold ? '#facc15' : '#fb7185' }}>
                            • {cost.gold.toLocaleString()} Vàng
                          </span>
                        </div>
                        {!btMet && (
                          <div style={{ fontSize: 10.5, color: '#fb7185' }}>
                            Yêu cầu Đột Phá bậc {reqBt.name}
                          </div>
                        )}
                        <button
                          className={`pixel-btn ${canUpgrade ? 'pixel-btn-cyan' : ''}`}
                          style={{ width: '100%', padding: '6px 10px' }}
                          onClick={() => onUpgradeSkill(owned.templateId, sk.slot)}
                        >
                          <ArrowUpCircle size={14} /> Nâng Kỹ Năng (Lv.{baseLv} → Lv.{baseLv + 1})
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* MỤC ẢNH HỒN (Nằm DƯỚI mục Kỹ Năng — 6 Ô Ảnh Hồn giống Tinh Hồn trong HSR!) */}
          <div className="pixel-panel-gold" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <h3 className="font-pixel" style={{ fontSize: 16, color: '#fde047' }}>
                  ✦ ẢNH HỒN NHÂN VẬT ({anhHonLv} / 6)
                </h3>
                <p style={{ fontSize: 11.5, color: '#cbd5e1' }}>
                  Mới sở hữu nhân vật sẽ có <strong>0 Ảnh Hồn</strong>. Nhấn vào từng ô Ảnh Hồn bên dưới để xem chi tiết Buff và kích hoạt bằng Mảnh Ảnh Hồn (nhận khi roll trùng{owned.templateId === 'quaterine' ? ' hoặc vượt Cốt Truyện' : ''}).
                </p>
              </div>
              <span
                className="badge-pill font-pixel"
                style={{
                  fontSize: 12.5,
                  color: anhHonShards > 0 ? '#fde047' : '#94a3b8',
                  borderColor: anhHonShards > 0 ? '#eab308' : '#475569',
                  background: anhHonShards > 0 ? 'rgba(234,179,8,0.18)' : 'rgba(15,23,42,0.8)',
                }}
              >
                <Star size={13} /> Mảnh Ảnh Hồn · {tpl.name}: <strong style={{ marginLeft: 4 }}>{anhHonShards}</strong>
              </span>
            </div>

            {/* 6 Clickable Ảnh Hồn Slots */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))',
                gap: 8,
              }}
            >
              {anhHonList.map((node) => {
                const isUnlocked = anhHonLv >= node.tier;
                const isNextReady = anhHonLv + 1 === node.tier && anhHonShards >= 1;
                const isSelected = selectedAnhHonTier === node.tier;
                return (
                  <button
                    key={node.tier}
                    onClick={() => setSelectedAnhHonTier(node.tier)}
                    style={{
                      textAlign: 'center',
                      padding: '10px 8px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 5,
                      background: isUnlocked
                        ? 'linear-gradient(180deg, rgba(234,179,8,0.28) 0%, rgba(28,30,58,0.96) 100%)'
                        : isNextReady
                          ? 'linear-gradient(180deg, rgba(56,189,248,0.22) 0%, rgba(20,25,52,0.96) 100%)'
                          : 'rgba(10, 14, 30, 0.84)',
                      border: `2px solid ${
                        isSelected
                          ? '#ffffff'
                          : isUnlocked
                            ? '#facc15'
                            : isNextReady
                              ? '#38bdf8'
                              : '#2e3b6e'
                      }`,
                      boxShadow: isSelected ? '0 0 14px rgba(250, 204, 21, 0.45)' : undefined,
                      color: '#f8fafc',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 13,
                        background: isUnlocked
                          ? '#eab308'
                          : isNextReady
                            ? '#0284c7'
                            : '#1e293b',
                        color: isUnlocked ? '#1c1003' : '#f8fafc',
                        border: `2px solid ${isUnlocked ? '#fef08a' : '#475569'}`,
                      }}
                    >
                      {isUnlocked ? <Check size={16} /> : isNextReady ? <Sparkles size={15} /> : <Lock size={14} />}
                    </div>
                    <div className="font-pixel" style={{ fontSize: 12, fontWeight: 700, color: isUnlocked ? '#fde047' : '#e2e8f0' }}>
                      Ảnh Hồn {node.tier}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#94a3b8', lineHeight: 1.25 }}>
                      {node.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Ảnh Hồn Detail Box */}
            {activeAnhHonNode && (() => {
              const unlocked = anhHonLv >= activeAnhHonNode.tier;
              const isNext = anhHonLv + 1 === activeAnhHonNode.tier;
              const canActivate = isNext && anhHonShards >= 1;
              return (
                <div
                  style={{
                    background: 'rgba(9, 13, 28, 0.9)',
                    border: `2px solid ${unlocked ? '#facc15' : canActivate ? '#38bdf8' : '#3b4b87'}`,
                    borderRadius: 6,
                    padding: 13,
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="font-pixel" style={{ fontSize: 16, fontWeight: 700, color: '#fde047' }}>
                        Ảnh Hồn {activeAnhHonNode.tier} · {activeAnhHonNode.name}
                      </span>
                      <span
                        className="badge-pill"
                        style={{
                          color: unlocked ? '#4ade80' : canActivate ? '#38bdf8' : '#94a3b8',
                          borderColor: unlocked ? '#16a34a' : canActivate ? '#38bdf8' : '#475569',
                        }}
                      >
                        {unlocked
                          ? '✓ Đã Kích Hoạt'
                          : isNext
                            ? anhHonShards >= 1
                              ? '✦ Sẵn Sàng Kích Hoạt!'
                              : 'Cần 1 Mảnh Ảnh Hồn'
                            : `Cần mở Ảnh Hồn ${activeAnhHonNode.tier - 1} trước`}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700, marginTop: 4 }}>
                      Tóm tắt Buff: {activeAnhHonNode.shortTag}
                    </div>
                    <p style={{ fontSize: 12.5, color: '#e2e8f0', marginTop: 4, lineHeight: 1.55 }}>
                      {activeAnhHonNode.description}
                    </p>
                  </div>

                  {!unlocked && (
                    <button
                      className={`pixel-btn ${canActivate ? 'pixel-btn-gold pulse-gold' : ''}`}
                      disabled={!canActivate}
                      onClick={() => onActivateAnhHon(owned.templateId, activeAnhHonNode.tier)}
                    >
                      <Sparkles size={15} />
                      {isNext
                        ? `Kích Hoạt Ảnh Hồn ${activeAnhHonNode.tier} (1 Mảnh)`
                        : `Khóa (Mở Hồn ${anhHonLv + 1} trước)`}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
