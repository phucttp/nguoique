# Tập 2: Thiếu Lâm đấu Cái Bang, tay không (bản 2)

> Bản nền, đã được thay bằng [tap_2_c.md](tap_2_c.md). Mã `tap_2.py` vẫn cần vì bản chốt dùng lại hàm trong đó.

Bản 1 bị người dùng chê dở, không thu hút, góc quay dở, chiêu Giáng Long đơn giản (17/12/2026). Bản 2 viết lại theo góp ý của Codex (kịch bản) và Gemini (hình). Bản 2 cũng bị chê **không cuốn, rời rạc, camera phẳng**; tối 17/12 sửa tiếp theo chỉ đạo mới của người dùng, xem mục "Sửa sau khi chê bản 2". **Người dùng chưa duyệt.**

- Phim: `films/tap_2.json`, 12 nhịp, 29,0 giây video. Nguồn: `films/soan/tap_2.py`.

## Khung truyện, người dùng duyệt khuya 17/12/2026

Bốn hồi. Điểm mấu chốt: **Xanh thắng không phải vì mạnh hơn, mà vì thôi đuổi theo tốc độ của Đỏ.**

| Hồi | Nội dung | Vì sao cần |
|---|---|---|
| **1. Mở** | Đỏ đánh úp từ trên cao. Xanh cắm tấn đỡ rồi phản một cước tống Đỏ văng xa. Đỏ giữ thăng bằng, lấy thế. | Cho thấy Xanh không yếu, để việc Đỏ áp đảo sau đó mới có giá |
| **2. Đỏ áp đảo** | Xanh đuổi đánh nhưng Đỏ dùng khinh công né sạch, rồi phản đòn vào yếu huyệt. Xanh càng cắm tấn càng bị vờn. | Dựng thế mạnh của Đỏ, và **gieo thói quen: Đỏ hay bật cao lao xuống** |
| **3. Tuyệt lộ** | Đỏ cường hóa, tung bí kỹ. Xanh trúng nặng, quỵ gối. | Chỗ khán giả tưởng Xanh thua |
| **4. Lật** | Xanh thôi đuổi, đứng yên chịu đòn, bắt đúng nhịp Đỏ lặp lại thói quen cũ → phá thế, một đòn kết. | Cú thắng **có nguyên nhân gieo từ hồi 2**, đúng luật T6 |

**Thói quen được gieo rồi trả:** Đỏ bật cao lao xuống xuất hiện ba lần — `phi_long` (hồi 1), `rong_nuot_ho` (hồi 3), `da_xoay_chan_khong` (hồi 4, Xanh bắt trúng giữa trời). Lần ba là lúc trả.

## Bảng nhịp

Sinh từ `python -X utf8 films/soan/tap_2.py --soat`. Giờ phim, chưa tính quay chậm và khựng hình.

| # | Giây | Hồi | Lên thế | Hàm | Diễn biến |
|---|---|---|---|---|---|
| 1 | 0,0 tới 1,2 | 1 | Đỏ | `phi_long` | Khung đầu Đỏ đang lộn vòng trên không, bổ song chưởng xuống. Xanh hạ tấn đỡ, tay sụp lệch, gót cày bụi trượt dài. |
| 2 | 1,2 tới 3,6 | 1 | Xanh | `phan_cuoc` | Đỏ chạm đất là bồi luôn một chưởng. Xanh gạt, mượn chính lực gạt xoay người tống gót trúng ngực. Đỏ văng cả khúc sân nhưng không té: lộn ngửa trọn một vòng theo đà văng, đáp chân, cày gót, hạ thế phản công. Xanh sấn theo. |
| 3 | 3,6 tới 6,3 | 2 | Đỏ | `dan_ban_phach` | Dẫn, Bạn, Phách. Xanh dồn quyền nặng: cú đầu sạt qua ngực Đỏ, cú hai bay qua đầu. Cú ba bị Đỏ lách ra chộp cổ tay kéo luôn theo đà, Xanh chúi qua mất thế. Đỏ móc gót vào chân đang bước, Xanh khuỵu; Đỏ nhảy theo chặt cạnh tay xuống gáy. |
| 4 | 6,4 tới 7,5 | 2 | Đỏ | `tiem_long` | Đỏ đuổi theo, phẩy cao hất tay đỡ ra rồi hụp dưới vai thọc sườn. Xanh gập người, lùi chéo. |
| 5 | 7,5 tới 8,8 | 2 | Đỏ | `bai_vi` | Thần Long Bãi Vĩ: Xanh đấm tới, Đỏ xoay người lách rồi quật một chưởng ngang như đuôi rồng, trúng sườn Xanh. Xanh gập người bay ngang, đập lưng xuống sàn. |
| 6 | 8,8 tới 10,9 | 2 | Xanh | `quet_tra` | Đỏ sấn tới định bồi, Xanh đang chống tay quét luôn một vòng sát đất. Đỏ co gối nhảy qua, vừa đáp thì ăn cú xoay lưng đạp hậu, phải bắt chéo tay đỡ, trượt dài. |
| 7 | 10,9 tới 12,9 | 2 | Đỏ | `kien_long` | Kiến Long Tại Điền: Đỏ lao vào ấn bụng rồi hai chưởng hất từ đất lên cằm, Xanh bay ngửa lên cao. |
| 8 | 12,9 tới 14,8 | 3 | Xanh | `diep_anh` | Xanh lao tới tống chưởng, chỉ trúng tàn ảnh. Đỏ đã lướt ra sau lưng vỗ vào gáy. Xanh chúi một bước mà tấn không vỡ, không cần quay lại, đạp hậu trúng bụng Đỏ bật văng. |
| 9 | 14,9 tới 17,7 | 3 | Đỏ | `rong_nuot_ho` | Xa nhau cả sân. Đỏ hạ tấn vận kình rồi bật cao bằng khinh công, rồng cuộn quanh người, lao chéo xuống đánh cận chiến. Xanh cắm tấn vững, hổ hiện sau lưng rồi thu thành vệt cuộn quanh thân, bung song chưởng đón nhưng bị xuyên qua, văng xa, quỵ gối. |
| 10 | 17,8 tới 20,2 | 4 | Đỏ | `lat_the` | Xanh thôi đuổi: gượng dậy rồi cắm tấn giữa sân, không nhích nửa bước. Đỏ lướt vờn đổi hướng hai lần, Xanh không xoay theo. Đỏ đành đánh thẳng một chưởng trúng ngực — Xanh chịu nguyên, gót không xê một pixel. Đỏ khựng, biết dưới đất đẩy không nổi, lùi hẳn ra lấy đà. |
| 11 | 20,2 tới 22,7 | 4 | Xanh | `da_xoay_chan_khong` | Lần thứ ba Đỏ bật cao bổ xuống, đúng thói quen đã gieo ở nhịp 1 và nhịp 9. Xanh không đuổi, cắm tấn ngước nhìn. Rời đất rồi thì đường bay khóa cứng: Xanh xoay 180 độ đá gót bắt trúng giữa trời. Đỏ văng, lộn ngửa chống hai tay xuống sàn lăn qua, bật dậy thế thấp. |
| 12 | 22,8 tới 25,7 | 4 | Xanh | `kim_than` | Đỏ gượng dậy, dốc nốt một chưởng tuyệt vọng. Xanh KHÔNG né, chỉ đưa một tay chặn gọn — lần thứ hai Đỏ đẩy không nổi. Tay kia vận hổ, hổ hiện sau lưng rồi thu thành vệt cuộn quanh thân. Một chưởng Kim Thân tống thẳng ngực, Đỏ bay hết khung. Xanh thu thế chắp tay, giữ nguyên dáng. |

## Điểm Gemini chấm bản cũ (17/12), không áp cho bản hiện tại

| Lần | So | Kết quả |
|---|---|---|
| 1 | bản 2 (chưa có nhịp 6) với bản 1 | 6,9 và 6,3 |
| 2 | bản 2 có nhịp 6 với bản 2 chưa có nhịp 6 | 6,1 và 5,6 |

Điểm giữa hai lần chấm không so được với nhau, chỉ so trong cùng một lần. Sau lần 2 còn rút chỗ Đỏ đứng chờ ở nhịp 9, 10 và 12, chưa chấm lại.

## Còn nợ

- `N4` nhanh chậm mới gấp 2,0 lần, luật đòi 3. Phim 60 giây được khen cũng rớt luật này.
- `L2` còn 3 chỗ người đỡ ít dội. Một chỗ là cố ý: nhịp 10 Xanh chịu chưởng không lùi.
- Nhịp 4 đến 7 vẫn đánh gần, dùng chiêu cũ.
- Cột "lên thế" do người soạn tự chấm, nên `T1` và `T2` chỉ đúng khi cột này đúng.
