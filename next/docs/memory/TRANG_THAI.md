# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), việc cần làm ở [PLAN_CHUYEN_DONG.md](../PLAN_CHUYEN_DONG.md).

**Cập nhật:** 17/12/2026

## BÀN GIAO, đọc phần này trước (tối 17/12/2026)

**Đang làm:** tập 2, trận tay không Thiếu Lâm (Xanh, La Hán Quyền, hổ) đấu Cái Bang (Đỏ, Giáng Long Chưởng, rồng). YouTube Shorts dọc, combat khoảng 30 giây, nằm trong loạt khoảng 100 short.

**Đang dừng ở:** `films/tap_2.json` bản 2 đã dựng, **người dùng chưa xem, chưa duyệt**. Dài 24,2 giây trong phim, phát khoảng 25,7 giây vì có đoạn chậm. 12 nhịp, 22 lần chạm. Bản 1 bị chê "dở, không thu hút", "góc quay dở", "chiêu của Giáng Long đơn giản", giữ ở `films/tap_2_v1.json` để so.

**Việc tiếp theo, theo thứ tự:**

1. Chờ người dùng xem bản 2 và chỉ giây nào chưa ưng.
2. Câu đã hỏi, người dùng **chưa trả lời**: có cho chèn 1 đến 2 cú cận cảnh (cú đá giữa trời, cú chốt) không. Luật hiện tại là một máy liền, không cắt cảnh, nên chưa làm.
3. Nếu người dùng ưng hướng này: dựng Giáng Long thức 5, 7, 8, 9 theo ảnh `anh/CaiBang_TayKhong/glc_05, 07, 08, 09.jpg`, rồi thay vào các nhịp của Đỏ còn yếu. Hình lệch với chữ thì theo chữ: thức 8 khung 2 là húc vai, thức 7 khung 8 là chưởng mở.
4. Vẽ ảnh thức 10, lệnh ở mục dưới. Lần trước hết lượt tạo ảnh của Gemini, chưa hẹn chạy lại.
5. Phim được duyệt mới làm nhạc, mở đầu và xuất mp4.

**Còn yếu, đã biết:**

- Gemini chê góc máy phẳng và trống nhiều phía trên khung.
- Khoảng giây 16,6 hai người đổi bên, thân chồng lên nhau vài khung.
- `phe_binh.py` còn báo REJECT ở N1, N3, N4, T4, L1, L2. N1 (phim 50 đến 62 giây) không áp cho phim 30 giây. N3 báo giây 13,2 đến 17,4 vì chỉ đếm lần chạm tay chân, đoạn đó là rồng đụng hổ. Bốn mục kia chưa xử lý.
- Dáng giữ cuối phim chỉ 0,6 giây, sổ lỗi DC-62 đòi 1,2 giây.

**Tệp chính của tập 2:**

| Việc | Tệp |
|---|---|
| Kịch bản bản 2, điểm Gemini, phần còn nợ | `films/soan/tap_2.md` |
| Nguồn soạn | `films/soan/tap_2.py` (danh sách nhịp: thêm `--soat`) |
| Ghép các bộ chiêu thành trận | `phim()` trong `films/soan/la_han_quyen.py`, `nhip()` trong `films/soan/dao_dien.py` |
| Kho đòn | `tay.py`, `da.py`, `cuoc.py`, `chuong.py`, `than.py`, dáng ở `dang_quyen.py`, đều trong `films/soan/` |
| Hiệu ứng, hổ, rồng | `js/render/phep.js`, `js/render/phep_rong.js` |

**Lệnh hay dùng, chạy trong `next/`:**

| Việc | Lệnh |
|---|---|
| Dựng, canh chạm, phát thử, chấm luật | `python -X utf8 tools/film/lam_phim.py tap_2` |
| Soi khung 9:16 đầy đủ, **làm trước tiên** | `python -X utf8 tools/film/chup_khung.py films/tap_2.json out/khung/a 0 25 .25 8 4` |
| Soi dáng phóng to | `python -X utf8 tools/film/chup_dai.py films/tap_2.json out/khung/a ten:t0:t1` |
| Cự ly lúc chạm | `python -X utf8 tools/film/do_cu_ly.py films/tap_2.json` |
| Gemini so mù hai bản (mới viết, chưa chạy thử cả lượt) | `python -X utf8 tools/film/so_mu.py films/P.json films/Q.json out/khung/so "mô tả trận"` |
| Gemini chấm động tác (sửa lại từ bản nháp, chưa chạy lại) | `python -X utf8 tools/film/cham_dong_tac.py films/tap_2.json out/khung/cham` |
| Kiểm ba bộ chiêu không bị đổi | `python -X utf8 tools/film/kiem_phim_cu.py` |
| Người dùng xem | mở `index.html`, Ctrl+F5, Mở tệp, chọn JSON trong `films/` |

Nhờ Gemini vẽ thức 10, chạy bằng Git Bash ở gốc repo:

```bash
D="$(pwd)/anh/CaiBang_TayKhong/ve"
A=$(ls /c/Users/*/AppData/Local/Microsoft/WinGet/Packages/Google.AntigravityCLI*/agy.exe)
bash "$D/ve.sh" "$D" "$A" 10
```

Lệnh in đường dẫn ảnh. Soi ảnh rồi mới chép vào `anh/CaiBang_TayKhong/glc_10.jpg`.

**Git:** repo `https://github.com/phucttp/nguoique`, đang **Public**. Nhánh trên máy `nang-cap-chuyen-dong` đẩy lên `main` bằng `git push origin HEAD:main`. Commit và push đều phải chờ người dùng bảo. Không đưa lên `anh/`, `logo/`, nhạc, video. Ba thứ này chỉ nằm trên máy người dùng.

### Làm tiếp trên máy khác

Từ tối 17/12/2026 người dùng có thể chuyển sang một máy yếu hơn (Intel i5 5200, RAM 8 GB) vì máy chính hết pin, quên sạc.

1. Cài Git, Python 3.12 và Microsoft Edge, rồi `git clone https://github.com/phucttp/nguoique.git`.
2. `python -m pip install playwright pillow numpy scipy imageio-ffmpeg`. Công cụ dùng Edge có sẵn nên không phải tải trình duyệt riêng.
3. Thử: vào `next/`, chạy `python -X utf8 tools/film/lam_phim.py tap_2`. Máy chính mất khoảng 45 giây, máy yếu sẽ lâu hơn, chưa đo.
4. Máy yếu thì dựng từng nhịp bằng `python -X utf8 films/soan/tap_2.py out/thu.json --chi ten_nhip`, chỉ chụp khung quanh giây đang sửa, không chạy hai việc nặng cùng lúc, để dành xuất mp4 cho máy chính.
5. Thư mục `anh/`, `logo/`, nhạc và video không có trên GitHub. Không có ảnh Giáng Long thì chưa dựng được thức 5, 7, 8, 9, nhưng vẫn sửa được tập 2.
6. Gemini (`agy`) và Codex phải cài và đăng nhập lại mới nhờ được. Bộ nhớ riêng của Claude cũng nằm ở máy chính, trên máy khác thì dựa vào tệp này.

### Các bộ chiêu tay không, đều chờ người dùng duyệt

- La Hán Quyền: `films/la_han_quyen.json`, thức 4, 5, 7, 8, 10 đến 15, khoảng 50 giây. Thức 1, 2, 3, 6, 9 chưa có ảnh. Cú đấm nào cũng có tay chính và tay phụ phối hợp (DC-76).
- La Hán Cước: `films/la_han_cuoc.json`, thức 11 đến 21, khoảng 53 giây trước khi rút. Số 11 đến 15 trùng bộ quyền nhưng là chiêu khác, tên bắt đầu bằng `lc_`. Đã rút khoảng chờ trước đòn kết bằng hàm `rut`.
- Giáng Long Chưởng: `films/giang_long.json`, thức 1, 2, 3, 4, 6, khoảng 26 giây. Trong tệp này Đỏ là người ra chiêu nên đứng vai `a`. Gemini chấm 5,0 trên 10, lần đầu 3,7.

## Đại Chiến 60 giây, đã xong và được duyệt

- Video đăng: `out/Dai-chien-60-v5.mp4`, 61,85 giây, có mở đầu và nhạc mới. Người dùng duyệt ngày 16/12/2026. Chưa rõ đã đăng chưa.
- Phim: `films/dai_chien_60.json`, mốc nhạc: `films/dai_chien_60_nhac.json`.
- Làm phim tiếp theo: đọc [kinh nghiệm làm phim](../guides/KINH_NGHIEM_PHIM.md) rồi làm đúng thứ tự trong đó, từ danh sách nhịp tới video đăng được.
- Việc còn nợ, chưa được duyệt để làm: mục "Còn nợ ở bản v3" trong tệp kinh nghiệm.
- Đã commit và push cùng repo `nguoique`.

## Cũ hơn: Đại chiến Thiếu Lâm và Tinh Túc, bản 3e

- Phim: `out/Dai-Chien-Thieu-Lam-Tinh-Tuc-ban-3e.mp4`, chờ người dùng xem. Bản 3e: đòn và né đa dạng (DC-23), bóng côn Vạn Phật, Tam côn nặng dần, nứt sàn theo sức đòn.
- Chấm 6/15, né 76% (51 né, 7 đỡ, 16 trúng). Bộ đo né mới khắt khe hơn: còn 8 nhát sạt (bản 3c đo cùng cách: 14). Phim cũ giữ điểm, FILM-02 vẫn là lỗi cũ.

## Bản 3d

- Phim: `out/Dai-Chien-Thieu-Lam-Tinh-Tuc-ban-3d.mp4`, 79,7 giây, chờ người dùng xem. So sánh 3c và 3d: `out/So-sanh-3c-3d-con.mp4`. Bản 3d: chuỗi chín côn chia ba cụm, Vạn Phật và Tam côn soạn lại, vệt côn sửa trong engine (DC-21). Gemini chấm dễ đọc và uy lực: chín côn 9,6 và 8,6 (bản 3c: 4 và 5,5), Tam côn 8,7 và 8,3 (4,5 và 5,5), Vạn Phật 8,2 và 7,7 (3 và 5).
- Chấm 6/15 tiêu chí, né 77%, không còn nhát né bẩn, giật khớp 13 chỗ. 4 phim cũ giữ nguyên điểm. Bài combat rớt FILM-02, lỗi có sẵn từ commit `cdd258c` (DC-22).

## Bản 3c

- Phim: `out/Dai-Chien-Thieu-Lam-Tinh-Tuc-ban-3c.mp4`, 77,3 giây, chờ người dùng xem. Bản 3c: vệt côn cung mượt, côn quay tối đa 30°/khung, Nhị Long soạn lại (DC-21). Bản 3b chỉ đổi đòn nặng so với bản 3 (DC-15): Gemini chấm 5–7/10, trước là 4–5. Spec: [dai_chien.md](../../films/soan/dai_chien.md).
- Engine: hết lướt hai chân, giật khớp trong phim này từ 22 còn 14 chỗ. Thêm linh thú (`js/render/linh.js`) và đòn nặng (`nang` trong điểm chạm).
- Phim: nhịp nhanh hơn, Đỏ áp sát và né 78% số đòn của Xanh, bốn chuỗi né liên tiếp.
- Chấm 6/15 tiêu chí (bản 3 được 7, mất mục đứng hình vì một chỗ đứng 0,13 giây ở giây 34,9). 4 phim cũ chấm lại không phim nào tụt điểm so với trước khi sửa engine.
- Còn yếu: hai cú lộn vòng đáp ngồi (DC-19), hai cảnh chồng người (DC-18), vươn hết tay chân 29 chỗ, phản lực yếu 7 chỗ.
- Chưa commit gì từ `cdd258c`. Các phần dưới là lịch sử các bước trước.

## Đang ở đâu

- Việc chính: nâng cấp chuyển động, vì phim Phá Cự Ly dựng từ bảng 120 hàng xem dở hơn phim cũ.
- Bước 0 đến 3 đã xong và commit. Thêm hai phần ngoài plan gốc theo yêu cầu người dùng:
  - **Đối đòn** (`js/combat/duet.js`): đòn và thế đỡ theo cặp, gặp nhau tại một điểm, lực truyền qua người. Đã commit `c0c8948`.
  - **Điều khiển rối** (`js/motion/puppet.js`, `js/motion/stances.js`, `js/writer/puppetscript.js`): biên kịch đặt điểm trên người theo khung. Đã commit.
- Nhánh `nang-cap-chuyen-dong`. Chỉ commit trên máy, chưa push.

## Bước tiếp theo

1. Chậm nhịp, hòa rối với thư viện và cú lăn mới đã được người dùng duyệt (`out/So-sanh-Pha-Cu-Ly-cham-nhip.mp4`).
2. Bốn chỗ khó đọc (chống tay khi lăn, chạm vai, ép côn, giữ tay) đã sửa và được duyệt. Tay giữ kiểu đầu nét tròn, không vẽ bàn tay. Bản mới nhất: `out/Pha-Cu-Ly-khong-ban-tay-10-20s.mp4`.
3. Mixamo chỉ cần khi gặp động tác nền còn xấu. Cú lăn đã tự dựng xong. Muốn tải thì người dùng đọc điều khoản trong trình duyệt trước.

## Nhịp và độ trượt (giây 10–20 của Phá Cự Ly, sau khi giãn dài 13,9 giây)

| Số đo, A / B | Bốn mốc | Chậm nhịp |
| --- | --- | --- |
| Chân trụ trượt | 5,8 / 9,7% | 3,3 / 5,3% |
| Giật khớp mỗi giây | 0,43 / 0,98 | 0,15 / 0,23 |
| Đứng yên | 4,9 / 1,1% | 11,6 / 2,3% |

- Phần trượt còn lại của B chủ yếu là cú lướt thấp và cú bị đẩy lùi, đều có chủ ý.
- `tempo` và `paces` đọc ở `framewriter.js`, giãn ở `PhraseBoard.stretch`. Đòn xếp theo khung gốc rồi mới giãn, để điểm chạm khớp điểm đặt.

## Điều khiển rối

- Cú pháp ở [DIEU_KHIEN_ROI.md](../guides/DIEU_KHIEN_ROI.md). Mốc của Phá Cự Ly nằm cuối `films/pha_cu_ly_bang.txt`.
- Chạy sau `Duet.meet`, trước phép đo va chạm, nên điểm đặt có thể đổi kết quả đòn. Xem bảng duyệt sau khi sửa.
- `js/motion/accent.js` tự thêm lấy đà, vượt đà, đường cong, lệch nhịp giữa các khớp và nhịp thở. Số chỉnh ở đầu tệp.
- Tay cầm vũ khí đang ở điểm hẹn thì được kéo lại đúng chỗ sau khi rối cúi lưng hay hạ hông (`Duet.grip`). Trước đây thân xoay kéo tay tụt hơn 100 px lúc chạm.
- Đòn bị đỡ thì xóa vệt cũ trước khi khựng hình, nếu không vệt đứng yên che chỗ chạm.
- Lúc khựng hình, `Puppet.hold` vẫn cho đổi dáng từng khung.
- Hướng trước và sau lấy theo `fTarget`. Lấy theo `fx` thì lúc xoay người tay chân bị lật chỗ.
- Vũ khí chúc xuống dưới sàn được tự xoay bớt (`aboveFloor`). Giữ dáng chạm thêm 3–5 khung, nếu không hai người bật ra ngay lúc đang khựng.

## Kết quả Bước 3 (giây 10–20 của Phá Cự Ly)

| Số đo, A / B | Cũ | Bước 2 | Bước 3 |
| --- | --- | --- | --- |
| Chân trụ trượt | 6,3 / 16,8% | 22,6 / 26,9% | 4,2 / 11,6% |
| Giật khớp mỗi giây | 0,2 / 2,01 | 0,76 / 3,15 | 0 / 0,11 |
| Đứng yên | 30,6 / 3,7% | 15,7 / 3,3% | 15 / 0,7% |

- `js/motion/blend.js`: nhấc chân bước thay cho kéo lê, gối và khuỷu đổi bên dần, thế thủ hạ thấp giữa các đòn. `js/motion/force.js`: hông đi trước tay, đòn nặng ghìm lấy đà lâu rồi bung nhanh. Cả hai chỉ chạy trong luồng câu đòn.
- Số trượt chân không tính các cú lướt có chủ ý như `knifeSlipIn`.
- 12 phim và kịch bản cũ cho cùng khớp xương và pixel mẫu như `9ff6514`. Kiểm thử và audit giống số nền.
- Cú đá bay thứ hai dùng `tornadoKick` giống cú đầu, vì `butterflyKick` lật thân trong một khung.
- Chưa thử dáng sắc nét kiểu Hồi quang.

## Kết quả Bước 1–2 (giây 10–20 của Phá Cự Ly)

| Số đo | Cũ | Câu đòn |
| --- | --- | --- |
| Đòn có mục tiêu | 0/5 | 10/10, đều ra đúng ý |
| Lệch điểm chạm | không đo được | tối đa 1 khung |
| Khựng và chậm | 0,2% | 7,7% |
| Đứng yên A / B | 30,6 / 3,7% | 15,7 / 3,3% |
| Chân trụ trượt A / B | 6,3 / 16,8% | **22,6 / 26,9%**, tệ hơn |
| Giật khớp A / B, mỗi giây | 0,2 / 2,01 | **0,76 / 3,15**, tệ hơn |
| Người cao, so với khung hình | 19,7% | 22,8% |

- Hai lần đo cùng đoạn ra cùng số. Kiểm thử và audit giống số nền.
- Chạy cả phim 60 giây: 31/31 đòn có mục tiêu. Chưa xem hình và chưa kiểm từng kết quả ngoài giây 10–20.
- Xuất đoạn thử: `python -I -X utf8 tools/film/phim.py films/pha_cu_ly_bang.txt --cau-don --khung 300-599 --mp4 out/ten.mp4`. Trong tệp TXT có thể ghi `Kiểu dựng: câu đòn`. Không bật thì bảng chạy như cũ.
- Còn thiếu: hai người đứng chờ khoảng nửa giây trước cú đá F180. Cú nghiêng người né đâm đang được thay bằng lùi né. Hàng F225 (B bật lùi) gộp vào cú đẩy côn.

## Phá Cự Ly giây 20–30 (F600–899), làm 13/12/2026

- Đã đặt điểm cả đoạn. 4/4 đòn đúng ý trong đoạn cắt, 31/31 khi chạy cả phim. Giây 10–20 giữ nguyên 10/10.
- Người bị đá "bay lùi" mà kịch bản ghi tiếp đất bằng chân thì nay bay rồi đáp bằng chân, không ngã nằm. Viết "ngã" hoặc "nằm" thì vẫn văng ngã như cũ.
- Trước khi ném ám khí, hai người tự giữ xa nhau (`Staging.GAP.throw`). Ném hai viên thì viên sau rời tay trễ một nhịp, bay ngang tầm đầu để phải cúi né.
- Đứng yên A / B: 22,6 / 13,5% còn khoảng 11 / 3%. Giật khớp khoảng 0,4 / 0,5 mỗi giây.
- Còn yếu: cú quét thấp trúng chân B chưa đủ lực, B còn trượt chân nhiều hơn A.

## Kiểu đánh liền mạch (13/12/2026, người dùng đã duyệt bản thử 5 giây)

- Người dùng chê Phá Cự Ly không mượt như video mẫu. Tạm dừng giây 30–40, thử kiểu mới.
- `js/motion/flow.js` chạy khi kịch bản JSON có `flow`: mỗi phần thân là một đường cong liên tục qua các mốc, chân tự bám sàn và bước theo, vũ khí tự gặp nhau ở điểm chạm. Không dùng động tác thư viện, không về thế thủ giữa các đòn.
- Phim thử: `films/thu_lien_mach.json`. Nhịp 100%, chỉ quay chậm ở cú quyết định, người to và nét đậm hơn, máy lia theo.
- Chưa nối với bảng phân cảnh tiếng Việt. Chuỗi đòn soạn tay trong `films/soan/*.py`, sinh ra JSON. Sửa file Python, không sửa JSON.
- Đang soạn lại Phá Cự Ly theo kiểu này. Giây 0–10: `films/soan/pha_cu_ly_1.py` → `films/pha_cu_ly_1.json`, bản 4, người dùng đã duyệt. Cuối đoạn A ở trái, B ở phải, cả hai trên không và va vũ khí.
- Bài học: A đứng đỡ một chỗ thì cả phim đơ, hai người phải cùng di chuyển. Không lặp đòn trong một đoạn. Khựng hình và quay chậm nhiều cũng gây đơ.
- Máy quay: người dùng chê bản 3 cắt 12 lần là loạn mắt, người quá to. Bản 4 dùng `flow.tall`: một máy liền, không cắt, không nghiêng, cỡ 0,66–0,86, đánh lên cao nhiều tầng. `cam` có `shot` vẫn còn trong engine nhưng chưa dùng cho phim nào.
- Dáng: `flow.softSpine` vẽ lưng cong, cổ dài 32 px, đầu bằng 84%. Dùng vì người dùng chê đầu dính lưng và rụt vào vai. Phim thử 5 giây chưa bật.
- Giây 10–20: `films/soan/pha_cu_ly_2.py` → `films/pha_cu_ly_2.json`, bản 8 (12,4 giây) người dùng đã duyệt. Bản 10 sửa ba cú nhảy yếu, chờ duyệt. Dáng đổi liên tục, hiếm khi về thế thủ, có nằm trượt, đạp từ dưới đất và phá thế hất B ra xa.
- Thư viện cú nhảy: `films/soan/nhay.py`. Không nhảy chỉ để di chuyển, cú nào cũng phải có lý do: tấn công (`vo` thấp và dài, `dap`, `goi`, `sao`), né (`dam`, `lonsau`), giữ cự ly (`lui`). `vang`, `banhxe` là bị đánh văng. Độ cao không đối xứng: vọt nhanh, treo ở đỉnh, rơi nhanh (hàm `doc`). Giây 0–10 chưa dùng.
- `flow.feel` tự cho nhún lấy đà khoảng 5 khung trước cú nhảy tự phát, tay và đầu trễ theo quán tính khi đang bay (tắt quanh điểm chạm).
- Tương tác hai người: `flow.rides` (cưỡi, hông dính theo khớp đối thủ), `flow.grips` (tay chân bám khớp hay vũ khí đối thủ, không tính là đòn). Phim thử `films/soan/thu_leo_nguoi.py`: luồn côn, đạp gối, khóa côn, cưỡi vai bổ dao, đạp bật ra. Chờ duyệt.
- Người dùng gửi bảng 30 kỹ thuật tương tác Đỏ và Xanh (13/12). Dùng làm kho chiêu cho giây 20–60, ưu tiên các chiêu hai người chạm nhau: khóa gậy, vật, kẹp cổ lộn, đu vai, trượt gạt ngã.
- Giây 21–31: `films/soan/pha_cu_ly_3.py` → `films/pha_cu_ly_3.json`, nối combo 5 → 2 → 4 và chiêu chống côn đá. Người dùng đã chốt đưa vào phim. `quay()` viết mốc theo chỗ hông thật, `grips` giữ tay Đỏ ở cổ tay Xanh. Đòn K.O. đều cho hụt.
- `films/soan/noi.py` ghép cả ba đoạn thành `films/pha_cu_ly_0_31.json` (một máy quay, không cắt). Đoạn 10–21 lấy từ giây .72, bỏ cú va giữa trời.
- Thư viện động tác hai người: `films/soan/thu_vien.py`, 37 chiêu gọi bằng tên, lật trái phải được. Danh sách chiêu đã có và còn thiếu theo các bảng hình: [THU_VIEN_DONG_TAC.md](../guides/THU_VIEN_DONG_TAC.md).
- Nguồn chiêu thêm (13/12): bảng 5 combo Đỏ và Xanh, "Bí tịch trường côn" 50 khung cho Xanh. Điểm chạm có thêm `low` để hạ từ cổ xuống ngực.
- Người dùng dặn 13/12: tập trung kịch bản mới, không cần kiểm tra ảnh hưởng tới phim cũ.
- `flow.tall.steady`: máy đi đúng đường đã làm mượt, không trễ theo lò xo, để người không lọt khỏi khung khi bị hất nhanh.
- Tính cách (người dùng chốt 13/12): A xanh lực lưỡng, đòn nặng, luôn muốn giữ cự ly, có thế phá áp sát và thoát khỏi tầm dao. B đỏ nhanh, có chiến thuật, áp sát đâm chém chỗ hiểm. B phóng ám khí phải rõ: lấy từ người, thao tác phóng, có cự ly, bất ngờ.
- Luật đòn (người dùng chốt 13/12): đá duỗi hết chân, giữ một nhịp rồi thu về. Đấm, đâm vươn cả người, thân đổ tới 25 độ trở lên, tay kia giật về hông đúng lúc chạm (tay sau trễ 0,045 giây nên đặt mốc `hB` sớm hơn). Đỡ bằng cả thân: chân sau chống, hai tay vươn ra hứng rồi thụng người. Chân dài 256, tay 180: khoảng cách hông tới bàn chân lúc chạm phải từ 88% trở lên. Cú đá đứng sinh từ `films/soan/da.py` (`thap`, `thang`, `ngang`, `cao`): nén gối sát ngực, bung 2–3 khung, hông đẩy tới trên chân trụ thẳng, co về. Người dùng chê đá bụng mà ngả sâu là giống ngã ngửa: đạp thẳng chỉ ngả khoảng 20 độ, đá cao mới ngả khoảng 55 độ.
- `flow.throws` (ám khí), `flow.plants` (ghim đầu côn hay bàn tay xuống sàn), `flow.bulk` (độ vạm vỡ), `flow.footSpeed`. Điểm chạm có thêm `short` (dừng ở mép thân) và `quiet` (ít tia). Tên hàm trong `js/` là toàn cục, đặt trùng thì hàm nạp sau đè mất.
- `flow.feel` (theo góp ý người dùng gửi 13/12, mới bật cho giây 10–20): tự lún hông và bụi khi đáp từ cao hơn 60, gập người chữ C khi dính đòn vào `pelvis` hay `neck`, hai chân cày lùi trên sàn khoảng 45 px kèm bụi, hai tay A bám chặt côn (trước đó tay sau lệch quá 6 px ở 313/638 bước, nay 0). Đỡ đòn trên đất tự xuống tấn: hông hạ, chân sau duỗi 93% trở lên, trượt lùi 30–40 px, bụi dưới gót, thân ngửa vài khung (`brace` của điểm chạm là số giây giữ tấn). Điểm chạm có `zoom` để máy nhích vào, đi kèm `freeze` 4–5 khung, chỉ dùng cho 3 cú đắt nhất.

## Số nền (đo 13/12/2026, trên `7dd084f`)

| Mục | Kết quả |
| --- | --- |
| Kiểm thử | 209/210, lỗi `FILM-02` (Combo Overdrive, người dùng đã cho hoãn) |
| Audit | Rừng tre 0, Lệch một nhịp 0, Combo Overdrive 1, Cuồng chiến kiếm 1 |
| Phá Cự Ly, thời lượng hàng | 120 hàng, hàng nào cũng 15 khung (0,5 giây) |
| Phá Cự Ly, dáng tĩnh theo phân cảnh | A (côn) 53%, B (dao) 12% |

## Kết quả kiểm Bước 0

- Chuyển 65 tệp, tách `main.js` thành `core/script.js`, `core/world.js`, `tests/audit.js` và `ui/main.js`.
- 12 phim và kịch bản cho cùng khớp xương ở mọi khung, cùng kết quả audit, cùng pixel ở 6 khung mẫu mỗi phim.
- Kiểm thử và audit ra đúng như số nền. Nhập BVH, gộp kho, luồng phim Python và xuất MP4 từ TXT, JSON đều chạy.

## Bảng tiến độ

| Bước | Nội dung | Trạng thái |
| --- | --- | --- |
| 0 | Sắp lại thư mục | Xong 13/12/2026 |
| 1 | Thước đo chuyển động | Xong 13/12/2026 |
| 2 | Câu đòn, thử 10 giây | Xong 13/12/2026 |
| 3 | Nối động tác và lực | Xong 13/12/2026 |
| 3b | Đối đòn | Xong 13/12/2026 |
| 3c | Điều khiển rối | Xong 13/12/2026, đã đặt điểm giây 10–30 |
| 4 | Mixamo trước, Kimodo sau, thử 5 động tác | Chưa làm |
| 5 | Cả phim Phá Cự Ly | Chưa làm |
- **Tiêu chí chung** (13/12): [TIEU_CHI_FLOW.md](../guides/TIEU_CHI_FLOW.md), chấm bằng `tools/film/cham_tieu_chi.py`. Người dùng chê ba đoạn không đồng đều: mọi đoạn phải chấm cùng bảng, thêm luật mới thì chấm lại cả đoạn cũ.
- **Mức chuẩn là giây 10–21**: người dùng nói 0–10 không bằng 10–21. Codex chấm ngược lại, nên không dùng điểm Codex để chọn hướng, chỉ dùng để tìm chỗ khó đọc.
- Giây 0–10 bản 6 (chờ duyệt): soạn lại từ đầu vì người dùng chê các cú nhảy không có mục đích. Đánh dưới đất, một cú nhảy tự phát (tránh quét chân), một lần bị quăng. Mỗi nhịp có mục đích ghi trong `pha_cu_ly_1.py`.
- `flow.feel` có thêm `turnEase` (côn sát sàn không lật bên) và `calm` (khớp không đổi vận tốc quá gắt). `tall.wide`: quãng cần khung rộng hơn.
- **Bối cảnh** (người dùng chốt 13/12): võ hiệp Kim Dung. Đỏ là phái Tinh Túc (đoản đao, độc), Xanh là phái Thiếu Lâm (trường côn). Kho chiêu theo phái: `films/soan/kho_bang_phai.json`, trang đọc [KHO_CHIEU_BANG_PHAI.md](../guides/KHO_CHIEU_BANG_PHAI.md) sinh bằng `trang_kho.py`. Ảnh nguồn của người dùng ở `anh/ThieuLam` và `anh/TinhTuc`.
- `js/render/sect.js`: màu và hiệu ứng phái (`flow.sect`, `cues.fx`, `flow.drain`), thẻ đấu mở màn (`flow.intro`). `flow.free`: tay sau rời côn.
- Cảnh mở đầu `pha_cu_ly_0` (6,5 giây, chờ duyệt): thẻ đấu, đếm 3-2-1, mỗi người ra một thế, "CHIẾN!", nối thẳng vào giây 0 của phim. Dựa theo nhịp phim mẫu.
- `noi.py` ghép mở đầu và ba đoạn thành `pha_cu_ly_0_31`. Năm chiêu phái nối nhau: `chieu_phai`.
- Thức đầu tiên dựng trọn: `tl_phuc_ma_8` Thái Sơn Áp Đỉnh (8,2 giây, người dùng đã duyệt).
- Thức 9 Tiềm Long Xuất Uyên `tl_phuc_ma_9` (6,7 giây, 9/9, chờ duyệt): cú quật trên không nhìn từ trên cao. Dự kiến kế tiếp: thức 6.
- **Góc 2.5D và đổi góc nhìn** (người dùng gợi ý 13/12 từ khung 8 bảng Thái Sơn Áp Đỉnh): `js/render/orbit.js`. `flow.depth={yaw,pitch}` nghiêng nhẹ cả phim, `flow.views` cho máy xoay liền ra chính diện rồi trở về, không cắt cảnh. Chỉ đổi cách chiếu hình, động tác vẫn tính ở mặt ngang. Người dùng chốt 13/12 chuyển cả hệ sang 2.5D: mọi phim có `flow` mặc định nghiêng nhẹ, ghi `flow.depth=false` để về 2D. Ám khí đã vẽ đúng trong góc này.

## Sửa bản 2.5D bị đơ, 13/12/2026

Người dùng chê bản 2.5D đầu của phim chính: "2D cảm giác mượt mà, lên 2.5D nó xấu", "đơ quá". Đã sửa, **chờ người dùng xem** `out/So-sanh-2D-va-25D.mp4` (trái 2D, phải 2.5D mới). Các sửa đổi dưới đây chưa commit.

| Khác biệt tìm thấy | Đã sửa |
|---|---|
| Cách vẽ 2.5D bỏ mất lưng cong, khớp bo, vệt tay chân, bóng mờ, dải vung, vạch tốc độ | Chiếu khớp ra màn hình rồi dùng lại cách vẽ 2D |
| Lúc quay chậm, người được nội suy còn máy thì không, nên sàn gạch nhích từng nấc | Nội suy cả máy quay |
| Máy bám đều, không có quán tính | Auto-Camera |

| Số đo | 2D | 2.5D cũ | 2.5D mới |
|---|---|---|---|
| Diện tích màu nhân vật | 3677 | 3334 | 3716 |
| Mức đổi giữa hai khung | 2,52 | 2,81 | 2,49 |
| Khung máy giật trên 5 px, phim chính | chưa đo | 131 | 45 |

- Bài kiểm thử 17/17 đạt. Thức 8, thức 9 và năm chiêu phái đạt 9/9, phim chính 6/9.
- Phim chính còn lỗi: đá ở 15,80 giây hở 26 px; vươn chưa hết ở 13,90, 15,80, 23,05 giây; giật khớp ở 11,60, 12,47, 18,80, 23,25, 23,38 giây; người ra mép khung một khung hình ở 24,9 giây.
- Video thức 8 và 9 trong `out/` xuất trước lần sửa này, cần xuất lại.

**Bản 3 theo spec phòng phim 1** (chưa commit, chờ người dùng xem `out/So-sanh-25D-ban-2-va-3b.mp4`, trái bản 2, phải bản 3): khựng tối đa 4 khung, zoom chỉ còn ở 14,68 và 23,98 giây, máy giật theo px đã duyệt, bóng chân đặt đúng dưới bàn chân (trước đây lệch vì chân vẽ ở độ sâu 24 còn bóng ở 42), vòng sáng nhỏ 20%, ron quanh chân nhạt 30%, đuôi vệt nhạt 25%. Động tác không đổi, tiêu chí vẫn 6/9, kiểm thử 17/17.

**Bản 4b theo spec phòng phim 2** (người dùng đã duyệt spec, chưa commit, chờ xem `out/So-sanh-25D-ban-3b-va-4b.mp4`): 8 mục đã vào engine, chi tiết ở [sổ lỗi](NHAT_KY_LOI.md). Phim chính đạt 8/14 theo bảng mới. Máy giật trên 5 px còn 1 khung. Kiểm thử 17/17.

**Bản 5** (chưa commit, chờ xem `out/So-sanh-25D-ban-4b-va-5.mp4`, trái 4b, phải 5): thế cầm côn, tay chống sàn lúc ngã và dậy, côn và đao vẽ lại. Phim dài thêm 1,1 giây do hai lần chống tay đứng dậy. Đạt 8/15 tiêu chí, không mục nào tệ hơn bản 4b. Giờ trong phim từ 13,2 giây trở đi lệch 0,5 giây, từ 17,9 giây trở đi lệch 1,1 giây so với các ghi chép cũ.

**Bản 6** (chưa commit, chờ xem `out/So-sanh-25D-ban-5-va-6.mp4`, trái 5, phải 6): người dùng khen Đỏ, chê Xanh nhiều động tác thừa và chạy sai. Đã thêm năm tư thế côn chuẩn, chu kỳ đi, chạy, lùi thủ, bỏ các vòng múa côn vô ích. Thủ cao và thủ thấp có trong bộ nhưng phim chưa dùng.

**Bản 7** (chưa commit, chờ xem `out/So-sanh-25D-ban-6-va-7.mp4`, trái 6, phải 7): côn 1,42 lần người, vắt côn chéo lưng lúc đi và chạy, thủ công tấn rộng, rút côn từ lưng quét thấp, nén lực, khựng theo loại đòn, Đỏ đỡ chữ X bằng hai đao. **Chưa làm:** tỷ lệ né 75, đỡ 20, trúng 5 vì phải soạn lại trận; Đỏ trượt lùi dài sau khi đỡ vì trái với đòn khóa côn liền sau đó.

**Bản 8** (chưa commit, chờ xem `out/So-sanh-25D-ban-7-va-8.mp4`): luật đỡ bằng côn, Xanh đứng thẳng, vắt côn sát lưng theo ảnh mẫu, nắm tay vẽ đè lên côn.

**Bản 9 đã bỏ** (người dùng chê tệ hơn bản 8). Mã và phim đã trả về bản 8. Chờ ảnh mẫu dáng chạy; hướng mới là Xanh giữ cự ly.

**Bản 10** (chưa commit, chờ xem `out/So-sanh-25D-ban-8-va-10b.mp4`): làm từ bản 8. Côn ép dọc thân lúc chạy; Đỏ lao vào, Xanh lùi giữ cự ly rồi đạp chặn.

**Việc kế tiếp:** người dùng xem bản 10, rồi sửa lướt hai chân (CT-03) và giật khớp. Hai việc này đổi động tác nên hỏi trước.
