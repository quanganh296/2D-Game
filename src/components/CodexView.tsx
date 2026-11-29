import React, { useState } from 'react';
import { Crown, Flame, Shield, Skull } from 'lucide-react';
import { ELEMENT_LIST } from '../data/elements';
import { CHARACTER_BREAKTHROUGHS, MONSTER_RANKS } from '../data/ranks';
import { PILLAR_SYNERGIES, ROLE_LIST, WEAPON_TYPE_LIST } from '../data/roles';
import { PixelElementBadge } from './PixelSprite';

export const CodexView: React.FC = () => {
  const [section, setSection] = useState<'elements' | 'roles' | 'monsters' | 'breakthroughs'>(
    'elements'
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="pixel-panel" style={{ padding: '12px 16px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          className={`pixel-btn ${section === 'elements' ? 'pixel-btn-gold' : ''}`}
          onClick={() => setSection('elements')}
        >
          <Flame size={15} /> 11 Nguyên Tố & Phản Ứng
        </button>
        <button
          className={`pixel-btn ${section === 'roles' ? 'pixel-btn-cyan' : ''}`}
          onClick={() => setSection('roles')}
        >
          <Shield size={15} /> 12 Vai Trò & Vũ Khí
        </button>
        <button
          className={`pixel-btn ${section === 'monsters' ? 'pixel-btn-danger' : ''}`}
          onClick={() => setSection('monsters')}
        >
          <Skull size={15} /> 14 Cấp Bậc Quái
        </button>
        <button
          className={`pixel-btn ${section === 'breakthroughs' ? 'pixel-btn-purple' : ''}`}
          onClick={() => setSection('breakthroughs')}
        >
          <Crown size={15} /> 12 Bậc Đột Phá (1→250→500→Thần Minh)
        </button>
      </div>

      {section === 'elements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="pixel-panel" style={{ padding: 14 }}>
            <h3 className="font-pixel" style={{ color: '#fde047', fontSize: 17, marginBottom: 10 }}>
              THẬP NHẤT NGUYÊN TỐ (9 Nguyên Tố Cơ Bản + 2 Thuộc Tính Hiếm: Ánh Sáng & Bóng Tối)
            </h3>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {ELEMENT_LIST.map((el) => (
                <div
                  key={el.id}
                  style={{
                    background: el.bgTint,
                    border: `2px solid ${el.color}`,
                    borderRadius: 6,
                    padding: 11,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <PixelElementBadge element={el.id} size={22} />
                      <span className="font-pixel" style={{ fontSize: 16, fontWeight: 700, color: el.color }}>
                        {el.name}
                      </span>
                    </div>
                    {el.isRare && (
                      <span className="badge-pill" style={{ background: '#ca8a04', color: '#fff' }}>
                        THUỘC TÍNH HIẾM
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: '#e2e8f0', marginTop: 6 }}>{el.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pixel-panel" style={{ padding: 14 }}>
            <h3 className="font-pixel" style={{ color: '#38bdf8', fontSize: 16, marginBottom: 8 }}>
              PHẢN ỨNG NGUYÊN TỐ NỔI BẬT TRONG CHIẾN ĐẤU
            </h3>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', fontSize: 12 }}>
              {[
                ['Ánh Sáng + Bóng Tối', 'NHẬT THỰC HỦY DIỆT (x2.8)', '#f472b6', 'Vụ nổ hư không diện rộng mạnh nhất game!'],
                ['Hỏa + Thủy', 'BỐC HƠI (x2.0)', '#fb923c', 'Nhân đôi sát thương đòn kích hoạt.'],
                ['Hỏa + Băng', 'TAN CHẢY (x2.0)', '#fdba74', 'Nhân đôi sát thương băng hỏa.'],
                ['Thủy + Băng', 'ĐÓNG BĂNG (x1.45)', '#67e8f9', 'Đóng băng bất động kẻ địch trong 1.9 giây.'],
                ['Kim + Lôi', 'DẪN ĐIỆN TỪ TRƯỜNG (x1.9)', '#e2e8f0', 'Sét lan xuyên giáp cực mạnh.'],
                ['Hỏa + Kim', 'LÒ RÈN NÓNG CHẢY (x1.85)', '#fbbf24', 'Nung chảy giáp tinh kim.'],
                ['Thủy + Thảo / Mộc', 'SUM SUÊ (x1.8)', '#a3e635', 'Nổ hạt nhân nguyên tố diện rộng.'],
                ['Hỏa + Thảo / Mộc', 'THIÊU ĐỐT (x1.75)', '#ea580c', 'Lửa cháy lan cực mạnh.'],
                ['Phong + Nguyên Tố', 'KHUẾCH TÁN (x1.55)', '#2dd4bf', 'Lan tỏa sát thương nguyên tố sang quái bên cạnh.'],
                ['Nham + Nguyên Tố', 'KẾT TINH (x1.45)', '#facc15', 'Tạo Khiên Nham bảo vệ nhân vật.'],
              ].map(([combo, name, color, desc]) => (
                <div
                  key={name}
                  style={{
                    background: 'rgba(9, 13, 28, 0.85)',
                    border: `1px solid ${color}`,
                    borderRadius: 5,
                    padding: 9,
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: 11 }}>{combo}</div>
                  <div className="font-pixel" style={{ color, fontWeight: 700, fontSize: 14 }}>
                    {name}
                  </div>
                  <div style={{ color: '#cbd5e1', marginTop: 3 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'roles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="pixel-panel" style={{ padding: 14 }}>
            <h3 className="font-pixel" style={{ color: '#fde047', fontSize: 17, marginBottom: 8 }}>
              HỆ THỐNG 12 VAI TRÒ & 4 NHÓM CỘNG HƯỞNG CHIẾN THUẬT
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {Object.values(PILLAR_SYNERGIES).map((p) => (
                <span key={p.pillar} className="badge-pill" style={{ color: p.color, borderColor: p.color }}>
                  ★ {p.name}: {p.effect}
                </span>
              ))}
            </div>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {ROLE_LIST.map((r) => (
                <div
                  key={r.id}
                  style={{
                    background: 'rgba(10, 14, 30, 0.85)',
                    border: `1.5px solid ${r.color}`,
                    borderRadius: 6,
                    padding: 11,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-pixel" style={{ fontSize: 15, fontWeight: 700, color: r.color }}>
                      {r.name}
                    </span>
                    <span className="badge-pill" style={{ color: '#cbd5e1' }}>
                      Nhóm: {r.pillarName}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#fde047', marginTop: 4, fontWeight: 700 }}>
                    Nội tại: {r.passiveName}
                  </div>
                  <p style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 3 }}>{r.passiveDesc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pixel-panel" style={{ padding: 14 }}>
            <h3 className="font-pixel" style={{ color: '#38bdf8', fontSize: 16, marginBottom: 8 }}>
              12 LOẠI VŨ KHÍ TRONG GAME
            </h3>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
              {WEAPON_TYPE_LIST.map((w) => (
                <div
                  key={w.id}
                  style={{
                    background: 'rgba(9,13,28,0.8)',
                    border: '1px solid #334155',
                    borderRadius: 5,
                    padding: 9,
                  }}
                >
                  <div className="font-pixel" style={{ fontWeight: 700, color: '#fde047' }}>
                    {w.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 3 }}>{w.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'monsters' && (
        <div className="pixel-panel" style={{ padding: 14 }}>
          <h3 className="font-pixel" style={{ color: '#fb7185', fontSize: 17, marginBottom: 10 }}>
            14 CẤP BẬC QUÁI VẬT: NĂNG → THƯỜNG → ... → ĐẾ → THẦN
          </h3>
          <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {MONSTER_RANKS.map((r) => (
              <div
                key={r.index}
                style={{
                  background: 'rgba(10, 14, 30, 0.85)',
                  border: `2px solid ${r.borderColor}`,
                  borderRadius: 6,
                  padding: 11,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-pixel" style={{ fontSize: 15, fontWeight: 700, color: r.color }}>
                    Bậc {r.index + 1}: {r.name}
                  </span>
                  <span className="font-mono-num" style={{ fontSize: 11, color: '#fde047' }}>
                    HP x{r.hpMult} • ATK x{r.atkMult}
                  </span>
                </div>
                <p style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 5 }}>{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'breakthroughs' && (
        <div className="pixel-panel" style={{ padding: 14 }}>
          <h3 className="font-pixel" style={{ color: '#fde047', fontSize: 17, marginBottom: 10 }}>
            12 BẬC ĐỘT PHÁ NHÂN VẬT: CẤP 1→250 • HUYỀN THOẠI MỞ 500 • THẦN → CẤP ĐỘ THẦN MINH
          </h3>
          <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {CHARACTER_BREAKTHROUGHS.map((bt) => (
              <div
                key={bt.stage}
                style={{
                  background: bt.bgColor,
                  border: `2px solid ${bt.color}`,
                  borderRadius: 6,
                  padding: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-pixel" style={{ fontSize: 16, fontWeight: 700, color: bt.color }}>
                    Bậc {bt.stage + 1}: {bt.name}
                  </span>
                  <span className="font-mono-num" style={{ fontSize: 12, color: '#ffffff', fontWeight: 700 }}>
                    x{bt.statMultiplier}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#fef08a', fontWeight: 700, marginTop: 4 }}>
                  {bt.isDivine ? '✦ CẤP ĐỘ THẦN MINH (Không còn cấp độ)' : `Giới hạn cấp: Lv.${bt.maxLevel}`}
                </div>
                <div style={{ fontSize: 11.5, color: '#e2e8f0', marginTop: 3 }}>{bt.titleBonus}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

