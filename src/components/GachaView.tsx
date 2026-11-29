import React, { useEffect, useRef, useState } from 'react';
import { History, Info, Sparkles, Star, X } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { GACHA_BANNERS } from '../data/content';
import { ELEMENTS } from '../data/elements';
import { ROLES, WEAPON_TYPES } from '../data/roles';
import { WEAPONS } from '../data/weapons';
import { SINGLE_PULL_COST, TEN_PULL_COST } from '../engine/gacha';
import type { GachaBanner, GameState, PullRecord } from '../types/game';
import { PixelElementBadge, PixelHeroSprite, PixelWeaponSprite } from './PixelSprite';

interface Props {
  state: GameState;
  onPull: (banner: GachaBanner, count: 1 | 10) => PullRecord[] | null;
}

const MeteorAnimationOverlay: React.FC<{
  highestRarity: 3 | 4 | 5;
  onComplete: () => void;
}> = ({ highestRarity, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();
    const duration = 1750;

    const starColor =
      highestRarity === 5 ? '#facc15' : highestRarity === 4 ? '#c084fc' : '#38bdf8';
    const glowColor =
      highestRarity === 5 ? '#fef08a' : highestRarity === 4 ? '#e9d5ff' : '#bae6fd';

    const draw = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#050714';
      ctx.fillRect(0, 0, 640, 360);

      // Background pixel stars
      for (let i = 0; i < 65; i++) {
        const sx = (i * 89 + 17) % 640;
        const sy = (i * 53 + 11) % 360;
        ctx.fillStyle = i % 5 === 0 ? '#fde047' : '#cbd5e1';
        ctx.globalAlpha = 0.4 + 0.5 * Math.sin(elapsed * 0.008 + i);
        ctx.fillRect(sx, sy, 3, 3);
      }
      ctx.globalAlpha = 1;

      // Descending Shooting Star (Pixel Meteor!)
      const mx = 60 + t * 440;
      const my = 40 + t * 220;

      // Tail
      for (let k = 0; k < 24; k++) {
        const kt = k / 24;
        ctx.globalAlpha = (1 - kt) * 0.85;
        ctx.fillStyle = k < 6 ? '#ffffff' : k < 14 ? glowColor : starColor;
        const size = Math.max(4, Math.round((1 - kt) * (highestRarity === 5 ? 24 : 16)));
        ctx.fillRect(Math.round(mx - k * 10), Math.round(my - k * 5), size, size);
      }

      // Bright impact flash at end!
      if (t > 0.78) {
        const flash = (t - 0.78) / 0.22;
        ctx.globalAlpha = flash;
        ctx.fillStyle = highestRarity === 5 ? '#fef9c3' : glowColor;
        ctx.fillRect(0, 0, 640, 360);
      }

      ctx.globalAlpha = 1;
      if (t < 1) {
        raf = requestAnimationFrame(draw);
      } else {
        onComplete();
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [highestRarity, onComplete]);

  return (
    <div className="modal-backdrop" style={{ zIndex: 110 }} onClick={onComplete}>
      <div style={{ textAlign: 'center', maxWidth: 680, width: '100%' }}>
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          className="pixel-canvas"
          style={{
            width: '100%',
            borderRadius: 8,
            border: `3px solid ${
              highestRarity === 5 ? '#facc15' : highestRarity === 4 ? '#c084fc' : '#38bdf8'
            }`,
          }}
        />
        <div
          className="font-pixel"
          style={{ marginTop: 10, color: '#fef08a', fontSize: 14, fontWeight: 700 }}
        >
          {highestRarity === 5
            ? '✦ ÁNH SÁNG HUYỀN KIM 5 SAO GIÁNG THẾ! ✦'
            : highestRarity === 4
              ? '★ TỬ TINH 4 SAO XUẤT HIỆN! ★'
              : 'Đang triệu hồi Tinh Ấn...'}
          <span style={{ color: '#94a3b8', marginLeft: 10, fontSize: 12 }}>(Nhấn để bỏ qua)</span>
        </div>
      </div>
    </div>
  );
};

export const GachaView: React.FC<Props> = ({ state, onPull }) => {
  const [selectedBannerId, setSelectedBannerId] = useState(GACHA_BANNERS[0].id);
  const [pendingResults, setPendingResults] = useState<PullRecord[] | null>(null);
  const [animatingRarity, setAnimatingRarity] = useState<3 | 4 | 5 | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showRates, setShowRates] = useState(false);

  const banner =
    GACHA_BANNERS.find((b) => b.id === selectedBannerId) ?? GACHA_BANNERS[0];
  const pity = state.pity[banner.kind];
  const hardPity = banner.kind === 'weapon_event' ? 80 : 90;

  const handleSummon = (count: 1 | 10) => {
    const res = onPull(banner, count);
    if (!res) return;
    const highest = Math.max(...res.map((r) => r.rarity)) as 3 | 4 | 5;
    setPendingResults(res);
    setAnimatingRarity(highest);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Banner Selector Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {GACHA_BANNERS.map((b) => {
          const active = b.id === banner.id;
          return (
            <button
              key={b.id}
              onClick={() => setSelectedBannerId(b.id)}
              className="pixel-btn"
              style={{
                borderColor: active ? b.accentColor : '#2e3b6e',
                background: active
                  ? `linear-gradient(180deg, ${b.accentColor}44 0%, #151b36 100%)`
                  : undefined,
              }}
            >
              <Sparkles size={14} style={{ color: b.accentColor }} />
              {b.name}
            </button>
          );
        })}
      </div>

      {/* Main Genshin-Style Banner Showcase */}
      <div
        className="pixel-panel-gold"
        style={{
          padding: 20,
          borderColor: banner.accentColor,
          background: `radial-gradient(circle at 82% 24%, ${banner.accentColor}2e 0%, rgba(15, 20, 42, 0.98) 58%, #0a0e1f 100%)`,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 18,
          alignItems: 'center',
        }}
      >
        {/* Left Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              className="badge-pill font-pixel"
              style={{
                background: `${banner.accentColor}30`,
                color: banner.accentColor,
                borderColor: banner.accentColor,
              }}
            >
              {banner.kind === 'character_event'
                ? 'BANNER NHÂN VẬT GIỚI HẠN'
                : banner.kind === 'weapon_event'
                  ? 'BANNER VŨ KHÍ THẦN BINH'
                  : 'BANNER VĨNH VIỄN'}
            </span>
            <span className="badge-pill" style={{ color: '#fde047', borderColor: '#ca8a04' }}>
              Pity 5★: {pity.pity5} / {hardPity}
            </span>
            <span className="badge-pill" style={{ color: '#d8b4fe', borderColor: '#7c3aed' }}>
              Pity 4★: {pity.pity4} / 10
            </span>
            {banner.kind !== 'standard' && (
              <span
                className="badge-pill"
                style={{
                  color: pity.guaranteedFeatured5 ? '#4ade80' : '#94a3b8',
                  borderColor: pity.guaranteedFeatured5 ? '#16a34a' : '#475569',
                }}
              >
                {pity.guaranteedFeatured5 ? '★ ĐANG CÓ BẢO HIỂM 100%!' : 'Lượt 5★ tới: 50/50'}
              </span>
            )}
          </div>

          <div>
            <h2
              className="font-pixel"
              style={{ fontSize: 28, color: '#fef08a', lineHeight: 1.15 }}
            >
              {banner.name}
            </h2>
            <div style={{ color: banner.accentColor, fontWeight: 700, fontSize: 13, marginTop: 3 }}>
              {banner.subtitle}
            </div>
            <p style={{ color: '#cbd5e1', fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>
              {banner.description}
            </p>
          </div>

          {/* Featured 4* Preview */}
          <div>
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 6, fontWeight: 700 }}>
              Tăng tỉ lệ 4★ nổi bật:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {banner.featured4StarIds.map((id) => {
                const c = CHARACTERS[id];
                const w = WEAPONS[id];
                return (
                  <span
                    key={id}
                    className="badge-pill"
                    style={{
                      background: 'rgba(126, 34, 206, 0.25)',
                      color: '#e9d5ff',
                      borderColor: '#a855f7',
                    }}
                  >
                    {c && <PixelElementBadge element={c.element} size={12} />}
                    ★★★★ {c ? `${c.name} (${ROLES[c.role].name})` : w?.name}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Summon Action Buttons (1600 Tinh Ấn x10 & 160 Tinh Ấn x1) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
            <button
              className="pixel-btn pixel-btn-cyan"
              style={{ padding: '12px 18px', fontSize: 14 }}
              onClick={() => handleSummon(1)}
            >
              <Sparkles size={16} />
              Cầu Nguyện x1 ({SINGLE_PULL_COST} Tinh Ấn)
            </button>
            <button
              className="pixel-btn pixel-btn-gold pulse-gold"
              style={{ padding: '12px 22px', fontSize: 15 }}
              onClick={() => handleSummon(10)}
            >
              <Star size={17} />
              Cầu Nguyện x10 ({TEN_PULL_COST} Tinh Ấn)
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="pixel-btn" onClick={() => setShowHistory(true)}>
              <History size={14} /> Lịch Sử ({state.pullHistory.length})
            </button>
            <button className="pixel-btn" onClick={() => setShowRates(true)}>
              <Info size={14} /> Tỉ Lệ & Quy Tắc Pity
            </button>
          </div>
        </div>

        {/* Right Spotlight Pixel Art Showcase */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          {banner.featured5StarIds.slice(0, 3).map((id) => {
            const char = CHARACTERS[id];
            const weap = WEAPONS[id];
            if (char) {
              const el = ELEMENTS[char.element];
              return (
                <div
                  key={id}
                  className="rarity-5-card"
                  style={{
                    borderRadius: 8,
                    padding: 14,
                    width: banner.featured5StarIds.length === 1 ? 250 : 175,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <PixelHeroSprite
                      charId={char.id}
                      size={banner.featured5StarIds.length === 1 ? 148 : 110}
                      breakthrough={8}
                    />
                  </div>
                  <div style={{ color: '#fde047', fontSize: 12, letterSpacing: 2 }}>★★★★★</div>
                  <div className="font-pixel" style={{ fontSize: 18, fontWeight: 700 }}>
                    {char.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#cbd5e1', marginBottom: 6 }}>
                    {char.title}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <span
                      className="badge-pill"
                      style={{ color: el.color, background: el.bgTint, borderColor: el.color }}
                    >
                      <PixelElementBadge element={char.element} size={12} />
                      {el.name}
                      {el.isRare ? ' ★HIẾM' : ''}
                    </span>
                    <span className="badge-pill" style={{ color: ROLES[char.role].color }}>
                      {ROLES[char.role].name} • {WEAPON_TYPES[char.weaponType].shortName}
                    </span>
                  </div>
                </div>
              );
            }
            if (weap) {
              return (
                <div
                  key={id}
                  className="rarity-5-card"
                  style={{ borderRadius: 8, padding: 14, width: 168, textAlign: 'center' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                    <PixelWeaponSprite weaponId={weap.id} size={86} />
                  </div>
                  <div style={{ color: '#fde047', fontSize: 11 }}>★★★★★</div>
                  <div className="font-pixel" style={{ fontSize: 13.5, fontWeight: 700 }}>
                    {weap.name}
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
                    {WEAPON_TYPES[weap.weaponType].name}
                  </div>
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>

      {/* Shooting Star Animation */}
      {animatingRarity !== null && (
        <MeteorAnimationOverlay
          highestRarity={animatingRarity}
          onComplete={() => setAnimatingRarity(null)}
        />
      )}

      {/* Pull Result Cards Modal */}
      {pendingResults && animatingRarity === null && (
        <div className="modal-backdrop" style={{ zIndex: 105 }}>
          <div
            className="pixel-panel-gold"
            style={{
              width: '100%',
              maxWidth: 940,
              padding: 18,
              maxHeight: '92vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h3 className="font-pixel" style={{ fontSize: 20, color: '#fde047' }}>
                ✦ KẾT QUẢ CẦU NGUYỆN TINH ẤN ({pendingResults.length} LẦN)
              </h3>
              <button className="pixel-btn pixel-btn-gold" onClick={() => setPendingResults(null)}>
                Xác Nhận
              </button>
            </div>

            <div
              className="grid-cards"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(158px, 1fr))' }}
            >
              {pendingResults.map((rec) => {
                const char = rec.itemType === 'character' ? CHARACTERS[rec.itemId] : null;
                const weap = rec.itemType === 'weapon' ? WEAPONS[rec.itemId] : null;
                const cardCls =
                  rec.rarity === 5
                    ? 'rarity-5-card'
                    : rec.rarity === 4
                      ? 'rarity-4-card'
                      : 'rarity-3-card';
                return (
                  <div
                    key={rec.id}
                    className={cardCls}
                    style={{
                      borderRadius: 6,
                      padding: 10,
                      textAlign: 'center',
                      position: 'relative',
                    }}
                  >
                    {rec.isNew && (
                      <span
                        className="badge-pill"
                        style={{
                          position: 'absolute',
                          top: 6,
                          left: 6,
                          background: '#ef4444',
                          color: '#ffffff',
                          fontSize: 10,
                        }}
                      >
                        MỚI!
                      </span>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'center', minHeight: 80, alignItems: 'center' }}>
                      {char ? (
                        <PixelHeroSprite charId={char.id} size={78} animate={false} />
                      ) : weap ? (
                        <PixelWeaponSprite weaponId={weap.id} size={62} />
                      ) : null}
                    </div>
                    <div
                      style={{
                        color:
                          rec.rarity === 5
                            ? '#fde047'
                            : rec.rarity === 4
                              ? '#d8b4fe'
                              : '#7dd3fc',
                        fontSize: 11,
                      }}
                    >
                      {'★'.repeat(rec.rarity)}
                    </div>
                    <div className="font-pixel" style={{ fontWeight: 700, fontSize: 13 }}>
                      {rec.itemName}
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
                      {char
                        ? `${ELEMENTS[char.element].name} • ${ROLES[char.role].name}`
                        : weap
                          ? `Vũ khí: ${WEAPON_TYPES[weap.weaponType].name}`
                          : ''}
                    </div>
                    <div style={{ fontSize: 10, color: '#facc15', marginTop: 4 }}>
                      {!rec.isNew && rec.itemType === 'character'
                        ? '+1 Mảnh Ảnh Hồn • '
                        : ''}
                      +{rec.stardustGained} Tinh Huy
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistory && (
        <div className="modal-backdrop" onClick={() => setShowHistory(false)}>
          <div
            className="pixel-panel"
            style={{ width: '100%', maxWidth: 680, padding: 18, maxHeight: '85vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 className="font-pixel" style={{ color: '#fde047' }}>
                LỊCH SỬ CẦU NGUYỆN (120 LƯỢT GẦN NHẤT)
              </h3>
              <button className="pixel-btn" onClick={() => setShowHistory(false)}>
                <X size={15} />
              </button>
            </div>
            {state.pullHistory.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Chưa có lịch sử cầu nguyện nào.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr style={{ color: '#94a3b8', borderBottom: '1px solid #2e3b6e', textAlign: 'left' }}>
                    <th style={{ padding: '6px 4px' }}>Tên</th>
                    <th style={{ padding: '6px 4px' }}>Loại</th>
                    <th style={{ padding: '6px 4px' }}>Hiếm</th>
                    <th style={{ padding: '6px 4px' }}>Banner</th>
                  </tr>
                </thead>
                <tbody>
                  {state.pullHistory.map((h) => (
                    <tr key={h.id} style={{ borderBottom: '1px solid rgba(46,59,110,0.4)' }}>
                      <td
                        style={{
                          padding: '6px 4px',
                          fontWeight: 700,
                          color:
                            h.rarity === 5 ? '#fde047' : h.rarity === 4 ? '#c084fc' : '#94a3b8',
                        }}
                      >
                        {h.itemName} {h.isFeatured ? '(UP!)' : ''}
                      </td>
                      <td style={{ padding: '6px 4px', color: '#cbd5e1' }}>
                        {h.itemType === 'character' ? 'Nhân vật' : 'Vũ khí'}
                      </td>
                      <td style={{ padding: '6px 4px', color: '#fde047' }}>
                        {h.rarity}★
                      </td>
                      <td style={{ padding: '6px 4px', color: '#94a3b8' }}>{h.bannerName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Rates Modal */}
      {showRates && (
        <div className="modal-backdrop" onClick={() => setShowRates(false)}>
          <div
            className="pixel-panel"
            style={{ width: '100%', maxWidth: 560, padding: 18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 className="font-pixel" style={{ color: '#fde047' }}>
                QUY TẮC CẦU NGUYỆN CHUẨN GENSHIN
              </h3>
              <button className="pixel-btn" onClick={() => setShowRates(false)}>
                <X size={15} />
              </button>
            </div>
            <ul style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.7, paddingLeft: 18 }}>
              <li>Chi phí: <strong>160 Tinh Ấn / 1 lần</strong> hoặc <strong>1600 Tinh Ấn / 10 lần</strong>.</li>
              <li><strong>5★ Nhân vật</strong>: Tỉ lệ cơ bản 0.6%, tăng mạnh từ lượt 74 (Soft Pity), <strong>100% chắc chắn tại lượt 90</strong>.</li>
              <li><strong>Cơ chế 50/50</strong>: Khi nhận 5★ ở Banner Giới Hạn có 50% nhận nhân vật UP. Nếu lệch rate, nhân vật 5★ tiếp theo <strong>100% chắc chắn là nhân vật Banner</strong>!</li>
              <li><strong>5★ Vũ khí</strong>: Bảo hiểm chắc chắn tại lượt 80 (Soft Pity từ lượt 63).</li>
              <li><strong>4★ Bảo hiểm</strong>: Mỗi 10 lượt chắc chắn tối thiểu 1 vật phẩm 4★ trở lên.</li>
              <li>Trùng nhân vật sẽ nhận <strong>+1 Mảnh Ảnh Hồn (tối đa 6 Ảnh Hồn/nhân vật, giống Tinh Hồn trong HSR)</strong> để kích hoạt buff mạnh mẽ trong mục Ảnh Hồn, kèm Tinh Huy!</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
