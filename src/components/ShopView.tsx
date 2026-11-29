import React from 'react';
import { Coins, CreditCard, Gem, Moon, ShoppingBag, Sparkles } from 'lucide-react';
import { TOP_UP_PACKS } from '../data/content';
import type { GameState } from '../types/game';

interface Props {
  state: GameState;
  onPurchaseTopUp: (packId: string) => void;
  onBuyMonthlyPass: () => void;
  onClaimMonthlyDaily: () => void;
  onBuyGoldItem: (item: 'exp10' | 'stones10' | 'divine5' | 'exp50' | 'stones40') => void;
  onExchangeTinhHuy: (kind: 'tinhAn160' | 'tinhAn1600' | 'divine10') => void;
}

export const ShopView: React.FC<Props> = ({
  state,
  onPurchaseTopUp,
  onBuyMonthlyPass,
  onClaimMonthlyDaily,
  onBuyGoldItem,
  onExchangeTinhHuy,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Simulated Top-Up Store (Nạp Tinh Ấn x2 Lần Đầu + Chúc Phúc Tinh Nguyệt) */}
      <div className="pixel-panel-gold" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div>
            <h2 className="font-pixel" style={{ fontSize: 20, color: '#fde047', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={20} /> CỬA HÀNG NẠP TINH ẤN (MÔ PHỎNG MIỄN PHÍ — X2 LẦN ĐẦU)
            </h2>
            <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
              Hệ thống nạp tiền mô phỏng trong game (hoàn toàn miễn phí, không dùng tiền thật) với ưu đãi{' '}
              <strong style={{ color: '#fde047' }}>Nhân Đôi Tinh Ấn Lần Đầu</strong> chuẩn Genshin Impact!
            </p>
          </div>
        </div>

        {/* Monthly Pass */}
        <div
          style={{
            background: 'linear-gradient(90deg, rgba(88, 28, 135, 0.45), rgba(30, 58, 138, 0.45))',
            border: '2px solid #c084fc',
            borderRadius: 6,
            padding: 14,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Moon size={30} style={{ color: '#fef08a' }} />
            <div>
              <div className="font-pixel" style={{ fontSize: 16, fontWeight: 700, color: '#fef08a' }}>
                CHÚC PHÚC TINH NGUYỆT (Thẻ Tháng 30 Ngày)
              </div>
              <div style={{ fontSize: 12, color: '#e2e8f0' }}>
                Nhận ngay <strong>+480 Tinh Ấn</strong> khi kích hoạt và nhận{' '}
                <strong style={{ color: '#38bdf8' }}>+320 Tinh Ấn</strong> mỗi ngày! (Còn lại:{' '}
                <strong style={{ color: '#4ade80' }}>{state.monthlyPassDaysLeft} ngày</strong>)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {state.monthlyPassDaysLeft > 0 && (
              <button
                className={`pixel-btn ${!state.monthlyPassClaimedToday ? 'pixel-btn-gold pulse-gold' : ''}`}
                disabled={state.monthlyPassClaimedToday}
                onClick={onClaimMonthlyDaily}
              >
                {state.monthlyPassClaimedToday ? 'Đã Nhận Hôm Nay' : 'Nhận +320 Tinh Ấn Hôm Nay'}
              </button>
            )}
            <button className="pixel-btn pixel-btn-purple" onClick={onBuyMonthlyPass}>
              Kích Hoạt / Gia Hạn (109.000đ Mô phỏng)
            </button>
          </div>
        </div>

        {/* Top-up Packs Grid */}
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {TOP_UP_PACKS.map((pack) => {
            const isFirst = !state.purchasedTopUpFirstTime.includes(pack.id);
            const bonus = isFirst ? pack.firstTimeBonus : pack.regularBonus;
            return (
              <div
                key={pack.id}
                className="pixel-panel"
                style={{
                  padding: 14,
                  borderColor: pack.color,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                  position: 'relative',
                }}
              >
                {isFirst ? (
                  <span
                    className="badge-pill"
                    style={{
                      position: 'absolute',
                      top: -10,
                      right: 8,
                      background: '#ef4444',
                      color: '#ffffff',
                      borderColor: '#fecaca',
                    }}
                  >
                    ★ x2 LẦN ĐẦU!
                  </span>
                ) : pack.badge ? (
                  <span
                    className="badge-pill"
                    style={{
                      position: 'absolute',
                      top: -10,
                      right: 8,
                      background: '#ca8a04',
                      color: '#fff',
                    }}
                  >
                    {pack.badge}
                  </span>
                ) : null}

                <div>
                  <div className="font-pixel" style={{ fontWeight: 700, fontSize: 14, color: pack.color }}>
                    {pack.name}
                  </div>
                  <div className="font-mono-num" style={{ fontSize: 22, fontWeight: 800, color: '#38bdf8', marginTop: 6 }}>
                    {pack.tinhAn.toLocaleString()} <span style={{ fontSize: 12 }}>Tinh Ấn</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#fde047', marginTop: 3 }}>
                    + Tặng thêm <strong>{bonus.toLocaleString()}</strong> Tinh Ấn
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                    Tổng nhận: <strong style={{ color: '#ffffff' }}>{(pack.tinhAn + bonus).toLocaleString()} Tinh Ấn</strong>
                  </div>
                </div>

                <button
                  className="pixel-btn pixel-btn-gold"
                  style={{ width: '100%' }}
                  onClick={() => onPurchaseTopUp(pack.id)}
                >
                  <Sparkles size={14} /> {pack.displayPriceVnd}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gold Shop (Dùng đồng tiền Vàng trong game!) */}
      <div className="pixel-panel" style={{ padding: 16 }}>
        <h3 className="font-pixel" style={{ fontSize: 18, color: '#facc15', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <ShoppingBag size={18} /> TIỆM TÀI NGUYÊN (MUA BẰNG VÀNG)
        </h3>
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {[
            { id: 'exp10' as const, name: '10 Sách Kinh Nghiệm', desc: 'Tăng cấp nhân vật từ 1 → 500.', cost: 2000, color: '#4ade80' },
            { id: 'exp50' as const, name: '50 Sách Kinh Nghiệm', desc: 'Gói ưu đãi tiết kiệm 10% Vàng.', cost: 9000, color: '#4ade80' },
            { id: 'stones10' as const, name: '10 Đá Đột Phá', desc: 'Đột phá Thường → Vương Quyền → Thần.', cost: 3500, color: '#c084fc' },
            { id: 'stones40' as const, name: '40 Đá Đột Phá', desc: 'Gói lớn đột phá nhiều tầng liên tiếp.', cost: 12500, color: '#c084fc' },
            { id: 'divine5' as const, name: '5 Thần Tinh Hiếm', desc: 'Dùng cho Huyền Thoại, Thánh, Đế & Thần Minh!', cost: 25000, color: '#f472b6' },
          ].map((item) => (
            <div
              key={item.id}
              style={{
                background: 'rgba(10, 14, 30, 0.85)',
                border: '1.5px solid #2e3b6e',
                borderRadius: 6,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div className="font-pixel" style={{ fontWeight: 700, fontSize: 14.5, color: item.color }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 4 }}>{item.desc}</div>
              </div>
              <button
                className="pixel-btn pixel-btn-cyan"
                style={{ width: '100%' }}
                onClick={() => onBuyGoldItem(item.id)}
              >
                <Coins size={14} style={{ color: '#facc15' }} /> {item.cost.toLocaleString()} Vàng
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tinh Huy Exchange */}
      <div className="pixel-panel" style={{ padding: 16 }}>
        <h3 className="font-pixel" style={{ fontSize: 18, color: '#e879f9', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Gem size={18} /> ĐỔI TINH HUY (NHẬN TỪ CẦU NGUYỆN) — Hiện có: {state.tinhHuy} Tinh Huy
        </h3>
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
          {[
            { id: 'tinhAn160' as const, name: '160 Tinh Ấn (x1 Roll)', cost: 5, color: '#38bdf8' },
            { id: 'tinhAn1600' as const, name: '1600 Tinh Ấn (x10 Roll Ưu Đãi)', cost: 45, color: '#facc15' },
            { id: 'divine10' as const, name: '10 Thần Tinh Thần Minh', cost: 20, color: '#f472b6' },
          ].map((ex) => (
            <div
              key={ex.id}
              style={{
                background: 'rgba(10, 14, 30, 0.85)',
                border: '1.5px solid #6b21a8',
                borderRadius: 6,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div className="font-pixel" style={{ fontWeight: 700, fontSize: 14, color: ex.color }}>
                {ex.name}
              </div>
              <button
                className="pixel-btn pixel-btn-purple"
                onClick={() => onExchangeTinhHuy(ex.id)}
              >
                Đổi ({ex.cost} Tinh Huy)
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
