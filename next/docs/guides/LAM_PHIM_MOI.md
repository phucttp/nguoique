# Làm phim mới cho đúng ý

Đọc tệp này đầu tiên khi bắt đầu một phim mới. Đây là phần chắt lại từ **toàn bộ kinh nghiệm tốt nhất tính tới 19/12/2026**: các phim đã duyệt, 144 mục trong sổ lỗi, luật hai phái, nghiên cứu âm thanh và mọi lời khen chê của người dùng. Tài liệu khác viết khác tệp này thì theo tệp này.

**Tập 2 là chuẩn.** Đòn lấy từ [thư viện đòn](THU_VIEN_DON.md), tiếng chấm theo [CHAM_AM_THANH.md](CHAM_AM_THANH.md), lệnh tra ở [CONG_CU.md](CONG_CU.md).

## 1. Người dùng nhắn gì để bắt đầu

Chép khung này. Dòng nào trống thì Claude tự đề xuất.

```text
Làm phim mới theo docs/guides/LAM_PHIM_MOI.md
- Ai đấu ai, ai thắng:
- Thắng nhờ cái gì:
- Ba pha muốn thấy nhất:
- Linh vật hiện lúc nào (hoặc không có):
- Bối cảnh:
- Dài bao nhiêu giây:
```

Khi chê, chỉ cần **số giây và cảm giác**: "giây 31, cú đá nhẹ". Kèm ảnh màn hình có thanh thời gian thì càng nhanh.

## 2. Mười điều quyết định phim hay hay dở

1. **Năm giây đầu là quan trọng nhất.** Tiếng mạnh ngay khung 0, đòn trúng thật trong giây đầu, rồi một combo dày. Đừng rình, đừng giới thiệu.
2. **Không ai đứng chờ.** Người này ra đòn thì người kia đang đỡ, né, loạng choạng hoặc lấy đà. Chuyển động nào cũng có mục đích.
3. **Dày mà đọc được.** Nhanh bằng cách thêm đòn cùng một thế và lấn tới. Đừng nhanh bằng cách lộn nhào liên tục hay cắt bỏ động tác trung gian.
4. **Đòn phải để lại hậu quả.** Người trúng gập, văng hoặc lùi; sàn vỡ khi đòn nặng. Combo mà bị đỡ sạch thì không đã.
5. **Lực đi từ chân, qua hông, vai, rồi mới tới tay hoặc bàn chân.** Cú nặng phải thấy lấy đà. Đá thì vươn hết người.
6. **Hai bên đánh khác hẳn nhau.** Xanh nặng, ít di chuyển, nứt sàn. Đỏ nhẹ, khinh công, né sát nút.
7. **Đổi bên lấn mỗi 5 tới 6 giây,** và mỗi nhịp khác nhịp trước về cự ly hoặc độ cao.
8. **Người thắng phải được gài lý do từ sớm.** Lật thế do lỗi hoặc thói quen của bên đang thắng. Đã lật thì không trả thế nữa.
9. **Kết là một chuỗi có lý do và một cú chót thật lớn.** Không gục vì một đòn, không dàn trải nhiều cú ngang nhau.
10. **Tiếng đòn to hơn nhạc, và khớp hình.** Người dùng mở âm nhỏ vẫn phải nghe được đòn.

## 3. Khung truyện

| Phần | Việc | Ví dụ đã chạy tốt |
|---|---|---|
| Mở màn, 5 giây | Một bên thắng rõ bằng một cú đẹp và một combo. **Gài luôn cú hoặc thói quen sẽ bị bắt bài** | Đỏ đá xoay trúng ngực Xanh |
| Trả đòn | Bên kia đánh trúng lại ngay, không làm cọc đứng đỡ | Xanh lao tới đẩy hai tay vào ngực |
| Giằng co | Mỗi nhịp một trò: tay, chân, đổi đòn áp sát, né, trên không. Chen một lúc chậm có lý do như tụ kình | Xanh đấm vỡ sàn, Đỏ né bằng tàn ảnh |
| Đáy | Đòn lớn nhất của bên thua cuộc. Bên sẽ thắng **đỡ được nhưng khuỵu** | Cú chỏ kèm thanh long |
| Lật | Bên kia tưởng ăn chắc, lặp lại chiêu cũ, bị bắt bài | Xanh chụp chân Đỏ |
| Kết | Cú lớn nhất phim, rồi đánh bồi, rồi cú chót. Cả phim chỉ kết liễu một lần | Quăng lên trời, phóng theo, bổ gót, ghì đấm |
| Giữ dáng | Ít nhất 1,2 giây | Lùi khỏi người nằm rồi chắp tay |

Độ dài chưa chốt. Tập 2 dài 41 giây, Gemini gợi ý 30 tới 33 giây. Xem biểu đồ giữ chân của tập 2 rồi hỏi người dùng.

## 4. Cách dựng từng loại đòn

Các số dưới đây lấy từ pha đã được người dùng khen hoặc chấp nhận.

| Loại | Công thức | Mẫu |
|---|---|---|
| Combo đá | Bốn cước **cùng một chân**, cách 0,16 giây, đổi độ cao. Mỗi cú lấn 24 tới 32 px, đối thủ lùi theo. Sau đó xoay lưng đạp bụng, quét ống, đá mặt, chỏ | `phi_long` trong `tap_2_c.py` |
| Combo tay | Hai tay thay nhau, cách 0,13 giây. Mốc duỗi tay đặt sớm 0,05 tới 0,065 giây vì tay tới trễ. Hai cú cuối trúng thật | `lien_quyen` |
| Đổi chân, xoay lưng | Chừa 0,4 giây trở lên, không thì hai chân cùng trên không | `da_xoay` |
| Đá đứng | Dùng lại dáng có sẵn đã được khen, đừng tự viết dáng mới | `da_dep`, `da_xoay` trong `da.py` |
| Đá bay | Thân thẳng, hông cao hơn bàn chân, vẫn lao tới lúc chạm. Không ngả như nằm | `dap_bay` |
| Cú dốc hết sức | Nén người, hai sải chạy đà, giậm bật, cả thân lao theo. Người đỡ bị ủi lùi chừng 150 px, sàn vỡ | `khinh_cong`, đầu `kim_than` |
| Bật lên trời | Hạ tấn vận kình, giậm vỡ đất, khựng 4 khung, phóng thẳng. Bật nhanh, lướt gần một giây | `kim_than` |
| Đòn nặng bị hụt | Cách nhau 0,25 giây. Duỗi tay trước giờ chạm 0,1 giây, giữ thêm 0,06 giây, người đổ theo. Người né ở sát nắm đấm | `ne_quyen` |
| Né | Né phải kèm đòn trả. Khinh công là lướt thấp, chạm mũi chân, có tàn ảnh. Không phải chạy bộ hay nhảy tại chỗ | `ne_quyen`, `lon_ne` |
| Đỡ | Mỗi cú đỡ một kiểu, cú nặng thì khuỵu gối, đất lún | `do_lien_cuoc`, `rong_nuot_ho` |
| Quăng | Thấy giậm chân, xoay hông, vung vai | `kim_than` |

**Cự ly giữa hai hông:** quyền ngắn 225–265 px, cước đứng 315–365 px, cước bay 380–440 px. Gần quá thì hai người dính thành một khối. Áp sát dưới 205 px chỉ dành cho chỏ, gối, khóa, và phải tách ra ngay.

**Khựng và quay chậm:** đòn thường không khựng. Chỉ cú nặng mới khựng. Quay chậm tối đa hai tới ba chỗ: chiêu lớn, lúc lật thế, cú chót.

## 5. Hình

- Một máy liền, không cắt cảnh, không nghiêng khung. Đổi góc thì máy xoay liền. Auto-Camera lo phần lớn, chỉ ghi tay ở cú đắt nhất.
- Thấy trọn hai người. Chân, bóng và điểm chạm nằm trên vạch 1440 px vì YouTube che 1/4 dưới.
- Đòn nặng mới có vòng sáng lớn. Đòn nhẹ chỉ một vành nhỏ. Không che chỗ chạm.
- Hố đất cả phim một kiểu: `P('lun', ..., that=True)`.
- Linh vật chỉ hiện ở hai tới ba lúc lớn nhất, ít nhất một giây, nét chì, hổ cam và rồng ngọc. Mặc định hiện lúc vận công rồi thu thành vệt khí. Lao theo đòn chỉ dành cho một cú lớn nhất, như cú chỏ rồng.
- Không chớp trắng, không chữ, không vẽ ngón tay.
- **Mới cho tập 3, người dùng đã chốt:** bụi chân mỗi pha một kiểu, trúc rung và lá bay theo lực nổ, có đổi góc máy.

## 6. Tiếng

| Việc | Cách làm |
|---|---|
| Giây đầu | Kèn trầm và trống ở khung 0, dồn nhanh, im một hơi, nổ đúng cú chạm đầu |
| Nhạc nền | Dàn trống Nhật và câu đàn gảy tự dựng, một mạch liền, không ghép, không tắt giữa chừng |
| Độ to | `don=3` trong tệp nhạc đẩy cả lớp hiệu ứng. `tieng=2.4` tới `3.4` cho cú cần nổi |
| Cú nặng | `v_nang` và `boom` đặt **trước** lúc chạm một khung (`T-.015`). Đặt sau thì trễ 0,1 giây |
| Đòn hụt | Vẫn cần tiếng gió, thêm cue `vut`. Thiếu cue này thì khâu dọn tay còn xóa luôn cú đấm |
| To nhỏ | Cú nhẹ nhỏ và gọn, cú lớn có gió dồn trước, đuôi dài và vang. Cú nào cũng to thì cú lớn hết nổi |
| Tiếng hét | Giữ, người dùng khen hay |
| Nguồn | Chỉ mẫu CC0 hoặc tự tạo. Không lấy tiếng trong video người khác |

## 7. Làm theo thứ tự này

1. Đọc [tap_2_c.md](../../films/soan/tap_2_c.md), nhất là mục "Đã thử rồi bỏ" và "Cú cần cải thiện".
2. Viết bảng nhịp: giây, ai lấn, diễn biến, vì sao. **Người dùng duyệt rồi mới viết mã.**
3. Ghép khung phim bằng thư viện đòn (chép `mau_kho_don.py`), chiêu chưa có thì viết theo cách của `tap_2_c.py`. Làm 5 giây đầu cho xong hẳn, có cả tiếng, đưa xem.
4. Làm ba pha muốn thấy nhất, rồi mới tới các nhịp nối.
5. Dựng: `python -X utf8 tools/film/lam_phim.py <phim>`. Tự soi theo mục 8.
6. Xuất: `python -X utf8 tools/film/xuat_tap.py <phim> out/<tên>.mp4`.
7. Khi giao thì nói đổi gì, ở giây nào, chỗ nào chưa chắc. Bị chê thì ghi sổ lỗi. Commit khi người dùng bảo.

**Khi bị chê:** tìm pha đã được khen gần giống nhất, đo vị trí và giờ của cả hai rồi so. Cảm giác người dùng nói ra thường đúng, nhưng nguyên nhân hay nằm chỗ khác. Đo đạt mà người dùng vẫn thấy dở thì thước đo sai, đừng bác.

## 8. Tự soi trước khi đưa

- [ ] Xem dải khung đủ 9:16, đặt cạnh tập 2. Có nghèo dáng hơn không, có ai giữ một dáng lâu không.
- [ ] Không khung nào hai người chồng nhau, trừ lúc ôm, khóa, bổ xuống.
- [ ] Mở `films/soan/<phim>_chinh.json`. Số gần 150 nghĩa là khâu tự canh đang giật người. Tự đặt chỗ đứng rồi ghi `giu_cho=True` ở cú chạm.
- [ ] Soi cả chỗ nối trước và sau khúc vừa sửa.
- [ ] Đòn nào cũng có tiếng, kể cả đòn hụt. Tiếng đòn to hơn nhạc khi bỏ phần dưới 150 Hz, giống loa điện thoại.
- [ ] Đọc luật máy còn rớt để biết chỗ cần soi. Đừng sửa phim chỉ để đẹp số: bản v3 ít giật nhất mà bị chê nhất.
- [ ] Claude không nghe được âm thanh. Nói thẳng và nhờ người dùng nghe.

## 9. Luật cũ đã bị thay, đừng áp lại

| Luật cũ | Nay theo | Ngày |
|---|---|---|
| Đòn nào cũng khựng 2 tới 6 khung | Đòn thường không khựng | 19/12 |
| Mở màn đứng một chỗ đá, đối thủ đỡ hết | Vừa đá vừa lấn, cú cuối trúng thật | 19/12 |
| Đá bay ngả thân 45 độ, đủ năm pha | Thân thẳng, lao qua điểm chạm | 19/12 |
| Cú quét nằm xoạc | Đã bỏ, dùng Tảo Đường Cước trong `cuoc.quet` | 19/12 |
| Linh vật tuyệt đối không đi theo đòn | Được đi theo đúng một cú lớn nhất | 19/12 |
| Nhạc tắt lúc vận kình, hoặc không nhạc | Nhạc liền mạch, chỉ lùi xuống ở cú lớn | 19/12 |
| Vung vũ khí, giữ cự ly xa, Đỏ né 75% | Chỉ áp cho phim có vũ khí | 17/12 |

## 10. Giới hạn

- Kho GitHub đang công khai. Không đưa lên `anh/`, `logo/`, nhạc, video.
- Gửi ảnh hay phim cho Gemini thì hỏi người dùng trước. Điểm của Gemini không thay được mắt người dùng.

**Tra thêm khi cần:** [kinh nghiệm chi tiết](KINH_NGHIEM_PHIM.md), [luật hai phái](HE_PHAI.md), [luật máy quay và vũ khí](RANG_BUOC_PHIM.md), [luật chấm](DIRECTOR_BIBLE.md), [âm thanh](../research/AM_THANH.md), [sổ lỗi](../memory/NHAT_KY_LOI.md).
