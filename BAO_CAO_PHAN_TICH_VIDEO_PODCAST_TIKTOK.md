# Báo Cáo Phân Tích Video Podcast TikTok (Kèm Hệ Thống Hình Ảnh & Thông Số Kỹ Thuật)

> **Mục đích tài liệu:** Tài liệu bàn giao đầy đủ dữ liệu phân tích kỹ thuật, bố cục đồ họa, bảng màu, hệ thống kinetic typography, phân tích âm thanh, cấu trúc giữ chân người xem và bản phân cảnh 18 khung hình của video mẫu để phiên làm việc tiếp nhận có thể nắm bắt trọn vẹn cả **hình ảnh** lẫn **nội dung**.

- **Video nguồn:** `snaptik.vn_7474971296326044946.mp4` (`media_1796668789618_dc7bb659.mp4`)
- **Bảng tổng hợp 18 khung hình (Storyboard 6×3):** `storyboard_all_frames.jpg`
- **Thư mục ảnh gốc 18 cảnh (`576×1024`):** `frames/01_...jpg` → `frames/18_...jpg`

---

## 1. Tóm tắt điều hành (Executive Brief)

- **Thể loại:** Podcast tự sự / tâm lý – chữa lành hướng tới học sinh, sinh viên và Gen Z.
- **Chủ đề cốt lõi:** Áp lực kỳ vọng lên những người từng học giỏi thời phổ thông khi bước vào môi trường lớn hơn, dẫn đến hụt hơi, sa sút hoặc khủng hoảng, rồi đặt câu hỏi gợi đồng cảm về quyền được sống như một người bình thường.
- **Nhịp độ & cấu trúc:** Thời lượng `67.20 giây`, sử dụng định dạng **khung vuông bo góc (Podcast Squircle)** đặt giữa nền đen, liên tục thay đổi kiểu chữ chuyển động (kinetic typography) mỗi `2–4 giây` trên nền footage phim tông màu cổ điển để giữ sự chú ý mà vẫn giữ không khí trầm lắng.
- **Điểm kết:** Kết mở lửng ở giây `67` theo dạng trích đoạn podcast để kích thích người xem bình luận chia sẻ trải nghiệm cá nhân hoặc xem tiếp phần sau.

---

## 2. Thông số kỹ thuật đo trực tiếp (`ffprobe` & `ffmpeg ebur128`)

| Hạng mục | Thông số đo thực tế từ file nguồn | Ghi chú quy chuẩn tái dựng (`1080×1920`) |
|---|---|---|
| **Định dạng & Dung lượng** | MP4 (`H.264 High` + `HE-AACv2`), `2.48 MB` (`2,603,847 bytes`) | Xuất H.264 `yuv420p`, `CRF 18–22`, `+faststart` |
| **Độ phân giải & Tỉ lệ** | `576 × 1024` (`9:16` dọc) | Nâng lên chuẩn `1080 × 1920` (hệ số nhân `×1.875`) |
| **Tốc độ khung hình** | `23.976 fps` (`2997/125`), tổng `1,611` frames | Giữ `24 fps` cho chất phim hoặc `30 fps` cho text mượt |
| **Thời lượng** | `67.20 giây` (`01:07`) | Mục tiêu `55–75 giây` cho một đoạn trích podcast |
| **Bitrate Video / Tổng** | Video `273 kbps` / Tổng `310 kbps` | Tăng lên `6,000–10,000 kbps` khi xuất `1080×1920` |
| **Âm thanh** | Stereo `44,100 Hz`, AAC, `32 kbps` | `48,000 Hz`, AAC `192 kbps` |
| **Độ lớn (Loudness)** | Integrated `-10.6 LUFS`, `LRA = 2.0 LU`, `mean = -13.3 dB`, `True Peak = +0.2 dBFS` | Chuẩn hóa quanh `-11 LUFS`, giới hạn đỉnh `-1.0 dBFS` để tránh clipping |
| **Nhịp cắt cảnh (`scdet`)** | ~`8` điểm cắt cảnh lớn + chuyển nhịp chữ mỗi `1.5–3.5s` | Tối đa `3.5s` không có biến đổi thị giác |
| **Tốc độ đọc** | ~`170` từ tiếng Việt trong `67.2s` (~`152` từ/phút) | Chậm–vừa kiểu radio đêm khuya, có khoảng thở cảm xúc |

---

## 3. Hệ thống Hình học, Màu sắc & Typography (Design System)

### 3.1. Bố cục "Podcast Squircle" (đo pixel trực tiếp trên frame `00:08`)
Toàn bộ hình ảnh và chữ không tràn viền mà nằm gọn trong một cửa sổ bo góc lớn giữa nền đen tuyệt đối, giúp video **tránh hoàn toàn vùng bị UI TikTok che khuất** (tiêu đề/mô tả ở dưới và cụm nút tương tác bên phải):

| Thông số khung | File gốc (`576 × 1024`) | Quy đổi Full HD (`1080 × 1920`) | Tỉ lệ phần trăm |
|---|---|---|---|
| **Vị trí ngang (`left` / `right`)** | `left = 19px`, `right = 561px` | `left ≈ 36px` | Lề trái/phải ~`3–3.3%` |
| **Vị trí dọc (`top` / `bottom`)** | `top = 217px`, `bottom = 811px` | `top ≈ 407px` | Vùng đen trên `21.2%`, dưới `20.7%` |
| **Kích thước khung** | `543 × 595 px` | `1018 × 1116 px` | Chiếm `94.3%` rộng × `58.1%` cao |
| **Bo góc (`border-radius`)** | `~80 px` | `~150 px` | Bo sâu kiểu squircle |

### 3.2. Watermark nhận diện kênh
- **Hình dáng:** Biểu tượng bong bóng hội thoại hình tròn màu trắng đặc (`#FFFFFF`) có đuôi nhọn ở góc dưới-phải, kèm một chấm tròn nhỏ tách rời ở góc trên-trái.
- **Vị trí & kích thước:** Nằm ở góc trên-phải **bên trong** khung squircle:
  - Trên `576×1024`: `40 × 49 px`, cách mép phải khung `42 px`, cách mép trên khung `33 px`.
  - Quy đổi `1080×1920`: `~75 × 92 px`, cách mép phải khung `~79 px`, cách mép trên khung `~62 px`.

### 3.3. Bảng màu Hex & Xử lý màu phim (Color Grading)
- **Nền bao ngoài:** Đen tuyệt đối `#000000`.
- **Vàng kim / Vàng hổ phách (chữ nhấn & chữ viết tay):** trung bình `#E2B64A` – `#FAC748`, điểm sáng cao nhất `#FCC631` – `#FFCE3B`, đi kèm phát sáng mềm (warm outer glow) trên các câu chữ viết tay.
- **Trắng chữ phụ:** `#FFFFFF` / `#F8F8F5` kèm bóng đổ đen mềm để tách nền.
- **Thẻ bài viết minh họa (`00:06–00:10`):** Nền giấy kem ấm `#EFE2C8`, chữ in tối màu, đặt nghiêng góc khoảng `-5°`.
- **Grading footage:** Tông phim vintage (teal-amber): vùng tối ám xanh rêu/teal trầm, vùng trung tính và da mặt giữ ấm, viền vignette tối 4 góc, hạt film grain mịn và hiệu ứng film burn sọc dọc xanh-đỏ ở 2 giây đầu.

### 3.4. Hệ 3 nhóm Font & 6 kiểu Kinetic Typography (thay đổi mỗi `2–4 giây`)
Video không chạy phụ đề đều từ đầu đến cuối mà xoay vòng 6 kiểu trình bày chữ để liên tục tạo điểm nhấn thị giác:
1. **Script / Calligraphy vàng phát sáng (nằm trong dấu ngoặc kép):** Dùng cho tiêu đề mở bài (`#01`), các cụm trích dẫn nội tâm (`#10`, `#12`, `#16`), và câu chốt kết bài (`#18`).
2. **Sans-serif đậm in hoa (Trắng + Vàng cam, có kết hợp in nghiêng):** Dùng cho từ khóa cao trào ở đầu câu chuyện (`#02`, `#03`, `#06`, `#09`, `#13`, `#17`).
3. **Rapid Pop từng cụm chữ ngắn giữa khung hình:** Chữ to bật nhanh từng nhịp theo giọng đọc ở các đoạn nối kể chuyện (`#11`, `#13`).
4. **Dấu ngoặc vuông nhấn dữ kiện (`[ ]`):** Đóng khung con số hoặc tính từ trọng tâm như `[3]`, `[90]`, `[KHÓ]` (`#07`, `#11`).
5. **Chữ uốn vòng cung quanh đầu nhân vật (Arc Text):** Ôm theo khung mặt nhân vật đang cúi đầu hoặc đứng trước bảng để tạo cảm giác bao vây, đè nặng tâm lý (`#08`, `#14`).
6. **Khung vuông viền trắng 4 cạnh xoay chữ lặp:** Chữ `CHẬT VẬT` đặt dọc theo 4 cạnh khung vuông trắng trong khi từ ngữ ở tâm khung thay đổi theo nhịp đọc (`#15`).

### 3.5. Lỗi nhỏ ở bản gốc cần tránh khi dựng lại
- Ở mốc `00:42` (`#13`), chữ hiển thị trên màn hình viết nhầm chính tả `LÂY LẤT` (đúng chính tả tiếng Việt là **LAY LẮT**).
- Ở mốc `00:59` (`#16`), chữ viết tay trên màn hình bị lặp từ `thôi` hai lần liên tiếp giữa hai dòng.

---

## 4. Phân tích Âm thanh & Cấu trúc Viral

### 4.1. Thiết kế âm thanh (Sound Design)
- **Giọng đọc (Voiceover):** Giọng nữ miền Bắc, âm sắc trầm ấm, đọc truyền cảm theo phong cách tự sự podcast; hạ giọng nhẹ ở các đoạn bi kịch và lên giọng nhẹ ở câu hỏi tu từ.
- **Nhạc nền (BGM):** Piano solo giai điệu chậm buồn, dải trung–trầm, âm lượng được nén giữ ổn định phía dưới giọng nói để không lấn tiếng thoại.
- **Hiệu ứng âm thanh (SFX):** Rất tiết chế — chỉ dùng chuyển âm nhẹ theo nhịp cắt cảnh và tiếng lướt phim mờ ở phần mở đầu, ưu tiên cảm xúc liền mạch thay vì gây giật mình.

### 4.2. Cấu trúc giữ chân 6 chặng (67 giây)
1. **Chặng 1 — Hook chạm nỗi đau (`00:00 – 00:06`, `#01–#03`):** Mở bằng nghịch lý giữa vinh quang quá khứ và hiện tại qua hai chữ *"đã từng"*, chốt ngay cảm giác *cay đắng* để giữ người xem thuộc nhóm từng chịu áp lực thành tích.
2. **Chặng 2 — Bằng chứng xã hội (`00:06 – 00:10`, `#04`):** Đưa hình ảnh các đoạn tâm sự đồng cảm trên mạng để tạo cảm giác đây là vấn đề chung của rất nhiều người.
3. **Chặng 3 — Ví dụ 1 gần gũi (`00:10 – 00:24`, `#05–#09`):** Kể trường hợp một bạn học sinh từng liên tiếp đạt giải cấp thành phố nhưng sa sút khi lên cấp 3 và không đỗ được đại học mong muốn — rất sát với trải nghiệm phổ thông.
4. **Chặng 4 — Ví dụ 2 bi kịch leo thang (`00:24 – 00:43`, `#10–#13`):** Đẩy mức độ nghiêm trọng lên cao hơn với câu chuyện một người anh họ từng đỗ thủ khoa trường Y những năm đầu thập niên 90 nhưng phải bỏ học giữa chừng vì quá tải tinh thần.
5. **Chặng 5 — Khái quát hóa & Câu hỏi kích tương tác (`00:43 – 00:59`, `#14–#16`):** Chuyển từ hai câu chuyện riêng sang tâm trạng chung của nhiều bạn trẻ đang chật vật với chính môn thế mạnh ngày xưa, rồi đặt câu hỏi về việc sống một cuộc đời bình thường để kích thích bình luận.
6. **Chặng 6 — Xoa dịu & Cắt mở (`00:59 – 01:07`, `#17–#18`):** Đưa góc nhìn bao dung rằng kiến thức càng đi sâu càng khó và rộng lớn, sau đó kết lửng ngay tại câu cảm thán cuối để giữ độ lắng và tỷ lệ xem lại.

---

## 5. Phân cảnh chi tiết 18 khung hình (`#01` → `#18`)

> Mỗi cảnh dưới đây ánh xạ trực tiếp tới file ảnh `frames/XX_*.jpg` tương ứng trên `storyboard_all_frames.jpg`.

1. **`#01` — `00:02.0` (`frames/01_00-02_hook_title.jpg`):**
   - **Nội dung dẫn:** Mở đề bài podcast về nhóm những người từng được xem là nổi bật thời nhỏ.
   - **Hình ảnh & Ánh sáng:** Nền đen tối trong khung squircle, có hạt bụi phim và hai vệt film burn dọc màu xanh/đỏ bên mép phải; watermark trắng ở góc trên-phải.
   - **Chữ trên hình:** Font viết tay vàng kim phát sáng đặt giữa khung, nằm trong ngoặc kép: `“Những đứa trẻ đã từng xuất chúng...”`.

2. **`#02` — `00:04.0` (`frames/02_00-04_da_tung.jpg`):**
   - **Nội dung dẫn:** Dừng lại nhấn mạnh sắc thái nặng nề của hai từ *"đã từng"*.
   - **Hình ảnh & Ánh sáng:** Cận mặt nữ sinh châu Á mặc áo sơ mi trắng cổ đức, ánh mắt nhìn nghiêng buồn bã, tông phim cổ ám xanh rêu – vàng nhạt.
   - **Chữ trên hình:** Sans-serif đậm in hoa xếp 2 dòng lệch trái: `ĐÃ` (trắng) / `TỪNG...` (vàng cam).

3. **`#03` — `00:05.6` (`frames/03_00-05_cay_dang_that.jpg`):**
   - **Nội dung dẫn:** Chốt cảm xúc mở đầu: sự hụt hẫng, cay đắng khi hào quang chỉ còn trong quá khứ.
   - **Hình ảnh & Ánh sáng:** Tiếp nối góc cận mặt nữ sinh với biểu cảm thảng thốt/đau lòng.
   - **Chữ trên hình:** `Cay` (vàng đậm) ở trên, `ĐẮNG` (trắng nghiêng) + `THẬT` (vàng đậm nghiêng) ở dưới, kèm 3 chấm tròn trắng `• • •` căn giữa phía dưới.

4. **`#04` — `00:08.5` (`frames/04_00-08_comment_paper.jpg`):**
   - **Nội dung dẫn:** Chuyển sang góc nhìn cộng đồng mạng với rất nhiều bình luận chia sẻ cùng nỗi niềm.
   - **Hình ảnh & Ánh sáng:** Bề mặt giấy màu kem `#EFE2C8` chứa các đoạn bình luận trích xuất xoay nghiêng nhẹ, có độ mờ chiều sâu ở mép trên/dưới.
   - **Chữ trên hình:** Không overlay typography phụ; nội dung nằm trực tiếp trên ảnh chụp các đoạn tâm sự.

5. **`#05` — `00:11.5` (`frames/05_00-11_tinh_nham_tv.jpg`):**
   - **Nội dung dẫn:** Mở câu chuyện thứ nhất (Bạn A): quá khứ từng rất giỏi, nổi bật từ nhỏ.
   - **Hình ảnh & Ánh sáng:** Khung hình mô phỏng màn hình truyền hình xanh dương retro của một cuộc thi tính nhẩm (`9 Digits x 10 Digits` kèm phép nhân hai số lớn phía dưới), nữ sinh mặc sơ mi trắng nhìn thẳng đầy tập trung.
   - **Chữ trên hình:** Giao diện bảng điểm thi đấu màu xanh – trắng sẵn có trong cảnh phim.

6. **`#06` — `00:14.8` (`frames/06_00-14_tu_cup_juilliard.jpg`):**
   - **Nội dung dẫn:** Nhấn mạnh thành tích học sinh giỏi cấp thành phố kéo dài suốt bốn năm liên tiếp.
   - **Hình ảnh & Ánh sáng:** Tủ gỗ trắng bày loạt cúp vàng, huy chương, đèn ngủ ánh sáng vàng ấm và poster `Juilliard` phía sau tạo cảm giác danh giá, kỳ vọng.
   - **Chữ trên hình:** Dòng chữ in hoa vàng `#E1B248` viền bóng đen chạy ngang 1/3 dưới: `BỐN NĂM LIÊN TIẾP`.

7. **`#07` — `00:16.2` (`frames/07_00-16_len_cap_3.jpg`):**
   - **Nội dung dẫn:** Bước ngoặt chuyển cấp lên THPT — nơi thành tích bắt đầu đảo chiều.
   - **Hình ảnh & Ánh sáng:** Cận cảnh trang vở viết mờ tông sáng xám vàng làm nền trung tính sạch.
   - **Chữ trên hình:** Khối chữ xếp lệch mạnh: `MÀ` (vàng nhỏ), `LÊN` (trắng nghiêng), `CẤP` (vàng nghiêng) ghép cạnh số `[3]` lớn màu trắng đặt trong ngoặc vuông.

8. **`#08` — `00:19.8` (`frames/08_00-20_sa_sut_vong_cung.jpg`):**
   - **Nội dung dẫn:** Miêu tả kết quả học tập đi xuống rõ rệt cho tới giai đoạn thi cuối cấp.
   - **Hình ảnh & Ánh sáng:** Nữ sinh cúi gằm mặt trong không gian tối, tóc rẽ ngôi giữa, ánh sáng viền đỏ cam nhẹ bao quanh đầu (halo) tạo cảm giác áp lực nặng nề.
   - **Chữ trên hình:** Dòng chữ vàng in hoa `THẬM CHÍ LÀ` / `THẬM CHÍ KÌ THI CUỐI` uốn cong theo vòng tròn bao quanh đỉnh đầu nhân vật.

9. **`#09` — `00:22.8` (`frames/09_00-22_khong_du_diem_san.jpg`):**
   - **Nội dung dẫn:** Cú rơi cuối của Bạn A khi kỳ thi tốt nghiệp không đạt mức điểm để vào trường tầm trung.
   - **Hình ảnh & Ánh sáng:** Vẫn bối cảnh tối viền đỏ nhưng nữ sinh từ từ ngước mắt nhìn thẳng về phía camera với ánh mắt thất thần.
   - **Chữ trên hình:** Cụm chữ nghiêng góc trái dưới: `KHÔNG` (vàng) / `ĐỦ ĐIỂM SÀN` (trắng).

10. **`#10` — `00:30.3` (`frames/10_00-30_uu_tu_ca_xa.jpg`):**
    - **Nội dung dẫn:** Chuyển sang câu chuyện thứ hai (Bạn B): kể về người anh họ từng là niềm tự hào học vấn của cả vùng quê.
    - **Hình ảnh & Ánh sáng:** Bối cảnh hành lang/cầu thang trường học tối mờ sâu (out of focus) sau chuyển cảnh cuộn phim.
    - **Chữ trên hình:** Chữ viết tay vàng kim phát sáng căn giữa trong ngoặc kép: `“ưu tú của cả xã”`.

11. **`#11` — `00:32.6` (`frames/11_00-32_nam_90_dai_hoc_kho.jpg`):**
    - **Nội dung dẫn:** Bối cảnh đầu thập niên 90 khi kỳ thi đại học còn vô cùng khắt khe và tỷ lệ chọi cao.
    - **Hình ảnh & Ánh sáng:** Cận mặt nam sinh nhìn nghiêng bên khung cửa sổ có ánh sáng xanh lạnh từ ngoài hắt vào, nửa mặt còn lại đổ bóng ấm tối.
    - **Chữ trên hình:** Chia làm 2 cụm trái–phải hai bên khuôn mặt: bên trái `ĐẠI` / `[KHÓ]` (trắng), bên phải `THI` / `HỌC` (vàng) thay đổi nhịp nhanh theo từng từ (`NĂM [90]`).

12. **`#12` — `00:35.0` (`frames/12_00-35_thu_khoa_truong_y.jpg`):**
    - **Nội dung dẫn:** Đỉnh cao thành tích của người anh họ khi đỗ vị trí thủ khoa trường Y danh giá.
    - **Hình ảnh & Ánh sáng:** Giữ nguyên góc máy cận mặt nam sinh bên cửa sổ để mạch kể không bị đứt đoạn.
    - **Chữ trên hình:** Chữ viết tay vàng kim phát sáng đặt ngang sống mũi/má nhân vật: `“thủ khoa trường Y”`.

13. **`#13` — `00:42.2` (`frames/13_00-42_song_vat_va.jpg`):**
    - **Nội dung dẫn:** Cú ngã bi kịch khi đang học dở đại học thì suy sụp tinh thần nặng vì quá tải áp lực, phải sống lay lắt trong nhà.
    - **Hình ảnh & Ánh sáng:** Nam sinh ngồi co gối ở góc tường tối, ánh mắt hoảng loạn/kiệt quệ nhìn chếch sang trái.
    - **Chữ trên hình:** Khối 3 dòng lớn in hoa đặt ở khoảng trống bên phải: `SỐNG` (vàng nhỏ) / `VẬT VÃ` (vàng lớn) / `LÂY LẤT` (vàng lớn — lưu ý lỗi chính tả gốc).

14. **`#14` — `00:50.5` (`frames/14_00-50_ke_binh_thuong_arc.jpg`):**
    - **Nội dung dẫn:** Quay về thực tại của nhiều người trẻ: nhận ra mình dần trở thành người bình thường như bao người khác.
    - **Hình ảnh & Ánh sáng:** Nữ sinh mặc áo dài tay sáng màu đứng trước bảng trắng lớp học có hai chiếc đồng hồ treo tường và lịch học chằng chịt, mang tính ẩn dụ cho thời gian và lịch trình thi cử.
    - **Chữ trên hình:** Vòng chữ lớn tạo thành hình tròn trọn vẹn bao quanh khung ảnh: nửa dưới trắng `GIỜ DẦN TRỞ THÀNH`, nửa trên vàng `NHỮNG KẺ BÌNH THƯỜNG`.

15. **`#15` — `00:53.0` (`frames/15_00-53_khung_vuong_chat_vat.jpg`):**
    - **Nội dung dẫn:** Cảm giác bế tắc khi phải vật lộn với chính môn học từng là niềm tự hào lớn nhất của bản thân.
    - **Hình ảnh & Ánh sáng:** Giữ nền lớp học với chiếc bảng trắng ở độ tối thấp để làm nổi khung đồ họa ở tiền cảnh (cùng cảnh nối cận mặt nam sinh).
    - **Chữ trên hình:** Một khung vuông viền trắng mỏng ở giữa; 4 chữ `CHẬT VẬT` xoay `0° / 90° / 180° / 270°` bám 4 cạnh khung vuông, còn ở chính giữa là từ đơn vàng lớn thay đổi theo nhịp (`MÔN`, `VỚI`, `MÀ`, `HÀO`).

16. **`#16` — `00:59.1` (`frames/16_00-59_cau_hoi_binh_thuong.jpg`):**
    - **Nội dung dẫn:** Khoảnh khắc tự vấn đắt giá nhất video: đặt câu hỏi liệu sống một đời bình thường có đáng bị xem là thất bại hay không.
    - **Hình ảnh & Ánh sáng:** Đặc tả cận mặt nam sinh đôi mắt ngấn lệ, ánh nhìn thẳng đầy tổn thương, nền hậu cảnh tối hoàn toàn.
    - **Chữ trên hình:** Hai dòng chữ viết tay vàng phát sáng đặt ngang giữa mặt: `“là người bình thường thôi / thôi cũng không được hay sao?”` (lưu ý bản gốc bị lặp từ *thôi*).

17. **`#17` — `01:04.6` (`frames/17_01-04_cang_dao_sau.jpg`):**
    - **Nội dung dẫn:** Lời giải thích khách quan và nhẹ nhàng hơn: kiến thức ở bậc cao càng nghiên cứu sâu càng phức tạp, không còn đơn giản như thuở ban đầu.
    - **Hình ảnh & Ánh sáng:** Nữ sinh mặc áo polo trắng đồng phục trường học (có logo huy hiệu ngực trái), tay cầm bút viết bài trên bàn, ánh mắt nhìn thẳng đầy điềm tĩnh và kiên định.
    - **Chữ trên hình:** Cụm 3 dòng đặt giữa ngực/bàn: `CÀNG ĐÀO SÂU` (vàng) / `THÌ CÀNG` (vàng nhỏ) / `KHÔNG ĐƠN GIẢN` (trắng nghiêng đậm).

18. **`#18` — `01:06.9` (`frames/18_01-06_kien_thuc_menh_mong.jpg`):**
    - **Nội dung dẫn:** Chốt thông điệp cuối rằng tri thức là mênh mông để xoa dịu cảm giác tự ti rồi cắt hết video ở đỉnh cảm xúc.
    - **Hình ảnh & Ánh sáng:** Giữ nguyên khung hình nữ sinh ngồi bàn viết để giữ ánh nhìn kết nối cuối clip trước khi cắt đen.
    - **Chữ trên hình:** Một dòng chữ viết tay vàng kim phát sáng mềm chạy ngang chính giữa: `Kiến thức là mênh mông!`.

---

## 6. Blueprint gợi ý khi dựng lại tự động (Remotion / CapCut / FFmpeg)

- **Canvas:** `1080 × 1920`, `24 fps` (hoặc `30 fps`), nền `#000000`.
- **Container trung tâm:** `<div style={{ position: 'absolute', left: 31, top: 407, width: 1018, height: 1116, borderRadius: 150, overflow: 'hidden' }}>` (hoặc căn giữa `left: 31` để cân hai lề).
- **Watermark góc trên-phải trong container:** `right: 79px`, `top: 62px`, kích thước `75×92px`, màu `#FFFFFF`.
- **Lớp Grading trên footage:** áp nhẹ lớp vignette 4 góc + LUT/filter hơi ấm vùng trung tính, tối shadow ám teal, hạt film grain tinh tế.
- **Quy tắc chữ:** Không cố định 1 kiểu phụ đề; mỗi đoạn `2–4s` chuyển luân phiên giữa *Script phát sáng* (cảm xúc/quote), *Bold Sans trắng–vàng* (nhấn dữ kiện), *Ngoặc vuông* (`[ ]`), và *Arc / Khung vuông xoay* (áp lực tâm lý).
- **Audio Mix:** Voiceover chuẩn hóa quanh `-11 LUFS` (giọng nữ tự sự chậm vừa), nhạc piano solo khoảng `-26 dB` đến `-22 dB` dưới thoại, giữ đỉnh tổng không vượt `-1.0 dBFS`.
