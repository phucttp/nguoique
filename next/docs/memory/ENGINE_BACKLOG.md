# Backlog Engine Next

Ghi lại yêu cầu chưa diễn được, bản dựng thay thế và kết quả kiểm tra. Dùng số lần gặp cùng giá trị cho người xem để xét ưu tiên. Xem [lịch sử bản gốc](../../../ENGINE_BACKLOG.md) và [bộ nhớ dự án](BO_NHO.md).

| # | Thiếu / lỗi | Kịch bản gặp | Lần gặp | Đang né bằng | Đề xuất làm | Ưu tiên |
|---|---|---|---|---|---|---|
| 1 | Chỉ 2 nhân vật | (khả năng) | 0 | — | 1 vs nhiều (lính phụ), 2 vs 2 | TB |
| 2 | Vòng đời đạo cụ khi rơi hoặc đổi chủ | Liên hoàn cước, Phá Cự Ly | — | Có kiếm, côn, dao, song luân và đốm sáng. Bản thử Phá Cự Ly có dao rời tay sau va chạm trên không. | Hoàn thiện cho nhiều đạo cụ và kiểm hình trước, trong và sau khi chuyển trạng thái | TB |
| 4 | Không có lời thoại / chữ trên màn hình | — | 0 | bỏ thoại | khung chữ ngắn (caption) theo nhịp | TB |
| 6 | `slideIn` lướt cố định 250px → xuyên người | Rừng tre | 2 | cấm dùng | lướt tới đúng tầm (dừng trước đối thủ) | Cao |
| 7 | `uppercutPunch` tầm ngắn + khe hở duel → hay hụt | Rừng tre, Liên hoàn cước | 2 | dùng roundKick / chargedPunch hất | uppercut có bước lao người | TB |
| 8 | Mở màn 2 người cùng `airDash` rồi đánh `near` → hụt | Liên hoàn cước | 1 | 1 người lao tới | `near` tính vận tốc 2 bên | Thấp |
| 9 | Nhịp `crossBlock` đôi khi thành trúng thật (đòn xoay gót) | Liên hoàn cước | 1 | chấp nhận | đỡ chắc theo vùng đòn | Thấp |
| 10 | Phim 2 (Combo Overdrive) hỏng test: hết giờ trước nhịp cuối + giật 110px @3.1s | — | — | user bảo để đó | — | (hoãn) |
| 12 | `risingFlipKick` lộn ra sau → hụt tầm khi làm đòn hất (bác sĩ đổi thành né) | Liên hoàn cước | 1 | dùng roundKick hất | lộn tại chỗ, tầm áp sát riêng | TB |
| 11 | Camera 3/4, orbit và đổi điểm nét | Phá Cự Ly | 18 hàng gần đúng | Giữ trục dọc, chọn `stage`, `rise`, `pair` hoặc `decision` | So từng hàng được đánh dấu với bố cục và chuyển động máy gốc | TB |
| 15 | Hành động phụ trong cùng ô | Phá Cự Ly | 1 | Đã có 120 hàng và lời gốc trong bảng duyệt. Mỗi ô thường chọn một chuyển động chính. | So lại [13 nhóm chuyển động](../research/PHA_CU_LY.md) với hình xuất, nhất là các điểm nối và động tác đồng thời | Cao |
| 17 | Kết quả thật và giờ chạm lệch chỉ dẫn | Phá Cự Ly | 1 | Bảng duyệt báo đủ 12 nhịp lệch ở JSON cũ và kiểm `window` khi khai báo | Bổ sung kiểm tra hình học cho các cảnh còn diễn bằng keyframe, kiểm cả tín hiệu âm thanh | Cao |
| 19 | Hiệu ứng phụ | Phá Cự Ly | 9 hàng cần xem | Đánh dấu theo dòng nguồn trong báo cáo | Đối chiếu lá, bụi, dư ảnh và bóng với hình trước và sau mốc | TB |

## Đã xong

Ngày 13/12/2026, kiểm trên [bảng Phá Cự Ly](../../films/pha_cu_ly_bang.txt) và bản xuất `out/Pha-Cu-Ly-120-moc.mp4`.

- #14 Đã ghép ba đoạn vào 1.800 hình ở 30 fps. B rời nền trước A. Điểm chạm trên cao nằm ở F1628, khựng 5 hình.
- #16 TXT và MD có bảng bốn cột đi qua biên kịch rồi đạo diễn. Lưu và mở lại phân cảnh JSON giữ đủ 120 hàng. Bảng duyệt cho tua theo dòng nguồn và lưu báo cáo. Các kiểm thử mới là `NEXT-12` đến `NEXT-17`.
- #18 B gượng dậy, khuỵu, nhìn lên, cúi đầu và ngồi xuống. A quay đi. Đã kiểm hình mẫu ở đoạn kết.
- Bộ kiểm thử đạt 209/210. `FILM-02` ở mục #10 vẫn hoãn.

### Các lần trước
- Next dựng được sân đá, đốm sáng có quỹ đạo và phản xạ, mốc `atVideo` và MP4 theo FPS trong kịch bản.
- Dáng nghỉ của Next duỗi chân và giữ bàn chân ổn định. Kiểm thử `NEXT-07/08` kiểm độ cong, trượt chân, nhảy, tiếp đất và tua.
- Bản thử Phá Cự Ly dựng côn lấy và thu lực, Dao lướt thấp rồi chạm vũ khí trên không. `NEXT-11` kiểm độ cao của hai người lúc chạm và dao rơi nhất quán khi tua.
- `tools/film/phim.py` tự thử `gap` khi cảnh yêu cầu chiêu đặc biệt trúng. Giữ khoảng cách mới khi engine xác nhận trúng đúng nhịp, chạy đủ phim và audit không phát sinh lỗi (2026-12-12).
- Duel: lăn dậy nhanh (trượt chậm < 260px/s là dậy luôn, động tác dậy ×0.6); đòn chân cường điệu (co gối cao, vươn quá đà, giữ đỉnh) (2026-11-26)
- Quăng duel không cần chụp-giật từ xa: áp sát để quăng bỏ tách người (đầu 2 thế đứng đổ tới chạm nhau), cho áp sát lại 1 lần; bác sĩ phim chữa hụt bằng `gap` thay vì chèn slideIn (2026-11-26)
- 6 đòn đá kiếm hiệp từ mau3: whirlwindKick, butterflyKick, spinSweep, risingFlipKick, splitKick, divingKick (2026-11-26)
- Vũ khí rơi từ trời giữa phim (`weaponDrop`), dao; snap theo `gap` của nhịp (2026-11-25)
- Quăng duel luôn tạch (đầu đổ tới → chân cách ~330px) → `gripT` bỏ khe hở khi áp sát quăng (2026-11-25)
- Xuất video treo "tổng hợp âm thanh" → nạp nhạc theo cửa sổ (2026-11-25)
- Comment nuốt lệnh kẹp snap ở main.js (audit ≠ chạy thật) (2026-11-25)
