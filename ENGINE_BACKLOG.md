# ENGINE BACKLOG — những gì kịch bản cần mà engine CHƯA làm tốt

Ghi bởi bộ lọc kịch bản (HUONGDAN_KICHBAN.md). Mỗi lần lọc kịch bản gặp ý không làm được / phải né → thêm 1 dòng (hoặc tăng "lần gặp").
Ưu tiên = lần gặp × giá trị cho người xem. Làm xong → chuyển xuống "Đã xong".

| # | Thiếu / lỗi | Kịch bản gặp | Lần gặp | Đang né bằng | Đề xuất làm | Ưu tiên |
|---|---|---|---|---|---|---|
| 1 | Chỉ 2 nhân vật | (khả năng) | 0 | — | 1 vs nhiều (lính phụ), 2 vs 2 | TB |
| 2 | Vũ khí: DAO đã có (`weaponDrop` giữa phim); kiếm / gậy chưa có công thức + chưa rơi giữa phim | Liên hoàn cước | 1 | dùng dao | weaponDrop weapon='katana'/'staff' + công thức chém, đánh bật vũ khí khỏi tay | TB |
| 3 | Chỉ rừng tre (sân thượng chưa thử với duel) | — | 0 | dùng rừng tre | `SCENE` trong file phim, kiểm sân thượng + thêm bối cảnh (mái chùa, đấu trường) | TB |
| 4 | Không có lời thoại / chữ trên màn hình | — | 0 | bỏ thoại | khung chữ ngắn (caption) theo nhịp | TB |
| 5 | Đứng dậy sau ngã thật tốn ~2–2.5s → nhịp chùng | Liên hoàn cước | 2 | đòn medium (đáp chân) | lăn bật dậy nhanh (kip-up 0.6s) trong duel | **Cao** |
| 6 | `slideIn` lướt cố định 250px → xuyên người | Rừng tre | 2 | cấm dùng | lướt tới đúng tầm (dừng trước đối thủ) | Cao |
| 7 | `uppercutPunch` tầm ngắn + khe hở duel → hay hụt | Rừng tre, Liên hoàn cước | 2 | dùng roundKick / chargedPunch hất | uppercut có bước lao người | TB |
| 8 | Mở màn 2 người cùng `airDash` rồi đánh `near` → hụt | Liên hoàn cước | 1 | 1 người lao tới | `near` tính vận tốc 2 bên | Thấp |
| 9 | Nhịp `crossBlock` đôi khi thành trúng thật (đòn xoay gót) | Liên hoàn cước | 1 | chấp nhận | đỡ chắc theo vùng đòn | Thấp |
| 10 | Phim 2 (Combo Overdrive) hỏng test: hết giờ trước nhịp cuối + giật 110px @3.1s | — | — | user bảo để đó | — | (hoãn) |
| 12 | `risingFlipKick` lộn ra sau → hụt tầm khi làm đòn hất (bác sĩ đổi thành né) | Liên hoàn cước | 1 | dùng roundKick hất | lộn tại chỗ, tầm áp sát riêng | TB |
| 13 | Cú kết (special) dễ hụt khi phía trước đổi nhịp → phải thử tay `gap` | Liên hoàn cước | 3 | thử gap 240/280 | `tools/phim.py` tự thử gap khi special hụt | Cao |
| 11 | Camera: chưa chỉ định được từng cảnh ngoài `cam` cơ bản (wide/high/close) | — | 0 | camera tự động | thêm dolly / xoay quanh / split-screen | Thấp |

## Đã xong
- Duel: lăn dậy nhanh (trượt chậm < 260px/s là dậy luôn, động tác dậy ×0.6); đòn chân cường điệu (co gối cao, vươn quá đà, giữ đỉnh) (2026-11-26)
- Quăng duel không cần chụp-giật từ xa: áp sát để quăng bỏ tách người (đầu 2 thế đứng đổ tới chạm nhau), cho áp sát lại 1 lần; bác sĩ phim chữa hụt bằng `gap` thay vì chèn slideIn (2026-11-26)
- 6 đòn đá kiếm hiệp từ mau3: whirlwindKick, butterflyKick, spinSweep, risingFlipKick, splitKick, divingKick (2026-11-26)
- Vũ khí rơi từ trời giữa phim (`weaponDrop`), dao; snap theo `gap` của nhịp (2026-11-25)
- Quăng duel luôn tạch (đầu đổ tới → chân cách ~330px) → `gripT` bỏ khe hở khi áp sát quăng (2026-11-25)
- Xuất video treo "tổng hợp âm thanh" → nạp nhạc theo cửa sổ (2026-11-25)
- Comment nuốt lệnh kẹp snap ở main.js (audit ≠ chạy thật) (2026-11-25)
