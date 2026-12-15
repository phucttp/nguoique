# Phòng phim: Gemini lo hình, Claude dựng khung, Codex chỉnh và gỡ lỗi

Dành cho Gemini, Claude và Codex khi làm phim đánh 2.5D. Người dùng đưa quy trình và chốt phân vai này ngày 13/12/2026, thay cho bản đầu (Codex giữ ba vai phản biện). Luật đã chốt nằm ở [RANG_BUOC_PHIM.md](RANG_BUOC_PHIM.md), phòng phim không được tự đổi.

## Các chuyên gia

| Ai | Vai | Lo gì | Phải bắt được |
|---|---|---|---|
| Gemini (trong Antigravity) | Mỹ thuật và đạo diễn hình ảnh | Xem video, bố cục khung hình, góc máy 2.5D, chiều sâu, storyboard chiêu thức, nhịp khựng. Viết spec hình ảnh và chuyển động | Đòn khó đọc, khung trống hoặc chật, chân trượt, đòn nhẹ, máy nhảy trục, bản mới tệ hơn bản cũ |
| Claude | Kiến trúc và biên đạo logic | Đổi spec thành dải mốc, easing, quán tính máy, module. Đối chiếu spec với luật và ý đồ động tác. Gom ý ba bên cho người dùng duyệt | Spec trái luật, hiểu nhầm ý đồ, số không làm được |
| Codex | Chỉnh thông số và gỡ lỗi | Sửa thẳng trong kho mã: số khung, tọa độ, lỗi vật lý, rồi đối chiếu diff | Thông số thiếu hoặc sai so với spec, lỗi mới sinh ra |
| Người dùng | Duyệt cuối | Duyệt spec, xem video, cho commit | |

- Không khen xã giao. Mỗi người phải nêu ít nhất một hai điểm yếu, kèm giây trong phim, và được bắt bẻ người khác.
- Không ai được tự cắt lấy đà, khựng hình hay quán tính máy cho gọn mã.
- Vết nứt, sóng chấn động và hiệu ứng lớn chỉ nổ đúng lúc lực mạnh nhất.
- Mỗi lúc chỉ một bên sửa mã. Claude giao cho Codex tệp và phạm vi cụ thể, Codex xong thì Claude xem diff.

## Bốn bước

1. **Họp spec, chưa viết mã.** Gemini xem video và viết spec hình ảnh. Claude đối chiếu với luật và số liệu, Codex bắt bẻ phần thông số. Claude gom thành **bảng thông số kỹ thuật**: nhịp, thời lượng theo giây và khung, kiểu tăng giảm tốc, máy quay, khựng hình, giờ nổ hiệu ứng.
2. **Chờ người dùng duyệt.** Hỏi: "Duyệt Spec này để Lead Coder lên code không?" Chỉ bỏ qua khi người dùng ghi rõ "chạy thẳng cả 2 bước".
3. **Viết mã rồi kiểm tra chéo.** Thông số (khựng, px giật máy, zoom) đo trong engine. Hình do Gemini soi, độ mượt do người dùng xem. Bảng kiểm luôn có ba mục: trục 180 độ, khựng hình, quán tính của người trúng đòn.

4. **Ghi sổ lỗi.** Mọi lỗi tìm thấy, kể cả chưa sửa hoặc sửa không được, ghi vào [NHAT_KY_LOI.md](../memory/NHAT_KY_LOI.md). Mỗi dòng spec phải nói rõ sửa vào engine cho mọi phim hay ghi tay cho riêng cảnh này. Lỗi đo được thì thêm phép đo.

## Gọi Gemini

- Cách nhanh: `python -X utf8 tools/film/lam_phim.py <phim> --gemini` làm hết các bước dưới đây và lưu câu trả lời vào `out/phong-phim/gemini_<phim>_<giờ>.md`.
- Làm tay: chạy `python -X utf8 tools/film/phe_binh.py films/<phim>.json`, chép `DIRECTOR_BIBLE.md` vào `out/phong-phim/`, rồi bảo Gemini đọc tệp đó, đọc `pb_<phim>.md`, mở từng ảnh `pb_<phim>_N.jpg` và trả lời theo mẫu ở cuối tệp.
- Gọi bằng Antigravity CLI chính thức, đã cài bằng winget và người dùng đã đăng nhập 13/12/2026: `agy -p "đề bài" --print-timeout 13m < /dev/null`, chạy trong `out/phong-phim/`. Dùng bản gốc, không lấy mã đăng nhập.
- Chạy kiểu này Gemini không được chạy lệnh, nên không tự trích khung được. Claude trích sẵn dải khung, Gemini chỉ đọc. Không bật `--dangerously-skip-permissions`.
- Bản desktop thì tự trích khung được, hợp khi cần soi kỹ. Mỗi lượt ghi ra một tệp trả lời mới, không ghi đè tệp cũ.
- Gemini không phát video thật. Công cụ đọc video cho nó khoảng 1 khung mỗi giây. Số khung khựng và vị trí mép phải đo lại trong engine.
- Chỉ gửi đề bài và hình của phim, không gửi gì khác.

## Giới hạn của Codex

- Codex chỉ thấy khung tĩnh. Độ mượt phải đo bằng số hoặc để người dùng xem video.
- Không dùng điểm Codex để chọn hướng phim. Codex từng chấm ngược với người dùng ở đoạn 0–10 và 10–21 giây.
- Claude không tự mở ảnh. Soi nhiều ảnh và tìm kiếm web giao cho Codex, luôn mở trang theo dõi khi Codex chạy.
