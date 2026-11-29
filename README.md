# ✦ TINH ẤN KÝ — 2D Pixel Action RPG & Gacha (Windows Desktop App)

Ứng dụng game **2D Pixel Action RPG + Gacha chuẩn Genshin Impact** chạy độc lập trên Windows (Electron Desktop App), **không phụ thuộc trình duyệt** và **không lưu bất kỳ dữ liệu/cache nào vào ổ C**.

## 📦 Tải App trực tiếp từ GitHub Releases

Vào mục **[Releases](https://github.com/quanganh296/2D-Game/releases)** và tải phiên bản mới nhất:
1. **`TinhAnKy-v1.1.0-Windows-x64-PortableFolder.zip`** *(Khuyên dùng — hoàn toàn không ghi vào ổ C)*: Giải nén vào `D:\TestGame` (hoặc bất kỳ thư mục nào) rồi mở `TinhAnKy.exe`.
2. **`TinhAnKy-Setup-v1.1.0-Windows-x64.exe`**: Bộ cài đặt Windows cho phép tự chọn thư mục cài đặt và tạo shortcut Desktop.

> Khi mở game lần đầu, hộp thoại **Chọn thư mục lưu dữ liệu & file phát sinh** sẽ hiện lên với đường dẫn **mặc định là thư mục chứa game** (`<Nơi chứa game>\GameData`). Toàn bộ file save và cache runtime sẽ lưu trọn tại thư mục bạn chọn.

## Tính năng chính

- **Nhân vật khởi đầu:** **Quaterine** (`5★`, Vai trò **Đấu Sĩ**, Nguyên tố hiếm **Ánh Sáng**) trang bị sẵn thanh kiếm 3 sao **Hàn Thiết Kiếm (★★★)**.
- **Hệ thống Gacha chuẩn Genshin Impact bằng 1600 Tinh Ấn:**
  - `160 Tinh Ấn` / 1 lần & `1600 Tinh Ấn` / 10 lần, Soft Pity 74, Hard Pity 90, cơ chế bảo hiểm `50/50`, Banner Nhân Vật Giới Hạn, Banner Vũ Khí (Pity 80) và Banner Thường kèm hoạt ảnh sao băng 2D Pixel.
  - **6 nguồn kiếm Tinh Ấn:** Nạp mô phỏng (x2 lần đầu + Thẻ Tháng), Sự kiện & Điểm danh 7 ngày, Nhiệm vụ ngày, Nhiệm vụ tuần, Cốt truyện, Thưởng vượt ải Phó Bản lần đầu.
  - **Đồng tiền Vàng:** Kiếm từ Phó bản, Sự kiện, Cốt truyện, Nhiệm vụ ngày & tuần.
- **11 Nguyên Tố (9 cơ bản + 2 thuộc tính hiếm) & Phản Ứng Nguyên Tố:**
  - `Băng`, `Hỏa`, `Mộc`, `Nham`, `Kim`, `Lôi`, `Thủy`, `Phong`, `Thảo` + 2 thuộc tính hiếm `Ánh Sáng`, `Bóng Tối` (phản ứng *Nhật Thực Hủy Diệt* x2.8).
- **Hệ thống 12 Vai Trò & 12 Loại Vũ Khí:**
  - `Đấu Sĩ`, `Đỡ Đòn`, `Healer`, `Pháp Sư`, `Kiếm Sĩ`, `Thuật Sư`, `Cung Thủ`, `Hỗ Trợ`, `Thương`, `Trọng Kiếm`, `Súng`, `Phù Thủy` cùng 4 nhóm Cộng Hưởng Đội Hình.
- **14 Cấp Bậc Quái:**
  - `Năng → Thường → Dị Tính → Tinh Anh → Chỉ Huy → Thủ Lĩnh → Tướng Lĩnh → Tướng Quân → Quân Chủ → Quân Vương → Huyền Thoại → Thánh → Đế → Thần`.
- **12 Bậc Đột Phá Nhân Vật & Cấp Độ (`1 → 250 → 500 → Thần Minh`):**
  - `Thường → Hiếm → Tinh Anh → Quân Chủ → Thủ Hộ → Đế Quân → Thánh Nhân → Vương Quyền` (Lv.1–250) → **Huyền Thoại** (mở khóa giới hạn **Lv.500**) → `Thánh → Đế` → **Thần** (xóa bỏ cấp độ phàm nhân, bước vào **Cấp Độ Thần Minh**).
- **Hệ thống Kỹ Năng & Ảnh Hồn (kiểu Tinh Hồn HSR):**
  - Nâng cấp 3 kỹ năng riêng của từng nhân vật (**Đánh Thường, Kỹ Năng [E], Kỹ Năng Nộ [Q]**) bằng Vàng & nguyên liệu farm từ Phó Bản (**Cuộn Bí Kíp, Ấn Ký Tinh Hoa, Thánh Thư Vĩnh Hằng**).
  - Mỗi nhân vật có **6 Ảnh Hồn** riêng biệt (mới roll ra chưa có Ảnh Hồn); bấm vào từng ô Ảnh Hồn để xem chi tiết buff và kích hoạt bằng Mảnh Ảnh Hồn.
- **Tự Động Kiểm Tra & Cưỡng Chế Cập Nhật:**
  - Khi có phiên bản Release mới deploy trên GitHub, ứng dụng tự động lưu game, cưỡng chế đóng bản cũ và bật cửa sổ yêu cầu tải/cài đặt phiên bản mới nhất mới có thể tiếp tục chơi.
- **Lưu trữ thông minh, không ghi dữ liệu vào ổ C:**
  - Khi mở game lần đầu, người chơi được **chọn đường dẫn lưu toàn bộ file & thư mục phát sinh** của game (**mặc định ngay tại thư mục chứa game**: `<Nơi chứa game>\GameData`).
  - Toàn bộ `save.json`, bản sao lưu và bộ nhớ đệm runtime của Electron đều được chuyển hướng vào thư mục đã chọn, không đụng tới ổ `C:\`.

## Cách chạy & Build ứng dụng Windows Desktop

```powershell
# Khuyến nghị trỏ cache sang ổ D để không ghi vào ổ C
$env:npm_config_cache = ".\.cache\npm"
$env:ELECTRON_CACHE = ".\.cache\electron"
$env:ELECTRON_BUILDER_CACHE = ".\.cache\electron-builder"
$env:TEMP = ".\.cache\tmp"
$env:TMP = ".\.cache\tmp"

npm install
npm run app:run     # Chạy trực tiếp cửa sổ ứng dụng Desktop
npm run app:build   # Đóng gói ứng dụng Windows (.exe) vào thư mục release/win-unpacked
```

## Điều khiển trong trận

- `W A S D` / Phím mũi tên: Di chuyển
- `J` / `Space` / Click chuột: Đánh thường
- `E`: Kỹ năng Nguyên Tố
- `Q`: Kỹ năng Nộ (Ultimate)
- `Shift` / `K`: Lướt né
- `1`–`4`: Đổi nhân vật trong đội hình
- `F11`: Bật / Tắt toàn màn hình
- Có sẵn chế độ **Tự Đánh (AI)** & tốc độ `2x`.
