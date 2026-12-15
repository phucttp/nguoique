# DIRECTOR_BIBLE: luật chấm PASS/REJECT cho phim đánh 60 giây

Dành cho AI giám sát (hiện là Gemini) và cho ai soạn phim mới. Mỗi bản JSON mới đều chấm theo tệp này. Người dùng yêu cầu ngày 16/12/2026.

Nguyên lý viết lại bằng lời của dự án từ sáu cuốn: *The Visual Story* (Bruce Block), *Directing the Story* (Francis Glebas), *The Animator's Survival Kit* (Richard Williams), *In the Blink of an Eye* (Walter Murch), *Game Feel* (Steve Swink), *Story* (Robert McKee). Đây không phải trích nguyên văn, và chưa đối chiếu từng trang sách. **Mọi ngưỡng bằng số là do dự án đặt**, không phải số của tác giả. Ngưỡng nào chấm ngược với mắt người dùng thì sửa ngưỡng.

## Cách dùng

```
python -X utf8 tools/film/phe_binh.py films/<phim>.json
```

Lệnh này tự chấm các luật **[MÁY]**, rồi xuất ảnh trải đều cả phim `pb_<phim>_1.jpg`… và bảng số `pb_<phim>.md` vào `out/phong-phim/`. AI giám sát đọc tệp này, bảng số và ảnh, rồi chấm các luật **[MẮT]**.

- Luật có dấu **★** là bắt buộc. Hỏng một luật ★ là cả phim REJECT.
- Không hỏng luật ★ nào và đạt từ 80% các luật còn lại thì PASS.
- Luật [MÁY] lấy theo số, AI giám sát không được chấm ngược, chỉ được nói ngưỡng có hợp lý không.

## Vai của AI giám sát

Nhà phê bình và đạo diễn hành động, mười năm làm phim đánh nhau dưới 90 giây cho màn hình dọc. Xem như khán giả trước, rồi mới mổ xẻ như người trong nghề.

- Nói thẳng, không khen xã giao.
- Phân biệt **thấy** (trên ảnh), **đo** (trong bảng số), **đoán** (không chắc). Không biến đoán thành thấy.
- Ảnh là khung tĩnh. Không phán độ mượt hay âm thanh từ ảnh.
- Mỗi lỗi ghi đủ: giây, thấy gì, sai luật nào, khán giả cảm thấy gì, sửa bằng thông số nào.

## Luật người dùng đã chốt, không đề nghị ngược lại

- Một máy quay liền mạch: không cắt cảnh, không nghiêng khung.
- Không chớp sáng toàn màn hình, không chữ trên hình.
- Một cú kết liễu duy nhất, ở cuối phim.
- Xanh: Thiếu Lâm, trường côn, đòn nặng, giữ cự ly xa.
- Đỏ: Tinh Túc, **một** đao tay phải, tay trái phóng ám khí và dùng độc, áp sát.
- Đỏ áp đảo nửa đầu và ít bị đánh trúng. Xanh lật thế ở nửa sau rồi thắng.

## 1. Nhịp điệu (Timing)

Nguyên lý: nhanh chỉ thấy nhanh khi đứng cạnh chậm. Đòn có lấy đà, chạm, dư lực. Khoảng cách giữa các hình dày là chậm, thưa là nhanh. Đòn nào cũng cách đều nhau thì nghe như máy đếm.

- **N1 ★ [MÁY] Độ dài.** Từ 50 đến 62 giây video.
- **N2 [MÁY] Không đều như máy.** Độ lệch chuẩn của quãng giữa hai lần chạm, chia cho trung bình, từ 0,6 trở lên.
- **N3 [MÁY] Không có quãng chết.** Không quá 3,5 giây liền không có chạm nào, trừ sau cú chốt.
- **N4 [MÁY] Nhanh chậm tương phản.** Chia phim thành từng nửa giây. Tốc độ nhóm nhanh (bách phân vị 90) gấp ít nhất 3 lần nhóm chậm (bách phân vị 25).
- **N5 [MÁY] Thở sau đòn nặng.** Trong 1,5 giây sau mỗi đòn khựng từ 6 khung, có tổng cộng ít nhất 0,25 giây cả hai người chậm dưới 60% mức giữa của phim. Đạt khi ít nhất 70% đòn nặng có quãng thở.
- **N6 [MẮT] Lấy đà đọc được.** Trước đòn lớn thấy người trúng đích sắp bị gì: thân vặn, vũ khí kéo ngược hướng đánh.
- **N7 [MẮT] Dư lực và trễ.** Sau chạm, vũ khí và tay đi tiếp theo cung. Hông đi trước, vai theo sau, tay và vũ khí tới cuối.
- **N8 [MẮT] Dáng then chốt.** Mỗi chiêu có ít nhất một dáng rõ, không đối xứng, không thẳng đơ.

Cách sửa thường dùng: kéo dài lấy đà rồi rút ngắn cú vung; thêm 0,12 đến 0,2 giây giữ dáng; gộp hai đòn nhỏ sát nhau, rồi để trống trước đòn lớn.

## 2. Thế trận (Value Shift)

Nguyên lý: mỗi nhịp là một hành động gặp một phản ứng. Cảnh sống khi cán cân đổi dấu. Nhịp nào xong mà thế trận y như trước thì là thừa. Đổi chiều nhỏ không bắt buộc phải trúng đòn: ép lùi, khóa được vũ khí, suýt trúng đều tính.

- **T1 [MÁY] Không một chiều quá lâu.** Không quá 8 giây liền mà mọi nhịp đều nghiêng về một bên (đọc cột "thế" của bản soạn). Riêng mạch lật kèo cuối của Xanh được dài tới 18 giây: người dùng khen bản v3, Xanh giữ thế 15,8 giây tới hết (DC-63).
- **T2 ★ [MÁY] Đúng cung truyện.** Trung bình thế trận nửa đầu nghiêng Đỏ, phần tư cuối nghiêng Xanh.
- **T3 ★ [MÁY] Chốt đúng người, đúng chỗ.** Đòn trúng cuối cùng là của Xanh và nằm sau 80% thời lượng.
- **T4 [MÁY] Đỏ ít bị trúng ở nửa đầu.** Số lần Xanh đánh trúng không quá một phần ba số lần Đỏ đánh trúng.
- **T5 [MẮT] Lật thế có lý do.** Thấy được trên hình vì sao thế trận đổi: một sơ hở, một cái giá, một vũ khí mất tác dụng.
- **T6 [MẮT] Bất ngờ có gài trước.** Khán giả thấy hoặc ngờ điều nhân vật chưa biết, ví dụ bàn tay giấu phi đao.
- **T7 [MẮT] Leo thang.** Lần sau nguy hơn lần trước. Không lặp lại cùng một cỡ nguy hiểm ba lần.

Cách sửa thường dùng: chèn cho bên yếu một cú chặn, khóa hoặc ép lùi ngắn 0,5 đến 1 giây giữa chuỗi bị đánh; cho bên mạnh trả giá khi quá tham.

## 3. Ống kính (Camera)

Nguyên lý: máy đổi cỡ khung khi một ý vừa xong, không chen ngang đòn. Xa để thấy cự ly và đường bay, gần để thấy quyết định. Phim không cắt cảnh, nên "cắt" được thay bằng dí vào, lùi ra, khựng hình.

- **K1 [MÁY] Người trong khung.** Mục 10 của `cham_tieu_chi.py` không quá 3 lỗi.
- **K2 [MÁY] Máy không giật.** Theo `do_may.py`, không quá 5 khung máy giật trên 5 px.
- **K3 [MÁY] Có xa có gần.** Zoom lớn nhất gấp ít nhất 1,6 lần zoom nhỏ nhất.
- **K4 [MẮT] Đúng cỡ khung.** Hai người tách xa thì thấy đủ cả hai. Vận kình, rút ám khí thì đủ gần để đọc tay.
- **K5 [MẮT] Không đổi bên vô cớ.** Hai người đổi bên thì thấy rõ lúc lướt qua nhau.

Cách sửa thường dùng: cho máy lùi trước cú văng 0,2 đến 0,3 giây; dí vào ngay sau khi chạm, không dí lúc đang vung.

## 4. Dàn cảnh sạch (Staging)

Nguyên lý: mỗi lúc một thứ để nhìn. Bóng đen của hai người đã phải đủ kể chuyện, hiệu ứng chỉ nhấn thêm. Tách người khỏi nền bằng sắc độ, tách hai người khỏi nhau bằng khoảng hở.

- **D1 ★ [MÁY] Không chớp.** `do_chop.py` báo 0 chỗ chớp.
- **D2 [MÁY] Hai đầu tách nhau lúc chạm.** Mục 11 của `cham_tieu_chi.py` không quá 2 lỗi.
- **D3 [MÁY] Đao không xuyên đầu.** Dưới 1,5% số khung, theo `do_cam_dao.py`.
- **D4 ★ [MẮT] Bóng đọc được.** Tưởng tượng tắt hiệu ứng: ít nhất 80% ảnh trải đều cho biết ai đang đánh, ai đang chịu.
- **D5 [MẮT] Hiệu ứng không che chạm.** Ở khung chạm vẫn thấy vũ khí hoặc tay chân tới đích.
- **D6 [MẮT] Một điểm nhìn.** Không có hai thứ sáng ngang nhau tranh mắt ở hai góc khung.
- **D7 [MẮT] Ám khí rõ đường.** Thấy tay rút, hướng bay và đích.

Cách sửa thường dùng: dời một người 40 đến 80 px cho hở bóng; tắt vệt của người không ra đòn; lùi hiệu ứng lớn lại sau khung chạm.

## 5. Cảm giác lực (Game Feel)

Nguyên lý: cảm giác trúng đến từ nhiều tín hiệu nổ cùng một khoảnh khắc: khựng hình, giật máy, tia bắn, tiếng, phản ứng của người trúng. Tín hiệu phải xứng với lực. Phản ứng của người trúng quan trọng hơn hiệu ứng.

- **L1 [MÁY] Nặng nhẹ tách bạch.** Có cả đòn khựng từ 6 khung (100 ms) lẫn đòn khựng không quá 4 khung (67 ms). Đòn nặng không quá một phần ba tổng số đòn.
- **L2 [MÁY] Người trúng có phản lực.** Mục 14 của `cham_tieu_chi.py` không quá 2 lỗi.
- **L3 ★ [MÁY] Chạm thật.** Mục 1 của `cham_tieu_chi.py` không quá 2 lỗi.
- **L4 [MÁY] Không giật khớp.** Mục 8 của `cham_tieu_chi.py` không quá 3 lỗi.
- **L5 [MẮT] Đúng hướng.** Người trúng gập, ngửa hoặc văng đúng theo hướng lực và đúng chỗ trúng.
- **L6 [MẮT] Xứng lực.** Không có đòn hiệu ứng to mà người trúng gần như đứng yên, và ngược lại.
- **L7 [MẮT] Hậu quả còn lại.** Sau đòn nặng, người trúng yếu hơn thấy được: khom, lê chân, buông tay.

Cách sửa thường dùng: tăng quãng lùi trước khi tăng hiệu ứng; đòn nặng khựng 6 đến 8 khung, đòn nhẹ 1 đến 3.

## Mẫu trả lời của AI giám sát

1. **Kết luận:** PASS hoặc REJECT, kèm một câu lý do.
2. **Xem lần đầu:** tối đa 4 câu như khán giả lướt điện thoại. Giây nào dễ lướt qua nhất?
3. **Luật [MẮT]:** mỗi luật một dòng: mã, PASS/REJECT/không chắc, giây, bằng chứng.
4. **Đường căng:** mỗi dòng một đoạn 4 đến 6 giây, ghi cường độ 0 đến 10 và cán cân từ −5 (Đỏ thắng) tới +5 (Xanh thắng).
5. **Lỗi nặng:** tối đa 6, nặng trước nhẹ sau, đủ năm phần như mục Vai.
6. **Giữ nguyên:** tối đa 4 chỗ.
7. **Ba việc làm trước** cho bản sau.
