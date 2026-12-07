# Thư mục Nhạc nền (BGM)

Đặt các file nhạc nền tự chọn (`.mp3`, `.wav`, `.m4a`, ưu tiên piano solo chậm buồn hoặc ambient trầm ấm không lời) vào thư mục `music/` này.

Sau khi đã render video giọng đọc sạch (ví dụ `out/ep01-truong-thanh-im-lang.mp4`), trộn nhạc nền chỉ với 1 câu lệnh (không re-encode video, chạy trong ~2 giây):

```bash
npm run mix -- --episode ep01-truong-thanh-im-lang --bgm music/ten_nhac_cua_ban.mp3
```

### Tùy chỉnh nâng cao
- `--bgm-db -24`: Độ lớn nhạc nền so với thoại (mặc định `-24 dB`, khoảng khuyến nghị `-26` đến `-22 dB`).
- `--out out/custom_name.mp4`: Tên file xuất ra (mặc định `out/<episode>_with_bgm.mp4`).

Tính năng tự động xử lý kèm theo:
- Lặp vòng mượt mà nếu bài nhạc ngắn hơn video, hoặc cắt khớp độ dài video nếu bài nhạc dài hơn.
- Fade-in 1.5s ở đầu và Fade-out 2.5s ở cuối.
- Sidechain ducking nhẹ tự động hạ nhạc thêm ~2–3 dB mỗi khi có giọng đọc cất lên.
- Giới hạn đỉnh `-1.0 dBFS` để không bị rè trên loa điện thoại.
