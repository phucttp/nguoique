# Thư viện đòn, biên kịch và đạo diễn theo tập 2

Tập 2 được chọn làm chuẩn ngày 19/12/2026: sau 3 giờ 28 phút có 932 lượt xem, trung bình xem 78,1%. Tập 1 là 35%. Thư viện này cắt đòn từ chính bản phim đã chốt, nên giữ nguyên giờ ra đòn, chỗ đứng, độ khựng, máy quay và tiếng.

Xem hình từng đòn: [bảng 1](thu-vien-don-1.jpg), [bảng 2](thu-vien-don-2.jpg), [bảng 3](thu-vien-don-3.jpg).

## Làm một trận mới, từng bước

Chạy mọi lệnh trong thư mục `next`.

1. **Lấy bản nháp.** Máy chọn đòn theo khung truyện tập 2. Đổi `--hat` thì ra nháp khác.
   ```
   python -X utf8 films/soan/bien_kich.py --nhap 30 --thang a --hat 3
   ```
2. **Viết tệp phim.** Chép [mau_kho_don.py](../../films/soan/mau_kho_don.py) thành `films/soan/ten_phim.py`, dán `BO` vào, rồi sửa thứ tự và lý do từng nhịp. Nháp chỉ là chỗ bắt đầu, câu chuyện phải do người nghĩ.
3. **Soát trước khi dựng.** In bảng nhịp, so với tập 2, nhắc chỗ lặp đòn, lấn quá lâu, nối xa.
   ```
   python -X utf8 films/soan/ten_phim.py --soat
   ```
4. **Đưa người dùng duyệt bảng nhịp.**
5. **Dựng và kiểm.** Khoảng một phút rưỡi.
   ```
   python -X utf8 tools/film/lam_phim.py ten_phim
   ```
6. **Soi hình.** `python -X utf8 tools/film/chup_khung.py films/ten_phim.json out/khung/a 0 30 .5 12 5`
7. **Xuất video.** Cần `films/ten_phim_nhac.json` và `films/ten_phim_trong.json`, chép từ `tap_2_c`. Xem [CONG_CU.md](CONG_CU.md).

## Viết một nhịp

```python
BO=[('da_xoay_truy_bo',dict(the=-1,hoi=1,y='Đỏ thắng ngay cú đầu')),
    ('tam_thu',dict(the=1,hoi=2,doi=True))]
if __name__=='__main__':dung(BO,__file__,canh='vodang',vat=[])
```

| Khóa | Nghĩa |
|---|---|
| `the` | Ai lấn, từ -2 tới 2. Dương là Xanh, âm là Đỏ. Không ghi thì lấy theo đòn |
| `doi=True` | Xanh và Đỏ đổi vai trong đòn đó, tiếng người đổi theo |
| `hoi` | Hồi thứ mấy |
| `y` | Vì sao có nhịp này |
| `toc` | Tốc độ, nên giữ từ 0,92 tới 1,08. Không ghi là đúng tốc độ tập 2 |
| `khong=('rong','ho')` | Bỏ linh vật khỏi đòn |

Sau `__file__` ghi thêm cài đặt của cảnh: `canh` là một trong `cat song tuyet lang kinh noc vodang`. `vat=[]` là không rải vật cản; bỏ `vat` thì máy tự rải, nhưng cây có thể che người.

## Các đòn

Cự ly tính bằng px giữa hai hông. Đòn sau có cự ly vào gần với cự ly ra của đòn trước thì nối êm.

| Tên | Nhóm | Ai lấn | Giây | Vào | Ra | Nội dung |
|---|---|---|---|---|---|---|
| `bon_cuoc_lien` | combo chân | Đỏ | 0,96 | 465 | 355 | Bốn cước cùng một chân, cách 0,15 giây, vừa đá vừa lấn |
| `bung_ong_mat_cho` | combo chân | Đỏ | 1,62 | 355 | 315 | Xoay lưng đạp bụng, quét ống, đá mặt, chỏ lên cằm |
| `ba_cuoc_diem_chan` | combo chân | Xanh | 2,08 | 408 | 482 | Ba cú đá ép tới, cú sau hụt vì đối thủ điểm mũi chân lên ống chân rồi lướt đi |
| `hai_cuoc_bi_dam` | combo chân | Xanh | 1,22 | 467 | 272 | Đá ống, đá tầm giữa lấn tới, rồi bị thọc một đấm vào bụng |
| `ban_phach_lon_gay` | combo tay | Xanh | 2,60 | 609 | 337 | Ba đấm, hạ tấn xốc bay lên trời. Người bị xốc mượn lực lộn vòng bổ gót xuống gáy |
| `tam_thu` | combo tay | Đỏ | 1,32 | 394 | 407 | Tám đòn tay cách 0,1 tới 0,15 giây, hai cú cuối trúng thật |
| `chup_chan_len_troi` | kết | Xanh | 3,72 | 847 | 70 | Chụp cú đá bay, bị ủi lùi, quăng lên trời, phóng theo, bổ gót dìm xuống đất. Người thua nằm lại |
| `ghi_dam_ket` | kết | Xanh | 3,67 | 70 | 449 | Ghì người nằm đấm bảy cú, vận hổ, cú chót, nhảy ra chắp tay. Chỉ đặt ngay sau chup_chan_len_troi |
| `rong_ho_va_cuoc` | linh vật | cân | 1,40 | 940 | 731 | Hai bên vận kình, rồng và hổ hiện ra, hai bàn chân va nhau giữa trời |
| `leo_vai_bo_cho` | linh vật | Đỏ | 2,55 | 731 | 860 | Leo lên người bổ chỏ cùng thanh long, bên dưới đỡ mà khuỵu, rồi hất văng |
| `da_xoay_truy_bo` | mở màn | Đỏ | 1,72 | 660 | 465 | Xanh lao tới đấm, Đỏ xoay lưng đạp trúng ngực, đuổi theo bổ gót, Xanh lộn thoát |
| `doi_ong_chan` | ngang sức | cân | 1,32 | 462 | 604 | Ống chân chạm nhau ba lần, rồi hai bàn chân đạp thẳng vào nhau |
| `ap_sat_muoi_hai` | ngang sức | cân | 1,72 | 660 | 482 | Áp sát đổi mười hai đòn tay, mỗi bên bốn, rồi mỗi bên hai |
| `hai_dam_dung_nhau` | ngang sức | cân | 0,56 | 481 | 540 | Hai nắm đấm nện thẳng vào nhau, cả hai trượt lùi |
| `bon_cuoc_khong` | trên không | Đỏ | 1,84 | 609 | 664 | Bốn thế đá không chạm đất, bên đỡ cày gót lùi nửa sân |
| `dap_tay_bat_troi` | trên không | Xanh | 1,62 | 534 | 862 | Đạp lên tay đối thủ bật qua đầu, bị hất gót ra sau bắt trúng giữa trời |
| `lao_day_nguc` | trả đòn | Xanh | 0,78 | 315 | 637 | Lao ngược lại, hai tay đẩy thẳng vào ngực, đối thủ văng xa |
| `chui_tay_dam_nguc` | trả đòn | Đỏ | 2,26 | 452 | 772 | Đối thủ đấm hụt hai cú lớn, chui qua cánh tay đấm vào ngực hở, hai bên tách xa tụ kình |
| `xoay_lung_tong` | trả đòn | Xanh | 0,57 | 294 | 459 | Xoay lưng đạp hậu ngay khi đối thủ vừa chạm đất |
| `ne_bon_quyen` | đòn nặng hụt | Xanh | 1,42 | 532 | 263 | Bốn quyền cực nặng đều hụt sát người, bên né để lại tàn ảnh |
| `ne_nen_bo_got` | đòn nặng hụt | Xanh | 1,26 | 263 | 475 | Cú nện rồi cú bổ gót làm nứt sàn, đối thủ lộn tránh cả hai |
| `tong_got_lon_tranh` | đòn nặng hụt | Xanh | 0,73 | 272 | 606 | Xoay lưng tống gót, đối thủ lộn ngược qua trên bàn chân |
| `quet_nhun_dap` | đổi thế | Đỏ | 0,96 | 767 | 294 | Một bên quét sát đất, bên kia nhún qua rồi đạp từ trên xuống |

Tìm đòn nối êm: `python -X utf8 films/soan/kho_don.py --sau ne_bon_quyen`
Phim thử một đòn: `python -X utf8 films/soan/kho_don.py tam_thu films/thu.json`, rồi mở tệp đó trong `index.html`.

**Những cặp vốn liền nhau** trong tập 2, đặt cạnh nhau là khít: `da_xoay_truy_bo` → `bon_cuoc_lien` → `bung_ong_mat_cho` → `lao_day_nguc`; `quet_nhun_dap` → `xoay_lung_tong`; `ne_bon_quyen` → `ne_nen_bo_got`; `hai_cuoc_bi_dam` → `tong_got_lon_tranh`; `ap_sat_muoi_hai` → `hai_dam_dung_nhau`; `rong_ho_va_cuoc` → `leo_vai_bo_cho`; `chup_chan_len_troi` → `ghi_dam_ket`.

**Ràng buộc:** `ghi_dam_ket` chỉ đứng ngay sau `chup_chan_len_troi`, vì người thua đang nằm.

## Biên kịch học gì từ tập 2

[bien_kich.py](../../films/soan/bien_kich.py) đo tập 2 rồi lấy làm chuẩn. Số được tính lại mỗi lần chạy.

| Số đo | Tập 2 | Nhắc khi |
|---|---|---|
| Một nhịp dài bao lâu | 2,18 giây | dài hơn 0,5 giây |
| Đòn mỗi giây, kể cả hụt | 2,59 | ít hơn 0,3 |
| Cú trúng thật đầu tiên | giây 0,68 | trễ hơn 0,3 giây |
| Số đòn trong 5 giây đầu | 12 | ít hơn 2 |
| Quãng dài nhất không có đòn | 2,17 giây | dài hơn 0,4 giây |
| Cự ly đòn tay, đòn chân | 333 và 329 px | lệch 60 px |

Khung truyện của bản nháp: bên sẽ thua mở màn thắng thế, bị trả đòn ngay, giằng co đổi bên, bên sẽ thắng xuống đáy, rồi bắt bài và kết.

**Đừng chép cả chỗ dở của tập 2:** có 13 giây chỉ một bên đánh trúng thật, và khúc giữa từng bị chê đều tay. Phim mới nên đổi bên sớm hơn.

So một phim bất kỳ với tập 2: `python -X utf8 films/soan/bien_kich.py --do films/x.json`

## Đạo diễn làm gì

`ghep` trong [kho_don.py](../../films/soan/kho_don.py) nối đòn và tự lo:
- Lật trái phải cho khớp chỗ đứng, thêm bước lướt khi hai đòn cách xa nhau.
- Mang theo máy quay, nới khung, độ khựng, tiếng của từng đòn. Chỗ nối thì máy xoay tối đa 0,55 rad mỗi giây.
- Đánh dấu mọi cú chạm là đã canh, để khâu tự canh không kéo người nữa.

Không chạy lại `uyen`, `gon`, `duoi_som`, `nen_gio` lên đòn trong thư viện. Các lớp đó đã nằm sẵn trong đòn.

## Thêm đòn mới

Tập 2 toàn tay không. Kiếm, gậy, ba người chưa có ở đây.

1. Viết đòn bằng cách cũ trong một phim thử riêng, mẫu là `tap_2_c.py`.
2. Chạy `lam_phim.py` để canh điểm chạm, rồi cho người dùng xem.
3. Duyệt rồi mới thêm một dòng vào `DON`: tên phim, tên nhịp, giây bắt đầu, giây kết thúc, ai lấn, lực, nhóm, mô tả. Cắt ở chỗ cả hai đều chạm đất.
4. Chạy lại `python -X utf8 tools/film/bang_don.py docs/guides/thu-vien-don` để cập nhật hình.

Thư viện đọc từ `films/tap_2_c.json`. **Không sửa và không xóa tệp đó.**

## Đã kiểm gì

- Ghép lại cả tập 2 từ thư viện: đủ 70 cú chạm, khe hở ở từng cú lệch không quá 5 px, cả phim lệch tối đa 6 khung hình vì chỗ nối gọn hơn.
- Dựng lại năm phim cũ bằng đạo diễn mới và cũ: giống hệt nhau.
- Phim mẫu 30 giây, có đòn đổi vai, nền Võ Đang: phát không lỗi, số luật máy còn rớt không nhiều hơn tập 2.
- Chưa kiểm: người dùng chưa xem phim mẫu, và chưa có phim ghép nào được đăng.
