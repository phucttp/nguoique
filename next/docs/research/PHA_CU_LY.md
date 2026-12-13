# Phá Cự Ly · Đối chiếu kịch bản với phim

> Tài liệu này lưu lần duyệt **trước khi nâng cấp**. Để kiểm bản mới, mở [Next](../../index.html), nạp [bảng nguồn](../../films/pha_cu_ly_bang.txt) và chọn **Duyệt kịch bản**. Xem [kết quả ngày 13/12/2026](../memory/BO_NHO.md#phá-cự-ly).

[Mở bàn duyệt 120 mốc](pha-cu-ly.html) · [Biên kịch](PHA_CU_LY_BIEN_KICH.md) · [Đạo diễn](PHA_CU_LY_DAO_DIEN.md)

**A thắng đúng người, nhưng phim làm mất khoảnh khắc A hiểu B.** Lúc A cần chờ và né, phim cho A trúng ở F1240. Lúc hai vai cần gặp nhau trên không, phim cho chạm dưới sân ở F1658. Lúc B cần nhìn A rồi tự dừng, B nằm luôn. Cần sửa cả ba chỗ để khán giả hiểu vì sao trận đấu kết thúc.

## Cách xem kết quả

[Bảng tương tác](pha-cu-ly.html) đặt lời gốc của A, B, máy quay và hiệu ứng cạnh diễn biến trong [bản 60 giây](../../films/pha_cu_ly.json). Tìm một số khung như 1240, chọn một hàng, bấm **Xem đoạn** hoặc tua từng hình. Có 16 hàng dẫn sang cảnh liên quan trong [bản thử 16 giây](../../films/pha_cu_ly_vu_dao.json). Hai phim dùng đồng hồ riêng. Mở trang tại máy có hai MP4 trong `next/out/`. Khi thiếu MP4, phần chữ và nhật ký vẫn dùng được.

Mỗi hàng gốc dài 15 hình ở 30 hình/giây. Mình xếp một nhãn chính theo ảnh hưởng nổi bật nhất trong mỗi hàng. Số liệu là **số hàng kịch bản**, nhiều hàng dùng chung một chuyển động. Không thể dùng chúng để tính phần trăm số động tác engine hỗ trợ.

| Hồi | Lệch tình tiết | Thiếu cụm diễn | Có sẵn, chưa ghép | Đạt một phần | Đúng ý chính |
|---|---:|---:|---:|---:|---:|
| 0–10 giây | 9 | 5 | 1 | 4 | 1 |
| 10–20 giây | 6 | 2 | 8 | 3 | 1 |
| 20–30 giây | 7 | 4 | 2 | 5 | 2 |
| 30–40 giây | 4 | 2 | 4 | 9 | 1 |
| 40–50 giây | 6 | 4 | 2 | 6 | 2 |
| 50–60 giây | 5 | 4 | 5 | 4 | 2 |
| **Tổng** | **37** | **21** | **22** | **31** | **9** |

**Thiếu cụm diễn** nghĩa là chưa tìm thấy chuỗi dựng sẵn thể hiện trọn yêu cầu. **Có sẵn** nghĩa là tìm được dáng, clip hoặc chức năng liên quan, còn phải ghép và kiểm hình. **Đúng ý chính** vẫn có thể cần chỉnh máy quay, chân trụ, nét mặt hoặc âm thanh. Một hàng lệch tình tiết cũng có thể thiếu chuyển động.

## Những chuyển động cần cho phim này

| Nhóm và khung gốc | Vốn có trong Next | Phần còn thiếu hoặc bị bỏ qua |
|---|---|---|
| Dáng mở riêng của A và B · F0–44 | `standAlert`, `standGuard`, `standCrouch` | Chuyển dáng theo vai, đổi chân trước và hướng nhìn khi khoảng cách bắt đầu thay đổi. |
| B đổi hướng hai lần · F270–284, 915–929, 1020–1034 | `run`, `feint`, `skidStop`, `knifeSlipIn` | Một lần chạy có hai lần đổi hướng phân biệt được, chấm dứt dư ảnh đúng nhịp. Lặp cùng hình để khán giả nhận ra. |
| B xuống thấp, tay chạm nền rồi bật dậy · F180–209, 870–884, 1275–1289, 1455–1469 | `handPlant`, `slideLow`, `struggleUp` | Chuyển từ một chân sang tay chống nền rồi đứng lại. Các lần sau phải tốn sức hơn lần đầu. |
| Cặp A và B cùng diễn ở gần · F300–359, 585–644 | `staffHeavySweep` và `knifeSlipIn` trong bản thử, `hold` trong [contacts.js](../../js/combat/contacts.js) | Nối phần lướt, chạm vai trong giây lát, thu người và bước ngang. Bản dài thay lần đầu bằng `nRising`. |
| A diễn vòng liên tục và thu đà · F405–419, 525–539, 1470–1484 | `sSwing`, `sGuard`, `staffHeavySweep` | Vòng liên tục quanh thân, vòng chậm tích sáng và chuyển về cân bằng. Lá và bụi cần theo nhịp chuyển động. |
| B đáp rồi nối ngay sang động tác khác · F390–404, 465–509, 960–989 | `roll`, `aerialFlip`, `cmu_sideflip`, `roundKick`, `cmu_backflip` | Ghép đường bay, tiếp đất rồi chuyển động ngay. F463–522 và F953–990 đang giữ hai thân ở `stand`. |
| Ba nhịp nhanh rồi B tự lùi · F510–539 | Bộ đạo diễn có `knifeCombo`, bản dài chạy ba nhịp gần tương ứng F395, 413, 431 | Dồn ba lần đổi dáng vào ô đã ghi, giữ rõ từng bóng dáng và phản ứng của A. Cần thử thời lượng riêng. |
| B bay lùi rồi đáp vững · F645–689, 1335–1394 | `sideKick`, `airKnockback`, `airLand`, `skidStop` | Hai lượt đều chuyển sang nằm ở F684 và F1386. Thiếu nhịp xoay đáp chân rồi trượt còn giữ được thế chủ động. |
| B khuất và xuất hiện sau ánh sáng · F555–599, 780–824, 990–1034, 1125–1154 | Đã có năm đốm sáng, hai đốm cùng phát F784 | Tách hai kết quả cho hai đốm, phát chuyển động nhân vật cùng lúc với vật thể. Cần lớp bụi che một phần, chuyển nét và hướng nhìn của A. |
| A chờ, B đổi ý giữa chừng · F1185–1244, 1395–1424 | `decision`, `breakBeat`, `feint`, `slip` | Dành khoảng lặng cho ánh mắt, đổi từ cao xuống thấp rồi chao người. A chỉ có hai hình từ lệnh nghỉ đến lệnh tiếp theo của B. |
| B rời đất trước, A theo sau · F1560–1664 | [airStaffClash](../../js/combat/choreography.js) có trong bản thử, F355 chạm và đạo cụ rơi | Cặp thử bắt đầu cùng lúc. Cần nhận tiếp quỹ đạo B đang bay, giữ đúng thứ tự, rồi tách thời điểm chạm trên cao và đáp sân. |
| B quyết định dừng · F1665–1739 | `handPlant`, `kneelPain`, `kneelDefeat`, `sit` trong [moves.js](../../js/motion/moves.js) | Gượng dậy, khuỵu lại, ngước lên, nhìn A rồi buông vai ngồi xuống. Có dáng quỳ riêng lẻ. Hai phim đều thiếu diễn biến này. |
| A quay lưng bước đi · F1740–1799 | `standRelax`, `cmu_walk`, `cmu_walk2`, `fadeAt` | Chuyển sang tư thế nghỉ riêng của A, quay nhẹ, bước, dừng ở tiền cảnh. Cần để B còn thấy được ở xa. |

## Vì sao kiểm thử sạch vẫn sai câu chuyện

1. **Kịch bản đi thẳng vào bước dựng.** Thử đưa nguyên văn tệp vào [NextWriter](../../js/writer/screenwriter.js) thì bộ đọc báo “Có hơn hai màu. Khai báo rõ hai vai ở dòng Nhân vật.” Tệp chứa bảng phân cảnh bốn cột. [storyinput.js](../../js/ui/storyinput.js) đưa JSON có `events` thẳng vào trình phát. [NextDirector](../../js/director/duelstory.js) tự biên dịch khi nhận `stickman-next/1`. Hai JSON hiện có 63 và 14 nhịp, thiếu liên kết ngược tới dòng tác giả. Báo cáo lần này do hai vai trò duyệt độc lập rồi đối chiếu với mô phỏng.
2. **Chỉ một nhịp trong 63 nhịp bản dài có `expect`.** [Timeline](../../js/combat/timeline.js) kiểm thuộc tính này, còn `hit` là chỉ dẫn diễn. Trong 34 kết quả gắn số nhịp có 12 lần JSON yêu cầu né hoặc đỡ nhưng kết quả thành `hit`. Năm lần tiếp xúc của đốm sáng được ghi riêng, không gắn số nhịp. Bộ lọc **⚠ Khác JSON** hiển thị 11 ô vì F76 và F83 cùng ô. Một số cú bật lùi ở cuối vẫn hợp ý tác giả. Cần kiểm lại với lời gốc trước khi đổi.
3. **Giờ bắt đầu khác giờ chạm.** `atVideo` đặt giới hạn sớm nhất. Tự chạy, chờ đáp và chuyển động chậm có thể dịch kết quả. Đo trên lần xuất 30 fps cho thấy F720–734, F1050–1064, F1530–1544 và F1620–1634 đều không có mẫu hình nào rơi đúng lúc bộ đếm khựng đang chạy. Bản dài khựng F1659–1660 sau cú chạm cuối, bản thử khựng F355–359. Đây là số mẫu khi `freeze > 0`, máy quay vẫn có thể rung.
4. **Kết thúc tự động can thiệp vào diễn xuất.** [koTick](../../js/combat/duel.js) đưa người thắng về đứng. `quiet` vẫn có âm thanh. Phim cần giữ quyền diễn cho hai vai qua đoạn B quyết định dừng.

| Lệnh trong JSON bản dài | Các khung ghi nhận `hit` |
|---|---|
| `jump` | F76, F744, F1115, F1312 |
| `slip` | F83, F1240 |
| `block` | F160, F443, F924 |
| `backstep` | F878, F1443, F1578 |

## Thứ tự sửa đề xuất

- **Biên kịch** giữ hai lần B lặp lại tín hiệu và lần A nhận ra. Ghi các kết quả buộc phải có cùng khung gốc, đặc biệt F1240, F1620–1634 và F1665–1799.
- **Đạo diễn** dựng thử đoạn cuối có B rời đất trước và có hậu cảnh hai vai. Dùng lại lần lướt ở hồi 2 và lần giãn khoảng cách ở hồi 3. Giữ lần thứ hai có nhịp khác để khán giả nhìn ra thay đổi.
- **Engine** báo thiếu động tác, đổi vai, sai kết quả và trễ mốc theo hàng gốc trước khi xuất. Khi chưa ghép được một hàng, lưu lý do và phương án gần nhất để tác giả duyệt.

Đối chiếu ngày 13/12/2026 trên hai JSON hiện hành bằng mô phỏng 60 Hz, lấy mẫu theo [render_movie.py](../../tools/film/render_movie.py). [Dữ liệu bàn duyệt](pha-cu-ly-data.js) lưu nguyên ba cột nội dung của 120 hàng gốc, nhật ký rút gọn và nhận xét. Tệp tác giả bị ngắt ở chữ “Gi” trong mục IV.1. Phần bảng 0–1799 và chỉ đạo hiệu ứng còn đủ. Các nhận xét là bản chụp của lần duyệt này, cần đo lại khi thay phim. Chưa thẩm định từng chi tiết hình và âm thanh bằng mắt, tai ở cả 1.800 khung.
