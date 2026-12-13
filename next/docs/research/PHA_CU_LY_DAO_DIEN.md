# Phá Cự Ly — ghi chú đạo diễn hình ảnh

**Ưu tiên dựng lại từ F1560 đến hết phim.** Khán giả cần nhìn thấy cả hai cùng rời mặt sân, tách ra sau một điểm sáng rồi có thời gian nhìn nhau. Cái kết nằm ở lựa chọn của B. B còn muốn đứng dậy, ngước nhìn A, rồi tự buông vai. A đáp lại bằng một bước chậm và quay đi.

Đối chiếu bảng 120 đoạn trong bản gốc *Phá Cự Ly* với [phim 60 giây](../../films/pha_cu_ly.json), [bản thử 16 giây](../../films/pha_cu_ly_vu_dao.json) và mã Next. Tệp văn bản nhận được dừng giữa mục IV.1. Các mốc dưới đây dựa trên phần phân cảnh và chỉ đạo hiệu ứng còn đủ.

**Cách đọc.** F000 là hình đầu ở 30 hình/giây. Mốc thực tế là hình xuất đầu tiên sau sự kiện, lấy từ nhật ký mô phỏng hai bản trong `next/out/` (`pha_cu_ly_trace.json` và `pha_cu_ly_vu_dao_trace.json`). A màu xanh, B màu đỏ. Trạng thái `stand/stand` mô tả hai chuyển động chính. Nhân vật vẫn có thể thở, chuyển tay hoặc có hiệu ứng phụ. Các nhận định về độ rõ trên màn hình và âm thanh cần kiểm lại trên phim xuất.

## Ba đoạn đã có thể lấy từ bản thử

| Bản thử 16 giây | Kết quả đo được | Cách dựng vào phim 60 giây |
|---|---|---|
| F035–064 | `staffHeavySweep` và `knifeSlipIn` cùng bắt đầu F035. Hai đường chuyển động cùng có mặt tới F063. | Thử cho F300–329. Giữ một toàn cảnh từ lúc hai dáng tách rõ tới lúc B vượt khỏi khoảng sáng. Đọc được hình cao và hình thấp ngay cả khi tắt vệt màu. |
| F166–244 | B diễn trước ở F166, trở về `stand` F186. A bắt đầu F190. Phản ứng ghi ở F210 và F244. | Thử ở F1200–1274 như lần lặp có thay đổi. Giữ cùng phía màn hình với lần trước. Dùng bốn hình chờ cho A nghiêng đầu nhận ra nhịp quen. B phải có phản ứng vai và chân ở lần chờ thứ hai. Đây là lượt diễn nối nhau. |
| F333–380 | `airStaffClash` khởi động F333. Tại F355, A cao 392 px và B cao 342 px theo độ nâng gốc nhân vật. Đạo cụ rời tay. B chạm sân F380. | Thử cho cao trào. Lấy F1625 làm mốc chạm thử, lùi 22 hình về F1603 để bắt đầu cặp diễn. Nếu giữ được 25 hình sau chạm như bản thử, B sẽ tới sân F1650. Đo lại khi có chuyển động chậm và đoạn nối phía trước. |

Ba đoạn có mục đích khác nhau. Lần đầu cho thấy hai lối chuyển động, lần hai cho khán giả chờ xem A đã nhận ra điều gì, lần cuối gom cả hai vào cùng một điểm nhìn. Cần giữ lại phần lấy đà và dư âm của mỗi đoạn. Sao chép riêng hình chạm sẽ làm mất quan hệ giữa hai vai.

## Đọc phim theo từng hồi

| Khung gốc | Phim 60 giây hiện tại | Chỉ đạo diễn xuất, máy và hiệu ứng |
|---|---|---|
| F000–059 | Máy `stage` F002, `pair` F030. B bắt đầu chạy F030, lần chạm đầu F058. Tiêu đề giữ 1,15 giây rồi mờ trong 0,5 giây. | Dành F000–014 cho lá đi ngang và dáng đứng bất đối xứng. F015–029 cho A hơi đổi hướng đầu, B hạ vai. Kiểm chữ khi B bắt đầu chuyển động. Cảnh đặc tả hai chi tiết trong bản gốc còn thiếu. |
| F060–299 | Chuyển bên ở F121, đáp F147, phản ứng F160. Hai lần chạm sau ở F234 và F268. | Theo trọn đổi bên bằng `rise`, về `pair` khi B đáp. F180–194 cần dáng B chạm tay xuống sân rồi nhìn lại. F255–269 chừa khoảng trống giữa hai vai, F270–284 cần hai lần đổi hướng đọc được bằng dáng trước khi thêm dư ảnh. |
| F300–449 | B mở chuỗi ở F304, A phản ứng F316. Lần tiếp xúc trên cao F388 nằm trong khoảng gốc F375–389. | Dùng đoạn thử thứ nhất. Kiểm B vừa nhô khỏi đường cong thì A mới quay theo. Giữ mốc F388 làm chuẩn cho nhịp tiếp theo. F420–434 cần thấy B khựng và đổi ý, A chờ nửa nhịp. |
| F450–599 | F463–522 có 60 hình `stand/stand`. F523 mới có vật thể bay, tiếp xúc F535. | Hai giây này trong bản gốc có đổi hướng, vượt qua nhau và đáp. Dùng `backLeap` hoặc `crossOver` cho một lần đổi hình rõ, để A quay đầu theo chậm hơn B. F525–539 dành cho vòng sáng và khoảng chậm. Vật thể đi tiền cảnh ở F555–569 cần một nhịp riêng. |
| F600–899 | F661 B rời nền, F684 đáp. F702 A bắt đầu tự chạy, F726 mới vào động tác, F744 B lại rời nền. Lần chạm có chỉ định khựng nằm ở F773. Hai vệt bay khởi đầu F784, phản ứng F793 và F795. | Mốc F720–734 cần khựng ba hình. Xem lại độ dài đoạn tự chạy trước khi kéo hiệu ứng về sớm. Giữ cả hai khi các vệt qua khung. F823–847 đã có chuyển bên, dùng bụi mỏng ở chân làm dấu hướng. |
| F900–1199 | F953–990 có 38 hình `stand/stand`, trùng đoạn B cần xoay trên không F975–989. Chạm F1041, B bắt đầu lộn F1054. F1138 có vật thể bay, F1189 có phản ứng. | Cho B dừng đột ngột một lần ở F1020–1034, dư ảnh cắt đúng lúc chân đứng yên. Trước đó cần dáng xoay thật ở F975. Dời trọng âm F1041 vào F1050–1064 nếu giữ yêu cầu khựng bốn hình. Để khán giả thấy A chao rồi lấy lại thăng bằng ở F1185–1199. |
| F1200–1499 | F1203 máy toàn. F1256 có tiếp xúc, F1267–1292 trở lại `stand/stand`. F1359 B bay, F1386 đáp. F1394 đổi thẳng sang bước chạy. F1466–1499 cả hai lại ở `stand`. | Dùng lần lặp có thay đổi. Chọn `decision` thiên A ở đầu hồi, về `pair` trước khi hai dáng giao nhau. Giữ F1359. Thêm nhịp B chao, đặt tay xuống rồi lấy hơi F1455–1469. Cho B bắt đầu chuyển động từ F1470 để F1500 đã có tốc độ. |
| F1500–1559 | F1500 mới bắt đầu chạy chậm. F1531 có phản ứng đúng cửa sổ F1530–1544. F1553–1560 cả hai về `stand`. | A gần như bất động, đầu theo B. Hạ vai B sau F1531 và cho B nhìn lên lại. Giữ gần hai vai đến hết F1559, dành độ sáng mạnh nhất cho hồi cuối. |

## Dàn cảnh kết

Bản dài cho B nhảy ở F1602. F1621 A bắt đầu chuyển động cuối khi B còn ở cuối `jump`. F1623 B đã về `stand`. **F1658 mới có tiếp xúc, lúc cả hai có độ nâng bằng 0.** Điểm chạm muộn 24 hình so với hạn cuối F1634. B đáp F1673, chuyển sang nghỉ F1686. Lệnh `ko` chạy F1708. Từ F1726 tới F1799 trạng thái giữ ở `stand/down`. Hai bản đều thiếu phần đối diễn sau khi đáp.

| Khung đích | Dàn cảnh đề nghị | Kiểm khi xem từng hình |
|---|---|---|
| F1560–1589 | A chuyển trọng lượng về phía trước, B đã bắt đầu ngả ra sau. Máy mở dần. | Hiện B chỉ vào `chestKnockback` F1578. Cần nối phản ứng này với cặp diễn trên cao để B không đứng thẳng lại giữa hai nhịp. |
| F1590–1619 | Giữ `rise` xuyên suốt. Cho B đi lên trước A như bản gốc. Hạ sáng nền khi hai dáng gần nhau. | Cặp thử hiện khởi động đồng thời. Cần chỉnh phần đầu của hai đường diễn để phân biệt ai lên trước. Xem từ chân tới đỉnh hình, giữ được mặt sân làm mốc. |
| F1620–1634 | Một chớp xanh trắng tại điểm chạm, giữ dáng năm hình. Thấy đạo cụ tách khỏi tay B. | Cả hai cùng ở trên không. Đạo cụ chỉ xuất hiện một lần, sau đó rơi riêng. Mở lại từ giữa đoạn phải ra cùng hình. |
| F1635–1664 | Cho mắt theo B qua khoảng trống. Giữ A ở mép còn lại tới khi đáp. Một vòng bụi trên sân khi B chạm đất. | Có hai sự kiện cách nhau rõ, chớp trên cao và bụi dưới sân. Kiểm để sóng đất tự sinh lúc chạm trên cao không lấn mất nhịp đáp. |
| F1665–1694 | B chống tay, nâng thân, khuỵu lại. A dừng đuổi. Đẩy máy thiên B lúc mặt B vừa ra khỏi bụi. | B phải dừng ở một gối, mắt hướng lên. Tránh trượt chân khi chuyển từ vật lý sang tư thế chủ động. |
| F1695–1739 | Mở lại hai người. B ngước nhìn, A bước một bước. B cúi đầu rồi ngồi xuống, A thả vai. | Đặt ba hình cạnh nhau ở F1695, F1715, F1735. Hướng đầu và độ cao vai phải kể được quyết định của B ngay khi tắt tiếng. |
| F1740–1799 | A xoay nhẹ, bước đi, dừng. B ở sau, ánh sáng tắt. Lùi máy từ F1740 rồi mờ đen F1785–1799. | `fadeAt` hiện đặt 59,46 giây, xấp xỉ F1784. Giữ khoảng này sau khi đã ráp lại thời lượng. Kiểm bóng đổ và dáng cuối trước khi hình tối. |

## Những gì có thể dùng ngay và phần cần bổ sung

- **Diễn xuất.** [moves.js](../../js/motion/moves.js) có `handPlant`, `kneelPain`, `kneelDefeat`, `standAlert`, `standOver`, `standRelax`. Cả hai phim chưa gọi `pose` trực tiếp. `struggleUp` có sẵn đoạn nằm → chống tay → quỳ tại 60% thời lượng, rồi đứng lên. Lấy phần đầu làm mẫu, bổ sung chuyển động khuỵu lại, ngẩng, cúi rồi ngồi. Cần một đoạn quay lưng và bước đi có bóng dài cho A.
- **Chuyển động đôi.** [choreography.js](../../js/combat/choreography.js) có ba đoạn đã thử và quỹ đạo đạo cụ rời tay. Bản dài chưa dùng chúng. Cần bổ sung nhịp nối từ diễn xuất dưới sân lên cảnh trên cao, rồi từ tiếp đất sang ngồi dậy. Trì hoãn hoặc bỏ `ko` trong phần diễn cuối. [duel.js](../../js/combat/duel.js) đặt máy `ko`, trả người thắng về đứng và vẫn gọi tiếng `slam` khi `quiet` bật.
- **Máy dọc.** Hai phim dùng `stage` 0,68, `pair` 0,82 và `rise` 0,76. Có thể thử `decision` 1,10, lệch tâm 32% về người được chỉ định. Đây là mức tối đa vì máy tự lùi để giữ cả hai. Khi hai người đã cách xa, cần thử khung riêng cho B. Máy giữ bố cục chặn việc tự đổi sang `follow` cho đến khi hết hạn hoặc có chỉ dẫn khác. Đặc tả mắt, góc 3/4, xoay quanh sân và chuyển nét tiền cảnh cần thiết kế riêng.
- **Lớp hình.** [scenes.js](../../js/render/scenes.js) đã vẽ bóng, dư ảnh, vệt, hạt và lá. [landscape.js](../../js/render/landscape.js) có sân đá. Cần kiểm ở F075, F300, F540, F1020, F1425 và F1650 xem lá có đi theo cung chuyển động, bụi có hướng, vệt đỏ có ngắt, sỏi có bật đúng lúc. Ưu tiên vệt xanh rộng, vệt đỏ mảnh và khoảng trống giữa hai đường. Giữ chế độ `soft` khi thử trên điện thoại.

## Thứ tự duyệt

1. **Xem tắt tiếng và tắt bớt lớp sáng.** Dựng riêng F1560–1799 trước. Duyệt bốn hình bắt buộc gồm cả hai ở trên cao, hai đường rơi tách nhau, B ngước lên, B cúi đầu khi A rời đi. Sau đó xem liền F300–539 và F1200–1499 để nhận ra lần lặp có thay đổi.
2. **Đo lại theo hình xuất.** [timeline.js](../../js/combat/timeline.js) coi `atVideo` là mốc sớm nhất. Chờ đáp, tự chạy, khựng và chạy chậm đều có thể làm lệch đỉnh động tác. Đếm riêng F720–734 và F1530–1544 mỗi lần ba hình, F1050–1064 bốn hình, F1620–1634 năm hình. [main.js](../../js/ui/main.js) xử lý phản ứng đỡ trong `duel` bằng 1–2 bước mô phỏng. [vfx.js](../../js/render/vfx.js) giới hạn khựng thông thường, ngoại lệ khi `big` bật. Ghi số 6 hoặc 10 trên nhịp chưa đủ để xác nhận số hình đứng ở 30 hình/giây.
3. **Ráp nhạc sau khi chốt đỉnh hình.** Bản dài đặt mức nhạc 0 từ 53,96 đến 54,45 giây, tức xấp xỉ F1619–1633. Nhạc đã được bật lại trước chạm F1658. Nếu chạm mới ở F1625, thử ngắt từ F1622. [audio.js](../../js/audio/audio.js) vẫn để đuôi nốt trước ngân khi mức nhạc bằng 0. Nghe riêng ba hình trước điểm chạm, tiếng đáp và khoảng lặng sau đó.
4. **Xem đủ 60 giây theo khung dọc.** Duyệt lại đầu, cuối và các đoạn đứng lâu ở tốc độ thật trên màn hình nhỏ. Xác nhận đủ 1.800 hình, không mất đầu hoặc chân khi đổi độ cao, không che hướng nhìn bằng chữ hay bụi. Kiểm lại ảnh khi tua tới F1625, F1650, F1695 và F1770.
