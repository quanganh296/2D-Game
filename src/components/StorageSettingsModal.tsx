import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FolderCog,
  FolderOpen,
  HardDrive,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type { DesktopStorageConfig } from '../types/desktop';

interface Props {
  config: DesktopStorageConfig;
  isFirstLaunch: boolean;
  onPickFolder: () => Promise<string | null>;
  onApplyDir: (dir: string) => Promise<DesktopStorageConfig | null>;
  onOpenFolder: () => void;
  onRelaunch: () => void;
  onClose?: () => void;
}

export const StorageSettingsModal: React.FC<Props> = ({
  config,
  isFirstLaunch,
  onPickFolder,
  onApplyDir,
  onOpenFolder,
  onRelaunch,
  onClose,
}) => {
  const [draftDir, setDraftDir] = useState<string>(config.dataDir || config.defaultDataDir);
  const [saving, setSaving] = useState(false);
  const [appliedConfig, setAppliedConfig] = useState<DesktopStorageConfig | null>(null);

  const isCDrive = /^c:/i.test(draftDir.trim());
  const isDefault = draftDir.trim().toLowerCase() === config.defaultDataDir.trim().toLowerCase();

  const handleBrowse = async () => {
    const picked = await onPickFolder();
    if (picked) {
      setDraftDir(picked);
      setAppliedConfig(null);
    }
  };

  const handleConfirm = async () => {
    setSaving(true);
    try {
      const updated = await onApplyDir(draftDir);
      if (updated) {
        if (updated.needsRestartForRuntime) {
          setAppliedConfig(updated);
        } else {
          onClose?.();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 140 }}>
      <div
        className="pixel-panel-gold"
        style={{
          width: '100%',
          maxWidth: 620,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FolderCog size={24} style={{ color: '#fde047' }} />
          <div>
            <h2 className="font-pixel" style={{ fontSize: 19, color: '#fef08a' }}>
              {isFirstLaunch
                ? 'CHỌN THƯ MỤC LƯU DỮ LIỆU GAME (LẦN ĐẦU KHỞI CHẠY)'
                : 'CÀI ĐẶT THƯ MỤC LƯU DỮ LIỆU & FILE PHÁT SINH'}
            </h2>
            <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
              Mọi file phát sinh của game (file lưu <code>save.json</code>, bản sao lưu, bộ nhớ đệm)
              sẽ được đặt gọn tại thư mục bạn chọn — <strong>KHÔNG lưu vào ổ C</strong>.
            </p>
          </div>
        </div>

        {/* Game Root Directory */}
        <div
          style={{
            background: 'rgba(9, 13, 28, 0.85)',
            border: '1px solid #2e3b6e',
            borderRadius: 6,
            padding: '10px 12px',
            fontSize: 12,
          }}
        >
          <div style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6 }}>
            <HardDrive size={13} /> Thư mục chứa game hiện tại:
          </div>
          <div className="font-mono-num" style={{ color: '#e2e8f0', marginTop: 3, wordBreak: 'break-all' }}>
            {config.gameRootDir}
          </div>
        </div>

        {/* Selected Data Directory */}
        <div
          style={{
            background: 'rgba(9, 13, 28, 0.92)',
            border: `2px solid ${isCDrive ? '#f59e0b' : '#38bdf8'}`,
            borderRadius: 6,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#7dd3fc' }}>
              Đường dẫn lưu file phát sinh & dữ liệu game:
            </span>
            {isDefault && (
              <span className="badge-pill" style={{ color: '#4ade80', borderColor: '#16a34a' }}>
                ✓ Mặc định (Nơi chứa game)
              </span>
            )}
          </div>

          <input
            type="text"
            value={draftDir}
            onChange={(e) => {
              setDraftDir(e.target.value);
              setAppliedConfig(null);
            }}
            className="font-mono-num"
            style={{
              width: '100%',
              padding: '8px 10px',
              background: '#060914',
              border: '1px solid #3b4b87',
              borderRadius: 4,
              color: '#fef9c3',
              fontSize: 12.5,
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className="pixel-btn pixel-btn-cyan" onClick={handleBrowse}>
              <FolderOpen size={14} /> Chọn Thư Mục Khác...
            </button>
            <button
              className="pixel-btn"
              onClick={() => {
                setDraftDir(config.defaultDataDir);
                setAppliedConfig(null);
              }}
            >
              <RotateCcw size={14} /> Dùng Mặc Định (Nơi Chứa Game)
            </button>
            {!isFirstLaunch && (
              <button className="pixel-btn" onClick={onOpenFolder}>
                Mở Thư Mục Hiện Tại
              </button>
            )}
          </div>

          {isCDrive ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 11.5,
                color: '#fcd34d',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid #f59e0b',
                borderRadius: 4,
                padding: '6px 9px',
              }}
            >
              <AlertTriangle size={15} />
              <span>
                Đường dẫn đang chọn nằm ở ổ C. Khuyến nghị chọn thư mục ở ổ D (hoặc thư mục mặc định
                nơi chứa game) để không ghi dữ liệu lên ổ C.
              </span>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 11.5,
                color: '#86efac',
                background: 'rgba(34, 197, 94, 0.12)',
                border: '1px solid #16a34a',
                borderRadius: 4,
                padding: '6px 9px',
              }}
            >
              <CheckCircle2 size={15} />
              <span>
                An toàn: Toàn bộ file lưu game & cache runtime sẽ nằm 100% trong thư mục trên (không
                ghi bất kỳ dữ liệu nào vào ổ C).
              </span>
            </div>
          )}
        </div>

        {/* Restart notice if user switched folder to a different path than bootDataDir */}
        {appliedConfig && appliedConfig.needsRestartForRuntime ? (
          <div
            style={{
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1.5px solid #38bdf8',
              borderRadius: 6,
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontSize: 12.5, color: '#e0f2fe' }}>
              <strong>✓ Đã cập nhật thư mục lưu dữ liệu!</strong> File save đã được chuyển sang{' '}
              <code>{appliedConfig.dataDir}</code>. Hãy bấm khởi động lại App ngay để toàn bộ thư
              mục bộ nhớ đệm (runtime) cũng chuyển sạch sang đường dẫn mới.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="pixel-btn" onClick={() => onClose?.()}>
                Để Sau, Vào Game Ngay
              </button>
              <button className="pixel-btn pixel-btn-gold" onClick={onRelaunch}>
                <RefreshCw size={14} /> Khởi Động Lại App Ngay
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            {!isFirstLaunch && onClose && (
              <button className="pixel-btn" onClick={onClose}>
                Đóng
              </button>
            )}
            <button
              className="pixel-btn pixel-btn-gold"
              disabled={saving || draftDir.trim().length === 0}
              onClick={handleConfirm}
            >
              {saving
                ? 'Đang lưu cấu hình...'
                : isFirstLaunch
                  ? '✓ Xác Nhận & Bắt Đầu Chơi'
                  : '✓ Lưu Đường Dẫn Mới'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

