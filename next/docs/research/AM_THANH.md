# Âm thanh cho Lệch một nhịp

Mỗi tín hiệu đi qua `w.sfx(type, actor, k)`. Trình phát và bản xuất dùng chung [bộ phát âm](../../js/audio/audio.js) và [hai đoạn thu nhúng](../../js/audio/audio_samples.js). Mốc của bản xuất lấy từ khung hình video tại thời điểm sự kiện xảy ra.

| Tên | Cách đặt theo hành động | Nguồn |
|---|---|---|
| `mirror` | Hai tiếng gõ tre cách nhau 180 ms. Đặt một lần ở mỗi lần hai nhân vật cùng chạm, dùng `actor = null` để âm nằm giữa. | Tổng hợp gốc bằng Web Audio |
| `breakBeat` | Dùng lại tiếng gõ đầu. Chừa trống vị trí nốt thứ hai, rồi một giọt nước vang lên sau 420 ms tính từ nốt đầu. | Tổng hợp gốc bằng Web Audio |
| `exhale` | Hơi thở ngắn ở lúc nhân vật thôi đuổi hoặc khi lấy lại hơi. | Bản thu 0,46 giây của mikeask |
| `splash` | Một lần khi chạm nước, kết hợp âm nước 0,84 giây với lớp trầm tổng hợp. | Bản thu của Peludo và Web Audio |

Để nghe được khoảng trống ở lần thứ ba, thử cho nhạc nền nghỉ bằng `music.acts` với `lvl: 0` rồi trở lại `lvl: 1` hoặc `2`. Mốc `t` tính theo giây video. Nốt đang vang sẽ tắt tự nhiên. Nên nghe lại sau khi thay thời lượng hoặc hiệu ứng quay chậm.

## Bản thu và giấy phép

- **Peludo** · [Water Splash and sand footsteps](https://opengameart.org/content/water-splash-and-sand-footsteps) · [splash1.wav](https://opengameart.org/sites/default/files/splash1_0.wav) · CC0. Dùng đoạn 0,546–1,386 giây, lọc thông cao 80 Hz.
- **mikeask** · [Breathing Tired](https://opengameart.org/content/breathing-tired) · [breathing tired.wav](https://opengameart.org/sites/default/files/breathing%20tired.wav) · CC0. Dùng đoạn 0,140–0,600 giây, lọc thông cao 300 Hz để giảm tiếng nền.

Hai trang tác giả ghi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), cho phép sao chép, sửa đổi và phân phối, kể cả thương mại. Cả hai đoạn đã chuyển thành mono 22.050 Hz, làm êm đầu đuôi, chuẩn hóa đỉnh và đóng gói PCM 16-bit trong JavaScript để có thể mở trực tiếp `index.html`. Nếu thiếu tệp mẫu, engine tạo lớp âm thay thế bằng Web Audio.

## Tiếng đấm đá tay không (19/12/2026)

Bật bằng `flow.tiengDam`. Mỗi cú chạm đúng một tiếng: `dam_nhe` (đấm thường, 6 mẫu), `dam_do` (tay đỡ, 3 mẫu), `dam_nang` (đòn nặng, 6 mẫu), `dam_ko` (cú kết). Mẫu xoay vòng, Xanh phát trầm hơn Đỏ. Ghi đè từng cú bằng `sfx`, `vol` trong contact; cú có `to` là bàn tay hay bàn chân đối thủ thì tính là bị đỡ.

- **Independent.nu** · [37 hits/punches](https://opengameart.org/content/37-hitspunches) · CC0. Cắt sát lúc chạm, cân độ to ở 0,12 giây đầu, mono 22.050 Hz, nằm trong [tieng_dam.js](../../js/audio/tieng_dam.js).

## Báo cáo tiếng đánh tay không (19/12/2026)

**Cách dân dựng tiếng phim làm**
- Mỗi cú đấm, đá tách ba lớp cao, giữa, trầm. Đấm vào thân thường bớt lớp cao, tát vào mặt bớt lớp trầm ([Bruce Tanis](https://designingsound.org/2010/07/23/bruce-tanis-special-editing-hand-to-hand-fight-sound-effects/)).
- Tiếng vung chỉ để cảm thấy, to quá thì thành phim hoạt hình (cùng nguồn).
- Đá trầm và dài hơn đấm. Đổi qua lại nhiều loại đòn, nhiều mức to nhỏ cho khỏi lặp ([Pixflow](https://pixflow.net/blog/punch-impact-sound-effects-for-fight-scenes/), blog bán thư viện tiếng).

**Bệnh đo được ở bản 13**
- 37 mẫu đấm cùng dồn dưới 150 Hz, rỗng quãng 600 tới 2500 Hz. Loa điện thoại phát trầm kém nên cú nào cũng giống nhau.
- 97 tiếng vung, lướt, nhảy tổng hợp trong 33 giây, có chỗ bốn tiếng chồng trong 0,2 giây.

**Bộ tiếng mới (`flow.tiengVo`)**: [tieng_vo.js](../../js/audio/tieng_vo.js), dựng bằng `tools/film/dung_tieng_vo.py`. Có đấm, đấm mặt, đá, tay đỡ, đỡ đá, đòn nhấn, chỏ, KO, vung tay, vung chân, bước, rơi. Mỗi người một lúc chỉ một tiếng vung. Chuỗi đòn liền nhau lên giọng dần. Kiểm bằng `tools/film/do_tieng.py`.

**Nguồn mẫu, đều CC0:** [37 hits](https://opengameart.org/content/37-hitspunches) của Independent.nu, [Swishes](https://opengameart.org/content/swishes-sound-pack), [RPG audio](https://opengameart.org/content/50-rpg-sound-effects) của Kenney.

**Nhạc nền:** một đoạn chạy liền, đừng cắt ghép hay bịt tiếng giữa phim. `long_nhac.py` có `moc` (giây trong bài trùng giây phim), `lui` (độ nhún khi trúng đòn), `--toc=0.9` (chạy chậm cả phim).

**Học từ video mẫu (bản 15):** gió dồn từ trầm lên cao ngay trước cú chạm, cú chạm phủ từ trầm tới trên 10 kHz, đuôi dài, có tiếng hét, nhạc rất thưa. Chỉ học cách dựng, không lấy tiếng của video mẫu. Giọng: [Male grunt/yelling](https://opengameart.org/content/male-gruntyelling-sounds) của HaelDB, CC0. `long_nhac.py --khong-het` bỏ tiếng hét.

**Nhạc của video mẫu:** sau khoảng 10 giây đầu gần như không còn giai điệu, chỉ nền trầm, gió, tiếng đánh, tiếng hét và khoảng lặng. Người dùng chọn kiểu D: dàn trống tự dựng bằng `tools/film/dung_trong_dan.py`, sau thêm câu đàn gảy tự tạo.
