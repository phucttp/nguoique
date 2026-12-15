# Kinh nghiệm làm phim đánh 60 giây

Dành cho phiên sau, đọc trước khi soạn phim mới. Rút từ phim `dai_chien_60` bản v3, bản người dùng khen "ổn vãi rồi" ngày 16/12/2026, và từ [sổ lỗi](../memory/NHAT_KY_LOI.md). Luật đã chốt nằm ở [RANG_BUOC_PHIM.md](RANG_BUOC_PHIM.md), bảng chấm ở [DIRECTOR_BIBLE.md](DIRECTOR_BIBLE.md). Tệp này ghi cách đi tới một bản gần chuẩn mà không phải sửa lại hàng chục vòng.

## Làm theo thứ tự này

1. Chép `films/soan/dai_chien_60.py` thành bản soạn mới. Mỗi dòng `N(...)` là một nhịp: mã thức, chiêu, lực, ai thắng nhịp đó, mô tả.
2. Viết danh sách nhịp trước, xem bằng `python -X utf8 films/soan/<phim>.py --soat`. Người dùng duyệt danh sách rồi mới viết chiêu mới.
3. Chạy `python -X utf8 tools/film/lam_phim.py <phim>`. Lệnh này dựng, canh điểm chạm, soi lỗi cũ, phát thử, đo và so với lần trước.
4. Chiêu mới thì thêm `--dai <tên chiêu>` để có dải 16 khung, rồi thêm `--gemini` để gửi kịch bản và ảnh đi phê bình.
5. Người dùng xem trên `index.html` (Ctrl+F5, Mở tệp). Commit và xuất mp4 chỉ khi được duyệt.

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

**Máy quay, hình, nhạc**

- Máy bám theo hai người nên di chuyển dài dễ bị giấu mất. Muốn thấy tiến lùi thì khoảng cách giữa hai người phải đổi, hoặc nền phải trôi rõ.
- Vận kình thì dí hẳn vào người đó (`danh.sat` khoảng 1,45), còn lại giữ khung rộng.
- Không chớp trắng. Nhấn mạnh bằng khựng hình, nền tối và tia lửa.
- Nền càng đều càng giả. Ô gạch, khe, lá phải lệch nhau, neo theo tọa độ sàn (DC-64).
- Nhạc tắt hẳn lúc vận kình, bung ở cú tung, kết đúng cú giáng cuối (DC-62). Nghe to nhất là nhờ có khoảng lặng trước đó.

**Cách làm việc**

- Nhận xét từ người ngoài hay AI khác: kiểm bằng số trong tệp đang chạy trước khi sửa. Ngày 16/12 có hai lượt nhận xét dựa trên tệp cũ, vài lỗi đã sửa xong từ trước.
- Người ta chỉ sai chỗ nhưng có khi đúng cảm giác. Họ báo lún sàn ở lúc nằm, đo ra thì không, nhưng gối chìm sàn ở gần như mọi thế tấn thấp (DC-61).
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
