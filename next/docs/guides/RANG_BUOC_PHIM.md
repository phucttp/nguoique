# Ràng buộc đã chốt cho phim đánh

Dành cho phiên sau, đọc trước khi soạn động tác, máy quay hoặc sửa cách vẽ. Gom từ các lần bàn tới 13/12/2026. Bảng đo tự động ở [TIEU_CHI_FLOW.md](TIEU_CHI_FLOW.md), cách họp ở [PHONG_PHIM.md](PHONG_PHIM.md).

## Máy quay

**Luật**

- Một máy liền, không cắt cảnh, không nghiêng khung. Người nhỏ trong khung dọc 9:16.
- Máy không nhảy qua trục 180 độ. Hai người chỉ đổi bên khi chính họ di chuyển qua nhau.
- Căng thẳng tạo bằng cỡ cảnh và nhịp, không bằng số lần cắt. Trao đổi đòn thì giữ khung trung hoặc rộng, góc 3/4 ổn định.
- Tụ lực thì máy nhích vào chậm và hạ thấp. Đòn chạm thì khựng và giật 2–4 khung rồi về.
- Đổi góc chỉ khi cần cho thấy điều góc ngang không thấy được. Mỗi thức một hai lần, đặt ở đòn đắt nhất, máy xoay liền rồi trở về.
- Máy có quán tính: bám điểm giữa hai người, đi trễ, đón trước hướng chạy, giật theo hướng đòn.
- Có tiền cảnh mờ sát ống kính lướt nhanh hơn hậu cảnh. Tiền cảnh không được che đòn.
- Dùng chiều sâu cho cú văng khi hợp cảnh.

**Auto-Camera đang làm gì** (`js/render/autocam.js`, dùng chung mọi trận)

| Phần | Giá trị |
|---|---|
| Đón hướng chạy | tối đa 90 px, riêng phim chính 45 px (`flow.auto={lead:45}`), bớt lại khi người sắp ra mép khung |
| Nhích vào trước đòn nặng | bắt đầu 0,55 giây trước lúc chạm, nhả trong 0,35 giây |
| Giật theo đòn | lò xo k 1500, c 34, tối đa 46 px. Người hay côn nện sàn thì giật dọc. Ghi `kick` ở điểm chạm để đặt số px |
| Zoom lúc chạm | `zoom` ở điểm chạm, `ease` là số giây nhích vào |
| Góc nền | xoay 0,3 rad, nhìn xuống 0,17 rad |
| Giới hạn xoay | ±1,5 rad, không qua trục |

Ghi `best=True` ở điểm chạm của đòn đắt nhất thì máy tự xoay góc rồi trở về. Cần góc riêng thì ghi `flow.views`. `flow.auto=false` tắt Auto-Camera, `flow.depth=false` về 2D.

**Máy theo mốc** (`flow.lens:[{t,yaw,pitch,zoom,focus}]`, từ 14/12/2026)

- Camera phải phục vụ hành động, không được che hành động (người dùng chốt). Mặc định góc 3/4, thấy đủ hai người từ đầu tới chân.
- Kịch bản ghi cận cảnh, qua vai hay xoay 180 độ thì đổi thành một máy liền: nhích vào, hạ thấp, xoay trong giới hạn ±1,1 rad.
- Hai người cách xa thì xoay nhiều hơn (khoảng 0,8 rad) để khoảng cách ngắn lại và người vẫn to.
- Côn quét ngang không được đi qua hướng nhìn của máy, xem TC-22.

## Chuyển động

- **Nhảy:** cú nào cũng có lý do là đánh, né hoặc giữ cự ly.
- **Dáng:** đổi liên tục, không lặp đòn, không đứng hình.
- **Đá:** gối nén, bung duỗi hết chân, giữ một nhịp, thu gối về. Đá thẳng ngả khoảng 20 độ, đá cao khoảng 55 độ.
- **Đấm, đâm, đỡ:** dùng cả thân. Đỡ thì chân sau chống, người thụng xuống.
- **Trúng đòn:** gập chữ C rồi trượt hoặc văng, chân không dính sàn. Đáp đất phải nặng.
- **Vũ khí:** không vung đều tốc. Có lấy đà, bung nhanh, vượt đà, thu thế.
- **Ngã và dậy:** ngã thì một tay rời vũ khí chống sàn. Đứng dậy phải mất thời gian và thấy tay đẩy sàn. Lăn thoát khi đang bị đánh tới thì được nhanh.
- **Thế cầm côn:** ba tầng thượng, trung, hạ, một hoặc hai tay, tùy lúc. Đánh thì nắm gần đuôi, đỡ thì hai tay dang rộng, xoay và thủ thì nắm giữa. Đá, chạy, thu thế, ngã thì một tay. Không để cả phim một kiểu cầm.
- **Năm tư thế côn chuẩn:** đi, chạy, thủ cao, thủ thấp, thủ đánh, số liệu ở `TU_THE` trong `films/soan/nhay.py`. Thêm tư thế mới thì ghi đủ bốn ý: hai tay và góc côn, hông và vai, chân và nhịp, phần giữ yên và phần dao động. Đầu côn trước luôn ở phía trước mặt, không đảo chiều giữa chừng.
- **Xanh phải uy:** côn dài 1,42 lần người. Đi thì một tay vắt côn chéo sau lưng, tay kia lập chưởng. Thủ thì tấn rộng, hai tay tách rộng, mũi côn 35–45 độ chĩa vào mặt cổ địch. Không đứng thẳng chụm chân giữa hai đòn.
- **Cốt cách Xanh:** đứng thẳng, cứng cáp, lưng không gù (`flow.upright`). Ảnh mẫu ở `anh/ThieuLam`.
- **Đỡ bằng côn:** cấm dựng côn 90 độ. Đòn ngang thì côn chéo 55–70 độ trên màn hình, đòn từ trên thì nâng ngang 10–25 độ quá đầu. Chỗ chạm nằm giữa hai tay, chân sau duỗi, vai chúi.
- **Vắt côn sau lưng:** tay duỗi thẳng ngang hông, côn sát lưng, đầu cao ngả ra sau.
- **Song đao:** cầm ngược thì lưỡi nép dọc cẳng tay. Đỡ đòn nặng thì bắt chéo chữ X (`to:'cross'`). Nâng đao đúng lúc cần, không khóa sẵn thế đỡ cả giây.
- **Cú đẩy bằng thân côn:** côn nghiêng khoảng 60 độ, tì đúng bụng, hai thân cách nhau một sải tay.
- **Xanh giữ cự ly** (người dùng chốt 14/12/2026): côn dài thì để Đỏ lao vào, Xanh không chủ động áp sát.
- **Côn lúc chạy:** hai tay ép côn dọc theo thân, song song với lưng đang chúi, đầu côn vượt qua đầu về phía trước. Vắt sau lưng một tay chỉ dùng lúc đi.
- **Kình lực:** nén chậm có bụi chân sau, vung gắt, khựng lúc chạm. Côn trúng người khựng 5 khung, đỡ 4, nện sàn hụt 2. Con số 5 này thay mức tối đa 4 cũ, chỉ cho côn trúng người.
- **Kèo lệch trọng lượng, áp dụng cho đoạn soạn mới:** Đỏ né khoảng 75%, đỡ liều mạng 20%, trúng thẳng 5%. Đỡ thì bắt chéo hai đao, quỵ gối.
- **Động tác nào cũng có việc:** đánh, đỡ, né, lấy đà, áp sát hay giữ cự ly. Giữa hai đòn thì đứng trong thế thủ hoặc di chuyển, không múa vũ khí cho kín chỗ. Kiểm bằng `tools/film/do_thua.py`.
- **Khóa và vật:** thấy bàn tay đang nắm, hai thân tách nhau để đọc được. Không vẽ ngón tay.
- **Kết liễu:** một lần duy nhất ở cuối phim. Các lần trước chỉ hụt sát nút.

## Nhân vật và bối cảnh

- Võ hiệp Kim Dung, rừng tre.
- **Xanh, Thiếu Lâm, trường côn:** lực lưỡng, đứng thẳng, đòn nặng, giữ cự ly.
- **Đỏ, Tinh Túc, đoản đao và độc:** nhanh, mưu mẹo, áp sát chỗ hiểm. Ám khí phải thấy rõ lúc rút, lúc ném, khoảng cách và sự bất ngờ.
- Chiêu lấy từ [kho theo phái](KHO_CHIEU_BANG_PHAI.md), động tác lấy từ [thư viện](THU_VIEN_DONG_TAC.md).

## Luật người dùng thêm ngày 14/12/2026

- Đỏ áp sát, né khoảng 80% đòn của Xanh và trúng khoảng 20%. Đo bằng `tools/film/do_ne.py`.
- Đòn của Xanh trúng phải thấy nặng, Đỏ bị đánh văng nhiều hơn. Đòn nặng khựng 8 khung, thay cho mức tối đa 5 trước đây.
- Nhịp nhanh hơn, có hiệu ứng rồng, hổ, rắn. Linh thú vẽ sau lưng người, không che điểm chạm.

## Luật người dùng thêm ngày 15/12/2026

- Phim ngắn 50–60 giây, nhịp dồn đòn như `dai_chien_60`. Ở nhịp này Đỏ né khoảng 52% là được, thay cho mức 75–80%.
- Hiệu ứng phân cấp: chỉ đòn quyết định tư thế nhân vật mới nổi bật. Không chồng nhiều hiệu ứng, không nhiều ảnh ảo.
- Tiếng đòn làm theo cách của `Video/mau1.mp4`, nhạc nền to rõ.

## Luật người dùng thêm ngày 16/12/2026

- Đỏ chỉ có **một** đao. Tay trái trống để phóng ám khí, dùng độc và chụp côn.
- Hiệu ứng theo bản 1 phút 52 giây (`Dai-Chien-Thieu-Lam-Tinh-Tuc-ban-4`), nhưng tuyệt đối không chớp sáng. Thay cho mức tiết chế ngày 15/12.
- Đỏ dùng đủ 13 thức và 3 tuyệt thức của Tinh Túc. Xanh đánh trúng Đỏ ít đi.
- Có hai pha Đỏ bắt côn rồi phản đòn, một bằng ám khí, một bằng độc, sau mỗi pha là chuỗi thức.
- Phóng ám khí phải đủ: cự ly, cách rút, lúc bất ngờ, tư thế phóng.
- Mỗi bản JSON mới chấm PASS/REJECT theo [DIRECTOR_BIBLE.md](DIRECTOR_BIBLE.md), Gemini đóng vai nhà phê bình hành động mười năm nghề.

- Xanh thắng phải có lý do gài từ sớm: khóa được tầm xa. Từ lúc Xanh lật thế thì Đỏ không cướp lại thế nữa.
- Được bỏ bớt thức của Đỏ ở giữa phim cho gọn. Bản v3 còn 11 trong 13 thức và đủ 3 tuyệt thức, thay cho mức "đủ 13 thức" ở trên.
- Nhạc tắt hẳn lúc vận kình, kết đúng cú giáng cuối. Giữ dáng kết ít nhất 1,2 giây.

Đề xuất đang thử, chờ người dùng xem: tuyệt kỹ không hiện chữ, nhấn mạnh bằng viền đen và máy dí vào; nhạc dừng ở cú chốt, chỉ còn chuông và gió.

## Chất lượng và cách làm

- Mục tiêu là engine tốt hơn, phim chỉ là bài thử. Lỗi nào cũng ghi vào [sổ lỗi](../memory/NHAT_KY_LOI.md).
- Mốc chuẩn về động tác là giây 10–21 lúc phim chưa có cảnh mở đầu, tức `pha_cu_ly_2.py`, nay nằm khoảng giây 15,5–25,5 theo giờ kịch bản. Không đổi dáng ở đoạn này khi người dùng chưa đồng ý. Mốc chuẩn về độ mượt là bản 2D `out/Pha-Cu-Ly-mo-dau-31s.mp4`.
- Mọi đoạn chấm cùng một bảng. Thêm luật mới thì chấm lại đoạn cũ.
- Đổi cách vẽ hoặc máy quay thì xuất video ngắn đặt cạnh bản cũ cho người dùng xem, duyệt rồi mới áp cả phim.
- Chỉ quan tâm phim mới nhất. Video cũ bỏ vào Thùng rác ngày 14/12/2026 theo ý người dùng. Giữ bản 2D làm mốc độ mượt.
- Chỉ commit khi người dùng duyệt. Không đưa tệp Mixamo gốc lên kho mã.

## Đã bàn, chưa dùng

| Ý | Tình trạng |
|---|---|
| Nghiêng khung 5–10 độ lúc cao trào | Có trong lời khuyên về camera, Claude chưa làm vì trái luật không nghiêng. Muốn dùng thì người dùng phải đổi luật |
| Cắt sang cận cảnh lúc chạm | Chưa làm vì trái luật một máy liền. Thay bằng nhích vào và khựng hình |
| Đặt máy bằng tay cho từng cảnh | Thay bằng Auto-Camera, chỉ ghi tay cú xoay đắt nhất |
