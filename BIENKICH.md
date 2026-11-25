# BIENKICH.md — Sổ tay BIÊN KỊCH phim đối kháng stickman

Vai trò: người dùng đưa ý tưởng / kịch bản thô hoặc video tham khảo. Claude là **biên kịch + đạo diễn**:
- dựng trận đấu thành chuỗi **pha có ý đồ**;
- chỉ định **góc quay**, **chiêu đặc biệt**, **nghỉ giữa hiệp**;
- sinh nhịp bằng `tools/filmgen.py`;
- đo bằng test `FILM`;
- tự chụp ảnh kiểm tra trước khi giao.

Kỹ thuật engine chi tiết xem DAODIEN.md (§17 combat v2, §18 phim 60s, §19 nhịp duel).

---

## 1. Học từ video mẫu (đã phân tích)

| Video | Thể loại | Bài học chính |
|---|---|---|
| `Video/mau1.mp4` | kiếm + song luân, sân thượng | hiệu ứng vũ khí, vòm năng lượng khi khoá kiếm |
| `Video/videoplayback.mp4` (Sniper vs Boots) | súng làm gậy + giày | đánh sát người liên tục, đổi bên, gần như không khựng hình |
| `Video/mau3.mp4` (Boots vs Blades) | giày phản lực + luân ném | **chuẩn tham chiếu**: camera đổi điểm nhìn liên tục, văng xa → lao về, nhiều bối cảnh, hiệu ứng sắc gọn, **toàn thân ra chiêu** |

Số đo (tools/vidbeat.py — xem §6):
- khựng hình (hitstop) gần như 0: 97–98% frame có chuyển động;
- 0.6–1.1 pha/giây;
- mau3 có ~37 lần chuyển khung trong 56 s.

## 2. Năm nguyên tắc biên kịch

1. **Hành động thay lời thoại.** Xung đột lên cao trào ngay từ giây đầu. Mỗi cú đấm, mỗi cú né đều có mục đích (thăm dò → bị phản → phá thế → đảo chiều → kết liễu).
2. **Va chạm & hệ quả.**
   - Cú quyết định thì *cận cảnh lúc chạm*, có hiệu ứng nét cào + lõi chớp.
   - Ngay sau đó là *phản ứng vật lý rõ*: văng xa, đập tường / thân tre, nảy, trượt.
   - Không có cú nặng nào mà người bị đánh chỉ "giật nhẹ".
3. **Góc quay là đạo diễn.**
   - Không giữ một khung quá ~1.5 s.
   - Rộng: thấy không gian + khoảng cách khép lại.
   - Cận: chiêu đặc biệt, cú kết liễu.
   - Động: lia theo người bị văng, nghiêng theo hướng lực.
   - Cao: mở khu mới / nghỉ giữa hiệp.
4. **Nhịp căng – nhả.**
   - Chuỗi hành động dồn dập, rồi tới **nghỉ giữa hiệp** ngắn (~1 s gườm nhau, góc cao), rồi cao trào tiếp.
   - Không đánh đều đều 60 s, cũng không lấp thời gian bằng đứng chờ.
5. **Âm thanh cho mọi đòn**: gió vung, va chạm, đập đất, nổ chiêu. Engine tự phát theo đòn, biên kịch ghi chú chỗ cần nhấn (chiêu đặc biệt, cú cuối).

## 3. Động tác: kiểu KIẾM HIỆP, không phải karate

- **Toàn thân ra chiêu**:
  - thân đổ hẳn theo đòn, hông hạ;
  - chân sau duỗi thành đường chéo dài, tay kia vung ngược;
  - chạm xong người còn **trôi theo quán tính**.
  - Engine tự áp cho mọi đòn khi `pace:'duel'` (duel.js §7 `duelCommit`).
- **Dứt khoát**: ra đòn nhanh, hiệu ứng tắt sau 2–4 frame. Không có quầng sáng to bồng bềnh.
- **Bị đánh**: lộn trên không rồi đáp bằng chân (đòn thường); ngã, trượt rồi tự lăn dậy (đòn có `down`).
- **Di chuyển liên tục**:
  - lộn qua đầu đổi bên (`crossOver`);
  - lướt sát sàn (`slideIn`);
  - phụt lướt trên không (`airDash`);
  - đạp thân tre / tường (`wallJump`).

## 4. Bộ khối pha (tools/filmgen.py)

| Khối | Ý đồ | Khi nào dùng |
|---|---|---|
| `knock_rush(x, kick, meet, special)` | **văng xa → lộn lại → 2 người phụt lao vào nhau → đụng giữa đường** | xương sống của trận; 2–3 lần mỗi hồi |
| `launch_rush(x, special)` | hất tung → đuổi lên đá → người bị đá lộn lại, lao ngược về | tung hứng trên không |
| `air_clash(x, special)` | 2 đòn va nhau giữa không trung, văng 2 phía | cao trào giữa hồi |
| `dash_in(x, move)` | phụt lướt rồi đánh | mở pha từ xa |
| `combo3(x, end)` / `counter(y)` | jab–cross–hook (đỡ/đỡ/né) rồi phản đòn | nối mạch ngắn giữa các pha văng |
| `lowhigh(x)` / `slide(x)` / `swap(y)` | thấp-cao, lướt sát sàn, lộn qua đầu đổi bên | đổi nhịp, đổi phía camera |
| `cut(variant)` | **nghỉ giữa hiệp** ~0.9 s gườm nhau dưới góc cao (KHÔNG đổi bối cảnh) | giữa các hồi |

**Trường biên kịch trên từng nhịp:**

| Trường | Tác dụng |
|---|---|
| `special: true` | **chiêu đặc biệt**: dừng tập trung (chậm 0.3×, cận + nghiêng, nền tối, tia tập trung, hào quang hút vào), bung ra nổ + sóng xung kích. 1–2 lần mỗi hồi, dành cho cú quan trọng |
| `cam: 'wide' \| 'high' \| 'close' \| 'follow'`, `camFor` | chỉ định góc quay |
| `big: true` | khựng mạnh + sóng xung kích |
| `down: true` | ngã thật (không lộn lại) |
| `physics: 'anime'` | văng xa hơn (dùng cho cú văng, đừng dùng cả phim) |

## 4b. Camera và chuyển cảnh (bài học sau khi xem lại)

- **Cái cuốn là camera LUÂN PHIÊN góc quay**, không phải chuyển cảnh.
- Engine tự xoay 7 cảnh (duel.js `SHOTS`), mỗi cảnh ~1 s:
  - cận người ra đòn;
  - trung cảnh 2 người;
  - cận người chịu đòn;
  - góc thấp nhìn lên;
  - camera hạ dần;
  - góc cao nhìn xuống;
  - camera nâng dần.
- Có vật bay thì camera bám theo nó. Cú văng / chiêu đặc biệt được ưu tiên.
- **Chuyển cảnh** (`sceneCut`, hoặc `exit` + `chase` qua bụi tre trung gian + đẩy khung):
  - chỉ dùng khi **câu chuyện có lý do** (rượt đuổi xuyên rừng, rơi khỏi vách, đổi ngày → đêm có ý nghĩa);
  - tối đa 1–2 lần mỗi phim.
  - Gắn máy móc vào mỗi hồi thì "lãng", phân tâm, chuyển lung tung (người dùng đã góp ý).
- `open: true` = không tường, rừng vô tận (dời gốc thế giới, tre quấn vòng). Văng xa thì dùng vật lý cinematic; anime chỉ cho chiêu đặc biệt (anime + không tường → bay quá xa, mất nhịp).

## 4c. QUY TRÌNH NHANH (mặc định từ 2026-11-25) — kịch bản mới → phát ngay, ít token
1. **LỌC** kịch bản khách theo `HUONGDAN_KICHBAN.md` §2 (dịch lời → đòn, chỉnh cho chắc diễn, thứ chưa làm được) + công thức trong `films/_mau.py`. Ý nào engine không làm chắc → đổi sang thứ tương đương, ghi lại để báo khách.
2. Chép `films/_mau.py` → `films/<ten>.py`, viết `ACTS` bằng công thức có sẵn.
3. `python -I -X utf8 tools/phim.py films/<ten>.py` → tự sinh vào js/scripts.js, bác sĩ phim chữa lỗi, canh độ dài (K.O. + 3s thở dốc), in **1 dòng** tóm tắt, mở Edge phát luôn (~5–30s).
4. Không chạy cả bộ test trừ khi đã sửa engine.

## 5. Quy trình viết 1 phim

1. Đọc kịch bản người dùng, chia **6 hồi × ~10 s**. Mỗi hồi chốt 1 khu bối cảnh (ngày / hoàng hôn / sương / đêm) và 1–2 chiêu đặc biệt.
2. Mỗi hồi: mở bằng `cut` (trừ hồi 1), rồi 2–3 khối văng (`knock_rush` / `launch_rush` / `air_clash`) xen 1–2 khối áp sát ngắn. Các pha vật/quăng theo kịch bản đặt giữa.
3. Hồi cuối: lùi lấy khoảng → khựng 1 nhịp → **cùng lao vào nhau** (`special`, `big`, `down`) → slow-mo → đóng băng.
4. `python -I -X utf8 tools/filmgen.py 56 56` rồi `python -I -X utf8 tools/test_combat.py FILM`. Đạt khi:
   - đủ mọi nhịp;
   - VIDEO ≈ 60 ± 3 s;
   - giật < 60 px/frame;
   - khoảng lặng dài nhất < ~4 s;
   - đòn ra đúng ý đồ (né / đỡ / trúng).
5. Chụp lưới ảnh các cú chính (`shots_script.py`) để tự xem camera + hiệu ứng trước khi báo.

**Bẫy đã gặp:**
- `slowmo.duration` là thời gian MÔ PHỎNG (video = duration / scale).
- Đòn sau `crossOver` phải chờ `land`.
- Quăng / nắm chỉ khi đối thủ chạm đất.
- Người đang bị quăng không tính là đã "đứng dậy".
- Hồ sơ anime cho cả phim làm người văng mãi, mất nhịp.

## 6. Thêm video tham khảo

- Bỏ vào `Video/` rồi nhắn "phân tích video …".
- Claude chạy `tools/vidbeat.py`: ra lưới khung hình (tổng quan + dày 4 khung/s) và số đo nhịp (khựng, pha/giây, chuyển khung).
- Sau đó cập nhật §1–§3 sổ tay này.
- Muốn học **động tác** (tư thế từng frame) thì dùng pipeline mocap từ video (HUONGDAN_MOCAP.md, `tools/roto`): chọn đoạn sạch, nhân vật tô màu đặc, góc ngang.
- Ưu tiên kéo thêm: tay không / võ thuật, có vật lộn, có nhiều bối cảnh.

## 7. Bài học từ góp ý khách (bản 60 s "nhức đầu")

**Camera & dựng**
- Khoá trung / rộng cho các pha trao đổi chiêu thường; mỗi cảnh 3–4 s, không zoom ra vào liên tục.
- Zoom mạnh, tối nền, rung chỉ dành cho **2–3 cú chốt** (`special`).
- **Không tre tiền cảnh** (hiệu ứng hàng rào gây mỏi mắt, che đòn): duel chỉ để 2 thân mờ sát mép.
- Tiêu đề chỉ hiện 2.5 s đầu (`titleFor`).
- **3 giây đầu là hook**: va chạm mạnh ngay giữa khung. Không mở bằng cảnh chạy ra khỏi khung.
- **Nhạc nền** `music: { bpm, acts: [{t, lvl}] }`: taiko + bass + hi-hat, lead ở cao trào. Đòn nặng có bass đập (`boom`).

**Biên kịch**
- **3 hồi**:
  - thăm dò;
  - một bên ÁP ĐẢO, bên kia gần thua (loạng choạng: `cmu_hit_stagger` / `cmu_hit_stumble`);
  - lật kèo `overdrive` (tối viền + speed lines + ra đòn nhanh), rồi cú chốt `special+big+down`, rồi `chase` tới, rồi `ko` (chữ K.O., người thua nằm luôn, người thắng tạo dáng).
- **1–2 khoảng lặng** (`standoff`): lùi ra gồng thế dưới cảnh rộng ~1.5 s rồi mới bùng nổ.
- **Cá tính riêng**:
  - Đỏ `brawler`: tấn rộng, tay buông lỏng khiêu khích, đòn nặng, húc, quăng.
  - Xanh `kungfu`: trọng tâm thấp, đổ người tới, né, lộn, lướt, đá.
- **TRÁNH chuỗi túm – giật – ôm cổ – gối** trong phim duel: tách thân đẩy ra, engine áp sát lại liên tục, nên 2 người đứng nhích tới lui, giật. Dùng đòn nặng rõ ràng rồi quăng (quăng tự nắm).

**Thế đánh & va chạm** (engine tự làm khi `pace:'duel'`)
- **Lấy đà**: vặn hông, kéo tay/chân về sau trước khi bung. **Dư lực** sau va chạm.
- **Đỡ đòn**: tia sáng hất về sau theo hướng đòn (không vòng khiên, không cục nổ to); trượt lùi, gối khuỵu, nước bắn sau gót. **Vỡ thủ** sau 3 lần đỡ liên tiếp.
- **Đòn nặng**: khựng 3–4 frame + **impact frame** (âm bản 1 frame). Đòn nặng thì **ngã thật**; đòn vừa thì lộn lại đáp chân.
- **Môi trường**:
  - văng mạnh lao qua thân trúc thì **gãy** (thân trên đổ, lá tung);
  - ngã nặng thì **cột nước**;
  - `stalkJump`: đạp thân trúc bật lại đánh trên không.

## 8. Động tác kiểu hoạt hình 2D (bài học góp ý lần 2)

Biên độ như người thật lên hình sẽ cứng và nhẹ hều, nên phải **cường điệu**. Engine tự làm khi `pace:'duel'`:

- **Cự ly / bóng đen**:
  - Thân 2 người luôn giữ khe ≥ ~70 px (`separateV2` duel), đòn ra đúng tầm duỗi tay/chân.
  - Test FILM đo khe giữa 2 thân ở mỗi cú trúng: "dính" (< 20 px) tối đa 15%. Va chạm khi cả 2 cùng bay là cố ý nên không tính.
- **Ra đòn**:
  - Lấy đà cực đại (vai xoay sâu, khuỷu kéo tít ra sau; đá thì thân ngả hẳn về sau).
  - **Smear frame**: tay/chân vẽ dài tới ~1.9 lần ở frame nhanh nhất + vệt cung.
  - Dư lực: nắm đấm đi xuyên qua, vai đổ theo.
- **Đỡ**: hạ trọng tâm, chùng gối sâu, chân sau lùi làm trụ, thân nghiêng. **Gạt** (`parry`) hất tay người đánh bật lên, lộ sơ hở.
- **Trúng**:
  - Bụng: gập chữ C.
  - Mặt: đầu giật trước, thân bị kéo theo trễ 1–2 frame. Đây chính là chỗ tách "đánh" với "đẩy".

## 8b. Độ dài phim
- Được lệch **±10s** (lý tưởng ±5s) so với độ dài yêu cầu. Viết đủ pha cho câu chuyện trước, KHÔNG cắt pha hay chỉ để vừa khít giây. Mỗi đòn quăng / ngã thật tốn ~2–2.5s (người bị quật đứng dậy) — tính vào khi ước lượng.

## 9. Cao trào và cú kết (bài học góp ý lần 3 — phim 1)
- **Gồng là phải nổ**: mọi nhịp `special` (gồng / focus) PHẢI TRÚNG và có hậu quả lớn ngay (văng gãy trúc, nước nổ). Không bao giờ để chiêu đặc biệt bị né → hụt hẫng. Bác sĩ phim cũng không đổi `special` thành pha né.
  Cách chắc trúng: để ĐỐI THỦ lao vào rồi mình gồng đấm trả (`B(b,'airDash')` → `B(a,'chargedPunch', after='near', near=300)`).
- **Leo thang theo hồi**: hồi 1 dưới đất (combo, đỡ, gạt) → hồi 2 lên trời (hất tung, đạp trúc, va nhau giữa không) → hồi 3 khoảng lặng rồi nổi giận → hồi 4 tăng tốc + cú kết. Đòn giây 50 phải KHÁC đòn giây 10.
- **Khoảng lặng: tối đa 1 lần**, phải căng (tấn thấp, gườm nhau — `standoff`), không đứng thủ quyền anh chờ lượt. Bỏ hẳn `cut()` giữa các hồi.
  Khoảng lặng NGẮN (~0.6 s gườm nhau tại chỗ, không bật lùi + chạy lại — tốn ~3 s chết). Dành thời gian đó cho người thắng THỞ DỐC ≥ 2.5 s sau K.O. (kết không chóng vánh).
- Cú kết đừng nhồi hiệu ứng: ~150 hạt + đóng băng 4 khung là đủ; nhiều hơn → khựng/lag khi xem.
- **Công thức 10 s cuối** (khối HỒI 4 của F1):
  1. `knock_rush` → `B(b,'idle', after='up')` (chờ người kia ĐỨNG DẬY hẳn — đánh người đang nằm = hụt)
  2. `overdrive` `speed=1.5, for=12` (chiêu `special` không bị tăng tốc → không giật)
  3. jab (snap=False) → `chargedPunch react='launchUp' big down special force` → hất lên ~1000px (engine kẹp lực cú chốt: luôn bay, không bay mất)
  4. `airJump chase=True time=0.6 gap=60` (bật cao hơn bình thường) → `airThrow after=0.75` (tầm chộp rộng khi đích là koLoser)
  5. chạm nước: `finaleSplash` tự chạy (cột nước dựng đứng ~1.3 s + impact frame 6 khung + camera khung rộng) → `ko after='land'` → người thắng tự THỞ DỐC (koPant), người thua nằm luôn.
- **Bẫy đã gặp**: `slideIn` đi CỐ ĐỊNH 250px → đứng gần mà lướt là xuyên qua đối thủ, quay ngược mặt, mọi đòn sau hụt. Uppercut tầm ngắn + luật tách thân 70px → hụt; cú chốt dùng đòn có lao người (chargedPunch). `gap=` trên nhịp đánh = tầm áp sát riêng.
