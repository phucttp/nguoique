# Hội đồng soi tập 2 bản 2 (18/12/2026)

Người dùng chê bản 2: "chuyển động bị giật, đơ", cho là vì tập 2 chưa có hệ thống rối. Người dùng cũng chốt tính cách hai phái và cách dùng linh vật, xem mục cuối.

Hội đồng: Gemini lo hình và kịch bản, Codex đọc mã và kịch bản, Claude lo máy quay và số đo. Ảnh và nguyên văn trả lời nằm trong thư mục tạm của phiên, không giữ lại.

## Số đo

| Số đo | Tập 2 bản 2 | Phim đã duyệt `dai_chien_60` |
|---|---:|---:|
| Mốc dáng mỗi giây, Xanh / Đỏ | 14,1 / 13,4 | 7,4 / 8,7 |
| Phần thời gian tay gần như đứng yên (`do_song.py`) | 2–5% | 15–25% |
| Phần thời gian thân gần như đứng yên | 4–6% | 12–21% |
| Chỗ khớp đổi vận tốc quá 40 px mỗi bước (`do_giat.py`) | 4,2 mỗi giây | 6,4 mỗi giây |
| Zoom lớn nhất chia nhỏ nhất (luật K3 cần từ 1,6) | 1,49 | 2,2 |
| Góc máy (yaw) | từ −0,42 tới +0,50, đổi dấu qua lại | từ 0,02 tới 0,53, một phía |
| Dí máy vào lúc vận kình (`flow.danh`) | không có | 2 lần, `sat` 1,45 |

Phim đã duyệt còn nhiều chỗ khớp đổi vận tốc hơn, nên "giật" không nằm ở số chỗ giật. Chỗ khác thật là tập 2 không lúc nào đứng yên và mốc dày gấp đôi: tay liên tục hãm rồi lao, không có dáng để mắt đọc, không có tương phản nhanh chậm.

## Kết luận chung

1. **Thêm lớp rối thôi thì không đủ** (Gemini và Codex cùng ý). Mốc dày tới mức không còn chỗ cho lấy đà và vượt đà. Phải viết lại động tác thưa mốc hơn, có giữ dáng, rồi mới bật lớp rối.
2. **Lớp rối chưa chạy trong phim `flow`.** `Accent` (lấy đà, vượt đà, đi theo cung, hông trước tay sau) chỉ được gọi trong `puppet.js` và `force.js`. `flow.js` có nội suy Hermite, tay sau trễ 0,045 giây, đầu trễ 0,04 giây, `feel`, `song`, `softSpine`, và `uyen.py` đã chèn một phần lấy đà, vượt đà. Codex đề xuất cờ `flow.accent`, mặc định tắt để phim cũ không đổi, chạy trong `step()` sau `song()` và trước `solve(false)`, về 0 quanh điểm chạm, tay nắm và chân trụ.
3. **Lỗi mã:** nhánh gạt tay trong `uyen.py` ghi khóa `handF`/`handB`, còn engine đọc `hF`/`hB`. Tập 2 có 30 mốc bị bỏ qua. Ghi ở sổ lỗi DC-85.
4. **Khuỷu tay lật bên** lúc xoay người là lỗi IK, sửa ở bộ giải tay của `flow.js` (Codex). Lúc xoay 180 đến 360 độ người còn bị dẹt thành que (Gemini, trùng với lỗi đã biết).
5. **Treo trên không, đáp không lún gối** ở nhịp 1, 6, 11 (Gemini).

## Kịch bản

Gemini chấm móc 5, câu chuyện 4,5, đa dạng 5,5, cao trào 5,5, kết 4. Codex chấm 7 trên 10.

- Đánh kiểu bóng bàn, Đỏ rồi Xanh rồi Đỏ, chưa ép dồn trước hồi 3.
- Lặp: hai cú quét sát sàn liền nhau (nhịp 5, 6), hai lần hất bay (5, 7), hai cú đạp hậu (6, 8).
- Lật thế ở nhịp 10 chưa có lý do. Codex: gieo dấu vai Đỏ xoay trước cú giấu chưởng ở nhịp 2, Xanh đọc lại được ở nhịp 10.
- Kết: Đỏ đứng chờ Xanh vận hổ, Đỏ không văng hết khung.

## Máy quay, Claude đối chiếu với luật của dự án

Đọc lại: `guides/RANG_BUOC_PHIM.md` mục Máy quay, `guides/DIRECTOR_BIBLE.md` mục 3, `guides/KINH_NGHIEM_PHIM.md`, `research/KHUNG_DOC_9x16.md`, `research/HOP_PHONG_PHIM_2.md`, `research/BIEN_KICH_VU_DAO_SHORTS.md`, `research/PHA_CU_LY_DAO_DIEN.md`, `BIENKICH.md` mục 4b, `DAODIEN.md` mục 8 và 18, sổ lỗi MQ-01 đến MQ-09.

Bản 2 phạm các luật đã có:

| Luật | Bản 2 làm | Sửa |
|---|---|---|
| Trao đổi đòn giữ góc 3/4 ổn định. Đổi góc chỉ ở đòn đắt nhất, mỗi thức một hai lần, xoay rồi trở về | Đổi yaw ở gần như mọi nhịp, đổi cả dấu | Giữ một phía như phim đã duyệt. Chỉ xoay ở 1 đến 2 đòn đắt, ghi `best=True` (MQ-08) |
| Tụ lực thì máy nhích vào chậm và hạ thấp. Vận kình dí hẳn vào người đó, `danh.sat` khoảng 1,45 | Lúc rồng hổ hiện thì máy lại lùi ra | Lúc cường hóa dí vào người vận công. Linh vật theo luật mới nhỏ lại thành vệt nên không cần lùi |
| K3: zoom lớn nhất gấp ít nhất 1,6 lần nhỏ nhất | 1,49 | Có xa có gần: lùi xa lúc bay và văng, dí gần lúc vận kình và cú chốt |
| Máy lùi trước cú văng 0,2 đến 0,3 giây, dí vào ngay sau chạm, không dí lúc đang vung | Chưa soát | Soát từng cú văng |
| Zoom mạnh, tối nền, giật máy chỉ cho 2 đến 3 cú chốt | Nhiều cú có `zoom` (9 điểm chạm) | Bớt về 2 đến 3 cú |
| Khung dọc: dùng chiều cao, thấy điểm cất chân, đỉnh bay và chỗ đáp trong một khung | Nhiều đoạn người dồn sát đáy, trống phía trên (Gemini chê cả hai lượt) | `cao` lên khoảng 660 như phim đã duyệt, đặt pha bay ở nhịp cần chiều cao |

## Người dùng chốt thêm 18/12/2026

- Linh vật chỉ hiện lúc cường hóa, không lao vào đòn. Cường hóa xong thu lại thành vệt hào quang bay quanh một bộ phận cơ thể.
- Thiếu Lâm: tấn vững như đá, đòn nặng chậm, công áp đảo. Trúng một đòn như bị mấy tấn đập. Đòn làm vỡ đất, nứt sàn, đá bắn.
- Cái Bang: khinh công, uyển chuyển, phá thế, đánh tử huyệt.
- Cú lật thế cuối phải gài lý do hợp lý từ trước.
- 1/4 dưới khung bị tiêu đề và thông tin kênh che, phải dời nội dung lên.

Đo bằng `do_vung_duoi.py`: tap_2, tap_2_v1, dai_chien_60, la_han_quyen đều 0% khung có chân dưới vạch 75%, 0 điểm chạm dưới vạch. Nhưng mặt sàn nằm ở 73%, sát vạch, nên khoảng sàn trước mặt nhân vật (phần tạo chiều sâu) nằm trong vùng bị che. Thử đặt sàn 1240 (65%): sàn, bóng và một dải sàn phía trước đều lộ trên vạch, người nhỏ đi chút. v3 dùng sàn 1240.

## Codex tìm hiểu linh vật và tính cách hai phái (18/12/2026)

Bản đầy đủ có nguồn và số từng khung ở [LINH_VAT_TINH_CACH.md](LINH_VAT_TINH_CACH.md). Ba storyboard nằm ở `anh/linh_vat/anh_1..3.png` (không đưa lên git).

- Linh vật: hiện sau lưng chủ nhân 5 đến 8 khung, giữ cho người xem đọc dáng 5 đến 8 khung, co về cẳng tay 6 đến 10 khung. Độ đục khoảng 0,45, thân người luôn đục hẳn.
- Vệt hào quang: elip nghiêng quanh cẳng tay, chỉ thấy nửa elip mỗi lúc. Hổ vàng dày hơn, quay 1 vòng mỗi 18 khung. Rồng cam mảnh hơn, 1 vòng mỗi 12 khung. Lúc chạm, vệt dồn về lòng bàn tay rồi tan thành vài tia.
- Chưởng nặng Thiếu Lâm: lấy đà 14 khung, đưa tay 5, chạm 1, khựng thêm 4. Người trúng chỉ bật đi từ khung thứ 5 sau chạm. Nứt sàn ngay lúc chạm, đá bắn sau 5 đến 7 khung, bụi thấp sau 7 khung. Vết nứt ở lại tới hết trận.
- Cái Bang: chưởng 7 + 4 khung, khựng 1. Khinh công theo nhịp bật 3, lướt 11, đáp 4 khung (cách King Hu dựng cảnh bay). Điểm huyệt là một dấu khí tím nhỏ hiện sau gáy, Đỏ chạm vào dấu, Xanh khựng 2 khung rồi hạ thế.
- Ba cách gài cú lật: Đỏ nhử nhịp đổi trụ của Xanh, Xanh tập khóa dấu khí bằng nhịp thở, hoặc phiến sàn đã rạn. Bản nháp v3 dùng ý gần với cách thứ ba nhưng cho Xanh thắng: sàn vỡ hết chỗ đạp nên Đỏ mất khinh công.

> Kịch bản v3 và nguyên văn hội đồng đã xóa ngày 19/12/2026 vì người dùng bỏ v3. Phần dưới giữ lại để tra bài học.

## Hội đồng 3 bên chấm bản nháp v3 (18/12/2026)

Lượt đầu Codex không đọc được tệp .md trong chế độ chỉ đọc nên chấm theo ảnh và tự đổi người thắng. Lượt hai dán nội dung thẳng vào đề thì đọc được. Lần sau dán luôn nội dung vào đề cho Codex.

| Mục | Gemini | Codex |
|---|---|---|
| Móc 3 giây đầu | 8 | 7 |
| Câu chuyện | 6,5 | 7 |
| Lý do lật thế | 6,5 | 6 |
| Tính cách hai phái | 8,5 | 8 |
| Kết | 7 | 6 |

Cả hai cùng nói:

- Sàn vỡ đều khắp sân thì không đọc được lý do. Phải gom về **một phiến đá** có vết chữ Y (ghép ý thứ ba của Codex trong LINH_VAT_TINH_CACH.md với bản nháp), vẫn cho Xanh thắng.
- Nhịp 7 bản nháp tự mâu thuẫn: Đỏ vẫn lướt mượt trên sàn vụn rồi nhịp 8 mới hụt.
- Vận công đứng xa 2,8 giây là chỗ người xem bỏ đi. Cho hai lượt nối lệch nhau.
- Bỏ lặp: hai lần "đạp lên tay Xanh", đòn hụt nhịp 3 trùng việc khoe lực của nhịp 5.
- Sàn 65% là đúng.

Gemini thêm: vết nứt nâu sẫm sẽ mất trên nền tối, phải có viền sáng. Tránh 15% mép phải (nút thích, bình luận). Bỏ chớp trắng cam trong thông số của Codex.
Codex thêm: cho Đỏ một cú bật thành công từ chính phiến đó ở đầu phim để so với cú hụt cuối. Xanh chủ động bước chặn dải nền chắc, ép Đỏ về đường cũ. Chốt bằng một chưởng, bỏ cú thúc vai.
