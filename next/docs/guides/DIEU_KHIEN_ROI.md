# Điều khiển rối

Biên kịch đặt từng điểm trên người theo khung hình. Engine tự tính khuỷu, gối, giữ đúng chiều dài xương và nối mượt giữa các mốc. Động tác có sẵn vẫn là nền: chỗ nào không ghi thì chạy như cũ.

Chỉ có tác dụng khi dựng theo câu đòn (`Kiểu dựng: câu đòn` trong tệp, hoặc `--cau-don` khi xuất).

## Viết thế nào

Thêm một mục có tiêu đề `# ĐIỂM ĐẶT` vào kịch bản. Mỗi dòng là một mốc của một người, số khung tính theo cả phim:

```
# ĐIỂM ĐẶT

F369 B: dáng co người; nhịp lấy đà
F376–378 B: dáng đá cao; bàn chân trước → giữa côn A; nhịp nổ
F385 B: dáng bay co gối; bàn tay sau → (-0.6, 0.6); nhịp dội
```

Một đòn thường chỉ cần 3–4 mốc: lấy đà, chạm, theo đà, thu về. Chỗ đặc tả thì ghi được từng khung.

Lệnh ghi sau đè lệnh trước trong cùng một dòng, nên cứ chọn dáng rồi chỉnh riêng tay chân.

## Các lệnh

| Lệnh | Ví dụ |
| --- | --- |
| Chọn dáng | `dáng đá cao` |
| Kéo điểm tới một điểm khác | `bàn chân trước → giữa côn A`, `mũi dao → cằm A cao 5` |
| Kéo điểm tới tọa độ quanh người | `bàn tay sau → (-0.4, 0.6)` |
| Kéo điểm tới chỗ trên sân | `bàn chân trước → trước 120 cao 60` (px, tính từ chân mình) |
| Nghiêng lưng | `lưng cúi 30`, `lưng ngửa 20` (độ) |
| Cong lưng | `lưng cong 40`, `lưng ưỡn 30` (phần trăm) |
| Nghiêng đầu | `đầu cúi 10`, `đầu ngửa 15` (độ, so với lưng) |
| Hông | `hông cao 170`, `hông trước 30` (px, đứng thẳng là 226) |
| Góc vũ khí | `côn góc 45` (0 là chĩa thẳng trước, dương là chĩa lên) |
| Nhịp đi tới mốc | `nhịp mềm`, `nhịp đều`, `nhịp lấy đà`, `nhịp nổ`, `nhịp dội` |
| Số khung vào và ra | `vào 4`, `ra 10` (mặc định 6 và 8) |

**Tọa độ `(x, y)`** tính theo chiều cao người, gốc ở hông. x dương là trước mặt. y bằng 1 là đỉnh đầu, 0 là ngang hông, −1 là mặt đất.

**Lúc chạm thì kéo tới điểm trên người kia**, đừng dùng tọa độ. Đối thủ nhích thì điểm chạm vẫn bám theo.

Phần bù sau nơi tới (`trước 20 cao 10`) tính theo hướng mặt của người đang được đặt, đơn vị px.

Hai mốc của cùng một điểm cách nhau không quá 24 khung thì nối thẳng với nhau. Xa hơn thì trả về động tác nền ở giữa.

## Các điểm

- **Đầu:** đầu, trán, mặt, cằm, gáy. Kéo điểm ở đầu nghĩa là **quay đầu nhìn về** nơi tới.
- **Thân:** cổ, vai trước, vai sau, ngực, lưng, bụng, hông.
- **Tay:** khuỷu, cổ tay, bàn tay, mỗi thứ có `trước` và `sau`. Vũ khí nằm ở tay trước.
- **Chân:** gối, cổ chân, bàn chân, mỗi thứ có `trước` và `sau`.
- **Vũ khí:** mũi (hoặc đầu), giữa, đuôi của côn, dao, kiếm. `thân côn` chỉ dùng làm nơi tới, lấy chỗ gần nhất trên thân.

Sáu dây nên dùng trước là hông, đầu, hai bàn tay, hai bàn chân. Gối và khuỷu chỉ ghi khi cần ép một dáng riêng.

## Các dáng có sẵn

Danh sách nằm trong `js/motion/stances.js`. Thêm dáng mới là thêm một dòng ở đó.

- **Đứng, thủ:** đứng thẳng, thủ cao, thủ thấp, tấn rộng, trụ một chân
- **Lấy đà:** co gối, co người, rút tay, vung cao, rạp thấp
- **Ra đòn:** đá cao, đá ngang, đá thấp, đấm thẳng, đâm dài, bổ xuống, hất lên, quét ngang, đẩy
- **Chịu đòn, né:** đỡ cao, đỡ giữa, đỡ thấp, ngửa né, cúi né, bật lùi, gập bụng, loạng choạng
- **Nhảy, hạ người:** bay co gối, đáp đất, quỳ một gối

## Khi viết sai

- Tên điểm, tên dáng hoặc câu không hiểu được: báo lỗi kèm số dòng, không dựng.
- Điểm nằm ngoài tầm với: engine nhoài người tới tối đa 70 px, còn thiếu thì cảnh báo số px trong bảng duyệt.
- Điểm đặt làm hỏng kết quả đòn (đáng lẽ đỡ lại thành hụt): bảng duyệt báo ở hàng có đòn đó.
