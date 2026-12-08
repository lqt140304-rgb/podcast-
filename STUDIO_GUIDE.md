# Hướng Dẫn Sử Dụng TikTok Podcast Studio

Pipeline tự động dựng video podcast ngắn (`1080×1920`, `24 fps`) theo chuẩn **Podcast Squircle + Kinetic Typography + Vintage Teal–Amber Film** (tham chiếu từ báo cáo phân tích `BAO_CAO_PHAN_TICH_VIDEO_PODCAST_TIKTOK.md`).

---

## 1. Cấu trúc thư mục

- `episodes/<slug>/episode.json`: Kịch bản phân cảnh, nội dung thoại (`spokenText`), kiểu chữ (`pattern`) và cấu hình hiển thị (`display`) cho từng beat.
- `episodes/<slug>/timeline.json`: Tự động sinh ra sau bước tạo giọng đọc, ghi chính xác mốc giây và khung hình (`startFrame` → `endFrame`) của từng beat.
- `public/episodes/<slug>/media/`: Ảnh/video B-roll của tập đó.
- `public/episodes/<slug>/audio/voice_master.m4a`: Giọng đọc sạch đã chuẩn hóa `-11 LUFS` (`48 kHz` stereo AAC).
- `music/`: Nơi bạn thả file nhạc nền tự chọn (`.mp3` / `.wav`).
- `out/`: Thư mục chứa file video `.mp4` thành phẩm và storyboard kiểm tra.

---

## 2. Quy trình tạo 1 tập mới (4 bước)

### Bước 1: Tạo kịch bản `episodes/<slug>/episode.json`
Copy thư mục `episodes/ep01-truong-thanh-im-lang/` sang tên tập mới (ví dụ `episodes/ep02-song-cham-lai/`), chỉnh sửa các `scenes` và `beats`.

Các kiểu chữ hỗ trợ (`pattern`):
- `script-glow`: Chữ viết tay vàng kim phát sáng (dùng cho Hook, câu tự sự nội tâm, hoặc câu kết).
- `bold-stacked`: Chữ sans đậm nghiêng trắng–vàng xếp khối.
- `bold-dots`: Chữ to nhấn cảm xúc kèm `• • •` bên dưới.
- `paper-card`: Trang sách/tâm sự nền giấy kem `#EFE2C8` xoay nghiêng `-5°`.
- `lower-third-bold`: Chữ vàng chạy ngang 1/3 dưới.
- `bracket-callout`: Nhấn dữ kiện với dấu ngoặc vuông `[ ]`.
- `arc-top`: Chữ uốn vòng cung phía trên đỉnh đầu nhân vật.
- `split-bracket`: Chia 2 cụm chữ trái–phải hai bên khuôn mặt.
- `bold-right-stack`: Khối chữ căn phải.
- `arc-ring`: Vòng tròn chữ bao quanh khung hình (vàng trên, trắng dưới).
- `square-frame-rapid`: Khung vuông xoay chữ 4 cạnh + chữ tâm đổi nhịp nhanh theo giọng đọc.
- `typewriter-journal`: Hiệu ứng gõ nhật ký từng chữ trên nền mờ kèm gạch chân vàng ở cụm từ khóa.
- `cinema-letterbox-quote`: Thanh đen điện ảnh 2.39:1 trên/dưới + phụ đề trích dẫn nghiêng cổ điển.
- `floating-scatter`: Suy nghĩ/cụm từ trôi mờ ở hậu cảnh + từ khóa trọng tâm sắc nét ở giữa.
- `highlight-sweep`: Bút dạ quang vàng quét sáng mượt ngang cụm từ khóa trong câu văn dài.

**Chủ đề (`theme`) & Giọng đọc liền mạch (`narrationMode`):**
- Hỗ trợ 3 bảng màu trong `episode.json`: `"vintage-teal"`, `"sepia-cinema"`, `"midnight-indigo"` (kèm tùy chỉnh `brand` riêng theo từng tập).
- Đặt `"narrationMode": "continuous"` để đọc liền mạch **1 lần duy nhất** cả đoạn tâm sự dài qua Vibi.Pro (`export_transcript: true`) kèm thẻ ngắt nhịp tự nhiên (`pauseBeforeSec` -> `<#0.35#>`), giúp giọng văn mượt mà như thu trực tiếp mà vẫn khớp khung chữ theo SRT từng mili-giây.

### Bước 2: Tự động tìm hình ảnh / video B-roll
```bash
npm run broll -- --episode <slug>
```
Thứ tự ưu tiên nguồn sạch bản quyền:
1. **Pexels Video API** (nếu đặt biến môi trường `PEXELS_API_KEY` — tải video dọc HD `.mp4`).
2. **Pixabay Video API** (nếu đặt biến môi trường `PIXABAY_API_KEY`).
3. **Wikimedia Commons CC0 Unsplash** (mặc định không cần API key — tải ảnh chất lượng cao CC0).

### Bước 3: Tạo giọng đọc AI qua Vibi.Pro & chuẩn hóa âm thanh
Đảm bảo đã đặt `VIBI_XI_API_KEY` trong môi trường:
```bash
npm run tts -- --episode <slug>
```
Hệ thống sẽ gọi `api.vibi.pro` (giọng `f9cfb4f0-a9dc-4961-a7dd-8642525755f3`), tự căn chỉnh `timeline.json` từ SRT (khi dùng `continuous`) hoặc cắt khoảng lặng từng beat, chuẩn hóa độ lớn `-11 LUFS / -1.0 dBFS` và xuất `voice_master.m4a`. *(Audio đã tạo được cache lại để không tốn credit khi chỉnh sửa các phần khác).*

### Bước 4: Render video Full HD (giọng sạch)
```bash
npm run render -- --episode <slug>
```
File thành phẩm nằm tại `out/<slug>.mp4`.

*(Để chụp 1 khung hình kiểm tra nhanh: `npm run render -- --episode <slug> --frame 120`)*

---

## 3. Ghép nhạc nền (BGM) do bạn tự chọn

Bỏ file nhạc nền vào thư mục `music/` rồi chạy 1 lệnh:
```bash
npm run mix -- --episode ep01-truong-thanh-im-lang --bgm music/nhac_piano_cua_ban.mp3
```
Lệnh này **không render lại video** (chạy xong trong ~2 giây), tự động lặp vòng/cắt khớp độ dài, fade in/out mượt, nén hạ nhẹ nhạc mỗi khi giọng đọc cất lên (sidechain ducking ở `-24 dB`), và xuất ra `out/ep01-truong-thanh-im-lang_with_bgm.mp4`.

---

## 4. Tùy chỉnh nhận diện kênh riêng (`src/config/brand.tsx`)

Mở file `src/config/brand.tsx` để đổi tên kênh, số tập, bảng màu hoặc bật/tắt thanh tiến trình:
- `CHANNEL_BRAND.label`: Tên kênh hiển thị phía trên khung hình (ví dụ `"TRANG SÁCH ĐÊM"`).
- `CHANNEL_BRAND.episodeTag`: Nhãn tập (ví dụ `"TẬP 01"`).
- `CHANNEL_BRAND.showHeader` / `CHANNEL_BRAND.showProgressBar`: Bật/tắt tiêu đề trên và thanh tiến trình phía dưới khung hình.
- `FRAME`: Kích thước & độ bo góc cửa sổ điện ảnh (`980×1140`, `borderRadius: 44`).

