# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), việc cần làm ở [PLAN_CHUYEN_DONG.md](../PLAN_CHUYEN_DONG.md).

**Cập nhật:** 13/12/2026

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

## Tạm nghỉ 13/12/2026, việc mở đầu lần sau

- **Phim chính bản 2.5D bị chê, chưa chấp nhận được.** Người dùng: "2D cảm giác mượt mà, lên 2.5D nó xấu", đoán là do chuyển sang mà chưa điều chỉnh. Bản 2D `out/Pha-Cu-Ly-mo-dau-31s.mp4` là mốc so sánh. Thức 8 bản 2.5D thì người dùng khen hay. Thức 9 chưa có nhận xét riêng.
- Mặc định trong mã vẫn là 2.5D. Muốn về 2D cho một phim: ghi `flow.depth=false`.
- Khác biệt đã biết giữa hai cách vẽ, cần kiểm tra trước (chưa xác nhận cái nào là nguyên nhân): `Orbit.draw` không vẽ bóng mờ (`drawGhosts`), vệt tay chân (`drawLimbTrails`), dải vung (`drawSmears`) và vạch tốc độ (`drawSpeedLines`); tay chân vẽ từng khúc có viền tối thay cho nét liền bo khớp; hai vai, hai hông tách theo độ sâu cố định; sàn kẻ ô trượt theo máy.
- Codex chỉ soi khung tĩnh nên không bắt được lỗi về độ mượt. Phải so video 2D và 2.5D cùng đoạn, ngắn, rồi mới xuất cả phim.
- Sau đó mới tới: xoay máy ở đòn đắt nhất của phim chính, các chỗ chưa đạt tiêu chí (6/9), thức 6 Phong Quyển Tàn Vân.
