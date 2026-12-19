# Hệ phái: thư viện chuyển động, hiệu ứng, vật lý, thời gian

> Vài luật ở đây đã đổi ngày 19/12/2026 (khựng hình, linh thú theo đòn). Xem bảng "Luật cũ đã bị thay" trong [LAM_PHIM_MOI.md](LAM_PHIM_MOI.md).

Luật nền cho cả loạt phim tay không, không riêng tập 2. Viết khuya 17/12/2026 theo chỉ đạo người dùng và theo số đo thật trên `films/tap_2.json`.
Ví dụ đang chạy: `films/soan/tap_2.py`.

Luật chấm vẫn ở [DIRECTOR_BIBLE.md](DIRECTOR_BIBLE.md). Tệp này ghi *cách dựng*, tệp kia ghi *cách chấm*.

## 1. Hai phái, một câu

| | **Xanh — Thiếu Lâm** | **Đỏ — Cái Bang** |
|---|---|---|
| Thân | nặng, cắm rễ | nhẹ, uyển chuyển |
| Thắng bằng | áp chế, kình nặng, nội lực | phá thế, đánh yếu huyệt, khinh công |
| Dưới đất | thua: đuổi là hụt | **thắng tuyệt đối**: đổi hướng tùy ý |
| Trên không | **thắng**: chỉ cần đứng đúng một điểm | thua: quỹ đạo khóa, chỉ đỡ được |
| Khi bị đánh | **đứng nguyên, không lùi** | **không nằm**: lộn vòng, chống tay lăn, lấy đà phản công |
| Linh thú | hổ vàng | rồng, nhuộm xanh trúc |

**Luật khóa quỹ đạo** là trục của cả loạt: khinh công đổi hướng được *khi còn chạm đất*; rời đất rồi thì không. Mọi cú thắng của bên nặng phải đi qua luật này.

## 2. Luật vật lý

### 2.1 Cự ly lúc chạm `dx = |x_a − x_b|`

| Loại đòn | Cự ly | Ghi chú |
|---|---|---|
| Áp sát (chỏ, gối, khóa) | 150–205 px | chỉ một nhịp ngắn rồi phải đẩy ra |
| Quyền ngắn, chưởng áp sát | 225–265 px | theo góp ý người dùng gửi 17/12 |
| Chưởng đẩy dài | 270–320 px | theo [KINH_NGHIEM_PHIM.md](KINH_NGHIEM_PHIM.md); hai nguồn lệch nhau, **chờ người dùng chốt một số** |
| Cước đứng (tống, đạp, quét) | **315–365 px** | phải hơn tầm quyền ít nhất 80 px |
| Cước bay, đá phá tay đỡ | 380–440 px | |
| Giữa hai pha | 500–700 px | để thấy rõ đường tiếp cận |

**Cấm** để cước chạm ở đúng cự ly quyền. Đo ngày 17/12 bản cũ: cước trung bình 328 px, quyền 327 px — lợi thế tầm với của cước là **0,7 px**, tức bằng không. Đó là lý do mọi pha trông bí.

Công cụ đo: `python -X utf8 tools/film/do_cu_ly.py films/<phim>.json`

### 2.2 Đầu phải tách lúc chạm

Hai đầu cách nhau đủ xa, nếu không bóng dáng dính thành một khối. Mục 11 của `cham_tieu_chi.py` không quá 2 lỗi. Cự ly thân đạt chuẩn vẫn có thể hỏng mục này khi một bên hụp thấp chúi đầu tới.

### 2.3 Chịu đòn mà không lùi

Đòn thể hiện ưu thế thân nặng phải ghi `kick=0`, và người chịu **không đổi tọa độ x một pixel nào**. Kiểm bằng cách đọc `flow.a`/`flow.b` quanh giờ chạm. Nhích vài pixel là mất sạch ý nghĩa: thành né giỏi, không còn là đẩy không nổi.

### 2.4 Rời đất thì khóa quỹ đạo

Nhân vật đang bay không được đổi hướng ngang. Muốn đổi thì phải chạm đất, dù chỉ một khung. Bên nhẹ lách được mọi đòn dưới đất chính vì nó luôn có chân chạm sàn.

### 2.5 Ngã và dậy

Bên nhẹ **không nằm**. Bị đánh văng thì lộn vòng trên không, hoặc chạm đất bằng tay rồi lăn qua, bật dậy ở thế thấp. Bên nặng ngã thì **đứng dậy phải mất thời gian và chống tay** (chốt 14/12).

Sau mốc `quay()`, mốc kế tiếp **bắt buộc ghi `r=PI2`** để trả góc xoay về đứng, nếu không nhân vật lộn ngược mãi.

## 3. Luật thời gian

| Việc | Số | Vì sao |
|---|---|---|
| Khựng hình đòn thường | 2 khung | |
| Khựng hình đòn đắt | 6 khung, bật cờ **`nang`** | `flow.js` kẹp `Math.min(4, freeze)`; số `freeze` của kịch bản **bị vứt**, chỉ `nang` mới lên được 6 |
| Hệ số phản lực | 0,8 thường · 1,9 khi `nang` | |
| Đòn `nang` tối đa | 1/3 tổng số chạm | luật L1 |
| Quay chậm | **đúng 3 chỗ**: bí kỹ, khoảnh khắc đảo chiều, đòn kết | |
| Đổi chiều thắng thua | **mỗi 5–6 giây** | người xem chỉ xem ~35% đầu |
| Quãng chết giữa hai lần chạm | ≤ 3,5 giây | |
| Giữ dáng kết | `duration − mốc_cuối ≥ 1,2 giây` | `phim()` chỉ cho 0,6; phải tự nới |

**Bẫy ở luật giữ dáng kết:** nó đo *khoảng lặng sau mốc cuối cùng*, không phải số mốc. Thêm mốc vào cuối làm **tệ hơn**.

## 4. Bộ hiệu ứng

### 4.1 Linh thú — là tín hiệu, không phải đòn đánh

Linh thú **không gây sát thương và không bay theo đòn**. Chuỗi bắt buộc:

1. `kieu='hien'` — hiện sau lưng, báo sắp có bí kỹ. `mo` 0,30–0,56.
2. tắt.
3. `khi` với `thu='ho'|'rong'` — linh thú thu thành **vệt khí** cuộn quanh bộ phận được cường hóa. Đỏ: quanh một chân (`part='footB'`). Xanh: quanh thân (`part='than'`), đọc như khiên.
4. người tự đánh.

Chiêu lẻ thì **bỏ hẳn** linh thú. Cả phim chỉ nên có hai, ba chỗ.

Ghi `mo` thì mọi lớp sáng mờ theo cùng tỉ lệ và nét vẽ sắc lại. Không ghi `mo` thì ra hình cũ, quầng dày.

### 4.2 Màu

| | |
|---|---|
| Thiếu Lâm | `#ffb22e` vàng · nhạt `#fff1b8` · thẫm `#c96a00` |
| Cái Bang | `#9ad61c` xanh trúc · nhạt `#f0fbb0` · thẫm `#36560a` |
| Hổ | giữ màu ảnh (vàng) |
| Rồng | nhuộm theo màu phái, `phai=True` |

### 4.3 Vòng và vệt trên mặt sàn

Mọi vòng nằm trên sàn phải ép dẹt theo **pitch thật** của máy, không ghi số cứng. Dùng `San(V)` trong `phep.js`, lấy từ `V.sp` mà `orbit.js` phơi ra. Ghi cứng `scale(1,.3)` thì ở pitch thấp vầng sáng cao gần gấp đôi vòng và loè ra ngoài mép.

### 4.4 Cấm

- **Không đặt máy bằng tay cho từng nhịp.** Auto-Camera lo, chỉ ghi `moc` ở mở màn, pha cường hóa, đòn kết và `best=True` ở cú đắt nhất.
- **Không chớp sáng toàn màn hình.** Luật `D1 ★`.
- **Không nghiêng khung.** Engine cũng không có `tilt`.
- Vết nứt đất phải lấy **tông đá sàn**: bật `flow.datda = True`. Để mặc thì nó ra vàng Thiếu Lâm, nhìn như nắm rơm.
- Không vẽ bàn tay có ngón: `flow.banTay = False`.

## 5. Thư viện chuyển động theo phái

**Nối đòn (Đỏ): Dẫn → Bạn → Phách.** Đòn trước phải mở đường cho đòn sau. Mẫu chạy được: `dan_ban_phach()` trong `tap_2.py`.

| Chữ | Động tác tay không | Mở ra cái gì |
|---|---|---|
| Dẫn 引 | lách ra, chộp cổ tay (`grips`), kéo tiếp theo đà | đối thủ chúi qua, mất thế |
| Bạn 絆 | móc gót vào chân đang bước (`da_dep('ha')`) | đối thủ khuỵu, hở gáy |
| Phách 劈 | nhảy theo, chặt cạnh tay xuống gáy | đẩy văng, mở lại cự ly |
| Triền 纏, Chuộc 戳, Khiêu 挑, Phong 封, Chuyển 轉 | quấn tay, đâm huyệt, hất lên, chặn, xoay đổi hướng | chưa dựng |

**Nối đòn (Xanh):** gạt rồi mượn lực xoay người đá gót (`phan_cuoc`); đứng chịu, ép đối thủ rời đất, đá bắt giữa trời (`lat_the` → `da_xoay_chan_khong`); bị vỗ gáy vẫn giữ tấn, đạp hậu không cần quay lại (`diep_anh`).

*Nguồn:* tám chữ quyết lấy từ trí nhớ về truyện Kim Dung, **agent research không tìm được nguồn kiểm chứng**. Cách chuyển sang tay không là suy diễn để dựng hình, không phải tư liệu võ thuật. Luật khóa quỹ đạo cũng là luật của phim, không có trong nguồn nào.

Kho hiện có, chưa chia theo phái: `tay.py` (quyền), `da.py` + `cuoc.py` (cước), `chuong.py` (chưởng Cái Bang, 9 kiểu), `than.py` (thân pháp), `dang_quyen.py` (dáng).

**Lớp thủ tục (`flow.mem`, DC-97):** ngoài lúc ra đòn, hông đi trước, lưng, tay rồi đầu tới trễ hơn, lưng bị đà kéo. Quanh điểm chạm thì trả đúng mốc. Bật bằng `J['flow']['mem']=True`. Đo bằng `tools/film/do_don.py`.

**Nhịp sau phải mở bằng đúng dáng nhịp trước để lại.** Đổi chỗ nhịp mà không soát dáng là đứt mạch. Không kết nhịp khi còn ở trên không: máy tự chèn cảnh rơi và đáp.

## 6. Khung hình

- Nâng người lên trong khung: `tall.y = 400`. Shorts che 1/4 đáy màn bằng tên kênh; để mặc thì phần sàn có phối cảnh nằm hết trong vùng bị che.
- Ba cỡ khung: toàn cảnh 0,72–0,9 · cận chiến 1,15–1,45 · cận cảm xúc 1,45–1,65. Hai nhịp liền nhau **không dùng cùng một cỡ**.
- Máy lùi **trước** khi người bay, dí vào **sau** khi chạm, không dí lúc đang vung.
- `tall.max` kẹp mọi lệnh zoom của kịch bản. Đặt 1,16 thì ghi `zoom: 1.65` cũng vô ích.
- Mốc máy đặt quá sát nhau mà biên độ lớn thì máy giật, và hàm `safe()` mất phần nhìn trước nên người chạm mép.
- `safe()` **thắng** lệnh `focus` khi hai người cách nhau quá xa để cùng lọt khung. Muốn dí vào một người thì phải kéo người kia lại gần, không ép zoom.
