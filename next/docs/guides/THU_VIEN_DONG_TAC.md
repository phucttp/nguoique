# Thư viện động tác hai người

**Đòn tay không của tập 2 nằm ở [THU_VIEN_DON.md](THU_VIEN_DON.md), dùng cái đó trước.** Tệp này là kho côn và dao đời trước.

Dành cho người soạn kịch bản kiểu đánh liền mạch (`flow`). Xanh cầm côn, Đỏ cầm dao.

## Dùng thế nào

```
python -X utf8 films/soan/thu_vien.py                     # liệt kê chiêu, khoảng cách và hướng nhìn ở đầu và cuối
python -X utf8 films/soan/thu_vien.py quat_vai thu.json   # phim thử một chiêu, thêm --guong để lật trái phải
```

```python
from thu_vien import chieu, ghep
flow = ghep(chieu('lon_qua_dau', 0, 200), chieu('choc_bung', 1.3, 200, guong=True))
```

- `chieu(tên, giây bắt đầu, chỗ đứng của Xanh, guong)` trả đủ mốc hai người, điểm chạm, tay bám, tiếng động.
- `ghep` tự cộng vòng xoay của vũ khí và thân cho liền. Chừa 0,1 đến 0,25 giây giữa hai chiêu.
- Chọn chiêu sau có khoảng cách và hướng nhìn gần với cuối chiêu trước. Lệch nhiều thì thêm mốc bước chân ở giữa.
- Không dùng cùng một chiêu hai lần trong một phim.
- Vũ khí không đổi chủ: chiêu của Đỏ chưa chuyển cho Xanh được.

## Chiêu đã có

| Tên | Ai đánh | Nội dung |
|---|---|---|
| `lon_qua_dau` | Đỏ | Lộn nhào qua đầu Xanh, đáp sau lưng |
| `da_kheo_chan` | Đỏ | Đá kheo chân từ sau, Xanh quỵ gối |
| `khoa_dao_qua_dau` | Đỏ | Giơ dao hai tay khóa cú bổ côn |
| `xoay_da_ngang` | Đỏ | Xoay trọn vòng, đá ngang vào ngực |
| `quat_vai` | Đỏ | Chui dưới côn, chụp cổ tay, quật qua vai |
| `cam_dao_lan_thoat` | Đỏ | Cắm dao xuống người nằm, Xanh lăn thoát |
| `nhay_bo_dung_con` | Đỏ | Nhảy bổ, Xanh dựng côn đỡ |
| `am_khi` | Đỏ | Giả đau rồi phóng hai phi đao |
| `da_xoay_khong` | Đỏ | Đá xoay trên không vào côn |
| `leo_cuoi_vai` | Đỏ | Đạp gối, leo người, cưỡi vai, bổ dao |
| `quy_goi_do_dam` | Xanh | Xoay trên gối, dựng côn chặn mũi đâm |
| `choc_bung` | Xanh | Chọc thẳng đầu côn vào bụng |
| `chong_con_da` | Xanh | Chống côn, đu cả người đá vào ngực |
| `xoay_quet_nga` | Xanh | Xoay người quét chân, Đỏ ngã ngửa |
| `bo_con_lan_thoat` | Xanh | Bổ côn xuống người nằm, Đỏ lộn thoát |
| `dap_tu_duoi_dat` | Xanh | Nằm ngửa đạp hai chân hất Đỏ bay qua |
| `dap_bay` | Xanh | Đạp bay chặn cú vồ trên không |
| `choc_quet_hat` | Xanh | Chọc bụng, móc chân, hất lên cao |
| `quat_quet_nhay_bo` | Xanh | Quật đầu, quét chân; Đỏ nhảy tránh rồi bổ dao |
| `lap_chuong`, `dong_con` | Xanh | Vi Đà lập chưởng; dộng côn tỏa kim quang |
| `kim_chung_trao` | Xanh | Chuông khí bật văng cú nhảy bổ |
| `su_tu_hong` | Xanh | Sóng âm đẩy Đỏ cày lùi |
| `xuyen_tam_lien_con` | Xanh | Ba mũi côn, mũi cuối hất bay |
| `tu_doc` | Đỏ | Vuốt độc lên đao, chém gió, hạ thế rắn |
| `lien_chau_ho_the` | Đỏ | Ba phi đao, Xanh xoay côn gạt hết |
| `hoa_cong` | Đỏ | Áp chưởng hút công lực |
| `chui_con_dam_bung` | Đỏ | Chui dưới côn, đâm bụng |
| `dam_co_cat_dui` | Đỏ | Đâm cổ làm mồi, cắt đùi |
| `chup_con_giang` | Đỏ | Chụp côn giằng nhau, bị quăng qua đầu |
| `gat_con_dam_mat` | Đỏ | Gạt côn, trượt vào đấm mặt |

Chiêu xếp theo môn phái và theo từng thức: [KHO_CHIEU_BANG_PHAI.md](KHO_CHIEU_BANG_PHAI.md).

## Chiêu còn thiếu, lấy từ các bảng hình

Tên do người soạn đặt khi nhìn hình, vì phần lớn khung không có chữ. Số là số khung trong bảng.

**Vật (Bí tịch vật liên hoàn, hai bên tay không)**
- Ôm hông nhấc bổng rồi quật: 05–06, 09–10, 23–25
- Vác ngang vai, nâng quá đầu rồi ném: 18–19, 37–38
- Gạt chân, móc chân cho ngã: 07–08, 21, 43–44
- Nhảy kẹp, kéo cả hai cùng ngã: 31–36, 45–46
- Đè và khóa dưới đất: 04, 12, 20, 30, 40, 42, 49

**Phản vật (Bí tịch phản vật)**
- Chặn cú lao ôm chân, đè người xuống: 01–02, 05–06
- Đang bị ôm thì đảo thế, quật ngược: 09–10, 21–24, 31–32, 37–38
- Nằm dưới đạp hất ra, lật người lên trên: 25–28, 39, 43–45
- Thoát khóa tay rồi đẩy ra: 11–14, 17–18, 29

**Đao đối côn (Bí tịch đao côn đối đầu)**
- Ngồi thụp chém ống chân: 03–04
- Áp sát ghì vũ khí, đẩy nhau: 05–06, 09, 18, 36, 45–46
- Múa côn chắn: 12, 29
- Đỏ ngồi trên vai, bị hất xuống: 30–32
- Hai vũ khí nổ tung cùng lúc: 50, để cho cảnh cuối

**Đoản đao (Bí tịch đoản đao liên hoàn, cho Đỏ)**
- Lao thấp kéo vệt rồi chém: 02–03, 16, 28, 33
- Xoay người chém vòng: 15, 19, 39, 48
- Lộn vòng trên không rồi chém: 21–22, 25
- Nhảy đạp, chém khi Xanh đang ngã: 23–24, 26–27, 41
- Phóng dao: 31–32, đã có kiểu gần giống là `am_khi`
- Đạp thân tre lấy đà: 34, cần bàn thêm vì tre đang là nền
- Cắm dao xuống sàn: 29, 46

**Trường côn (Bí tịch trường côn, cho Xanh)**
- Múa côn thành vòng chắn: 08, 15, 21, 29
- Đâm liên hoàn: 16, 24, 37
- Đánh văng dao khỏi tay: 35–36
- Nhảy bổ côn: 18–20, 39–41

**Combo liên hoàn:** combo 2, 4, 5 đã làm. Còn combo 1 (cắt gót, đu người lên gối) và combo 3 (đạp hất tung, nhảy theo đánh trên không).

**Ba mươi kỹ thuật:** còn thiếu đu người bẻ khớp, vít cổ thúc gối, kẹp cổ lộn người, khóa côn thúc gối, khóa tay trên không.

## Lưu ý khi dựng chiêu vật

- Hai thân chồng nhau rất khó đọc trên người que. Chừa khe giữa hai đầu, để cánh tay nắm nhau ở chỗ trống.
- Dùng `grips` giữ bàn tay đúng khớp đối thủ, `rides` khi người này nằm hẳn trên người kia.
- Dùng `quay()` trong `pha_cu_ly_3.py` để viết mốc cho người đang bị quật.
- Đòn chí mạng để cho cảnh cuối phim, các lần khác cho hụt.
