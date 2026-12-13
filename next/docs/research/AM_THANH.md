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
