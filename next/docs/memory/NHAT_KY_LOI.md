# Sổ lỗi chuyển động và cách engine xử lý

Dành cho mọi phiên làm engine, kể cả Codex và Gemini. Người dùng chốt ngày 14/12/2026: phân tích phim là để **engine tốt hơn**, phim chỉ là bài thử. Mỗi lỗi tìm thấy đều ghi ở đây, kể cả lỗi chưa sửa và cách sửa đã thất bại.

## Cách ghi

1. Ghi triệu chứng người xem thấy, nguyên nhân đã kiểm chứng, cách xử lý và cách bắt lại. Nguyên nhân mới đoán thì ghi "đoán".
2. Sửa ở engine trước, để phim sau tự hưởng. Chỉ ghi tay trong kịch bản khi đó là ý đồ riêng của cảnh.
3. Lỗi đo được thì thêm vào bộ chấm, để lần sau máy tự báo.
4. Mỗi lỗi có mã. Commit và biên bản họp nhắc mã đó.

**Phạm vi:** `flow` là mọi phim kiểu liền mạch. `tay` là phải ghi trong kịch bản. `câu đòn` là luồng dựng từ bảng.

## Cơ thể và động tác

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| CT-01 | Đòn dừng rồi mới sang đòn sau, đơ | Mỗi hàng bảng là một động tác rời, mốc nào cũng dừng | Dải mốc liên tục đi xuyên qua mốc, vận tốc nối liền (`Flow.track`) | flow | Tiêu chí 7 |
| CT-02 | Cả người tới đích cùng lúc như rô bốt | Mọi khớp chung một giờ | Hông đi trước, đầu và tay trễ theo sau (`LAG`), tay đầu có quán tính (`drift`) | flow | Mắt |
| CT-03 | Chân như trượt trên sàn khi lướt nhanh | Chân trụ không hề trôi. Cả hai chân cùng nhấc rất thấp trong 0,08–0,13 giây nên nhìn như trượt băng | Chân giữ chỗ, đi xa thì nhấc bước (`foot`, `STEP`). **Chưa sửa** chỗ hai chân cùng nhấc: cần bước nối tiếp hoặc nhấc gối cao như chạy | flow | Tiêu chí 12 |
| CT-04 | Gối, khuỷu lật bên trong một khung lúc xoay người | Đổi hướng mặt đổi luôn chiều gập | Cho khớp đi qua giữa (`bend`) | flow | Tiêu chí 8 |
| CT-05 | Khớp giật dù đường đi đúng | Vận tốc đổi quá gắt trong một bước | Giới hạn độ đổi vận tốc (`calm`), bỏ qua chi đang ra đòn | flow | Tiêu chí 8 |
| CT-06 | Nhảy như được nhấc lên | Không nhún | Tự tìm lúc rời đất rồi hạ hông trước đó (`takeoffs`, `crouch`) | flow | Tiêu chí 5 |
| CT-07 | Đáp đất nhẹ như giấy | Không lún sau khi chạm sàn | Hông lún nhanh rồi bật lên, kèm bụi (`landing`) | flow | Tiêu chí 6 |
| CT-08 | Trúng đòn mà đứng trơ, chân dính sàn | Không có phản lực | Gập chữ C ngay khung chạm (`fold`), hai chân cày lùi 0,12 giây (`_skid`) | flow | Tiêu chí 14 |
| CT-09 | Đỡ đòn chỉ bằng tay | Thân không nhận lực | Xuống tấn trước lúc chạm, trượt lùi sau khi chạm (`brace`) | flow | Tiêu chí 3 |
| CT-10 | Đá lửng lơ, chân chưa duỗi | Thiếu nén gối và nhịp giữ | Công thức cú đá nén, bung, giữ, thu (`films/soan/da.py`) | tay | Tiêu chí 2 |
| CT-11 | Nhảy bay qua bay lại không mục đích, quỹ đạo giống nhau | Kịch bản thiếu lý do, đường bay đối xứng | Cú nhảy theo mục đích, quỹ đạo không đối xứng (`films/soan/nhay.py`) | tay | Mắt |
| CT-12 | Lăn mà đầu chui dưới sàn | Động tác dựng sẵn không biết sàn | Tính lại cú lăn, điểm thấp nhất luôn tựa sàn | câu đòn | Mắt |
| CT-13 | Bay ngược hướng hoặc người bị lộn sai chiều khi ngã | Dấu của góc thân `r` dễ nhầm | Quy ước: ngã ngửa là `r` âm, nằm khoảng −1,52 | tay | Mắt |

## Vũ khí và điểm chạm

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| VK-01 | Đòn hụt mà đối thủ vẫn văng | Đòn không có mục tiêu | Kéo hai bên về đúng một điểm quanh lúc chạm (`meet`) | flow | Tiêu chí 1 |
| VK-02 | Tay đâm xuyên vào giữa thân | Nhắm thẳng tâm khớp | `short` dừng ở mép thân, `low` hạ điểm chạm | tay | Tiêu chí 1 |
| VK-03 | Tay sau rời khỏi côn | Tay và côn tính riêng | Côn đi trước, hai tay bám theo (`gripStaff`) | flow | Tiêu chí 4 |
| VK-04 | Côn sát sàn lật bên trong một bước | Sàn đẩy lệch góc côn đột ngột | Phần lệch chỉ đổi dần (`turnEase`) | flow | Tiêu chí 8 |
| VK-05 | Vệt cũ che mất chỗ chạm lúc khựng | Vệt đứng yên trong lúc khựng | Xóa vệt trước khi khựng (`duet.js`) | câu đòn | Mắt |
| VK-06 | Không thấy ai nắm ai | Lúc gạt hay nắm tay trôi qua quá nhanh, tia sáng che | `grips` giữ tay bám, `quiet` bớt tia, quay chậm ngắn | tay | Mắt |
| VK-07 | Hai người chồng nhau, vòng sáng nổ đè lên, không rõ ai đánh ai | Hai cái đầu chỉ cách 57–91 px lúc chạm, thân vẫn cách hơn 220 px. Vòng sáng to bằng nhau cho mọi đòn | Vòng sáng và tia tự nhỏ tới 35% khi hai người gần nhau (`strikeFx`). Khoảng cách đầu **chưa sửa**, phải đổi dáng | flow | Tiêu chí 11 |

## Máy quay

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| MQ-01 | Cắt cảnh liên tục, khó theo dõi | Mỗi đòn một góc máy | Một máy liền (`flow.tall`), không cắt, không nghiêng | flow | Mắt |
| MQ-02 | Quay chậm thì sàn nhích từng nấc | Người được nội suy, máy thì không | Nội suy cả máy (`camWas`, `viewT`) | flow | `do_may.py`: khung máy giật trên 5 px |
| MQ-03 | Máy dính cứng vào người hoặc rung loạn | Không có quán tính, rung ngẫu nhiên | Auto-Camera: đón hướng, nhích chậm, giật theo hướng đòn | flow | `do_may.py` |
| MQ-04 | Đón hướng chạy làm người lọt ra mép | Đón trước không biết khung chật | Giới hạn theo chỗ trống còn lại (`room`) | flow | `do_may.py`: khung có người ngoài hình |
| MQ-05 | Máy chỉ giật khoảng nửa mức ghi trong spec | Quy đổi lực lò xo tính theo công thức liên tục, trong khi engine chạy từng bước 1/60 giây | Đo lại hệ số, `PX = 137` | flow | `do_khung.py` |
| MQ-06 | Có khựng mà nhìn không thấy khựng | Người đứng yên thật nhưng máy giật ngay trong lúc khựng, 2–8 px mỗi khung | Máy đứng yên lúc khựng, để dành lực giật tới khi hết khựng (`AutoCam.shake`) | flow | Tiêu chí 13 |
| MQ-07 | Người sát mép phải, bị tre tiền cảnh che | Bộ đo chỉ báo khi lọt hẳn ra ngoài. Góc nghiêng làm người bên phải gần ống kính hơn nên dạt ra mép | Dời máy để đầu và thân cách mép 12% (`safe`). Tre còn 35% | flow | Tiêu chí 10 |
| MQ-09 | Phép giữ lề làm máy giật hoặc dời sai hướng | Bốn lỗi nối nhau: lấy giá trị lớn nhất không lọc nên gãy; lọc xong bị trễ; so người ở tương lai với tâm máy hiện tại; tính ngược chiều ngả của đầu khi quay mặt trái | Lọc hai lớp, nhìn trước 8 bước để bù trễ, tâm máy tính theo từng bước (`middle`), nhân chiều mặt | flow | `do_may.py`: khung giật trên 5 px |
| MQ-08 | Đòn đắt nhất lại yếu đi | Bớt zoom đồng loạt, không phân biệt đòn đắt và đòn phụ | Ghi `best` ở điểm chạm, máy tự vòng thêm 30 độ, hạ thấp rồi trở về (`AutoCam.best`) | tay | Mắt |

## Cách vẽ 2.5D

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| VE-01 | Lên 2.5D thì đơ, xấu | Bộ vẽ mới bỏ mất lưng cong, khớp bo, vệt, bóng mờ | Chiếu khớp rồi dùng lại bộ vẽ 2D (`Orbit.flat`) | flow | `do_muot.py` |
| VE-02 | Chân như trượt, lơ lửng | Bàn chân vẽ ở độ sâu 24 px, bóng đặt ở 42 px | Bóng dùng cùng độ sâu với bàn chân | flow | Mắt, **chưa đo** |
| VE-03 | Bay cao mất cảm giác độ cao | Bóng nhạt còn 20%, chìm vào sàn tối | Giữ tối thiểu 32% độ đậm, co còn 50% bề ngang | flow | Mắt |
| VE-04 | Đường gạch tranh mắt với bàn chân | Ron sàn đậm đều khắp nơi | Ron nhạt 30% quanh chân trụ | flow | Mắt |
| VE-05 | Đuôi vệt côn thành mảng tứ giác | Đuôi vệt đậm gần bằng đầu | Đuôi nhạt 25% (`tail`) | flow | Mắt |
| VE-06 | Góc cận tối rối, lóe che tay | Tia và vòng sáng giữ nguyên ở góc cận | Bỏ vòng, bớt tia khi máy xoay sâu (`bits`) | flow | Mắt |
| VE-07 | Vết nứt chỉ chạy một đường | Vẽ theo mặt ngang | Tỏa mọi phía trên mặt sàn (`crack`) | flow | Mắt |
| VE-08 | Máy xoay góc thì sàn gạch biến mất, nét nhân vật đổi kiểu giữa chừng | Góc xoay dùng bộ vẽ góc cận, máy hạ quá sát sàn | Góc xoay vừa (`soft`) giữ sàn và nét của góc nền, chỉ đổi phép chiếu. Góc nhìn xuống không dưới 0,09 | flow | Mắt, dải khung quanh cú xoay |
| VE-09 | Nền đứng im lúc máy xoay hoặc khi chạy xa | Độ trôi nền bị chặn cứng ở 850 px, phần xoay cộng trước khi chặn nên mất | Nén dần thay vì chặn, phần xoay cộng riêng | flow | Đo độ lệch nền giữa các khung |
| VE-10 | Làm bóng đậm hơn vẫn không thấy lúc bay | Sàn tối sẵn, đen trên đen | Lót vũng sáng nhạt quanh bóng | flow | Mắt |
| VE-11 | Góc chính diện sâu của thức 8: 4,03 giây thân Xanh khuất sau Đỏ, 4,2 giây chi co méo | Chưa kiểm, Gemini báo từ khung tĩnh | **Chưa sửa** | tay | Mắt |

## Nhịp

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| NH-01 | Động tác nhanh quá, không kịp nhìn | Nhịp đều, không có chỗ giãn | `Nhịp phim`, `Nhịp F…` trong bảng; `GIAN` trong tệp soạn | tay | Mắt |
| NH-02 | Đòn nào cũng nặng như nhau, không có cao trào | Khựng, zoom, giật gần bằng nhau | Cấp cho đòn chính, bớt ở đòn phụ. Khựng tối đa 4 khung | tay | `do_khung.py` |
| NH-03 | Bỏ khựng ở chuỗi chạm phụ thì đoạn đó bị gấp | Ba chạm từ 1 khung về 0, bỏ cả quay chậm lúc gạt tay | Không ghi `freeze` thì chạm phụ khựng 1 khung, đòn nặng 4 khung. Không đòn nào quá 4 | flow | `do_khung.py` |

## Thế cầm và ngã, người dùng báo 14/12/2026

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| TC-01 | Ngã ngửa mà hai tay vẫn ôm côn | `gripStaff` ép tay sau bám côn ở mọi lúc | Engine tự tìm quãng nằm (`downs`), tay sau rời côn chống sàn (`palm`) | flow | Tiêu chí 15 |
| TC-02 | Nằm rồi bật dậy trong 0,2 giây, không chống tay | Soạn kiểu búng lưng cho nhanh | Bài `chong_day` trong `nhay.py`: hạ chân, ngồi, đẩy tay, rút chân, ngồi tấn. Dài từ 0,65 giây | tay | Tiêu chí 15 |
| TC-03 | Côn lúc nào cũng hai tay, một chỗ nắm | Khoảng cách hai tay cố định 75 px | Bảng `HOLD`, khóa `g` ở mốc, hàm `the(tầng, kiểu)`. Không ghi thì engine tự chọn theo đòn | flow | Mắt |
| TC-04 | Nằm thì côn cắt ngang người và chọc xuống sàn | Góc côn ghi theo thân, thân xoay thì côn xoay theo | Hàm `tay_san` tính theo mặt sàn. Phần dài của côn nằm về phía xa đối thủ | flow, tay | Mắt, Gemini soi |
| TC-05 | Côn nâu chìm vào nền, dao là miếng trắng | Vẽ bằng một hai nét | `weaponArt` dùng chung cho góc ngang và góc xoay | chung | Mắt |
| TC-06 | 30,6 giây Xanh bị quật ngay dưới chân Đỏ, côn và hai người chồng nhau | Hai người cùng một chỗ trên sàn | **Chưa sửa**, cần dời chỗ rơi của Xanh | tay | Gemini soi |
| TC-07 | Xanh cầm côn chạy trông kỳ: côn gác ngang cổ, đầu chúc ngược, chạy gần như tại chỗ | Không có dáng chạy chuẩn, góc côn viết tay từng mốc, quãng chạy chỉ 130 px | `TU_THE` và `di_chuyen` trong `nhay.py`: côn ép hông, đầu trước chếch 17 độ, mỗi bước có lúc xoạc và lúc trụ. Dời chỗ bật nhảy để chạy 230 px | tay, dùng chung | Mắt, Gemini soi góc |
| TC-08 | Xanh nhiều động tác thừa, không hiểu để làm gì | Múa côn lấp chỗ trống giữa hai đòn, có đoạn quay 380 độ lúc lùi | `thay_doan` thay bằng thế thủ, `gan_vong` bỏ vòng quay thừa. Tổng quay vô ích từ 2015 độ còn khoảng 610 độ, một phần nhờ phép đo tính thêm lúc lấy đà | tay | `do_thua.py` |
| TC-09 | Xanh "hèn": lưng thẳng, chân chụm, hai tay ôm côn trước bụng | Tấn hẹp, hai tay cách 115 px, côn ngắn 0,94 lần người | Côn 650 px (1,42 lần), hai tay cách 215 px, thủ đánh tấn rộng 284 px, mũi côn 36 độ. Đi và chạy vắt côn chéo sau lưng, côn vẽ dưới mọi lớp thân và tối hơn | flow | `lop` đo góc, Gemini soi |
| TC-10 | Côn dài thì chọc sàn ở mọi dáng dựng côn | Chỗ nắm cố định | `floorSlide`: tay trượt dọc thân côn về phía đầu chạm sàn trước, hết cỡ mới xoay côn | flow | Mắt |
| TC-11 | Côn đâm xuyên, đầu lòi sau lưng Đỏ 140–270 px | Tay chưa trượt xong thì côn đã chạm, thế đứng giành quyền với đòn đánh | Đòn đánh ưu tiên hơn thế đứng, trượt xong đúng bước chạm | flow | `do_xuyen.py` |
| TC-12 | Đòn côn thiếu lực | Không có nhịp nén, đòn nào cũng khựng như nhau | `coil`: hông hạ, vặn ngược, bụi chân sau. Côn trúng người khựng 5 khung, người trúng rung 3 px, nện sàn hụt khựng 2 khung kèm nứt gạch | flow | `do_khung.py` |
| TC-13 | Đỡ như "ôm cột": côn dựng đứng, đòn chạm vào đuôi hay tay, thân ngửa ra sau | Góc côn lúc đỡ do từng mốc tự đặt, điểm chạm rơi đâu cũng được | `block` trong flow.js: chéo 53 độ (nhìn qua máy 2.5D khoảng 62) hoặc ngang 12 độ quá đầu, tâm hai tay đón điểm đòn tới, thân chúi 11 độ, lùi khoảng 9 px | flow | Đo góc và chỗ chạm từng pha, Gemini soi cận cảnh |
| TC-14 | Mũi côn cụt, đuôi thò dài sau lưng | Xanh đứng quá gần nên tay bị kéo về phía mũi; tay sau trượt tự do | `dai_con` đặt chỗ chạm ở 232 px, `gripStaff` không cho đuôi quá 36%: 203 còn 13 bước | flow, soan | Đo |
| TC-15 | Vắt côn sau lưng mà trông như ôm sào trước ngực | Đầu côn cao ngả về trước mặt, tay kéo xa người 138 px | Tay duỗi thẳng ngang hông, đầu cao ngả ra sau lưng như ảnh mẫu | soan | Gemini so ảnh mẫu |
| TC-16 | Hai tay trông như chụm một chỗ dù cách nhau 160–240 px | Bàn tay sau chìm sau thân và sau côn | `gripFists`: hai nắm tay vẽ đè lên côn | stickman, orbit | Gemini soi cận cảnh |
| TC-17 | Dao lấn qua côn vào người | Đao vẽ dài 128 px, engine tính 100 | Điểm chặn ở 116 px | noi.py | Gemini |
| TC-18 | Bản 9 bị chê tệ hơn bản 8: cho Xanh đi bộ áp sát Đỏ | Hiểu sai ý. Xanh dùng côn dài nên phải giữ cự ly, không chủ động tiếp cận | Đã trả phim về bản 8. Dáng chạy chờ ảnh mẫu của người dùng | soan | Người dùng xem |
| TC-20 | Chèn thêm giây thì đòn phía sau trượt 26–74 px | Quãng chèn lẻ khung, điểm chạm rơi giữa hai khung | Quãng chèn phải là bội của 1/60 giây | soan | Tiêu chí 1 |
| TC-21 | Cách cầm côn lúc chạy sai ba lần | Đoán theo chữ, chưa có ảnh đúng dáng chạy | Theo ảnh người dùng gửi: hai tay ép côn dọc thân, song song lưng đang chúi, đầu côn vượt qua đầu (thế `chay`) | soan | So với ảnh mẫu |
| TC-22 | Côn quét ngang mà như biến mất giữa chừng | Góc `q` của côn trùng trục nhìn của máy, côn chĩa thẳng vào ống kính | Chọn cung quét không đi qua q = −(π/2 − yaw). Phim này: yaw 0,35 rad, q từ −0,56 đến +1,2 | soan, orbit | Gemini |
| TC-23 | Cầm ngược dao mà lưỡi đâm ra sau lưng | Góc lưỡi ghi tay, không theo cẳng tay | Cầm ngược thì engine tự nép lưỡi dọc cẳng tay | flow | Gemini |
| TC-24 | Cú đẩy kết: hai người lồng vào nhau, côn xuyên lưng | Đứng quá gần, tay cao hơn bụng 60 px, Đỏ gập 0,95 rad về phía Xanh | Hạ tay ngang bụng, Đỏ gập 0,72 rad và tách ra ngay. Côn nghiêng 62 độ vì nằm ngang thì góc bên không thấy côn | soan | Khe hở 70 còn 15 px |
| TC-25 | Đỡ côn mà lưỡi địch như cắm vào bụng | Thế đỡ tự dựng kéo côn về sát người khi địch đứng gần | `xa` ở điểm chạm: côn cách cổ ít nhất bấy nhiêu px | flow | Gemini |
| TC-26 | Vệt hồng trắng hình đa giác khi chỉ đổi thế cầm | Mũi dao quay nhanh thì vẽ vệt, dù không chém | `flow.tatvet:[{by,t0,t1}]` | flow | Gemini |
| TC-27 | Tua phim lại thì đao đã nằm sẵn dưới sàn | `seek` tạo nhân vật mới nhưng giữ `flowLost` và `_white` cũ | Xóa trong `World.reset` | world | Codex đọc mã |
| TC-28 | Đao đã rơi khỏi tay vẫn đánh trúng | Điểm chạm chỉ xét giờ | Đao đã rời tay thì bỏ điểm chạm | flow | Codex đọc mã |
| LV-09 | Gemini báo gối chân lăng không nhấc cao lúc chạy | Hai chân cùng màu nên khung tĩnh khó đọc | Đo khớp: gối 228–244 px, hông 167 px. Không sửa theo | – | Đo khớp |
| LV-08 | Phép đo chỉ chạy trên engine mới thì phim cũ cũng hết lỗi | Luật mới tự sửa phim cũ lúc chấm | Tắt luật rồi chấm lại, phải thấy lỗi hiện ra thì phép đo mới đáng tin | – | – |

## Trận đại chiến, bản 1 và bản 2, 14/12/2026

| Mã | Thấy gì | Nguyên nhân | Xử lý | Phạm vi | Bắt lại bằng |
|---|---|---|---|---|---|
| DC-01 | Người dịch chuyển tức thời 114 px trong một khung, kéo theo đòn lệch 79 px | Cú bay bắt đầu ở chỗ khác chỗ người đang đứng | Sửa điểm đầu. `soat()` báo "nhảy chỗ" khi hai mốc sát nhau mà cách xa | dao_dien | `--soat` |
| DC-02 | Thêm bớt một nhịp thì đòn phía sau lệch | Nhịp bắt đầu ở giờ lẻ khung, giống TC-20 | `nhip()` làm tròn giờ đầu nhịp theo 1/60 giây | dao_dien | `chinh_cham.py` |
| DC-03 | Khói Độc Long nuốt mất người | Khói sinh ngay tại hông, người treo thì khói dồn lại | Khói sinh sau đuôi 130 px, người chậm thì thôi nhả. Khói của `sectAir` vẽ ba lớp mềm | sect | Gemini |
| DC-04 | Chuông vàng lóa che Xanh, vỡ mà vỏ còn nguyên | Ba lớp chuông chồng nhau, không có hiệu ứng vỡ | Chuông rạn tô nhạt, thêm `fx:'chuongVo'`, `part:'dinh'` cho tia lửa ở đỉnh | sect | Gemini |
| DC-05 | Đòn hồi mã: côn nằm sẵn qua người Đỏ trước khi đâm | Thế `motduoi` kéo tay về đuôi, lúc chạm côn lại thụt vào | Cầm `mot` rồi chạm ở `s` lớn để côn phóng ra. Điểm chạm nhận thêm `g` | flow, soan | Gemini, `do_xuyen.py` |
| DC-06 | Đao rơi cắm ngang chân Xanh và cổ Đỏ ở cảnh kết | Đặt chỗ cắm mà chưa đo chỗ người dừng | Cắm giữa hai người và ngoài đầu Đỏ, rơi sau khi Xanh lùi xong | soan | Đo vị trí khớp |
| DC-07 | Lúc trượt rạp, đao dựng đứng trên lưng | Góc đao cộng thêm độ chúi của thân | Trượt rạp thì ghi góc đao khoảng −4,1 thay cho −3,0 | soan | Gemini |
| DC-08 | Đòn hồi mã còn khó đọc, Gemini chấm 4/10 | Đầu Xanh tròn nên không thấy đang quay lưng, Đỏ đứng ngay phía sau | **Chưa sửa xong** | soan | Gemini, người dùng xem |
| DC-09 | Côn thò ra ngoài chuông vàng | Côn 650 px, chuông rộng 470 px | Đặt chéo, vẫn thò một đầu. **Chưa sửa** | soan, sect | Gemini |
| DC-10 | So ảnh engine báo phim cũ đổi hình | `pha_cu_ly_0` tự lệch 3/6 khung khi so engine với chính nó | So engine với chính nó vài lần trước khi kết luận có lỗi | – | `. .` hai lần |
| DC-11 | Tay và vũ khí giật khi đổi tay cầm hay đỡ liên tiếp | Đổi tay tức thời, góc đỡ bị đặt lại mỗi đòn | Chuyển tay trong 0,13 giây, giữ góc đỡ giữa các đòn, gập người qua 3 khung. Còn 11 chỗ, phần lớn ngay trên ngưỡng | flow | `cham_tieu_chi.py` |
| DC-12 | Côn quay thừa một vòng khi né trong chuỗi hai đầu côn | `lam_ne` tìm góc gần nhất theo cả vòng, trong khi cầm giữa thì hai đầu như nhau | Cầm giữa thì tính theo nửa vòng | dao_dien | Đo khớp |
| DC-13 | Đầu rồng và đầu rắn bay khỏi khung, không nhận ra con gì | Linh thú phóng thẳng. Lần sửa đầu còn kẹp sai hệ tọa độ vì chưa tính phóng và dời của máy | Tới đối thủ thì vòng lên, kẹp theo khung máy (`kx`, `ky`) | linh | Gemini |
| DC-14 | Linh thú kiểu `theo` mất thân khi chụp khung lẻ | Đường bay chỉ ghi lúc vẽ | Ghi trong bước mô phỏng (`Linh.ghi`) | linh, world | `khung.py` |
| DC-15 | Đòn nặng của Xanh trông nhẹ, Gemini chấm 4–4,5/10 | Côn xoay chéo lúc chạm, Xanh thu thế sớm, không có nhịp nén, Đỏ nảy lên trời rồi đáp ngồi, linh thú che điểm chạm | `lam_nang`: nén sâu và giữ nén, côn đâm ngang, máy nhích vào, giữ thế; Đỏ gập ở khung khựng, nằm ngửa khi rơi. Bản 3b chấm 5–7/10 | dao_dien | Gemini, người dùng xem |
| DC-16 | Người ra khỏi khung khi đánh văng xa | Máy chỉ nhìn khoảng cách lúc đó, kịch bản còn ép phóng gần | Máy nhìn trước 0,45 giây, kịch bản không ép gần được. Còn 0 khung lọt ra ngoài | dao_dien | `do_may.py` |
| DC-17 | Đòn thứ hai và thứ tư của Nhị Long chưa với tới Đỏ | Côn đang xoay ngang lúc Đỏ né | **Chưa sửa** | soan | `do_ne.py` |
| DC-18 | Hai người chồng nhau khó đọc ở khoảng 29,7 và 32,9 giây | Cảnh cưỡi vai và đá hàm diễn sát người, thêm vệt chém và rắn | **Chưa sửa** | soan | Gemini |
| DC-19 | Cú văng có lộn vòng vẫn đáp ngồi xổm | Đổi thẳng sang dáng nằm ở khung đáp thì giật tay 170–260 px và người ra khỏi khung | Giữ cú đáp của nó. **Chưa sửa** | dao_dien | Gemini, `cham_tieu_chi.py` |
| DC-20 | Người dùng không thấy uy lực đòn Xanh. Gemini chấm 4 chuỗi côn: uy lực 1,5–3,5/10 | Đòn chạy đều tốc, thiếu lấy đà và điểm dừng; nhiều mũi đâm cùng một đường ngang; cú hất lên mà côn vẫn nằm ngang; Đỏ không phản lực leo thang | **Chưa sửa.** Chi tiết: [SOI_DON_XANH_GEMINI.md](../research/SOI_DON_XANH_GEMINI.md) | soan, flow | Gemini, người dùng xem |
| DC-21 | Khó nhìn đường côn khi Xanh đánh liên hoàn, Gemini chấm 1,5–4/10 | Nhị Long quay như chong chóng, hai đầu côn giống nhau; vệt côn gãy góc, vẽ cả lúc lấy đà và hồi, che người; vòng hiệu ứng che điểm chạm | Côn quay tối đa 30°/khung (`SPIN` trong flow.js, chỉ vũ khí hai tay). Vệt vẽ bằng `arcTrail`: cung nội suy quanh tay cầm, dài tới 110°, thân mờ, mép là một dải liền thuôn nhọn. Bỏ vệt tay của người cầm côn. Gemini chấm Nhị Long: dễ đọc 5→8, vệt 3,5→7. Người dùng duyệt 15/12/2026. Vệt theo đầu côn đang gần đối thủ (cầm giữa thì đầu sau cũng có vệt). Nhị Long soạn lại ba đòn nhanh, nhanh, nặng: dễ đọc 2→6–6,5, uy lực 3→8–8,5. Còn: đòn hất bằng đầu sau vẫn khó nhận trên ảnh tĩnh. **15/12 tiếp**: chuỗi né chín côn (`ap_sat`) chia ba cụm nhanh-nhanh-nặng, nghỉ giữa cụm, lấy đà 5 khung, vung quá đà rồi thu; Vạn Phật giãn nhịp, năm kiểu né; Tam côn giơ lại theo đường cũ. Vệt côn sửa trong engine: theo dõi riêng hai đầu côn, vệt theo đầu đang quét nhanh vào đối thủ (trước đây xóa vệt giữa nhát); lấy đà thì tắt vệt; cung dừng ở chỗ đổi chiều; côn dừng thì giữ cung và phai dần; đâm thẳng có chóp khí chữ V và hai tia gió; `vetmo` đặt riêng từng người. Gemini: chín côn dễ đọc 4→9,6, uy lực 5,5→8,6; Tam côn 4,5→8,7 và 5,5→8,3; Vạn Phật 3→8,2 và 5→7,7. Còn: Vạn Phật chưa có bóng côn trong từng khung, ba côn Tam côn chưa tăng dần lực, có thêm một chỗ giật tay 112 px ở 24,05 | flow, render, weapons | Gemini |
| DC-23 | Đòn và né lặp lại: 53 lần né chỉ có 5 dáng né, mỗi dáng đi với đúng một đòn của Xanh; bốn chuỗi né cùng một khuôn; đánh hụt nào cũng như nhau. Vạn Phật thiếu bóng côn; Tam côn ba côn như nhau, nứt cũ phủ kín sàn | Bảng né chỉ một dáng mỗi kiểu; `ap_sat` một nhịp cho mọi chuỗi; vết nứt sống 2,6 giây bất kể sức đòn | Bảng biến thể `NEV` (3 dáng né mỗi kiểu, mỗi dáng một đòn: quét, bổ, đâm) xoay vòng qua `chon_ne`; 3 dáng né riêng (`bat` chín côn, `truot` luồn côn; `xoay` đã thử, Gemini chê, bỏ). Đánh hụt 4 kiểu (`chon_hut`: vung quá đà, chúi, giật về, cắm đất). `ap_sat` thêm `cum` (nhịp cụm riêng từng chuỗi) và `tien` (Xanh bước tới ép, bước thật trong khoảng nghỉ). Đỏ lướt ngang giữa cụm. Engine: `flow.bongcon` vẽ bóng côn; nứt sàn to và lâu theo `k` của cue. Tam côn: Đỏ đỡ cả ba côn, khuỵu, sụm, quỵ, nứt lớn dần. Bộ đo né đo thêm thân và đùi, đo tới 0,1 giây sau lúc né (trước chỉ ±0,035 nên bỏ sót côn xuyên đùi lúc vung quá đà). Gemini (dễ đọc/uy lực/đa dạng): Tam côn 9,0/9,2/8,0; hổ vồ 8,0/8,2/7,6; chín côn 7,3/7,5/7,8; luồn côn 7,6/7,2/7,1 (đa dạng trước 4,5–5,8); Vạn Phật 8,4/8,5/7,0. Còn: 8 nhát né sạt 5–18 px theo bộ đo mới (bản 3c: 14), giật khớp 17 (bản 3d: 13), mũi chân lố mép khung vài px ở 3 chỗ; biến thể xoay vòng chung cả phim nên sửa một chuỗi làm đổi biến thể ở chuỗi khác | soạn phim, flow, weapons, sect, do_ne | Gemini |
| DC-24 | Côn của Xanh trông đơ: dừng chết 2–4 khung ở mốc, chỉ gạt qua lại trên một cung như cần gạt nước, côn thẳng cứng dính tay, thân không dẫn côn. Gemini chấm độ sống 3,5/10 | `track()` Hermite đơn điệu đặt tiếp tuyến 0 ở mọi mốc đổi chiều; không có quán tính côn, trượt tay, đánh đầu đốc, vòng nối giữa đòn, thân dẫn trước | User: vung thì chậm lực, chuyển công thủ thì nhanh, côn không uyển chuyển; thân pháp côn là đánh Đỏ văng xa rồi vung đập giữ cự ly, ít xoay (không làm múa vòng/số 8). Đo: lúc chạm đầu côn đã hãm (Tam côn 136 px/khung còn 21 lúc chạm), thu côn chuyển đòn chỉ 0,05 giây nên quay 30°/khung, nhanh bằng đòn. Đã sửa (bản 3f, chưa duyệt): engine tự tìm mốc đòn (contacts, tiếng vụt slash) và cho vào mốc tăng tốc, ra mốc không hãm (`DON` trong flow.js); `ap_sat` nhịp .22→.3 giây, lấy đà .075/.095 giây, theo đà .05, đòn chót cụm giơ côn qua đầu, nhón cao; tay đi tiếp sau đòn. Chạm chậm (<70% đỉnh) 27→11 đòn. Còn: các chiêu thư viện chuyển vẫn nhanh hơn đánh. Hướng khác của Gemini xếp ưu tiên ở `docs/research/SOI_CON_DO_GEMINI.md`: phân loại mốc qua/đánh/dừng + bật ngược sau trúng; lò xo-giảm chấn góc côn + thân dẫn trước; trượt tay liên tục; vòng nối tự sinh; côn uốn và rung khi trúng | flow, weapons | Gemini |
| DC-25 | Nứt đất trông giả (user) | | CHƯA SỬA | sect | user |
| DC-26 | Côn đơn điệu, thiếu quét thấp và đá đẩy (user) | `ap_sat` thêm kiểu quét sàn (`san`) và đạp đẩy cuối cụm (`day`) | ĐÃ SỬA một phần | tuyet_chieu, dao_dien | user |
| DC-27 | Côn trúng ở cự ly gần như đao; đỡ hay trúng đòn đứng thẳng (user) | Chạm côn không chỉ bộ phận lấy tầm ≥300 (`TAM_CON`); `flow.khuy` cho người nhận đòn khụy dần, côn nặng thì xụm | ĐÃ SỬA | dao_dien, flow | user |
| DC-28 | Đoạn 46–49 s múa vô nghĩa (user) | Thay bằng `dam_bay`: đâm văng, phi thân bổ, Đỏ lách vào chiều sâu | ĐÃ SỬA | tuyet_chieu | user |
| DC-29 | Đỏ né côn ở sát người (172–369 px), Xanh ít thức Phục Ma Côn (user, 15/12) | `ap_sat(giu=)` giữ Đỏ đúng cự ly côn, `kieu_day` đạp hoặc đâm côn đẩy Đỏ ra cuối cụm; né trong chiêu thư viện kẹp 470–500 px; thêm 4 cảnh theo thức 1, 2, 4, 8. Né giờ 392–623 px. Giật khớp tăng 19→32 vì thêm ~30 đòn | ĐÃ SỬA, còn giật | tuyet_chieu, dao_dien, dai_chien | user |
| DC-30 | Vòng lặp vô tận trong `track` (flow.js) khi tiếp tuyến bằng 0: `e*=.92` kẹt ở số nhỏ nhất, treo trang 20 phút | Giới hạn 24 vòng | ĐÃ SỬA | flow | Claude |
| DC-31 | Đẩy Đỏ ra ngay sau cú né nhảy: Đỏ đang lơ lửng 305 px bị kéo xuống đất trong 2 khung, giật hông 222 px, tay 303 px | `ap_sat`: né nhảy thì chờ Đỏ đáp (thêm 0,22 s) rồi mới cho lao vào | ĐÃ SỬA | tuyet_chieu | Claude (đo) |
| DC-32 | Vệt chém cong: dán trên người, lệch hướng đao 50–75°, khói và đốm độc xanh lá đè mất, cộng sáng cháy thành trắng vàng (Gemini chấm 3–5/10) | Hướng lấy theo chuyển động 3 khung của đúng bàn tay cầm lưỡi vừa chém (song đao); cung mảnh dài 240/380 px, mở 57°, kim nhọn hai đầu, đỏ thật vẽ thường, lõi trắng chỉ 1–2 khung đầu; tia đỏ dài; tắt khói và đốm độc Tinh Túc khi đao trúng thịt. Gemini chấm lại 6–8,5/10 | ĐÃ SỬA, còn treo vài khung lúc khựng | flow, vfx, sect | Gemini |
| DC-33 | Giật khớp 32 chỗ. Ba nguồn: khụy dồn từ đòn trước bật nguyên độ sâu khi vừa chạm đất (hông tụt 76 px/khung); rơi nhanh chạm đất thì khựng chết; lực kéo tay về điểm chạm (`meet`) theo cả khoảng hở lớn khi côn lao nhanh | Khụy tăng dần 0,12 s sau khi chạm đất; `flow.dem` đệm đáp (gối nhún theo đà rơi); lực kéo `meet` đổi tối đa 40 px/khung. Còn 15 chỗ (110–170 px), lỗi chạm vẫn 6 | ĐÃ SỬA một phần | flow | Claude (đo) |
| DC-34 | Trang `index.html` đứng hình ở 6,35 s (user): cú đâm đẩy mới thiếu `s` nên `striking` ra NaN, tay Xanh NaN, bóng đổ vẽ lỗi. Bộ chấm chỉ đo số nên không bắt được | Thêm `s=300` cho cú đâm; `striking` thiếu `s` thì lấy mũi vũ khí; bộ chấm thêm bước vẽ thử cả phim (`ve_het.py`) | ĐÃ SỬA | flow, tuyet_chieu | user |
| DC-35 | Thiếu cảnh văng xa rồi áp sát; user muốn Phong Quyển Tàn Vân trọn thức (ảnh mẫu 10 khung) | Chiêu mới `phong_quyen_tron` (10 khung), `bat_lai` (bật ra hai mép, đánh giữa trời), `chong_con` (chống côn phi thân), `doc_xa` (Đỏ lao áp sát từ xa). Hai cú trên không của `bat_lai` còn lệch 66–81 px theo chiều cao, canh điểm chạm chỉ dời ngang nên không sửa được | ĐÃ LÀM, còn lệch chạm | tuyet_chieu, dai_chien | user |
| DC-36 | Không thấy vết chém của Đỏ (user): cả phim đao chỉ trúng người 4 lần, vệt sống 0,085 s; vệt bị lệch độ sâu ngẫu nhiên tới 130 px khỏi điểm chạm; Xanh trúng đao không đau | Đao chém vào côn cũng để vệt cung thép dài 400 px + chớp; vệt thịt dài 300 px sống 0,24 s, tia và giọt máu đỏ tươi; vệt và tia máu không lệch độ sâu; trúng đao không đỡ thì gối gập trong 0,12 s, thân giật ngả sau, côn chúc. Gemini chấm 6–6,5/10 (trước 2,5–3,5) | ĐÃ SỬA một phần | flow, vfx, orbit | user, Gemini |
| DC-37 | Hiệu ứng rối trên điện thoại (user): mảng trắng đục theo đao Đỏ, bánh răng trắng lúc trúng đòn, chớp trắng cả khung, né mà trông như trúng, đao bị gạt cắm thành hàng dưới chân | Cờ engine `flow.gon` (phim cũ không bật thì giữ nguyên). Mảng trắng do `bladeTrail` và `drawSmears` ghép từng tứ giác: đổi sang cung mượt, bỏ vệt tay cầm vũ khí. Trúng đòn còn tia mảnh và quầng nhỏ, màu theo phái. Né còn 2 bóng mảnh và bụi chân, vệt đòn hụt nhạt đi. Phi đao bay nhanh gấp 2,4, bị gạt thì xoay tít ra khỏi khung. Chớp cả khung chỉ theo cue `white`, tối đa 0,2. Máy giật theo hướng vũ khí đang đi | ĐÃ LÀM, chờ user duyệt | flow, vfx, weapons, duel, orbit, sect, stickman | user, Gemini |
| DC-38 | Dí máy 1,2–1,4 lần thì 562 khung lọt tay chân ra mép | `flow.tall.khit`: cỡ khung nghiêng về lúc cần rộng nhất trong nửa giây quanh đó; `may_quay(can=)` chỉ dí khi gần nhau, không bay và đòn dồn. Còn 55 khung | ĐÃ SỬA một phần | flow, dao_dien | user, do_may |
| DC-39 | Âm thanh nghe như game web | Đòn nặng ba lớp: gió rít trước 0,1 s, tiếng va, trầm đúng khung chạm. Cao độ mỗi tiếng lệch 0,9–1,15 (mặc định engine, mọi phim). `music.gio` gió rừng tre, `music.neo` mở lại ô nhịp ở cú đập đứng riêng (chỉ lúc xuất, xem trực tiếp chưa có), cue `im` tắt nhạc trước cú kết. Xuất phim tự hạ đỉnh về −0,5 dB. Chưa ai nghe chấm | ĐÃ LÀM, chờ user nghe | audio | user |
| DC-40 | Bản 60 giây mất một đao cắm ở cảnh cuối: chỗ rơi tính theo hướng phim cũ, bản mới hai người đổi bên | Tính theo hướng mặt Xanh lúc thu thế | ĐÃ SỬA | dai_chien_60 | Gemini |
| DC-46 | Tuyệt kỹ chưa có điểm nhấn, hai tuyệt kỹ dồn cuối phim | Engine thêm `flow.danh`: người vận kình, máy dí vào, nền tối, phim chậm 0,2 lần, tên chiêu thư pháp dọc và triện son đóng xuống cùng tiếng trống chuông (Thiếu Lâm) hoặc đao rít (Tinh Túc). Không cắt cảnh. Phông Protest Revolution (OFL) nhúng sẵn. Phim 60: Đỏ tung trước ở giữa trận làm Xanh quỵ, Xanh phá thế rồi chốt hạ. Gemini 8 và 8,5 trước khi chỉnh khung | ĐÃ LÀM, chờ user duyệt | sect, flow, audio, tuyet_chieu | user, Gemini |
| DC-47 | Bản v2: chữ thư pháp trông như banner webgame, đao to bè, Đỏ thành bao cát, nhạc là một vòng trống lặp (người dùng gửi nhận xét Gemini, 16/12/2026) | Engine, mặc định: `flow.danh` bỏ chữ, thay bằng viền đen, tối góc, đối thủ mờ đi, sỏi và lá bị hút vào vũ khí; lưỡi đao mảnh và nhòa khi quất nhanh; mọi vòng sáng bị bỏ khi `flow.gon`. Engine, phim khai báo: `gac` (bắt chéo đao), `an` (biến mất), `nung` (côn rực đỏ), cue `am` (3 khung bóng đen trắng), fx `luoi`, nhạc kiểu `co` với `music.moc` ghi theo giờ phim. Riêng phim: đổi thứ tự chiêu, Đỏ áp đảo nửa đầu. Đã dựng, chờ người dùng xem |  |  |  |
| DC-48 | Đao gãy bay xuyên ngực Xanh và treo lơ lửng trong lúc vận kình | Riêng phim: điểm rơi đặt ở phía xa sau lưng Đỏ. Engine: vũ khí rơi không vẽ khi đang vận kình |  |  |  |
| DC-49 | Khung đen trắng làm bằng lọc màu thì hào quang dính thành một mảng đen, không đọc ra dáng | Engine: vẽ riêng nền trơn và hai bóng người, bỏ hạt và hào quang |  |  |  |
| DC-50 | Còn lại ở bản v3: 5 chỗ giật khớp (0,95; 26,73 hai chỗ; 27,37; 35,92 giây phim), 4 chỗ hai đầu gần chạm, đầu Đỏ chưa gục hẳn ở thế quỳ cuối | Chưa sửa |  |  |  |
| DC-51 | Trang index đứng hình ở 18,83 giây, chỉ báo "Script error" (16/12/2026) | Trang mở từ trước còn chạy mã v2 mà mở phim v3: mã cũ đọc tên chiêu không còn trong phim. Tái hiện được đúng giây. Engine, mặc định: phim mang dấu `ban`, engine cũ hơn thì từ chối mở và nhắc Ctrl+F5; một khung vẽ lỗi thì báo rõ rồi chạy tiếp |
| DC-52 | Đỏ cầm hai đao và hiệu ứng bị giảm quá tay, có chớp sáng (người dùng báo 16/12/2026) | Engine thêm `flow.motdao` (một đao ở tay trước) và `flow.ruc` (hiệu ứng đầy đủ, không chớp). Bản dựng tự đổi đòn tay sau sang tay trước. `do_chop.py`: 33 chỗ chớp ở bản 1 phút 52, nay 0. Đã sửa, chờ người dùng xem |
| DC-53 | Đỏ bị đánh nhiều, thiếu pha phản đòn | Riêng phim: thêm `phan_am_khi` (bắt côn, đạp, lộn lùi, giấu tay, rút, xoay, vung, phóng ba đao) và `phan_doc` (độc bò theo côn, hất bột vào mặt). Nửa đầu Xanh trúng 2, Đỏ trúng 16. Đã sửa, chờ người dùng xem |
| DC-54 | Tay chụp côn lệch 25 đến 60 px | Engine, mặc định: điểm chạm có `grips` đi kèm bị coi là đòn đánh vào côn, nên Xanh dựng côn lên đỡ. Nay người cầm côn giữ nguyên thế. Đo lại lệch 0 đến 15 px trong lúc nắm. Đã sửa |
| DC-55 | Phi đao ném bằng tay đang cầm đao, hoặc hiện sát đầu | Engine và bản dựng, mặc định khi một đao: mọi phi đao dồn sang tay trái, đi theo cặp, lấy đà sau vai. Cờ `dang` cho dáng phóng soạn tay. Gemini vẫn thấy khó nhận ra tay trái ở hai pha phóng nhanh. Sửa một phần |
| DC-56 | Đỏ thẳng như que khi nhảy khỏi vai Xanh | Bản dựng, mặc định: chiêu thư viện bị cắt lúc còn trên không, chỗ nối kéo 288 px xuống sàn trong 0,07 giây. Nay ai kết thúc chiêu mà còn lơ lửng thì rơi đủ giờ rồi đáp. Đã sửa, chưa soi lại bằng ảnh |
| DC-57 | Các quãng đứng chờ làm phim 65,8 giây | Riêng phim: rút hai lần vận kình, đoạn Xanh gượng dậy, pha cưỡi vai và đoạn đứng cuối. Còn 61,5 giây. Đã sửa |
| DC-58 | Theo `phe_binh.py` còn hỏng: Đỏ thắng liền 18 giây (19,8 đến 37,7 giờ phim), không có chạm 32,7 đến 38,3 giây video, tương phản nhanh chậm 2,5 lần, 9 chỗ người ra mép, máy giật 6 khung, 3 chỗ hai đầu sát nhau, 3 chỗ thiếu phản lực | Gemini chấm thêm: Xanh lật thế chưa có lý do, Xanh không lộ vết đau. Chưa sửa, chờ người dùng duyệt hướng |
| DC-59 | Hai thức mới của Xanh ở khúc đầu (`hoi_ma`, `phong_quyen_tien`) xem không ra đòn; đứng không quanh giây 5 (người dùng báo 16/12/2026) | Riêng phim: kéo dài quãng quay lưng chạy, cú chốt đổi thành quét từ thấp lên hất Đỏ rời đất, bỏ quãng đứng không. Gemini đọc được Bàn Long Hồi Thủ; loan côn vẫn bị chê xoay tại chỗ. Sửa một phần |
| DC-60 | Phi tiêu trông như mọc ra hoặc bắn ra từ người Xanh | Engine, mặc định: đao bị đỡ thì tóe lửa rồi biến mất trước thân ít nhất 125 px, đao cắm thì mờ dần trên người, hệ số bay 1,6. Gemini soi ảnh không còn thấy. Đã sửa, chờ người dùng xem |
| DC-61 | Gối sau chìm dưới sàn 40 đến 95 px ở hầu hết thế tấn thấp, cả hai người | Engine, mặc định: `goiSan` trong `flow.js` cho gối tì lên mặt sàn. Đo bằng số. Phụ: tiêu chí 8 thêm 5 chỗ gối đổi hướng nhanh (từ 118 đến 141). Đã sửa phần chìm |
| DC-62 | Nhạc vào cao trào trước lúc Đỏ vận kình, nhạc kết sớm 0,23 giây so với cú giáng, dáng kết chỉ giữ 0,3 giây, ba nhát lưới đao không có tiếng vung, vận kình chưa đủ cận | Engine: thêm mức nhạc 6 (bung hết cỡ), cờ `danh.sat` (cận hẳn). Riêng phim: nhạc nghỉ ở hai lần vận kình, kết đúng cú giáng, giữ dáng kết 1,3 giây, thêm tiếng chém. Đối thủ ra ngoài khung lúc vận kình nên mục 9, 10 tăng lỗi, là chủ ý. Đã sửa, chờ người dùng xem |
| DC-63 | Xanh thắng chóng vánh, thiếu lý do gài từ trước (người dùng báo 16/12/2026) | Riêng phim: bỏ `truu_tuy` (TT4), `kep_con` (TT6) và mạch Đỏ cướp thế cuối phim; thêm `chan_da` (TL11, đâm chặn đà lao, Đỏ dùng TT-B) và `quat_khong` (TL17, quất rụng trên không); cú phi thân bổ nay trúng. Người dùng xem bản này và khen ổn. Luật T1 rớt vì Xanh giữ thế 15,8 giây cuối, là chủ ý |
| DC-64 | Mặt đất giả: lưới ô vuông đều, ron đều nét, kéo tới chân trời (người dùng báo 16/12/2026) | Engine, mặc định cho cảnh sân đá: `floor` trong `orbit.js` vẽ phiến so le cạnh lệch, khe mảnh không đều, rêu, đá rỗ, lá trúc rụng, vệt trăng, rìa sân có cỏ. Thời gian vẽ không đổi đáng kể (110 so với 112 ms, máy không GPU). Gemini: bản cũ 3,5, bản mới đầu 6, sau đó chỉnh tiếp theo góp ý. Chờ người dùng xem |
| DC-65 | Nhạc nền engine tự sinh nghe ngang, không có cao trào (người dùng báo 16/12/2026) | Công cụ chung `tools/film/long_nhac.py`: ghép bài có sẵn theo mốc trong `<phim>_nhac.json`, dò trùng nhịp chỗ nối, hạ nhạc lúc trúng đòn nặng, gắn vào hình đã xuất. Riêng phim: bản đầu cắt 3 bài thành 7 khúc, người dùng chê chuyển nhạc lãng ở lúc Xanh vùng lên và lúc vào kết. Bài học: đừng để nhạc tắt hẳn trước cao trào, phải có đoạn lấy đà; từ cao trào tới cú dứt dùng một bài chạy liền, co giãn tốc độ cho khớp thay vì cắt. Nay dùng bài 1 rồi bài 2. Nhạc mới chỉ có trong mp4, `index.html` vẫn phát nhạc cũ. Người dùng duyệt ngày 16/12/2026 |
| DC-66 | Video vào thẳng trận, không có đoạn giới thiệu; bản bìa tĩnh có chữ bị bỏ (người dùng báo 16/12/2026) | Công cụ chung `tools/film/lam_mo_dau.py`: hai dải trên dưới lướt ngược chiều rồi tách ra, không chữ, trận bắt đầu ở giây 0,93. Dáng rình ban đầu bị người dùng chê kỳ dù Gemini chấm 8,5; nay cả hai đứng thẳng cầm vũ khí, bỏ vệt mực, tự canh giữa dải. Dáng đặt trong `lam_bia.py`. Người dùng duyệt ngày 16/12/2026 |
| DC-67 | Tư thế tay không xấu, trông như quỳ (người dùng báo 17/12/2026) | Hai nguyên nhân: hông đặt quá thấp so với bề rộng chân, và chân lệch dưới 62 px thì engine không bước lại. Đo khớp từ ảnh mẫu thành thư viện `films/soan/dang_quyen.py`; engine thêm cờ `flow.tan` (không ghi thì như cũ, phim 60 giây so 16 khung không đổi). Đã sửa, chờ người dùng xem |
| DC-68 | Hai người dính nhau lúc thủ và lúc lấy đà, tia nổ che điểm chạm | Riêng bộ La Hán Quyền: hàm `gian` giãn cự ly; tia nổ trong `phep.js` nhỏ lại 20%. Đã sửa |
| DC-69 | Tay phụ đơ, chuyển động kiểu game, không uyển chuyển (người dùng báo 17/12/2026) | Dựng từ dáng tĩnh nên mỗi dáng có hai mốc giống hệt nhau, và đi tắt không qua `lam_phim.py`. Engine thêm `flow.song`: lò xo cho tay, lưng, đầu; nhún thở; chuỗi lực hông, vai, tay (`LUC`). Bản soạn thêm `uyen.py`: lấy đà, vượt đà, tay đi cung, tay phụ đối trọng, người bị đánh loạng choạng rồi xông lại. Đo bằng `do_song.py`: tay sau của Xanh đứng yên 50% còn 3%, thân 51% còn 9%. Gemini chấm riêng từng bản thì bản giữa chừng 1,6, bản cũ 2,2; so mù từng cặp, tắt hiệu ứng thì chọn bản mới ở gần hết các mục. Đã sửa, chờ người dùng xem |
| DC-70 | Đấm gần hay xa vẫn một thế chân; cú đá không vươn người (người dùng báo 17/12/2026) | `uyen.the_dam` đổi bề rộng chân, hông, thân theo cự ly lúc chạm. `da.py` thêm `da_dep` (đá cao kiểu Taekwondo) và `da_xoay` (xoay 180 độ, đạp gót). Đã sửa, chờ người dùng xem |
| DC-71 | Đấm tay sau thì Xanh chui xuyên người Đỏ | Tay sau trễ 0,045 giây nên lúc chạm chưa duỗi, máy canh đẩy cả người tới bù 150 px. `uyen.py` đặt mốc tay sau sớm hơn 0,045 giây. Đã sửa |
| DC-72 | Cú đá quay lưng sai: mặt lật phải, trái, phải trong 0,1 giây rồi ngửa lên trời; gối chân đá gập ngược như chân chim; chân không lên cao (người dùng báo 17/12/2026) | Ba nguyên nhân: mặt tính theo hướng thân, `bend` chỉ gập gối theo hướng mặt, và số `low` của điểm chạm bị engine bỏ qua khi thiếu `short` nên chân bị kéo xuống ngang cổ. Engine thêm ba đường mốc tùy chọn: `nhin` (mắt khóa đối thủ, lúc quay lưng đi chỉ thấy gáy), `duoi` (lưng thẳng), `goi` (gối chân sau gập ngược lại). `da.py` dựng lại đủ khâu: co gối cao hơn hông, bung, giữ, rút gót ngược đường, hạ chân. Đã sửa, chờ người dùng xem |
| DC-73 | Hai cú đá liền nhau thì chân sập rồi nảy lên | Mốc cuối của cú trước đè giờ lên mốc đầu cú sau. `da_dep` dài 0,28 + 0,34 giây, `da_y` và `da_xoay` dài 0,44 + 0,44 giây, xếp cú sau phải chừa đủ. Đã sửa |
| DC-74 | Tay phụ buông lửng ngang ngực (người dùng báo 17/12/2026) | `uyen.py`: đòn nặng kéo khuỷu ra sau, nắm đấm sát hông, tính theo độ ngả thân và đi trước 0,045–0,085 giây để bù trễ; đòn nhanh gập che cằm. Nắm đấm dừng ở mép thân bằng `short`. Đã sửa, chờ người dùng xem |
| DC-75 | Đòn xa cứng, chậm, yếu (người dùng báo 17/12/2026) | `phep.js`: khí tụ rung ở tay, phóng trong 5 khung và càng bay càng nhanh, kéo dài theo tốc độ, có vệt xé; hổ rạp người rồi duỗi dài vồ tới; vòng nổ tròn đổi thành sóng nón theo hướng đòn; người phát kình bị giật lùi. Hai người đứng xa hơn 440 px. Đã sửa, chờ người dùng xem |
| DC-76 | Tay phụ, chân phụ cử động mà không đánh nên thấy thừa (người dùng báo 17/12/2026) | Giữ nguyên động tác cũ, thêm đòn. `tay.py` `lien_tay`: cú đấm nào cũng có tay kia đánh kèm, liền trước hoặc cùng lúc. `da.py` `da_sau`: chân sau đạp bụng. `HAI()` trong `la_han_quyen.py`: Đỏ cũng đấm hai tay. Khí phóng từ tay sau thì ghi dáng sớm thêm 0,05 giây. Còn lại: móc bụng tầm gần đầu hai người vẫn chồng nhau. Chờ người dùng xem |
| DC-77 | Phi cước nhìn như bị xách cổ nhấc lên: bay thẳng đứng, lưng dựng, hai chân dính nhau, rơi kiểu chạy bộ (người dùng báo 17/12/2026, thức 21) | Nguyên nhân: nhún sát Đỏ nên không có đường lao chéo, và vòng xoay 360 làm người hẹp lại hai lần giữa trời. `cuoc.py` thay `bay_da` bằng `phi_cuoc` đủ 5 pha, lao 240 đến 340 px, rời đất tới lúc chạm 0,17 giây, hai đùi luôn tách, chạm thì thân ngả 45 độ, đáp một chân cách Đỏ. Áp cho thức 13, 16, 18, 21; chỉ thức 16 còn xoay. Còn lại: thức 16 có 2 đến 3 khung thân gần đứng lúc xoay |
| DC-78 | Chưởng Cái Bang dính người: hai đầu chụm nhau, khuỷu còn co lúc chạm, chạm xong tay trôi về ngay (tự soi và Gemini báo 17/12/2026) | Ba nguyên nhân. Nhắm `pelvis` làm tay chúc xuống: đổi sang `neck` với `low` 44 đến 92. Tay duỗi đúng giờ chạm thì thực tế còn co, khâu tự canh đẩy cả người tới: `SOM` trong `chuong.py` cho tay tới sớm 0,03 giây. Sau mốc chạm không có mốc giữ: thêm `ghim`. Còn lại: thúc gối (thức 1) sát người; cú bổ từ trời (thức 2) đầu Đỏ chạm đầu Xanh 2 đến 3 khung. Chờ người dùng xem |
| DC-79 | Tiếng `ho_gam` của bộ La Hán được gọi mà `audio.js` không có, nên câm từ đầu | Thêm `ho_gam` và `rong_gam`. Bản phát thử không bắt lỗi này vì gọi tiếng không có thì bỏ qua |
| DC-80 | Sau cú đá xoay, Xanh né ngả mà người lại chúi vào Đỏ: đoạn đá bị cắt trước mốc quay lại nên hướng `f` còn giữ ngược, độ ngả `l` tính theo hướng nên cũng ngược | Cắt ngang chiêu xoay thì mốc kế tiếp phải ghi rõ `f`. Mặt vẫn nhìn đúng đối thủ nên dễ bỏ sót, phải nhìn hướng tay và chân |
| DC-81 | Phim ghép có lật trái phải thì rồng bay sai hướng: `lat` trong `dao_dien.py` đổi `ang` của rồng, trong khi số này tính theo hướng người ra chiêu | `lat` bỏ qua `ang` của `rong` |
| DC-82 | Tập 2 bản 1 bị chê góc quay dở: hai người to gần kín khung, đứng một chỗ, máy một góc suốt phim. Soi nội bộ không thấy vì chỉ xem khung cắt quanh người | Soi bằng khung 9:16 đầy đủ, đặt cạnh phim đã duyệt. Số máy đổi được qua `khung=` của `la_han_quyen.phim` |
| DC-83 | Máy nhìn thấp (`pitch` dưới khoảng 0,09) thì sàn mất vân gạch, trông như trôi trên nền trơn | Giữ `pitch` từ 0,15 trở lên, trừ nhịp ngắn |
| DC-84 | Nới khung bằng một nấc `wide` lớn thì máy giật đúng lúc nấc tắt, nhất là khi hai người cũng đang chạy lại gần nhau | Chia thành ba nấc nhỏ tắt lệch giờ nhau, rồi đo lại bằng `do_may.py` |
| DC-45 | Đao dựng như tai thỏ, cắt qua đầu, gãy cổ tay, đổi kiểu cầm liên tục; vũ khí giật, nhịp nhanh quá (user) | Góc đao là góc tuyệt đối ở mốc, không dính cẳng tay. Thêm `camDao`: góc lưỡi = cẳng tay + cổ tay có giới hạn và lò xo, hai tay nắm thuận, tay trước giơ, tay sau kéo thấp, chém thì duỗi tay, bị hất thì lưỡi kéo lê. `flow.lien` làm liền đường tay và vũ khí, côn tối đa 24 độ/khung. Vệt chém đi theo Catmull-Rom. Đo bằng `do_cam_dao.py`: tai thỏ 14,5% còn 3,5%, xuyên đầu 32,7% còn 6,2%, cổ tay ngược 69,8% còn 1,5%, đổi kiểu cầm 203 lần còn 8. Còn lại: dáng né sát đất, tay co khi áp sát. `dai_chien` cũng dùng chung cách cầm này nhưng CHƯA canh lại điểm chạm | ĐÃ SỬA phần lớn | flow, weapons, dao_dien, chinh_cham_chieu | user, do_cam_dao.py |
| DC-42 | Cú côn trúng người lệch 50–80 px trên hình (giây 11,9; 29,2; 33,6; 36,2; 43,6) mà công cụ canh báo 0 | Hai nguyên nhân đã đo: `meet` đo khe hở trước bước tay nắm lại côn, bước đó kéo côn về; và `cham_tieu_chi.py` chấm sớm một khung. Engine thêm `ruon`: cả thân chồm bù `c.bu`, số bù do `chinh_cham_chieu.py` đo trên cả phim rồi ghi vào tệp chỉnh. Bộ chấm đo đúng khung khựng. 0/48 cú lệch. Điểm cũ của tiêu chí 1 và 2 không so với điểm mới | ĐÃ SỬA | flow, chinh_cham_chieu, cham_tieu_chi, dao_dien | user, khung.py |
| DC-43 | Sau DC-37 hiệu ứng bị tiết chế quá đà (user), mà thêm lại đều tay thì chồng lớp | Phân cấp tự động `capDon`: đòn làm nạn nhân đổi tư thế (bay, rơi, văng, quỵ) là cấp 3, cách nhau ít nhất 1,15 s, được tia dày, quầng, sóng tròn, vệt vung rộng, bóng trên đường văng. Quanh cú đó khói, tàn lửa và bóng mờ phụ nhường chỗ. Đòn khác giữ gọn. Đang trên không thì không có vòng dưới sàn. Ghi `cap` ở điểm chạm để ép cấp. Gemini 6,5–8,5 | ĐÃ LÀM, chờ user duyệt | flow, sect, vfx | user, Gemini |
| DC-44 | Tiếng đòn dở, nghe như mộc cầm (user); nhạc nhỏ | Đo `Video/mau1.mp4` (hai video mẫu kia không có tiếng): thép va nhau gần hết ở 4–9 kHz, cú nặng có trầm dày và rắc sáng giữ 0,1 s, đuôi 0,6 s; tiếng mình dồn 0,5–1,5 kHz, đuôi 0,2 s. Tổng hợp lại bộ `dam`, `dap`, `keng`, `thui`, `xoet`, thêm vang rừng; mỗi cú một tiếng chính. Nhạc to thêm khoảng 6,6 dB, nhún xuống 0,1 s ở đòn nặng. Xem trực tiếp nay cũng có trống nện theo đòn. Không dùng âm thanh của video mẫu | ĐÃ LÀM, chờ user nghe | audio | user, tieng.py |
| DC-41 | Dựng phim làm lag máy | Khâu vẽ vốn đã chạy GPU; nén mp4 chuyển sang GPU (CPU cả máy 29% còn 24%, đo một lần); `nhe.py` hạ ưu tiên; canh đòn mở 4 trình duyệt thay vì 8 | ĐÃ LÀM | render_movie, chinh_cham_chieu, nhe | user |
| DC-22 | Bài kiểm tra combat rớt FILM-02 "Combo Overdrive" (nhịp 95/113, giật 75 px ở 2,73) | Có sẵn từ commit `cdd258c`, chạy lại trên bản commit vẫn rớt. Trước đây ghi nhầm là đạt | Chưa sửa | test | Claude |

## Cách làm việc từng gây lỗi

| Mã | Chuyện gì | Rút ra |
|---|---|---|
| LV-01 | Áp 2.5D cho cả phim khi mới xem khung tĩnh | Xuất video ngắn cũ và mới cạnh nhau cho người dùng xem trước |
| LV-02 | Bộ chấm 9/9 nhưng người dùng vẫn chê | Bộ chấm chỉ bắt lỗi đã biết. Người dùng chê thì phải tìm phép đo mới |
| LV-03 | Codex tưởng cú đạp cổ lấy đà là lỗi | Đưa ý đồ của từng đòn vào đề bài |
| LV-04 | Gemini báo Xanh bị cắt nửa người, khựng 0–1 khung. Đo lại không đúng | Số của AI xem ảnh phải đo lại trong engine. Cảm nhận vẫn có thể đúng, xem MQ-06 |
| LV-06 | Nhiều cách chữa động tác chỉ chạy khi phim ghi `flow.feel` | Đã bật mặc định cho mọi phim `flow`. Muốn tắt thì ghi `feel=false` |
| LV-05 | Thông số ghi trong kịch bản khác thông số chạy thật | Đo kết quả sau khi sửa, không chỉ đọc lại mã |
| LV-07 | Gemini chấm vệt côn "không đổi" ba lần liền dù đã sửa | Công cụ chụp ảnh dải chỉ vẽ đúng khung được chụp, nên hiệu ứng có trạng thái (vệt phai dần) không bao giờ lên ảnh. Chụp ảnh phải vẽ mọi khung như video; nghi thì đo điểm ảnh có và không có hiệu ứng |

| LV-07 | Phép đo mới báo 0 lỗi trong khi người xem thấy lỗi | Soi số thô trước khi tin. Phép đo chồng thân và trượt chân bản đầu đều đo sai thứ |

## Việc engine nên làm tiếp, theo số đo

1. **CT-03:** đã sửa ngày 14/12/2026. Hai chân thay nhau bước, 5 phim đo lại đều còn 0 chỗ lướt.
2. **Tiêu chí 8:** 6 chỗ giật khớp, đều sát điểm chạm (11,60 đến 23,38 giây). Nghi lực kéo `meet` vào quá ngắn, chưa kiểm chứng.
3. **VK-07:** ba lần hai đầu gần chạm nhau lúc trúng đòn vào cổ hoặc hông.

Công cụ trong `tools/film/`: `cham_tieu_chi.py` (14 tiêu chí), `do_may.py` (máy giật, người lọt khung), `do_khung.py` (khựng và giật thật ở từng điểm chạm), `do_muot.py` (so độ mượt các video).

## Tối 17/12/2026, lỗi engine tìm được khi sửa tập 2

- **DC-90 Số `freeze` của kịch bản bị engine vứt.** `flow.js:277` kẹp `Math.min(4, c.freeze)`. Kịch bản ghi `freeze=7..10`, đo thẳng trong engine chỉ ra 2 khung (20/22 cú) và 4 khung (2 cú). Đường duy nhất lên 6–8 khung là cờ **`nang`** trên điểm chạm; `giang` (5 khung) chỉ mở cho côn hai tay. Chưa phim nguồn nào từng bật `nang`. Bật `nang` cũng tăng hệ số phản lực từ 0,8 lên 1,9.
- **DC-91 Cờ `nang` và luật `D1 ★ không chớp` loại trừ nhau.** Bật `nang` ở cú mở màn đẻ ra một chớp trắng 4,4% khung ở giây 0,78, làm hỏng luật ★. Phải tách phần chớp khỏi phần khựng hình thì `nang` mới dùng được cho phim tuân luật không-chớp. Hiện né bằng cách không bật `nang` ở cú đó.
- **DC-92 `mo` của linh thú không nhân cho các lớp sáng.** `toa`, `lua` và lượt vẽ chồng `lighter` dùng alpha cố định. Hạ `mo` thì con vật mờ đi còn vầng sáng giữ nguyên, nên **càng hạ càng xấu**. Đã thêm hệ số `GL` cho mọi lớp sáng, và hạ `shadowBlur` 34–40 xuống 8–9 cho nét vẽ đọc được.
- **DC-93 Vầng sáng trên mặt sàn ghi số cứng.** `tran` và `cot` dùng `scale(1,.3)` và `scale(1,.28)` trong khi vòng vẽ qua `V.at` bị ép theo `sin(pitch)` thật (0,17–0,36). Ở pitch thấp vầng sáng cao gần gấp đôi vòng nên loè ra ngoài mép. Nguyên nhân: `orbit.js` không phơi `sp`/`cp` ra ngoài. Đã phơi và cho hai hàm tính từ đó.
- **DC-94 `tall()` ghi cứng `y:0`** nên không có cách nào nâng người lên trong khung. Đã mở thành `tall.y`.
- **DC-95 `phe_binh.py` ghi cứng ngưỡng độ dài 50–62 giây,** và `tap_2.py --soat` không in mốc giờ nên `T1`/`T2 ★` báo "thiếu bản soạn". Hai luật ★ cùng không đạt được, phim không bao giờ PASS. Đã sửa cả hai.
- **Chưa sửa: `test_combat.py NEXT` báo "KHÔNG CHẠY ĐƯỢC TEST"** trên máy phụ (i5-5200, Python 3.11.4). Đã kiểm bằng cách cất hết thay đổi rồi chạy lại: lỗi có sẵn, không phải do sửa tối nay.

## DC-96 Rối và Blend không chạy trong phim `flow`

- `world.js:80` cho phim `flow` chạy `Flow.step` **thay cho** `a.update`. `Blend`, `Duet`, `Puppet` chỉ được gọi từ `stickman.update` và `contacts.js`, tức đường không bao giờ chạy tới. Mở cổng `Blend.on` vì thế không đổi gì, đã đo: tổng dịch chuyển khớp y hệt nhau.
- Không gắn `sc.board` vào phim `flow`: `world.js` sẽ đổi hẳn sang luồng bảng khung.
- *Bản ghi đầu tiên nói luồng `flow` "ghim cứng mọi khớp, không có lớp thủ tục" là sai.* Luồng này có sẵn `LAG`, `foot`, `lien`, `song`, `chuoi`, `landing`, `crouch`. Muốn bớt đơ thì sửa trong các hàm đó.

## DC-97 "Đơ, không liên kết" ở tập 2, đo rồi mới sửa (18/12/2026)

- Thước mới `tools/film/do_don.py`. Phim **không** đứng sững hơn phim được khen (Đỏ 5,7% so với 7,0% ở Đại Chiến 60). Thứ tệ là **giật**: Đỏ 23,3 lần mỗi 10 giây, bản gốc là 0.
- 64 trong 71 cú giật nằm ở hai nhịp Claude mới viết. Nguyên nhân: cú lộn xoay quá nửa vòng rồi ghi `r=PI2` nên bị kéo ngược về; nhịp 10 kết trên không nên máy chèn cảnh rơi. Cách đúng: lộn trọn vòng tới `-PI2`, người bên phải viết ở x âm rồi bọc `P_()`.
- Đổi chỗ `quet_tra` lên trước `bai_vi` làm Xanh "đang chống tay" khi chưa hề ngã. Đã trả lại thứ tự.
- Cú đá bắt giữa trời hụt 145 px vì cổ Đỏ cao hơn gót Xanh. Đã hạ điểm gặp.
- Thêm `flow.mem`. Riêng lớp này lợi ít: tay, đầu và thân dừng cùng lúc giảm từ 32/41% (Xanh/Đỏ) xuống 31/37%. Phần lớn cải thiện đến từ sửa biên đạo.
- `phe_binh.py` từng vẫn chấm `T1` ở 8/18 giây dù bible đã ghi 6. Nay đọc `muc.motchieu`.

## DC-98 `lam_nang` đè dáng vung côn lên cú đá (19/12/2026)
- **Thấy:** cú hất gót của `dap_tay_len_troi` (tap_2_b): chân đã co lên thì Xanh bỗng quỵ sâu, chân duỗi lại xuống sàn rồi mới đá.
- **Gốc:** `lam_nang()` trong `dao_dien.py` ghi `H=104, chân sau -215` lên mốc lấy đà của mọi đòn `nang` trên đất, trừ khi người đó vừa xoay mặt trong 0,4 giây trước. Viết cho côn, nay cú đá không xoay người cũng dính.
- **Cách né:** `tach_tay()` trong `films/soan/tap_2_b.py` ghi tay ra mốc riêng nên mốc lấy đà bị bỏ qua. Chưa sửa gốc vì phim côn cũ đang dựa vào nó.
- `soi_json.py`: DC-62 nay đọc `muc.giu` (giây giữ dáng kết), không ghi thì vẫn 1,2.

## DC-99 Nút Xuất MP4 trên trang làm mất khung (19/12/2026)
- **Thấy:** xuất `tap_2_b` bằng nút trên trang ra 1661 khung, phim có 1914. Cách cũ quay canvas theo thời gian thực (MediaRecorder), máy chậm là rớt khung.
- **Sửa:** `Exporter.nhanh()` dựng từng khung, nén bằng WebCodecs, `js/render/mp4.js` gói tệp. Ra đủ 1914 khung, 22 giây cho phim 31,9 giây. Cách cũ giữ làm dự phòng.

## DC-100 Lưng Xanh cứng hơn Đỏ, quét đất nhìn dị dạng, di chuyển còn đơ (19/12/2026)
- **Thấy:** người dùng chê lưng Xanh cứng hơn lưng Đỏ, cú quét đất lúc 9 giây nhìn méo người, các đoạn khinh công còn đơ.
- **Lưng cứng:** cờ `nhin`, `duoi`, `goi` của cú đá xoay giữ giá trị cũ nếu dáng sau không ghi. `lam_nang()` xóa mất mốc tắt, nên cờ bật suốt 77% phim ở Xanh, 0% ở Đỏ. `go_co()` trong `films/soan/di_chuyen.py` tắt cờ ở mọi dáng đủ. Thêm `flow.lung`: lưng cong theo đà, chỉ chạy khi phim bật. Bước lưng thẳng của Xanh từ 51% còn 12%, Đỏ từ 25% còn 14%.
- **Quét méo:** xoay ngang cả vòng lúc hông sát đất thì người co thành cục. Thay bằng quét nằm nghiêng, chống tay sau. Đừng xoay ngang khi hông thấp.
- **Di chuyển đơ:** dáng `chay` chỉ đảo hai chân. `di_chuyen()` thay bằng đạp, lướt, thu gối, hãm; Đỏ lướt thấp, Xanh chạy dậm.
- **Thước mới:** `tools/film/do_dang.py`, đã gắn vào `lam_phim.py`. Trước đó không công cụ nào đo hình thể, nên mọi thước đều đạt mà người xem vẫn thấy méo.
- Nới khung bằng `tall.wide` phải chia nhiều nấc lệch giờ. Hai nấc làm máy giật 16 khung, sáu nấc thì 0.

## DC-101 Nâng `freeze` không thấy khựng hơn; dải đen dưới đáy sân (19/12/2026)
- **Khựng:** phim `pace:'duel'` bị `impact()` trong `js/render/vfx.js` kẹp khựng của đòn thường ở 2 khung, ghi `freeze` bao nhiêu cũng vậy. Muốn khựng lâu hơn thì thêm cue `stop` đúng giờ chạm, xem `sau()` trong `films/soan/tap_2_c.py`.
- **Dải đen:** sàn chỉ vẽ tới hàng gạch `j=-10` trong `js/render/orbit.js`. Máy cúi ít (`pitch` .13) mà zoom gần là thấy hết gạch. Vẽ thêm hàng thì gạch dồn dày sát đáy, đã thử và bỏ. Cách dùng: để `pitch` từ .2 trở lên.

## DC-102 Quay mặt thì khuỷu lật trong một khung; bước chân thấp nhìn như trượt patin (19/12/2026)
- **Thấy:** bài phân tích xem clip người dùng gửi chê đơ, bật khớp, trượt chân.
- **Khuỷu:** `solve()` chọn bên gập theo dấu của hướng mặt, nên mỗi lần quay mặt khuỷu nhảy từ -88 sang +88 px trong một khung (20 lần ở tap_2_c). Thêm `flow.khop` trong `js/motion/flow.js`: khớp đi qua giữa, khuỷu quét tối đa .66 rad mỗi bước, tay chân bị dời đột ngột thì giữ phần lệch rồi cho tan. Điểm chạm không đổi. Chỉ chạy khi phim bật cờ.
- **Trượt chân:** đo thì bàn chân trụ đứng yên, nhưng bước chuyển chỗ chỉ nhấc 14 px nên mắt thấy là trượt. `flow.khop` nhấc 30 tới 74 px. Đo đạt mà người xem vẫn chê thì tìm thứ họ thấy, đừng bác.
- **Đã có sẵn, không làm lại:** lệch pha theo chuỗi khớp (`LAG`, `MEM`), khóa chân theo sàn (`foot`), lò xo lưng (`LUNG`), gập người khi trúng đòn (`fold`, `_jolt`).

## DC-103 Tay đưa qua đưa lại như con lắc (19/12/2026)
- **Thấy:** người dùng chê chuyển động thừa nhiều, "chuyển động nào cũng phải có mục đích".
- **Gốc:** mốc tay chứ không phải engine (tắt mem, khop, lung số lần lắc không đổi). `uyen.py` chèn vòng vận tay, vượt đà, lấy đà; cộng với mốc nối nhịp thì có lúc hơn 30 mốc tay trong 2,4 giây.
- **Sửa:** `films/soan/gon.py`, gọi cuối `sau()` của phim. Tay chỉ đổi hướng khi nạp đòn, đánh, đỡ, nắm, chống đất. tap_2_c từ 107 còn khoảng 50 lần. Phần còn lại là tay văng khi trúng đòn, lúc nhào lộn, và vài chỗ chuyển thế.
- **Thước mới:** `tools/film/do_lac.py`, đã gắn vào `lam_phim.py`.

## DC-104 Bỏ cú quét nằm, thay bằng Tảo Đường Cước (19/12/2026)
- Người dùng bảo bỏ khỏi thư viện cú quét nằm xoạc, đưa tài liệu năm pha. `cuoc.quet` viết lại: nén, chống tay, xoay hông rồi mới bung chân, quá đà, ấn tay bật dậy.
- Cách xoay không bị co cục: chân sau giữ nguyên thế kéo lê, chỉ cho `f` đi từ 1 sang -1; hông vòng qua bàn tay ghim (`plants`). Chân vẽ đè lên thân nhờ `flow.chantruoc`. `cham_xoay` tự thêm cả hai khi gặp dang `dc_tao0`.
- Điểm chạm giờ là `footB` (trước là `footF`). la_han_cuoc và giang_long đã đổi trong mã nguồn nhưng CHƯA dựng lại JSON; dựng thử thì cú quét lệch chừng 80 px, phải chạy `lam_phim.py` để canh lại.
- `phe_binh.py`: chạm vào bàn tay đang đỡ giờ tính là bị đỡ, không tính là trúng (luật T4).

## DC-105 Đòn tay chạm lúc khuỷu còn gập (19/12/2026)
- **Thấy:** tay Đỏ chỉ vươn 74 tới 81% lúc chạm; dời hai người ra xa không ăn thua vì khâu canh lại kéo sát vào.
- **Gốc:** mốc duỗi tay đặt đúng giờ chạm, mà tay đi qua lớp làm mềm nên tới đỉnh trễ 2 tới 4 khung. `chuong.py` đã duỗi sớm (DC-78), `tay.py` thì chưa.
- **Sửa:** `duoi_som()` trong `films/soan/gon.py`: duỗi hết trước giờ chạm .065 giây, mốc giơ tay dời sớm theo. `rieng` cho cú cần sớm hơn.
- Khâu canh dừng ngay khi khe hở dưới ngưỡng nên có thể còn thiếu chừng 10 px.
- `gon()` giờ bỏ cả mốc tay máy tự chèn lúc người đang lộn: trước đó nén nhanh đoạn ngã làm khuỷu nhảy 259 px.

## DC-106 Dọn tay thừa xóa luôn cú đấm hụt (19/12/2026)
- **Thấy:** Xanh lao tới rồi đứng im cho Đỏ né.
- **Gốc:** `gon()` chỉ giữ tay quanh lúc chạm. Cú đấm bị né không có điểm chạm nên bị coi là tay thừa và xóa mất.
- **Sửa:** giữ các mốc tay quanh cue `vut`. Viết đòn hụt thì phải có cue `vut`.

## DC-107 Nén nhịp hai lần và mất quãng bay (19/12/2026)
- **Thấy:** đoạn kết giật, quá nhanh, như bỏ mất động tác trung gian.
- **Gốc:** đoạn kết bị nén hai lớp, còn chừng 58% thời gian gốc. Thêm nữa `lam_nang` áp cho cả đòn của Đỏ nên xóa mốc bay của Xanh: Xanh đứng .34 giây rồi nhảy 400 px.
- **Sửa:** bỏ lớp nén, `lam_nang` chỉ nhận chạm có `by=='a'`. Muốn nhanh thì nén một lớp thôi.
- **Dàn dựng:** không ai bay nếu không có lý do, không ai đứng im chờ ăn đòn.

## DC-108 Vòng tròn và bánh răng che bàn chân đang chạm (19/12/2026)
- **Gốc:** phim bật `ruc` thì `gonFx` tắt, nên mỗi cú chạm nổ đủ vòng tròn, tám vạch tỏa đều và chùm sao.
- **Sửa:** cờ `flow.xuyen`: một sóng nén bầu dục dựng vuông góc đường đòn, tia bắn ra sau lưng người trúng. Nện xuống sàn thì vành nằm bẹt, tia tóe lên. tap_2_c bỏ luôn phép `song` để không chồng lớp.

## DC-109 Ba lỗi phản ứng tìm ra khi đo (19/12/2026)
- `flow.ngua`: trúng mặt thì đầu bật ra sau. Trước đó đầu chúi về phía người đánh.
- `flow.rung`: cue `stop` trùng cú chạm xóa mất rung của người trúng (28/28 cú). Bật cờ thì vẫn rung.
- `flow.ikmem`: tay gần duỗi hết thì ghìm mềm, khuỷu bớt bật. Không áp cho chân.

## DC-110 Đá bay như nằm ngửa đá tại chỗ (19/12/2026)
- **Gốc:** `phi_cuoc` ngả thân 45 độ và hông gần hết đà ngay lúc chạm.
- **Sửa:** `dap_bay` trong `tap_2_c.py`: thân thẳng, hông cao hơn bàn chân, vẫn lao lúc chạm và lấn qua điểm chạm. Người dùng chê thế ngả vì dễ bị bắt chân, nên không theo gợi ý ngả 35 tới 45 độ của các bài phân tích.
- **Bẫy:** `P_` coi mốc thiếu `f` là 1. Soi gương `da_xoay` phải ghi đủ `f` trước, không thì chân đá lật ngược ngay lúc chạm.

## DC-111 Kết chóng vánh, hổ chớp rồi mất (19/12/2026)
- **Gốc:** hổ chỉ hiện 0,27 giây; đỡ, vận lực và ra đòn dồn trong 0,65 giây; Đỏ ăn một chưởng là gục.
- **Sửa:** kết là một chuỗi có lý do: bắt bài cú đá xoay mở màn, giậm tấn, xoay hông quăng, đạp bồi trên không, ghì đấm liên hoàn, vận hổ, đấm chót. Linh vật phải hiện ít nhất chừng 1 giây. Quăng người thì phải thấy chân, hông, vai dùng sức.

## DC-112 Bay đá xoay mà thân treo như cột (19/12/2026)
- **Gốc:** ở `rong_nuot_ho`, các mốc lúc quay mặt đều giữ thân thẳng, tay dính thân, chân duỗi. Nhìn ra một cái cột tự xoay.
- **Sửa:** mượn lực cú bị gạt mà vặn hông quay lưng, co gối khi lướt qua góc nhìn ngang (`f` gần 0), đổ thân ra xa rồi duỗi gót, hông vẫn lao tới. Đáp đất xong mới xoay mặt lại.

## DC-113 Tiếng chạm đục, không ra đấm đá (19/12/2026)
- **Gốc:** một cú nặng chồng 3 tới 4 tiếng cùng lúc, mà lại là bộ tiếng côn đao.
- **Sửa:** `flow.tiengDam`, mỗi cú chạm một tiếng đấm thu thật (CC0). Xem [AM_THANH.md](../research/AM_THANH.md). Nhạc nền bỏ, giữ gió rừng tre.

## DC-114 KO xong Xanh đứng lên ngay trên chân Đỏ (19/12/2026)
- **Sửa:** bật lùi một nhịp qua khỏi chân Đỏ rồi mới chắp tay. Hổ ở lại tới sau cú đấm chót.

## DC-115 Khinh công mà như chạy bộ (19/12/2026)
- **Gốc:** lúc vào nhịp kết, Đỏ giữ nguyên một dáng chạy 0,35 giây rồi trôi, tay vẫn thủ trước ngực, trước đó đứng thẳng để quay mặt.
- **Sửa:** `khinh_cong` trong tap_2_c.py: quay mặt lúc còn ngồi thấp, nén gối, điểm mũi chân, nằm dài lướt vòng cung thấp, tay thả ra sau, chạm mũi chân là vào đòn ngay. Phải đặt sau bước `gon`, không thì tay bị kéo về thế thủ.

## DC-116 Cái Bang ăn đòn mà không né (19/12/2026)
- **Sửa:** `lon_ne`: cú đá hậu nặng của Xanh thành hụt, Đỏ lộn ngược qua trên bàn chân rồi phản công. Lần sau Đỏ lại nhảy thì mới bị bắt giữa trời, nên cú dính đó có lý do.

## DC-117 Linh thú vẽ chì mà nhìn như đèn neon (19/12/2026)
- **Gốc:** bóng sáng (`shadowBlur`) màu phái lọt qua thân trong mờ, phủ kín con vật. Hạ độ nhuộm không ăn thua.
- **Sửa:** `flow.chi` bật thì bỏ bóng sáng và bỏ nhuộm; màu ghi thẳng vào nét lúc tạo ảnh (`tools/film/ve_chi.py` -> `js/render/phep_chi.js`): hổ cam lửa, rồng xanh ngọc.

## DC-118 Rồng lao theo cú chỏ khó thấy (19/12/2026)
- **Gốc:** hình rồng cong chữ S nên xoay dọc vẫn không thẳng; đường lao dồn hết vào cuối nên chỉ thấy 0,2 giây.
- **Sửa:** ảnh `rongdai` duỗi theo sống lưng, `P('rong',...,dai=True,mu=1.25)` lao đều trong 0,6 giây, quay chậm một hơi ở đỉnh, nán lại sau khi chạm.

## DC-119 Bổ chỏ lọt sang bên kia người đối thủ (19/12/2026)
- **Gốc:** bộ canh điểm chạm dời cả hông cho khuỷu tới đích, khuỷu co nên hông bị kéo quá 70 px và rơi sát đất.
- **Sửa:** sau bước canh, `sau` đặt lại hông Đỏ theo vị trí Xanh. Cú song quyền mở màn cũng giữ cự ly kiểu này.

## DC-120 Khúc đầu một chiều, hai bên đứng nhìn nhau (19/12/2026)
- **Sửa:** Xanh hất Đỏ xong lao tới song quyền trúng ngực; `diem_chan`: Đỏ điểm mũi chân lên ống chân Xanh rồi lướt ra.

## DC-121 Hai mốc trùng giờ làm góc tay thành NaN (19/12/2026)
- **Sửa:** `dat_tay` thấy mốc cách dưới 0,004 giây thì ghi vào mốc đó, không thêm mốc mới.

## DC-122 Đòn hụt nhìn như quơ tay (19/12/2026)
- **Gốc:** đòn không có điểm chạm nên không có gì kéo tay duỗi; cách nhau 0,24 giây thì tay chưa duỗi đã rút, hông không lao theo.
- **Sửa:** ít đòn hơn mà to hơn: bước dài, người đổ theo, giữ tay duỗi trên 0,1 giây, người né sát nắm đấm.

## DC-123 Đòn lớn nhất của Đỏ trúng trọn thì Xanh thắng vô lý (19/12/2026)
- **Sửa (ý người dùng):** Xanh đỡ được cú chỏ kèm thanh long nhưng rất khó khăn: khuỵu gối, đất lún, đá bật lên; vận Dịch Cân Kinh hất Đỏ ra rồi quỳ thở. Đỏ tưởng Xanh cạn sức nên lao vào đá lại cú cũ, đó là lý do bị bắt chân ở nhịp kết.
- **Công cụ mới:** `P('lun', người, t0, t1, k=, bung=)` trong `phep.js`: hố lún, phiến đá vênh, đá lơ lửng. `bung` tính bằng giây sau `t0`, không phải giờ phim (phim chỉ dời `t0`, `t1`).

## DC-124 Đỏ lướt khinh công quá đà rồi trượt lùi (19/12/2026)
- **Gốc:** `khinh_cong` canh theo chỗ xuất phát, nhịp trước đổi là điểm tới lệch theo.
- **Sửa:** canh theo chỗ phải tới.

## DC-125 Phim ổn mà rời rạc, hụt nhịp (19/12/2026)
- **Gốc:** khựng và chậm cộng dồn 4,5 giây (12%), thêm chừng 6 giây gần như đứng yên ở chỗ nối hai nhịp.
- **Sửa:** cắt khung khựng; `nen_gio` nén mọi mốc giờ qua cùng một đường sau khi đã đặt xong, không xóa tư thế trung gian.

## DC-126 Pha quét đất đơn giản, lạc loài (19/12/2026)
- **Gốc:** 1,8 giây chỉ có 1 lần chạm, người né nhảy tại chỗ rồi đứng chờ đòn sau.
- **Sửa:** cú né phải kèm đòn trả: nhảy qua chân quét rồi đạp xuống, vừa đáp là đấm, đối thủ né bằng chính cú xoay của đòn kế.

## DC-127 Vòng sáng đòn nhẹ to bằng đòn nặng, che chỗ chạm (19/12/2026)
- **Sửa:** `flow.phanCap`: đòn nhẹ chỉ một vành nhỏ tắt sau 0,13 giây, vòng lớn dành cho đòn nặng. Tàn ảnh Cái Bang đổi sang đỏ viền ngọc.
- **Nhớ:** số `zoom` trong JSON không phải cỡ khung thật, `tall()` còn nhân thêm theo khoảng cách. Đo `w.cam.zoom` rồi mới chỉnh.
- `long_nhac.py` trước đây không nhận tiếng `dam_nang`, `dam_ko` nên nhạc không lùi khi trúng đòn.

## DC-128 Tiếng đánh một màu, nhạc rời rạc (19/12/2026)
- **Gốc:** mọi cú lấy từ một bộ thu dồn trầm, tiếng vung tổng hợp đè lên cú chạm. Nhạc bị ghép hai đoạn, bịt tiếng và tắt giữa phim.
- **Sửa:** `flow.tiengVo` ghép ba lớp, mỗi loại đòn một tiếng; nhạc một đoạn chạy liền. Xem `docs/research/AM_THANH.md`.

## DC-129 Tiếng chạm mỏng, nhạc đè tiếng (19/12/2026)
- **Gốc:** mẫu 22 kHz mất phần trên 10 kHz, đuôi cụt ở 0,25 giây, không có gió dồn trước cú chạm. Nhạc lấy khúc dày, trầm 80 Hz kéo suốt phim.
- **Sửa:** mẫu 32 kHz, gió dồn 0,1 tới 0,3 giây rồi mới chạm, thêm vang và vài tiếng hét. Nhạc lấy khúc thưa, hạ trầm 11 dB (`tram`), nhún cả ở đòn nhẹ (`lui_nhe`).
- **Đo:** cú nổi bật mỗi giây từ 0,4 lên khoảng 0,8; video mẫu 0,9. Người dùng chưa nghe duyệt.

## DC-130 Cú nào cũng kêu to như nhau (19/12/2026)
- **Gốc:** 36 cú chạm đều có đủ gió, nổ, vang nên cú lớn không nổi.
- **Sửa:** `flow.tietChe`: cú nhẹ nhỏ và ít vang, gió dồn chỉ cho cú nặng và cú mở loạt, sát cú chạm thì tiếng vung im.

## DC-131 Phim chậm, khựng nhiều, ít liên hoàn (19/12/2026)
- **Gốc:** cú nào cũng dừng khung, mười chỗ quay chậm, chỉ 36 cú chạm trong 33 giây.
- **Sửa:** bỏ khựng ở đòn thường, quay chậm chỉ còn cú chỏ và KO; thêm nhịp `doi_cong`; chuỗi đấm của Đỏ 8 cú, của Xanh 7 cú, cách nhau 0,13 giây. Giờ 54 cú chạm, phim vẫn 33,5 giây.
- **Bẫy:** tay tới trễ chừng 0,1 giây, nên đòn cách nhau 0,13 giây phải đặt mốc duỗi sớm 0,05 giây.

## DC-132 Thưa đòn, khựng ở khúc đầu, pha áp sát trông kỳ (19/12/2026)
Người dùng chê khúc đầu còn khựng, thưa, cần combo đá; pha né đấm của Xanh bị trống. Đã thêm bốn cước bay thấp ở `phi_long`, pha `doi_cuoc`, sáu cú ở `do_lien_cuoc`, ba cú điểm huyệt ở `bai_vi`. Bản đầu của ba cú đó bị chê "kỳ": Đỏ đang ngả ngửa bật thẳng dậy trong 0,07 giây, tay dài xuyên qua mặt Xanh. **Luật:** nối từ dáng ngả sang đòn áp sát phải có mốc thụp người luồn vào, hông không bật lên; hai cú cách nhau chừng 0,17 giây. Chuỗi đá từ ba cú trở lên chạy 0,95 tốc độ (`nen_gio` tự nhận ra).

## DC-133 Hố đất trông giả, cú kết dàn trải (19/12/2026)
Vành phiến đá cũ đều như cánh hoa, sáng hơn sàn, đá treo lơ lửng. Nay `lun` có `that:true` (`phep.js`, `lunThat`): nứt tẽ nhánh, phiến to nhỏ không đều cùng màu sàn, đá rơi theo trọng lực rồi nằm lại, bụi phụt rồi tan, `dap` cho các cú nện sau làm vỡ thêm. Cú kết bỏ năm cú đá liền, còn **một** cú: quăng vút lên, Xanh lộn người bay theo, chân giơ quá đầu giữ một hơi rồi bổ. **Luật:** cú trúng ở trên cao thì không có bụi hay vòng sóng dưới sàn; không áp máy vào cú ở sát mép trên khung; quầng sáng ở bàn chân chỉ bật lúc chân đã bổ xuống, bật sớm là che mất cái chân.

## DC-134 Cú chạm của linh thú kêu "kỳ, đơn giản" (19/12/2026)
Cú chỏ rồng ghép từ tiếng chặt gỗ và gập sách rồi vặn to, nên nghe "cộp". Rồng, hổ gầm bằng sóng răng cưa nên mỏng. Nay `dung_tieng_vo.py` dựng bốn tiếng: `rong`, `ho` (giọng người CC0 kéo trầm nhiều lớp, rung cổ họng, vang), `cho`, `ko` (trống lớn, đất nứt, đá vụn rơi, rền dài; cú chốt hổ thêm chuông đồng). Nhạc lùi 1,3 giây ở hai cú này. **Luật:** muốn một cú nghe to lớn thì thêm đuôi dài, vang và khoảng lặng quanh nó, đừng vặn to một tiếng ngắn.

Cùng ngày: pha `doi_cuoc` chỉ đá qua lại bị chê chán, thêm `ne_quyen`: Xanh sáu quyền nặng, Đỏ né hết bằng bộ pháp có tàn ảnh. **Luật:** đòn hụt cách nhau chừng 0,25 giây, tay duỗi trước giờ chạm 0,1 giây và giữ tới sau 0,06 giây thì mới ra lực.

## DC-135 Chuỗi đá chỉ đổi chân, một dáng, một chỗ đánh (19/12/2026)
Người dùng chê hai chuỗi đá (mở màn và trên không) đơn giản: "đa dạng thế và điểm đặt, đối thủ đa dạng thế đỡ". Đã thay `cuoc_khong` lặp lại bằng bốn thế khác hẳn bóng người. Mở màn: quét ống chân, đạp gót quay lưng vào sườn, trồng chuối đá đỉnh đầu, đạp bay nằm ngang vào ngực. Trên không: đạp ngực, giẫm lên chân đỡ lấy đà, tạt đầu, tống hai chân vào bụng. Xanh đỡ mỗi cú một kiểu. **Luật:** trong một chuỗi, mỗi cú phải khác cú trước cả ba thứ: bóng người, chỗ đánh, cách đỡ; cú sau mượn đà cú trước. Khi ghép `chong()` sau một mốc quay lưng phải ghi `f=1`, không thì chân lật ngược. Thêm: `ne_quyen` có cú bổ gót vỡ sàn, Đỏ lách thoát; người né phải rời chỗ trước cú đánh chừng 0,15 giây, không thì chân lướt xuyên người.

## DC-136 Giây đầu không có tiếng hút tai (19/12/2026)
Dàn trống chỉ bắt đầu từ cú chạm đầu tiên nên 0,68 giây đầu im. Nay `dung_trong_dan.py` nổ trống ngay khung 0, dồn nhanh dần, im một hơi rồi nổ đúng cú chạm; Xanh thét ở 0,05 giây; nhạc 3 giây đầu to thêm 4 đến 5 dB. **Luật:** phim Shorts phải có tiếng mạnh ngay khung đầu, đừng chờ cú chạm đầu tiên.

## DC-137 Bốn thế lộn nhào liền nhau thì loạn, cú đá tự viết thì đơ, hố đất lạc kiểu (19/12/2026)
Bản 22 mở màn bằng quét, đạp lưng, trồng chuối, đạp bay trong 1,4 giây: người dùng chê loạn, nhanh, khó nhìn. Viết lại: Đỏ đứng một chỗ đá thượng, trung, hạ, Xanh đỡ ba chỗ, cú thứ tư thúc chỏ lên cằm. Bản nháp tự viết dáng đá bị chê xấu vì thân đứng thẳng, chỉ đưa cẳng chân. **Luật:** đá đứng thì dùng cú có sẵn người dùng đã khen (`da_xoay`, `da_dep`), cách nhau chừng nửa giây: lực đi từ vai, hông rồi tới chân, đầu tới gót thành một đường. Đa dạng không có nghĩa là lộn nhào: đổi chỗ đánh là đủ. `da_dep` không ghi `f`, đặt sau cú quay lưng thì phải thêm `f=1`. Vết nứt `nutDat` cũ được `sau()` đổi hết sang `lunThat` cho cả phim một kiểu.

## DC-138 Ba cú đá cách nhau nửa giây thì chậm nhịp, đổi chân gấp thì hai chân cùng trên không (19/12/2026)
Bản 23 bị chê chậm nhịp, người dùng đòi thêm đòn. Thành năm cú đá rồi chỏ: thượng, cùng chân dội xuống bụng, xoay lưng đạp sườn, hạ, cùng chân bật lên thượng. Bản nháp dùng `da_sau` (chân kia) sau `da_dep` 0,28 giây thì chân trước chưa hạ, chân sau đã đá, thân lại đứng thẳng. **Luật:** hai cú cách dưới 0,3 giây thì đá cùng một chân, chỉ thu gối rồi bung lại; đổi chân hay xoay lưng thì để chừng 0,44 giây. Giữ người đứng một chỗ, đổi độ cao để nhịp dày mà vẫn dễ nhìn.

## DC-139 Bay tới mà không ra đòn, đáp xong đứng khựng (19/12/2026)
Bản 24 Đỏ bật cao giậm hai chân rồi đứng thẳng một nhịp mới đá. Người dùng muốn bay tới là đá luôn, hụt vì Xanh lộn thoát. Sửa: bay đạp chéo, thân và chân một đường, gót bổ nứt sàn, vọt từ dáng đáp vào cú đá cao. **Luật:** đã bay tới thì phải mang theo đòn. Đòn hụt thì đối thủ phải ra khỏi chỗ gót chạm trước khi chạm, cách hẳn một quãng, không thì mắt tưởng trúng. Dáng đáp chính là dáng lấy đà của đòn sau.

## DC-140 Nhạc che mất đòn, mở màn không có tiếng trầm, đòn mới thêm không có tiếng (19/12/2026)
Bản 25 cú bay đá gần như im, loạt đá đầu bị `tietChe` vặn còn 0,34, người dùng mở âm nhỏ chỉ nghe nhạc. Sửa: khóa `tieng` cho từng cú chạm cần to hơn mức chung; cue gió, tiếng hét, `v_nang` và `boom` cho cú hụt bổ sàn; tiếng kèn trầm tự tạo ở khung 0 và ở cú đá đầu; câu đàn gảy kiểu shamisen tự tạo lặp bốn ô (`dan` trong tệp trống); `don` trong tệp nhạc đẩy cả lớp hiệu ứng lên; gió to thêm khoảng 1,6 lần. **Luật:** thêm đòn mới thì thêm tiếng cùng lúc, cú hụt cũng phải có gió. Đo lớp đòn và lớp nhạc sau khi bỏ phần dưới 150 Hz: lúc chạm đòn phải to hơn nhạc.

## DC-141 Pha đá mở màn chưa đã: đứng yên, đối thủ đỡ hết, và khâu canh kéo người qua lại 150 px (19/12/2026)
Pha đấm liên hoàn được khen vì đòn dày, người lấn tới, đối thủ lùi, cú cuối trúng thật. Pha đá viết lại theo đúng bốn điều đó: bốn cước cùng một chân cách 0,16 giây, xoay lưng đạp trúng bụng, quét ống chân, đá bật mặt, chỏ lên cằm. `chinh_cham_chieu.py` canh từng cú riêng nên với loạt đòn dày nó kéo người đánh +150, -150, +150 px và kéo Xanh xuyên qua Đỏ ở cú song chưởng (có từ bản 25 trở về trước). **Luật:** loạt đòn cách dưới 0,2 giây thì tự đặt chỗ đứng rồi ghi `giu_cho=True` cho cú chạm; thấy số canh chạm trần 150 trong `_chinh.json` là dấu hiệu hỏng.

## DC-142 Tiếng rầm trễ 0,1 giây so với lúc gót chạm sàn (19/12/2026)
Cue `boom` đặt sau lúc chạm 0,01 tới 0,02 giây phim nên rơi sau đoạn khựng hình (`stop`), ra video trễ khoảng 0,1 giây. **Luật:** tiếng của cú nặng đặt trước lúc chạm chừng một khung (`T-.012` tới `T-.018`), không bao giờ đặt sau `T` khi cú đó có khựng.

## DC-143 Xanh bật lên trời chậm và nhẹ (19/12/2026)
Cũ: nhún hời hợt rồi trôi lên. Sửa: hạ tấn vận kình, giậm vỡ đất (hố, khựng 4 khung, tiếng nặng), phóng thẳng thân duỗi như mũi tên. **Luật:** bật nhanh là nhanh lúc rời đất, không phải cắt ngắn đoạn bay. Người dùng dặn cả phim chỉ có một lần bay nên phải cho lướt lâu, gần một giây.

## DC-144 Cú đá chót và cú chụp chân nhẹ (19/12/2026)
Cũ: Đỏ lướt thấp rồi đứng một chân đá xoay. Sửa: nén hết người, hai sải chạy đà, giậm bật khỏi đất, xoay người trên không, cả thân lao theo gót. Xanh chụp được nhưng bị ủi lùi khoảng 150 px, sàn vỡ dưới chân. **Luật:** cú đỡ hay cú chụp chỉ nặng khi người đỡ bị đẩy lùi thấy rõ; trước cú dốc hết sức phải có quãng chạy đà.

## DC-145 Người nhìn phẳng, viền neon mờ, tay rời vai lúc xoay (19/12/2026)
Một màu phẳng và `shadowBlur` 30 nên người như dán lên nền; không có cầu vai nên lúc xoay người tay tách khỏi thân. Sửa: `js/render/da.js` vẽ nét tối, viền trăng, mảng tối, mảng sáng, và nối vai. **Luật:** đừng kẻ sọc sáng giữa chi, nhìn thành ống nhựa. Bản nét viền đen kèm đai, băng tay bị người dùng chê xấu: giữ dáng trơn, chỉ làm ánh sáng, đừng thêm trang trí.

## DC-146 Lên YouTube hình đục và mờ (19/12/2026)
Đo bằng cách nén thử 720p 2,5 Mbps rồi soi khung, vì bản gốc vẫn nét. Gốc: quầng `shadowBlur` nhòe hết mép, nền sáng ngang người, sương phủ, lá trúc vụn ăn hết dung lượng nén, vết bầm (`thuong`) chồng thành đốm tím. Sửa: `flow.trong` và kiểu da `that`. **Luật:** soi hình phải soi bản đã nén. Chờ người dùng duyệt.
