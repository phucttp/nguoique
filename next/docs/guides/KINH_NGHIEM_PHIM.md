# Kinh nghiệm làm phim đánh 60 giây

> Bắt đầu tập mới thì đọc [LAM_PHIM_MOI.md](LAM_PHIM_MOI.md) trước. Tệp này là phần chi tiết.

Dành cho phiên sau, đọc trước khi soạn phim mới. Rút từ phim `dai_chien_60` bản v3, bản người dùng khen "ổn vãi rồi" ngày 16/12/2026, và từ [sổ lỗi](../memory/NHAT_KY_LOI.md). Luật đã chốt nằm ở [RANG_BUOC_PHIM.md](RANG_BUOC_PHIM.md), bảng chấm ở [DIRECTOR_BIBLE.md](DIRECTOR_BIBLE.md). Tệp này ghi cách đi tới một bản gần chuẩn mà không phải sửa lại hàng chục vòng.

## Làm theo thứ tự này

1. Chép `films/soan/dai_chien_60.py` thành bản soạn mới. Mỗi dòng `N(...)` là một nhịp: mã thức, chiêu, lực, ai thắng nhịp đó, mô tả.
2. Viết danh sách nhịp trước, xem bằng `python -X utf8 films/soan/<phim>.py --soat`. Người dùng duyệt danh sách rồi mới viết chiêu mới.
3. Chạy `python -X utf8 tools/film/lam_phim.py <phim>`. Lệnh này dựng, canh điểm chạm, soi lỗi cũ, phát thử, đo và so với lần trước.
4. Chiêu mới thì thêm `--dai <tên chiêu>` để có dải 16 khung, rồi thêm `--gemini` để gửi kịch bản và ảnh đi phê bình.
5. Người dùng xem trên `index.html` (Ctrl+F5, Mở tệp). Commit và xuất mp4 chỉ khi được duyệt.
6. Phim được duyệt rồi mới làm mở đầu và nhạc, theo mục dưới.

## Từ phim đã duyệt ra video đăng được

Chạy trong `next/`, thay tên phim cho đúng. Ba bước tách rời, sửa nhạc thì chỉ chạy lại bước 3, khỏi dựng lại hình.

```powershell
python -X utf8 tools/film/phim.py films/dai_chien_60.json --mp4 out/phim.mp4 --no-open
python -X utf8 tools/film/lam_mo_dau.py out/phim.mp4 out/phim-mo-dau.mp4
python -X utf8 tools/film/long_nhac.py films/dai_chien_60.json films/dai_chien_60_nhac.json out/phim-mo-dau.mp4 out/phim-dang.mp4
```

1. **Hình:** `phim.py` không ghi đè, mỗi lần chọn tên mới.
2. **Mở đầu:** hai dải trên dưới lướt vào rồi tách ra, trận bắt đầu ở giây 0,93. Dáng hai người đặt trong `KHOP` của `lam_bia.py`, đổi nhân vật hay vũ khí thì sửa ở đó và sửa bề ngang `BE` trong `lam_mo_dau.py`.
3. **Nhạc:** người dùng tạo bài bằng Gemini, bỏ vào `out/nhac/`. Thư mục này không vào git, mất thì phải xin lại. Mốc ghép nằm trong `films/<phim>_nhac.json`, giờ tính theo phim chưa có mở đầu. Chép tệp của `dai_chien_60` làm mẫu.
4. **Kiểm trước khi giao:** giải mã hết tệp không lỗi, màu `yuv420p`, dài dưới 3 phút, độ to khoảng −14 tới −15 LUFS, đỉnh dưới 0 dB. Trích vài khung từ chính video cho Gemini xem, không lấy ảnh dựng thử.

Logo kênh là `logo/logo-sach.png`, bản đã xóa biểu tượng Gemini nhìn thấy được. Thư mục `logo/` và `anh/` là của người dùng, không commit.

## Khung kịch bản đã được khen

Giờ ghi theo giờ phim, tổng 53,6 giây, ra video 60,9 giây.

| Quãng | Việc | Vì sao |
|---|---|---|
| 0–12 | Đỏ lao vào dồn dập. Xanh đỡ được rồi trả đòn ngay, có hai đòn đẩy văng xa | Người xem thấy ngay côn mạnh ở tầm xa, đây là lý do thắng được gài sớm |
| 12–18 | Đỏ bắt côn, phản bằng ám khí, nối hai chiêu | Đỏ đổi cách đánh vì lao thẳng không được |
| 18–29 | Giằng co giữa trời, Đỏ phản bằng độc, nối combo. Xanh chen vài đòn gỡ | Xanh bị ép nhưng không làm cọc đứng đỡ |
| 29–34 | Đỏ vận kình, tung tuyệt kỹ, Xanh quỵ | Đáy của Xanh |
| 34–36 | Đỏ tham đòn bổ bồi, Xanh khóa đao rồi bật dậy | Lật thế phải do lỗi của bên đang thắng |
| 36–46 | Xanh giữ tầm: lốc côn, đâm chặn đà lao, quất rụng trên không, phi thân bổ, ba côn đè quỵ | Đỏ thử từng đường rồi bị bịt từng đường, nên chiến thắng thuyết phục |
| 46–52 | Xanh vận kình, chốt hạ một lần duy nhất | |
| 52–53,6 | Giữ dáng kết, nhạc đã tắt, còn gió | Cho người xem thở |

**Bài học lớn nhất (DC-63):** thắng gấp không phải vì đoạn cuối ngắn, mà vì trước đó Xanh chỉ đứng đỡ và Đỏ lại cướp thế giữa lúc Xanh đang lật kèo. Đã lật thì không trả thế lại nữa.

## Lỗi hay lặp và cách tránh từ đầu

**Kịch bản**

- Đếm ai ra đòn, ai trúng trong 40 giây đầu trước khi dựng. Một bên chỉ đỡ là hỏng.
- Mỗi lần đổi thế phải có nguyên nhân nhìn thấy được trên hình, không cần chữ.
- Ba nhịp liền nhau cùng một kiểu thì bỏ bớt. Tham cho đủ thức làm giữa phim dài và đều.
- Nhanh và chậm phải xen nhau. Chậm ở lúc rình, lấy đà, vận kình, không phải đứng không (DC-59).

**Động tác**

- Đòn đọc được khi có đủ ba phần: thu về thấy rõ, bung ra, kết quả trên người trúng. Thiếu phần thu là Gemini và người dùng đều không nhận ra đòn.
- Hướng côn phải khớp hướng văng: đâm ngang thì Đỏ trượt lùi, quét từ dưới lên thì Đỏ mới bay bổng.
- Giả thua quay lưng phải chạy đủ lâu, khoảng 0,5 giây phim. Dưới 0,25 giây thì không ai thấy.
- Côn chạm ở cự ly khoảng 440 px, đao 430, đá 290, chưởng 285. Côn ở gần trông như đao.
- Người còn trên không thì phải rơi xong mới nối chiêu sau (DC-31, DC-56).
- Ám khí phải đủ cự ly, rút, vung, bay. Đao bị đỡ thì tắt trước thân người đỡ, không dội ra như thể người đó bắn (DC-60).

- **Tay chính tay phụ phải phối hợp (người dùng chốt 17/12/2026):** cú đấm nào cũng có tay kia đánh kèm, liền trước 0,2 giây hoặc cùng lúc, cho cả hai nhân vật; chân sau cũng phải có đòn. Dùng `lien_tay` (`films/soan/tay.py`) và `da_sau` (`da.py`). Chữa tay thừa bằng cách thêm đòn, không cắt động tác đang có.
- **Phi cước đủ 5 pha (người dùng chốt 17/12/2026):** nhún xa rồi lao chéo, cuộn với gối phụ cao và gót chân đá sát mông, bung thành đường chéo thân ngả 45 độ, nảy lùi duỗi chân phụ tìm đất, đáp một chân rồi nhún. Từ lúc rời đất tới lúc chạm không quá 0,17 giây; trên không cấm dựng lưng và cấm hai chân chập. Dùng `phi_cuoc` (`films/soan/cuoc.py`), chỉ bật `xoay` khi chiêu cần.
- **Cú xoay phải kịp nhìn (người dùng xin 17/12/2026):** đoạn xoay người chậm hơn 30 đến 45%, khúc bung chân vẫn nhanh. Bảng `XOAY` và hàm `cham_xoay` trong `films/soan/la_han_quyen.py` giãn cả hai người, tiếng và hiệu ứng cùng lúc; muốn nhanh chậm thì chỉnh số cuối mỗi dòng. Phi cước có xoay được bay lâu hơn 0,17 giây.
- **Chưởng phải duỗi và phải ghim:** hông cách hông 270 đến 320 px, nhắm ngực (`neck`, `low` 44 đến 92), đòn kết có `ghim` ít nhất 0,26 giây. Lúc người ra chiêu vận công, người kia phải có việc: lảo đảo, gượng dậy, xông lại. `gian` trong chiêu rút ngắn khúc vận.
- **Nhờ Gemini chấm dải khung tắt hiệu ứng:** đòn đánh xa sẽ bị chấm oan là đá hụt, vì không thấy khí. Luôn mở khung ra đối chiếu trước khi sửa theo.
- **Đòn tay không (người dùng chốt 17/12/2026):** lực đi từ chân qua hông, qua vai rồi mới tới tay, cả người cùng ra đòn. Gần, vừa, xa phải khác thế chân và thế người. Tay không đánh phải có đường đi riêng. Đá thì vươn hết người, thân ngả ngược, chân trụ thẳng; thích đá cao và đá xoay 180 độ.
- Ảnh mẫu chỉ cho dáng ở điểm dừng. Dựng xong phải qua `uyen()` và bật `flow.song`, rồi đo bằng `do_song.py` (tay sau đứng yên dưới 10%).
- Người bị đánh không đứng chờ: loạng choạng, gượng dậy, xông lại hoặc che tay.
- Nhờ Gemini chấm chuyển động thì đưa hai bản cho so mù, tắt hiệu ứng, khung cách 0,05 giây. Điểm tuyệt đối từng bản rất nhiễu.

**Máy quay, hình, nhạc**

- Máy bám theo hai người nên di chuyển dài dễ bị giấu mất. Muốn thấy tiến lùi thì khoảng cách giữa hai người phải đổi, hoặc nền phải trôi rõ.
- Vận kình thì dí hẳn vào người đó (`danh.sat` khoảng 1,45), còn lại giữ khung rộng.
- Không chớp trắng. Nhấn mạnh bằng khựng hình, nền tối và tia lửa.
- Nền càng đều càng giả. Ô gạch, khe, lá phải lệch nhau, neo theo tọa độ sàn (DC-64).
- Nhạc lắng xuống lúc vận kình, bung ở cú tung, kết đúng cú giáng cuối (DC-62). Lắng nghĩa là nghẹt tiếng hoặc dâng dần lấy đà, đừng tắt hẳn: tắt hơn một giây rồi vào lại thì người dùng nghe bị lãng (DC-65).
- Ít chỗ nối nhạc là hay nhất. Từ lúc lật thế tới cú giáng dùng một bài chạy liền, lệch vài phần trăm thì co giãn tốc độ (`nhanh`) thay vì cắt. Đoạn kết phải to hơn khúc ngay trước nó.
- Cảnh giới thiệu: đứng thẳng cầm vũ khí, thấy trọn người, không chữ, không vệt mực. Dáng rình cầu kỳ bị chê kỳ (DC-66).

**Cách làm việc**

- Nhận xét từ người ngoài hay AI khác: kiểm bằng số trong tệp đang chạy trước khi sửa. Ngày 16/12 có hai lượt nhận xét dựa trên tệp cũ, vài lỗi đã sửa xong từ trước.
- Người ta chỉ sai chỗ nhưng có khi đúng cảm giác. Họ báo lún sàn ở lúc nằm, đo ra thì không, nhưng gối chìm sàn ở gần như mọi thế tấn thấp (DC-61).
- Điểm Gemini không thay được mắt người dùng: cảnh giới thiệu dáng rình được 8,5 mà người dùng chê ngay. Nhạc thì máy chỉ đo được nhịp và độ to, phải nhờ người dùng nghe và nhắn số giây.
- Hết lỗi theo máy chưa phải là hay. Bản người dùng khen vẫn rớt vài luật đo.
- Không chạy hai lượt chấm cùng lúc, chúng ghi đè nhau và báo lỗi giả.

## Cái gì đã tự động

| Việc | Ai lo |
|---|---|
| Canh côn và đao chạm đúng chỗ | `chinh_cham_chieu.py` |
| Nhạc lệch, kết cụt, thiếu tiếng vung, chớp trắng, dịch chuyển tức thời, đứng không, phim lệch bản engine | `soi_json.py`, chưa tới một giây |
| Trang đứng hình, lỗi khi vẽ hoặc phát tiếng | `phat_thu.py` |
| Khớp chìm dưới sàn | `do_san.py` |
| 19 luật đo được trong DIRECTOR_BIBLE | `phe_binh.py` |
| Chạy tất cả, so với lần trước, trích dải khung, gọi Gemini | `lam_phim.py` |
| Đoạn mở đầu hai dải, không chữ | `lam_mo_dau.py` |
| Lồng nhạc có sẵn theo mốc phim | `long_nhac.py` |
| Lưng, nhún, đáp đất, đỡ đòn, gối tì sàn, giữ lề máy | engine, bật sẵn cho phim `flow` |

**Vẫn phải có người:** chọn câu chuyện, biết đòn có "đã" hay không, nhịp có cuốn không, và duyệt cuối. Gemini chỉ xem ảnh tĩnh nên không thấy được nhịp.

**Khi người dùng báo lỗi mới:** ghi sổ lỗi, sửa vào engine nếu phim nào cũng gặp, rồi thêm một mục vào `soi_json.py` nếu thấy được trong tệp JSON. Thử mục mới trên bản còn lỗi trước, nó phải báo hỏng thì mới tin.

## Còn nợ ở bản v3

- Cú phi thân bổ thiếu khung vung côn qua đầu, nhìn hơi nhảy cóc.
- Các luật đo còn rớt: nhanh chậm, quãng thở sau đòn nặng, người ra mép khung, máy giật, đao xuyên đầu, giật khớp. Số mới nhất xem bằng `lam_phim.py`.
- Thiếu hai thức TT4 và TT6 vì rút gọn giữa phim.
- Sàn: khe đá còn hơi thẳng, lá hơi vụn.

**Gemini phê bình bản v3 (16/12/2026, giờ video), chưa sửa, chờ người dùng chọn:**

- Pha khóa đao lật thế (39 giây) hai người dính bóng, chưa thấy vì sao Xanh lật được. Hướng đã đề xuất: đao Đỏ mẻ dần từ giữa phim.
- Từ 41 đến 52 giây Xanh đánh năm nhịp gần giống nhau. Muốn thêm một pha Đỏ suýt trúng thì trái ý người dùng là Đỏ không cướp lại thế, phải hỏi.
- Cú đâm 49 giây Đỏ nảy gần như tại chỗ thay vì văng ngang.
- Lúc rút phi đao (15 giây) khung quá rộng nên khó thấy tay.
- Xanh sau khi lật thế không còn dấu vết đau hay trúng độc.

## Ghép các bộ chiêu tay không thành một trận (tập 2, 17/12/2026)

- `la_han_quyen.phim(..., nhip=[...])` nối các đoạn thành trận liền, phim mở ngay giữa đòn. Mẫu: `films/soan/tap_2.py`.
- Người bên phải ra đòn thì bọc `P_()`, Đỏ đứng bên trái thì bọc `doi_vai()`. Trái phải giữa hai đoạn máy tự lật.
- Muốn hiệu ứng có ngay khung đầu thì cho `t0` âm (rồng mở màn dùng -0,2).
- Người đang chờ phải có việc: lùi lấy thế, nạp đòn, hoặc lao vào đúng lúc ăn đòn. Đây là lỗi Gemini chê nhiều nhất.
- Hổ và rồng đụng nhau giữa khung: đặt `giua=True` cho `ho`, `rong`, `no`.
- Trước khi đưa người dùng xem, soi khung 9:16 đầy đủ cạnh phim đã duyệt. Khung cắt quanh người không cho thấy lỗi góc máy và cỡ người (DC-82). Lệnh: `tools/film/chup_khung.py`. So hai bản bằng `tools/film/so_mu.py`, lần sau đổi chỗ P và Q. Điểm hai lần chấm khác nhau không so được với nhau.
- Hai nhịp liền nhau phải khác cự ly hoặc độ cao. Nối nhiều đòn cùng tầm tay thì đòn đúng vẫn chán.
- Người thắng nhịp không đứng nhìn đối thủ bò dậy: cho đuổi theo ngay, hoặc rút quãng đó bằng `gian=[(từ, tới, số lần)]` trong chiêu.
- Hai cú hất ngã liền nhau thì chen một nhịp trả đòn ở giữa.

## Kinh nghiệm từ 28 bản của tập 2 (19/12/2026)

Mỗi dòng là một lần bị chê, nguyên nhân tìm ra và cách đã chữa được.

| Người dùng thấy | Nguyên nhân thật | Cách giải quyết | Sổ lỗi |
|---|---|---|---|
| Pha đá loạn, khó nhìn | Bốn thế lộn nhào trong 1,4 giây | Giữ thân một thế, chỉ đổi độ cao cú đá | DC-137 |
| Đá xấu, kỳ | Tự viết dáng, thân đứng thẳng | Dùng lại cú đã được khen | DC-137 |
| Chậm nhịp | Các cú cách nhau nửa giây | Đá đôi cùng một chân, cách 0,26 giây | DC-138 |
| Bay tới mà không đã | Bay nhưng không mang theo đòn, đáp xong đứng khựng | Bay là đạp, dáng đáp là dáng lấy đà | DC-139 |
| Mở âm nhỏ chỉ nghe nhạc | Đòn nhẹ bị vặn còn một phần ba | Khóa `tieng`, `don`, thêm gió và tiếng trầm | DC-140 |
| Combo chưa đã | Đứng yên, bị đỡ hết, khâu tự canh giật người 150 px | Lấn tới, cú cuối trúng thật, `giu_cho=True` | DC-141 |
| Tiếng rầm trễ | Tiếng xếp sau đoạn khựng hình | Đặt trước lúc chạm một khung | DC-142 |
| Bật lên trời nhẹ | Nhún hời hợt rồi trôi lên | Vận kình, giậm vỡ đất, phóng thẳng | DC-143 |
| Cú đá, cú chụp nhẹ | Không có đà, người đỡ không lùi | Chạy đà, bay hẳn lên, người đỡ bị ủi lùi | DC-144 |

**Ba bài học về cách làm việc**

- Người dùng nói cảm giác ("nhẹ", "chưa đã", "kỳ"), nguyên nhân thường nằm chỗ khác. Đo vị trí và giờ của từng mốc trước khi sửa.
- Lấy một pha đã được khen ra so với pha bị chê. Pha đá mở màn chỉ hay lên khi đem so với pha đấm liên hoàn.
- Sửa một khúc xong phải soi cả chỗ nối trước và sau. Lỗi Xanh xuyên qua người Đỏ ở giây 4,5 có từ trước mà nhiều bản liền không ai thấy.
