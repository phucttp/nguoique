# DAODIEN.md: Sổ tay đạo diễn (Claude viết kịch bản chi tiết)

**Vai trò:** người dùng nêu ý tưởng / yêu cầu → **Claude là đạo diễn**: viết kịch bản **timeline chi tiết**
(từng sự kiện: thời điểm, nhân vật, chiêu, vị trí, phản ứng, hitstop) → thêm vào `js/scripts.js` →
tự kiểm tra bằng ảnh chụp → báo người dùng. Người dùng chỉ việc F5 và bấm nút trong mục **"Kịch bản Claude viết"**.
(Đạo diễn tự động `js/director.js` vẫn còn nhưng **không dùng** để sản xuất: chất lượng không đủ.)

---

## 1. Quy trình mỗi lần nhận yêu cầu

1. Đọc yêu cầu → chốt: độ dài (mặc định 15–25s), nhân vật, vũ khí, cảnh, các "điểm nhấn" người dùng muốn.
2. Viết **dàn ý nhịp** (beat sheet) 6–12 pha theo §8 → rồi mới tính số.
3. Tính từng sự kiện theo bảng §3–§6. **Ghi vị trí x của từng nhân vật sau mỗi pha** (bảng nháp) để không lệch khoảng cách.
4. Thêm vào `js/scripts.js`: `SCRIPTS['Tên ngắn'] = { title, subtitle, duration, actors, events }`.
5. Kiểm tra (§10): nạp không lỗi → chụp lưới ảnh tại các thời điểm va chạm → sửa đến khi đúng.
6. Báo người dùng: tên nút, độ dài, tóm tắt các pha, điểm còn hạn chế.

## 2. Toạ độ & kích thước

- Canvas 1080×1920, **mặt sàn y = 1400**. x trái → phải. Camera **tự bám & lùi** (zoom tới 0.55) nên x có thể từ ~-300 đến ~1380,
  nhưng **khung đẹp nhất: 140 ≤ x ≤ 940**. Hai nhân vật xa nhau > 900 thì camera lùi nhiều → người nhỏ.
- Nhân vật cao ~480 (đầu r=50, thân 150, chân 256). Kiếm dài 185. Tầm với tay 180.
- `facing` tự quay về đối thủ gần nhất (trừ chiêu `lockFacing`: launch, finisher, hang, mocap).
- Hướng `dir` = +1 nếu đối thủ ở bên phải, -1 nếu bên trái. Mọi `dx` dưới đây tính **theo hướng đối thủ**.

## 3. Action cơ bản

| action | thời lượng mặc định | ghi chú |
|---|---|---|
| `idle` | — | huỷ mọi action, về thủ thế |
| `dash` | 0.3 (dùng 0.22–0.35) | `to:[x,1400]` bắt buộc nên ghi. easeOutExpo: tới ~80% quãng ở 35% thời lượng |
| `jump` | 0.7 | `to:[x,y]`, `height` (mặc định 240). Rời đất ở 18%, chạm đất ở 82% |
| `slash` | 0.3 | **va chạm ở 50%** (= t+0.15). Không có hitstop riêng (trừ khi ghi hitstop/shake) |
| `block` | 0.35 (nên ghi 0.3) | **toé lửa/khựng ở 28% thời lượng** (0.3 → t+0.084). Mặc định hitstop 3, shake 14 |
| `knockback` | 0.45 | va chạm **ngay lúc bắt đầu**, `to:[x,1400]`. Mặc định hitstop 5, shake 26 |

## 4. Thư viện chiêu (`js/moves.js`)

`hit` = giây tính từ lúc bắt đầu chiêu tới khoảnh khắc va chạm. `dx` = quãng tự lướt (về phía đối thủ).
`gap` = **khoảng cách 2 người lúc bắt đầu chiêu** để đòn chạm đúng.

| action | dur | hit (s) | dx | gap | impact mặc định | ghi chú |
|---|---|---|---|---|---|---|
| `uppercut` | 0.55 | 0.231 | 60 | 255 | hs3 sh14 | chém hất, nhún nhảy nhẹ |
| `flipSlash` | 0.90 | 0.612 | 150 | 330 | hs4 sh18 | lộn 360° trên không rồi chém xuống, cao 300 |
| `overhead` | 0.75 | 0.375 | 80 | 290 | hs5 sh26 | bổ kiếm đập đất: nứt sàn, mảnh vỡ |
| `thrust` | 0.50 | 0.225 | 170 | 400 | hs3 sh16 | đâm thẳng lướt tới |
| `spinSlash` | 0.65 | 0.403 | 120 | 330 | hs3 sh14 | xoay người 360° |
| `flyingKick` | 0.62 | 0.279 | 260 | 430 | hs4 sh18 | đá bay |
| `heroLanding` | 1.00 | 0.50 | 80 | — | hs3 sh22 | nhảy cao rồi đáp 3 điểm (đập sàn) |
| `victory` | 1.00 | — | 0 | — | — | tư thế thắng, **giữ nguyên** tới hết video |
| `throwChakram` | 1.10 | 0.632 | 0 | 500–850 | (0) | ném luân boomerang. `dist` = gap − 40. Có va chạm chỉ khi ghi `hitstop/shake` |
| `spinGuard` | 0.60 | 0.18 | 0 | — | hs3 sh12 | khiên luân (thân trên): đỡ, bắt đầu t = hit_đối_thủ − 0.18 |
| `doublePunch` | 0.62 | 0.372 | 90 | 300 | hs4 sh18 | đấm đôi (cú 1 nhẹ ở 0.186) |
| `hang` | 1.80 | — | (tới mép) | — | — | `prop:"tank"`: lướt tới, bật lên bám mép 0.5–1.53s, buông xuống ở 1.8 |
| `launch` | 1.00 | 0 | −380 | — | hs6 sh30 | bị văng + xoay + **nằm gục** (giữ nằm tới khi có action khác/`getup`) |
| `getup` | 0.80 | — | 0 | — | — | đứng dậy từ nằm |
| `clashLock` | 1.50 | 0.15 | 0 | **440** | hs4 sh18 | 2 bên **cùng t**, cách nhau đúng ~440: vòm + tia sét |
| `finisher` | 1.40 | 0.868 | 260 | 420 | hs10 sh42 | tụ lực 0.1–0.52, lao tới, nổ trắng màn hình |

Chiêu "luân" (`throwChakram`, `spinGuard`, `doublePunch`) dành cho nhân vật `weapon:"chakram"`; chiêu kiếm cho `sword`.

### 4b. Tay không, đòn nhẹ (ghép chuỗi nhanh) + phòng thủ + đòn đặc biệt

| action | dur | hit (s) | dx | gap | ghi chú |
|---|---|---|---|---|---|
| `jab` | 0.24 | 0.084 | 0 | 220 | đấm thẳng tay trước (hs1 sh6) |
| `cross` | 0.30 | 0.12 | 0 | 240 | đấm thẳng tay sau (hs2 sh10) |
| `hook` | 0.34 | 0.17 | 0 | 200 | móc ngang |
| `elbow` | 0.30 | 0.135 | 40 | 170 | cùi chỏ |
| `knee` | 0.36 | 0.162 | 50 | 160 | lên gối (điểm va chạm = đầu gối) |
| `lowKick` | 0.34 | 0.153 | 0 | 220 | đá thấp |
| `sideKick` | 0.45 | 0.225 | 0 | 250 | đạp ngang |
| `roundKick` | 0.50 | 0.275 | 0 | 210 | đá vòng cầu cao |
| `kickCombo` | 1.30 | 0.156 / 0.52 / **0.975** | 120 | 230 | 3 cú (2 cú nhẹ + cú chính) |
| `throwDown` | 1.00 | **0.55** (đập sàn sau lưng) | 0 | ≤130 | vật qua vai: nạn nhân `thrown` t = T+0.05, `to` = x_kẻvật − dir·230 |
| `throwShuriken` | 0.70 | ~0.63 (bay 0.16s, bám mục tiêu) | 0 | bất kỳ | 3 phi tiêu, cú chính hs10 sh40 |
| `flipKick` | 0.80 | 0.48 | 0 | 230 | chống tay lộn ngược, đá chân trên không |
| `flyingKnee` | 0.60 | 0.288 | 60 | 200 | bật nhảy lên gối (cao 140) |
| `sprint` | 0.45 | — | 300 / `to` | — | chạy khom nước rút (giày phụt lửa) |
| `walk` | dist/260 | — | `to` | — | đi bộ thả lỏng, tay vung tự nhiên (intro, dạo quanh) |
| `frontKick` | 0.42 | 0.21 | 0 | 230 | đá thẳng / đạp trước |
| `sweep` | 0.60 | 0.30 | 0 | 220 | quét chân / quét kiếm thấp (xoay người) |
| `diagThrust` | 0.50 | 0.225 | 150 | 380 | đâm xiên lên (kiếm) |
| `wideSwing` | 0.60 | 0.33 | 90 | 280 | vung kiếm rộng |
| `roll` | 0.60 | — | 220 | — | lộn người né / lăn đất (về trước) |
| `backflip` | 0.80 | — | −200 | — | lộn sau (né lùi trên không) |
| `slideLow` | 0.60 | — | 280 | — | trượt thấp sát đất (luồn dưới đòn) |
| `dive` | 0.75 | — | 340 | — | bay người (lao ngang trên không) |
| `skidStop` | 0.70 | — | 300 | — | lao tới phanh trượt dừng đột ngột |
| `highBlock` / `lowBlock` / `retreatBlock` | 0.35/0.40/0.50 | +0.1 / +0.11 / +0.11 | 0/0/−130 | — | đỡ trên cao (thân trên) / đỡ thấp / vừa lùi vừa đỡ |
| `hitBody` | 0.65 | — | −60 | — | trúng đòn gập người ôm bụng |
| `victoryJump` / `swordSalute` | 1.0 / 1.2 | — | 0 | — | ăn mừng (giữ tư thế thắng) |
| `run` / `sneak` | dist/720 · dist/180 | — | `to` | — | chạy (đổ người, tay vung mạnh) · đi rón rén |
| `pose` | `duration` | — | 0 | — | giữ 1 tư thế tĩnh: `"pose": "sit"`. `"hold": true` = giữ tới action kế |

Tư thế tĩnh cho `pose`: `standRelax standAlert standLean standCrouch standGuard sit kneel kneelDefeat chestHold handPlant standOver`
(và `crouch tuck lying victory lock hit`). Xem tất cả: nút **▶ Thư viện tư thế**.
| **Phòng thủ** | | | | | |
| `block` | 0.3 | +0.084 | **lùi 28** | — | thêm `push:0` để không lùi |
| `parry` | 0.30 | +0.09 | 0 | — | gạt (thân trên), tia lửa ở tay: t = H − 0.09 |
| `slip` | 0.36 | thấp nhất +0.11 | 0 | — | ngả người ra sau né: t = H − 0.11 |
| `duck` | 0.45 | thấp nhất +0.09 | 0 | — | cúi né: t = H − 0.09 |
| `backstep` | 0.40 | — | −150 | — | né lùi: t = H − 0.15 |
| **Phản ứng** | | | | | |
| `stagger` | 0.35 | — | −50 | — | trúng đòn nhẹ, choáng lùi |
| `thrown` | 0.72 | chạm đất +0.504 | `to` | — | bị quăng qua vai → nằm |
| `launchUp` | 1.60 | đỉnh +0.76 | −120 | — | bị hất tung cao 520 → nằm |
| **Di chuyển** | | | | | |
| `step` | ~dist/420 | — | `to` | — | **bước chân thật** (2 chân luân phiên). Dùng thay `dash` cho quãng ngắn |

**Đòn hụt:** ghi `hitstop:0, shake:0` cho kẻ tấn công thì không nổ va chạm (chỉ còn tiếng vung).

## 4c. Nhịp đánh học từ video (BẮT BUỘC áp dụng)

1. **Chuỗi đòn nhanh**: khi áp sát, 3–5 đòn liên tiếp, **0.25–0.35s/lần chạm**, mỗi lần chạm có phản ứng khác nhau
   (đỡ → gạt → ngả né → trúng). Không đánh 1 nhát rồi đứng chờ.
2. **Bên đỡ luôn động**: đỡ bị dội lùi, xen `parry`/`slip`/`duck`, đỡ xong phản 1 đòn (thường bị gạt lại).
3. **Không đứng im**: giữa các chuỗi dùng `step` (dò khoảng), `backstep`, hoặc bật qua đầu đổi phía (`jump` sang bên kia).
4. **Đổi độ cao**: xen đòn thấp (`lowKick`), cao (`roundKick`), trên không (`flyingKick`, nhảy), dưới đất (`overhead` đập sàn).
5. **Đổi phía & vị trí**: 1–2 lần đổi phía mỗi 10s; dùng bối cảnh (đá văng vào tháp nước, đứng trên cục nóng).
6. **Nhịp lớn**: chuỗi dồn (1–2s) → thở bằng bước chân (0.4–0.8s) → chuỗi khác; cao trào bằng `clashLock`/knockdown.
7. Mỗi chuỗi kết bằng **1 cú nặng** (hitstop 3–6) để người xem "cảm" được lực.

## 5. Phản ứng & công thức canh giờ

Gọi `T` = lúc kẻ tấn công bắt đầu chiêu, `H = T + hit` (bảng §4; `slash`: T+0.15).

| kết quả | sự kiện của người bị đánh | sửa sự kiện của kẻ tấn công |
|---|---|---|
| **đỡ (kiếm)** | `block` t = H − 0.084, duration 0.3 (hitstop 3, shake 14) | thêm `hitstop:0, shake:6` (chiêu thư viện) |
| **đỡ (luân)** | `spinGuard` t = H − 0.18 | thêm `hitstop:0, shake:6` |
| **trúng** | `knockback` t = H, `to:[x+dir·200, 1400]`, duration 0.45, **hitstop 0 shake 0** nếu chiêu có impact riêng | — (`slash` không có impact → để knockback mặc định hs5) |
| **văng gục** | `launch` t = H, `to:[x+dir·380, 1400]`, **hitstop 0** | — |
| **né (nhảy)** | `jump` t = H − 0.26, duration 0.7, height 280–320, `to:[x+dir·110,1400]` | thêm `hitstop:0, shake:6` |
| **hụt** | (không có) | thêm `hitstop:0, shake:6` |
| **luân ném trúng** | `knockback`/`launch` t = H (H = T+0.632), hitstop 0 | `throwChakram` thêm `hitstop:4, shake:18` |

**Quy tắc hitstop:** mỗi cú va chạm chỉ **một** bên mang hitstop, nếu không hình sẽ khựng 2 lần.
Hitstop dừng **đồng hồ kịch bản**: mọi `t` vẫn viết theo kịch bản, video sẽ dài hơn tổng số frame khựng.

**Không chồng chéo:** một nhân vật không bắt đầu action toàn thân mới khi action cũ chưa xong
(trừ khi cố ý cắt: `knockback`/`launch` cắt mọi thứ). `block`, `slash`, `spinGuard` là thân trên: chồng lên `dash`/`jump` được.

**Cập nhật vị trí sau mỗi pha:** kẻ tấn công x += dx·dir; người bị knockback/launch x = `to`.
`dash`/`jump` đặt x = `to`.

## 6. Chướng ngại (bối cảnh sân thượng)

| tên | x | mặt trên y | dùng |
|---|---|---|---|
| `tank` | 20–230 | 580 (rất cao) | `hang` (bám mép); đứng trên: `jump to:"tank"` height ≥ 900 (bay bằng giày) |
| `ac` | 850–1010 | 1240 | `jump to:"ac"` height 200–260, duration 0.8 → đứng trên cục nóng |
| `crates` | −300..−110 | 1170 | ngoài khung trái, chỉ thấy khi camera lùi |

Đang đứng trên chướng ngại muốn xuống: `jump to:[x, 1400]` (x cách mép ≥ 150).
Đứng trên cao vẫn đánh được, nhưng `dash` sẽ chạy ngang **ở độ cao đó**: xuống đất trước khi lướt.
Va chạm mạnh gần chướng ngại → nó rung, lá rụng (tự động).

## 7. Mocap từ video (dùng có chọn lọc)

`{ "t":…, "actor":"blue", "action":"mocap", "src":"blue", "from":20.4, "to":21.1, "travel":0.6, "hits":[0.45] }`
- `src`: track video (`blue` = phong cách kiếm, `orange` = luân). `from/to`: giây trong `Video/mau1.mp4`.
- `hits`: giây (tính trong đoạn) xảy ra va chạm → nổ + hitstop (mặc định hs3 sh14).
- Đoạn mocap **không tự canh khoảng cách**: phải xem video để đặt người bị đánh đúng chỗ.
- **Chỉ dùng đoạn đã soi đạt** (xem `tools/roto` + ảnh so sánh). Đoạn bị hiệu ứng che (≈30s) không dùng.
- Danh mục đoạn tự cắt: `MOCAP.clips` (kind attack/move/air/idle/motion, `hit`, `gap` ×travel). Nên kiểm tra lại bằng mắt.

## 8. Nhịp cho YouTube Shorts

- **0–1.5s: móc câu**: hành động ngay (ném luân, lao vào, nhảy lên chướng ngại). Không đứng gườm quá 0.6s.
- **Leo thang**: 3–5 pha qua lại, mỗi pha 0.8–1.5s; xen combo dồn dập (nghỉ 0.03–0.12s) với khoảng thở (0.3–0.6s).
- **Đảo chiều**: bên đang thắng bị phản công (launch → getup) tạo căng thẳng.
- **Cao trào ~55–70%**: `clashLock` hoặc tương tác bối cảnh (hang, đứng trên cao).
- **Kết liễu ~80–90%**: `finisher` + `launch` → `victory` (giữ ≥ 1.2s cuối).
- Độ dài 15–25s. Mỗi pha nên có 1 điểm nhấn hình ảnh khác nhau (đừng lặp cùng chiêu 2 lần liền).
- Dùng camera: hai bên cách xa → camera lùi (toàn cảnh); áp sát → camera gần (cận chiến).

## 9. Mẫu khung kịch bản

```js
SCRIPTS['Tên'] = {
  title: 'TIÊU ĐỀ', subtitle: 'phụ đề', duration: 16.5,
  actors: [
    { id: 'blue', color: '#00d2ff', x: 360, y: 1400, weapon: 'sword', boots: true },
    { id: 'orange', color: '#ff6b00', x: 760, y: 1400, weapon: 'chakram' },
  ],
  events: [ /* sắp theo t; mỗi dòng 1 sự kiện; ghi chú pha bằng // */ ],
};
```
`duration` = thời điểm kết thúc sự kiện cuối + 1.0–1.5s.
`tempo` (mặc định 1): < 1 = chậm lại đều cả trận (vd 0.85 → dài thêm ~18%). Viết `t`/`duration` theo tempo 1 rồi đặt tempo.
Tay tự động (lớp tay phụ): đá → dang tay giữ thăng bằng, bay/ngã → dang/quăng tay, nghỉ → gập duỗi nhịp nhàng. Chiêu tự điều khiển tay đặt `handsBusy: true`.

## 10. Kiểm tra trước khi giao (bắt buộc)

1. Nạp: `msedge --headless=new --dump-dom "file:///…/index.html#script=Tên"` → dòng `status` phải "✓ Đã nạp…", không `Uncaught`.
2. Chụp lưới ảnh tại **mỗi thời điểm va chạm H** (+ vài thời điểm giữa pha):
   `SHOT_SCRIPT_TIME=1 python -I tools/roto/shots_script.py <ra.png> "script=<tên-urlencode>" t1,t2,…`
   (có `SHOT_SCRIPT_TIME=1` → mở bằng `#st=` = **thời gian kịch bản**, khớp thẳng với `t` trong events; không có → `#t=` thời gian video).
3. Soi: vũ khí có chạm người/vũ khí đối thủ không; có ai tràn khỏi khung; có hai người chồng lên nhau; khựng hình đúng 1 lần mỗi cú.
4. Sửa số rồi chụp lại tới khi đạt.

## 11. Ghi chú kỹ thuật

- Âm thanh tự sinh theo action (chém, đỡ, trúng, lướt, nhảy, tiếp đất, ném luân…). Không cần viết sự kiện âm thanh.
- Hiệu ứng tự sinh: vệt chém, tia lửa, bụi, nứt sàn, vòm, nổ… theo chiêu.
- Nhân vật khác màu/vũ khí: đổi `color`, `weapon` (`sword` | `chakram` | `none`), `boots`.

## 12. Hệ thống va chạm (ƯU TIÊN dùng cho trận tay không)

Thêm vào event tấn công: `"target": "<id>"`, `"hit": <vùng | phòng thủ>`, `"strength": "light|medium|heavy"`, (`"react"` ép phản ứng).
- `hit` vùng: `face` (giật đầu / loạng choạng / bay) · `chest` (bật lùi / mất trụ) · `body` (gập bụng / gục quỳ) · `legs` (khuỵu gối / quét ngã quỳ) · `side` (loạng choạng ngang).
- `hit` phòng thủ: `block parry duck slip backstep jump highBlock lowBlock` → engine **tự chèn** động tác đỡ/né của mục tiêu đúng lúc. `miss` = hụt.
- Engine tự: nổ va chạm tại đúng vùng, hitstop (light 2 / medium 3 / heavy 5 frame), shake, shockwave khi heavy, phản ứng đúng vùng tại frame tiếp xúc, trúng khi đang bay → `airKnockback`.
- **Không** cần viết event phản ứng / hitstop thủ công nữa. Vẫn phải đặt **khoảng cách** đúng (bảng gap §4/§4b).
- Phản ứng có sẵn (dùng làm `react` hoặc action): `headSnap faceHitHeavy chestRecoil chestKnockback sideStagger legBuckle legSweep stomachHeavy airKnockback fallSide fallForward struggleUp hitBody`. Tư thế đau: `liePain lieFront kneelPain` (có thở/run).
- `{"action":"slowmo","duration":0.3,"scale":0.3}`: slow motion (hình nội suy mượt).
- Chống xuyên người tự động (đẩy nhau ra khi < 150px), trừ lúc vật/khóa/lộn/bay.
- Bối cảnh: `"scene": "bamboo"` = rừng tre (tre 3 lớp đung đưa, lá tre rơi, sương, tia trăng); mặc định `rooftop`.

## 13. Mocap người thật (CMU, 40 clip) — gọi như chiêu thường

`{ "t": 4.0, "actor": "blue", "action": "cmu_punch_oiduki_1", "target": "red", "hit": "auto", "strength": "medium" }`
- `action` = tên clip (danh sách + độ dài: `tools/bvh/README.md`). Mặc định chạy cả clip, `travel: 1` (chân không trượt).
- Có `target`: engine **tự kéo dần** nhân vật để chi đánh (tay/chân theo meta `limb`) chạm mục tiêu đúng **frame va chạm** của clip
  (meta `hit`), rồi chạy hệ thống va chạm §12. Tắt bằng `"snap": false`.
- `hit: "auto"` = vùng trúng theo độ cao chi đánh (meta `region`: face/chest/body/legs). Phòng thủ (`block`, `slip`, `duck`…) tự chèn như §12.
- Thời điểm va chạm (giây từ lúc bắt đầu event): đấm ≈ 0.57–0.8, đá ≈ 0.63–0.93 (xem cột `hit` khi chạy `tools/bvh/annotate.py`).
- **Lặp**: clip thủ thế / đi / chạy có điểm nối vòng (meta `loop`): `{ "action": "cmu_guard_boxing", "loop": true, "duration": 2.5 }`
  → chạy tốc độ gốc, nối vòng, cộng dồn quãng đi. Đi bộ ≈ 330 px/giây: tính trước khoảng cách để không đi lố.
- Chuyển mềm tự động: 0.12s đầu và 0.1s cuối mỗi clip dùng lò xo thường.
- Mocap không đi xuyên người (chống chồng §12 áp dụng). Mẫu: nút **▶ CMU đối kháng**.

## 14. Ghép đôi (nắm / nhấc / quật) + các quy tắc an toàn
- **Quật qua vai**: `{ actor: A, action: 'throwDown' }` + `{ t: +0.02, actor: B, action: 'thrown', follow: A }` → B đi theo **cung quanh A**
  (trước mặt → qua vai → đập lưng sau lưng A), luôn hướng mặt về A. Không cần `to`.
- **Bị nắm / nhấc**: `{ actor: B, action: 'carried', follow: A, followAt: 'shoulderF' | 'handF', fdx: 50, fdy: -10, duration: 0.5 }`
  → gốc B bám khớp của A suốt event (0.15s đầu kéo dần vào).
- **Tự canh tầm** cho mọi chiêu engine có `target` (bảng `MOVE_GAP` trong moves.js) và clip CMU; tắt bằng `snap: false` (vd lên gối khi đang ôm).
- **Va chạm chỉ nổ khi chi đánh thật sự tới vùng trúng** (≤ 200px). Không tới → coi như hụt: không hiệu ứng, không phản ứng.
- Clip mocap không có `target` tự quay mặt về đối thủ gần nhất.
- Sân giới hạn mềm x ∈ [−260, 1340]; camera bám tự do + tự lùi (zoom) để giữ cả 2 người.

## 15. Ghép đôi nâng cao + đá thật + kiểm tra hướng
- **Lăn giằng co**: `{ actor: A, action: 'groundRoll', partner: B, duration: 1.3, turns: 1 }` → 2 người lăn quanh tâm chung, thay nhau ở trên; kết thúc cả 2 nằm (`kipUp` / `getup` / `struggleUp` để dậy).
- **Chụp chân**: `{ actor: A, action: 'legCatch', partner: B, duration: 0.5–0.8 }` → A 2 tay bám đúng bàn chân trước của B (B đang đá), B lò cò; nửa sau A giật chân về. Nối tiếp: A `throwDown` + B `thrown follow:A` (nhấc quật) hoặc B `push` (đạp thoát).
- **Đá thật**: `roundKick` / `sideKick` / `frontKick` / `lowKick` tự dùng clip CMU (có nhún, co gối, xoay hông lấy đà), ~0.85–1.0s, va chạm ≈ +0.5s. Tắt: `"realKicks": false` (kịch bản) hoặc `"real": false` (1 event).
- **Chống xuyên người** đẩy vị trí thật (không còn lệch hình vẽ ↔ vị trí tính đòn). Ra đòn có `target` → quay mặt ngay về mục tiêu.
- **Kiểm tra hướng**: mở `index.html#script=<tên>&audit` → dòng trạng thái liệt kê mọi lúc ra đòn quay sai / đứng quay lưng đối thủ. Phải ≈ 0 trước khi giao (lỗi lẻ 1 frame lúc tiếp đất / xoay 360° là bình thường).

## 16. Khoảng cách, điểm đầu – điểm cuối của đòn (BẮT BUỘC)

- **Canh tầm có giới hạn tốc độ**: tự canh chỉ được đi ~700 px/s (đòn bay có lấy đà: ~1400 px/s) trước lúc ra đòn / rời đất. Xa hơn → đòn HỤT và audit báo `thiếu tầm … (cần tiếp cận trước)`. Khi đó phải thêm bước tiếp cận:
  `{ t, actor:'red', action:'run', target:'blue', gap: 200 }` → chạy tới, dừng cách mục tiêu 200 px (`step`/`walk` cũng nhận `target` + `gap`).
- **Đòn bay** (flyingKick, flipKick, cmu_kick_jump*…): canh tầm chỉ diễn ra TRƯỚC lúc rời đất (bảng `AIR_TAKEOFF`, clip CMU dùng `meta.takeoff`). Muốn bay xa → cho chạy lấy đà (`run … gap: 330`) rồi mới bay.
- **Giậm lên người đối thủ**: `{ actor:'A', action:'stepVault', partner:'B', variant:'flip'|'kick' }` (1.15 s).
  A chạy tới, đặt bàn chân lên ngực B (IK ghim chân), B bật lùi (chestRecoil); `flip` lộn ra xa ~420 px; `kick` tung đá xoay vào mặt (heavy, airKnockback). Cần A cách B ≥ 300 px lúc bắt đầu để thấy quãng lấy đà.
- **Quăng qua vai** (`throwDown` + `thrown follow`): người bị quăng rơi SAU LƯNG người quăng ~250 px. Nếu người quăng quay lưng vào mép sân (x < 0 hoặc > 1080) → KHÔNG quăng qua vai; dùng nhấc lên (`grapple` + `carried`) rồi `push … react:'airKnockback'` (đẩy văng về phía trước). `thrown` tối thiểu 0.75 s.
- **Không bám vào người chưa đứng vững**: `carried`/`follow` chỉ khi người kia đứng (không trong kipUp/struggleUp). Cả 2 đứng dậy → túm → nhấc → quăng.
- **Sau quăng/ngã**: người còn đứng phải bước ra (không đứng đè người nằm). Cẩn thận hướng mặt: `backstep` lùi theo hướng đang nhìn — nếu đối thủ ở sau lưng thì dùng `step` với `to:[x, 1400]`.
- **Audit (`#audit`) giờ bắt thêm**: rời đất quá gần (<140 px), đòn không tới, thiếu tầm, chồng người, bám vào người chưa đứng vững, giật vị trí (>60 px/frame). `#trace=t0,t1&every=N` in bảng toạ độ 2 nhân vật để soi.

## 17. Hệ combat v2 (đang xây theo phase) — bật theo từng kịch bản

Thêm vào đầu kịch bản: `combat: 'v2'` (mặc định `physics: 'cinematic'`; khác: `'realistic' | 'anime' | 'superhuman'`). Kịch bản không có cờ này chạy y như cũ.

**Phase 1 — Không gian (js/combat/spatial.js)**, chỉ đọc khung xương, không đổi hành vi:
- Thân = capsule: đầu (r50), thân (neck→pelvis r14), cánh tay ×2 khúc (r11), chân ×2 khúc (r12).
- `getDistance(a,b,'root'|'body'|'parts')` → body/parts trả `{d, p, q, a, b}` (d < 0 = XUYÊN).
- `getRelativePosition(a,b)` → `{dx, dy, side, inFront, facingEachOther, heightDiff}`.
- `getFacingDirection(a)` → `{facing, moving, vx, vy}` · `getAirHeight(a)` · `getSupportFoot(a)` → 'both'|'footF'|'footB'|null · `getCenterOfMass(a)`.
- `getBodyPartPosition(a, part)` — khớp trong J hoặc face/chest/body/legs/com/root.
- `getReachDistance(a, limb)` (tay 180, chân 256 từ vai/hông) · `getAttackSpec(action)` (chi tấn công suy từ tư thế lúc ra đòn / meta clip CMU).
- `isWithinAttackRange(a, b, action, region)` → `{ok, gap, reach, limb}` (tính cả quãng tiến của đòn) · `isWithinGrabRange(a, b, 'wrist'|'shoulder'|'neck'|'waist'|'leg'|'ankle')`.
- Số đo quan trọng: 2 người đối mặt cách gốc 190px thì 2 đầu chỉ còn cách 40px; dưới ~150px là 2 đầu lồng nhau.

**Debug**: ô "va chạm" (Công cụ nâng cao) hoặc `#cdebug` → capsule, vòng tầm với, trọng tâm, chân trụ, khoảng cách gốc + thân (đỏ "XUYÊN" khi lồng nhau), hướng mặt, trạng thái.

**Test**: `index.html#test=all` (hoặc `#test=P1`, `#test=P1-03`); headless: `python -I -X utf8 tools/test_combat.py [P1] [--no-audit]` → chạy test + audit hồi quy 8 kịch bản.

**Phase 2 — Va chạm hình học + đỡ/né (js/combat/hit.js)**, chỉ khi `combat:'v2'`:
- Đòn có `target` → khung tiếp xúc quanh lúc ra đòn (trước 12%·dur, sau 18%·dur). Mỗi frame quét BỀ MẶT ĐÁNH với capsule đối thủ:
  tay = nắm đấm + 35% cẳng tay phía cổ tay; chân = bàn chân + cả ống chân; gối; lưỡi kiếm. Quỹ đạo đầu chi từ frame trước được quét → đòn nhanh không lọt.
- Đối thủ đang THỦ (block/parry/highBlock/lowBlock/clip đỡ CMU): 2 cánh tay là vật chắn → chạm tay trước = ĐỠ; `parry` → người đánh bị `sideStagger`.
- Chạm đầu/thân/chân = TRÚNG; vùng lấy theo chỗ chạm thật (đầu→face, nửa trên thân→chest, nửa dưới→body, chân→legs). `react` trong kịch bản chỉ dùng khi trúng đúng vùng đã ghi.
- 2 đòn ngược chiều cùng khung chạm nhau = ĐỤNG ĐÒN (cả 2 chestRecoil). Hết khung không chạm = HỤT (ghi "dodged" nếu đối thủ đang né) → không nổ, không phản ứng.
- `hit:'slip'|'duck'|'block'|'parry'|'jump'|'backstep'…` = RA LỆNH cho đối thủ né/đỡ đúng lúc (v2 cho bắt đầu sớm hơn để tư thế xong khi khung mở; `duck` → `duckV2` cúi sâu + lùi nửa bước). Kết quả vẫn do hình học: né trễ / đỡ sớm → vẫn trúng.
- `hit:'miss'` = cố ý đánh hụt (nhử) → không tính va chạm.
- Né/đỡ KHÔNG thể bắt đầu trước sự kiện đòn → muốn né đòn nhanh, đối thủ phải tự ra lệnh né sớm (sự kiện riêng) hoặc đòn phải có lấy đà.
- `world.hitLog`: {t, a, b, result: hit|block|parry|dodged|whiff|clash, region, part, limb, x, y}. Audit v2 báo `đòn không chạm (v2, chi)`.
- Debug: bề mặt đánh (cam) trong khung, nhãn TRÚNG/ĐỠ/GẠT/NÉ/HỤT/ĐỤNG tại điểm chạm, trạng thái suy ra (IDLE/APPROACH/ATTACKING/BLOCKING/DODGING/HIT_REACTION/AIRBORNE/GRABBED/GRAPPLING/THROWING/GROUNDED/RECOVERING).
- Thử Cuồng chiến ở v2: 3 đòn trước đây "trúng theo giờ" thật ra không chạm (1.53 móc, 5.52 đá ngang, 31.45 đá bay) → sửa khi chuyển kịch bản sang v2 (Phase 6).

**Phase 3 — Tiếp xúc + chống xuyên (js/combat/contacts.js)**, chỉ khi `combat:'v2'`. Mỗi frame, sau khi giải khung xương:
sân → tách thân → ghim tiếp xúc → khoá chân trụ → va chạm đòn → chống chi xuyên thân.
- **Tách thân theo capsule** (thay luật "gốc ≥150px"): đầu/thân 2 người không lồng nhau; đứng cạnh người NẰM thì cả chân cũng không được giẫm lên thân (người đứng tự bước ra). Đẩy tối đa 30px/frame (bước ra, không văng). Bỏ qua khi 2 người đang ghép đôi / có tiếp xúc nắm, hoặc 1 người bay cao (>70px).
- **Tiếp xúc** `{kind, src, srcPart, tgt, tgtPart, u, t0, t1, state}` ghim bằng IK trong CÙNG frame (không trễ → không tuột):
  - `grab` (quăng): tay vươn tới, CHẠM rồi mới khoá; sau đó NGƯỜI BỊ NẮM chịu ràng buộc tại điểm nắm (độ kéo đổi ≤30px/frame); buông → độ lệch tắt dần. Điểm nắm chọn 1 lần (chỗ gần tay nhất) rồi giữ nguyên.
  - `hold` (sự kiện kịch bản): `{ actor:'A', action:'hold', target:'B', part:'wrist'|'forearm'|'elbow'|'shoulder'|'neck'|'chest'|'torso'|'waist'|'leg'|'knee'|'ankle'|'head', hand:'handF'|'handB'|'both', duration }` — chỉ nắm khi trong tầm (ngoài tầm → `failed`); đối thủ đi xa quá tầm tay → người nắm BỊ KÉO THEO.
  - `plant` (giậm người): bàn chân ghim đúng ngực; người giậm tự áp sát. `touch` (chụp chân, bế): tay bám theo, vị trí do pha ghép đôi điều khiển.
- **Khoá chân trụ**: chân chạm đất đứng yên; bị kéo >70px (xoay/dời gốc) thì điểm ghim trượt DẦN; nhấc chân mới nhả (hoà dần về tư thế).
- **Chống chi xuyên**: nắm đấm/bàn chân lọt vào đầu/thân đối thủ → đẩy ra bề mặt (đòn vẫn được tính trúng trước đó).
- v2 cũng sửa: lăn giằng co vào quỹ đạo từ vị trí thật; bị bế kéo vào điểm nắm theo khoảng cách (~900px/s) → không giật.
- `world.contactLog` (active/released/failed), `world.activeContacts` (kèm sai số `err`). Debug: vòng điểm tiếp xúc (xanh lơ nắm / vàng giữ / xanh lá giậm), vạch chân trụ đang khoá, "chạm (ghép đôi)" thay vì XUYÊN khi đang ghép đôi.
- Còn lại cho Phase 4: động tác BẾ cũ đặt người bị bế đứng thẳng đè lên vai/đầu người bế → cần tư thế vác/nhấc đúng.

**Phase 4 — Nắm, giằng co, quăng (js/combat/grapple.js)**, chỉ khi `combat:'v2'`. Xem kịch bản mẫu **"Demo vật lộn (v2)"**.
- `{ actor:'A', action:'grab', target:'B', part:'wrist'|'forearm'|'elbow'|'shoulder'|'neck'|'chest'|'waist'|'leg'|'knee'|'ankle', hand:'handF'|'handB'|'both', duration }`
  A làm chủ: tay vươn tới 0.12s rồi khoá (chỉ khi trong tầm, ngoài tầm → failed). Nắm CHI → chi của B đi theo ý đồ tay A (đích IK của tư thế A); tay B bị giật căng >85% → B bị kéo bước theo.
  Nắm THÂN (cổ/vai/eo) → B chịu ràng buộc tại điểm nắm. Tối đa 3s rồi tự tuột. Nắm thường vẫn tách thân (ôm ghì sát, không xuyên đầu).
- `{ actor:'A', action:'pull', target:'B' }` A giật lùi 120px; đang nắm B → B loạng choạng bước tới (stumbleForward) + bị kéo theo.
- `{ actor:'B', action:'breakFree' }` B giật thoát MỌI cú nắm đang giữ mình, lùi 80px; người nắm bị sideStagger.
- Đẩy: `push` + `hit:'chest'` (va chạm v2) → B văng.
- Đòn ôm/khoá rồi đánh: grab neck both + `knee` / `elbow` → trúng, tay vẫn bám.
- Quăng (cần B cách ≤240–260px, B đứng; xa quá → failed, không ai bay):
  - `hipThrow` (1.15s): A xoay lưng ở 30%, B lộn qua hông, rơi phía bên kia ~240px, nằm.
  - `shoulderThrow` (1.2s): cung cao hơn (qua vai), rơi bên kia ~250px.
  - `liftSlam` (1.4s): nhấc bổng nằm ngang trên đầu rồi đập xuống TRƯỚC MẶT (~190px). Nên grab waist both trước.
  Mỗi đòn khai báo trong `THROWS`: khoảng cách vào đòn, điểm nắm (tay→bộ phận,u), lúc xoay người, quỹ đạo người bị quăng (spline, so với người quăng), lúc buông, lúc chạm đất (đập + bụi + rung), tư thế 2 bên.
  Tay người quăng là RÀNG BUỘC THẬT: quỹ đạo là ý đồ, người bị quăng bị tay giữ lại (độ kéo đổi ≤30px/frame); buông → độ lệch tắt dần.
- `{ actor:'B', action:'counterThrow', target:'A', variant:'hipThrow'|'shoulderThrow'|'liftSlam' }` khi A đang VÀO thế quăng B (trước 45% đòn) → huỷ đòn của A, B quăng A. Trễ → counterFailed.
- Người bị quăng xong nằm (stance down) → cần `kipUp`/`getup` mới đánh tiếp.
- Trạng thái: GRABBING / GRABBED (chỉ khi đã khoá) / THROWING / AIRBORNE. `contactLog`: active, engaged, released, broken, timeout, failed, countered.

**Phase 5 — Vật lý văng + phản ứng (js/combat/physics.js)**, chỉ khi `combat:'v2'`. Xem **"Demo vật lý (v2)"**.
- Hồ sơ: `physics: 'realistic' | 'cinematic' (mặc định) | 'anime' | 'superhuman'` ở đầu kịch bản, hoặc trên TỪNG đòn (`physics:'anime'` cho riêng cú kết).
  | hồ sơ | trọng lực | hệ số văng | xoay | nảy (lần) | ma sát | nằm |
  |---|---|---|---|---|---|---|
  | realistic | 2800 | 0.75 | 0.6 | 0.12 (1) | 2600 | 0.8s |
  | cinematic | 2300 | 1.0 | 1.0 | 0.28 (2) | 1700 | 0.6s |
  | anime | 1700 | 1.55 | 1.5 | 0.42 (3) | 1000 | 0.45s |
  | superhuman | 1500 | 2.2 | 2.0 | 0.5 (3) | 750 | 0.35s |
- **Lực văng TƯƠNG QUAN lực ra đòn** (không theo nhãn): xung = khối lượng chi (tay 0.2 · chân 0.22 · gối 0.35) × tốc độ ĐỈNH của chi lúc vung + 0.5 × đà thân người đánh, × ý đồ (heavy 1 · medium 0.6 · light 0.3) × hồ sơ.
  Dưới ~260px/s → KHÔNG bay, chỉ giật lùi tại chỗ (jab, đấm thẳng). Đo được (cinematic, heavy): móc ngang 269 · chân thấp 408 · đẩy 431 · móc ngược 451 · gối 483 · đá thẳng 504 · đá vòng 742 · đá bay 895 · đá ngang 1071 px/s.
  → Muốn văng xa: dùng đòn có lực thật (đá ngang/vòng/bay, gối bật nhảy) hoặc hồ sơ anime/superhuman; đừng ghi heavy cho cú đấm thọc rồi mong nó bay.
- Hướng: ra xa người đánh; góc nâng theo vùng (mặt 22° · ngực 18° · bụng 12° · chân 10°) + quỹ đạo chi (đi lên → dốc hơn: móc ngược ~51°, móc ngang ~23°).
- Xoay: mô-men r × F từ trọng tâm tới điểm trúng → trúng đầu ngửa ra sau, quét chân lộn đầu xuống.
- `react`: `airKnockback` (văng) · `launchUp`/`launch` (hất thẳng lên ~75°) · `knockdown` (ngã) · `legSweep` (quét lộn). Các react này áp cho MỌI chỗ trúng. Đang bay mà trúng tiếp → cộng dồn (juggle).
- Tiếp đất: nảy (theo hồ sơ) → nằm ngửa/sấp theo góc lúc chạm đất → trượt có ma sát. `recover:true` trên đòn → nằm xong tự LĂN LỘN ĐỨNG DẬY (recoverRoll), quay về phía đối thủ. Không có → nằm, kịch bản tự `kipUp`.
- Mép sân (x < -250 | x > 1330) = tường: đập tường, bật lại (hệ số theo hồ sơ).
- `toss` (0.9s): nhấc lên rồi ném văng bằng vật lý (38°, xa ~700px cinematic).
- `uppercutPunch` (0.38s, tầm 175px): đấm móc ngược tay không (thư viện cũ chỉ có `uppercut` = chém kiếm).
- Vật lý theo đồng hồ kịch bản: slow-mo/hitstop KHÔNG làm lệch quỹ đạo. Ra lệnh động tác mới cho người đang bay → vật lý tắt + audit báo `ra lệnh … khi còn đang BAY`.
- `world.physLog`: launch (S, góc, ω, vs = tốc độ chi, av = đà thân) · tooWeak · bounce · wall · land (ngửa/sấp) · rest · recover. Trạng thái: AIRBORNE · FALLING · GROUNDED · RECOVERING.

**Phase 6 — Timeline phối hợp 2 người (js/combat/timeline.js)**, chỉ khi `combat:'v2'`. Xem **"Cuồng chiến (v2)"** (cả trận = 1 chuỗi nhịp).
- `{ t, actor:'red', action:'exchange', with:'blue', beats:[ … ] }` — KHÔNG ghi mốc giây cho từng đòn; mỗi nhịp chạy khi điều kiện THẬT thoả.
  Nhịp: `{ by:'a'|'b', do:'<hành động>', …mọi trường sự kiện (hit, strength, react, part, hand, variant, physics, recover…) }` (a = actor, b = with; tự nhắm người kia).
- Mốc chờ (`after`) — tính từ lúc ĐÒN của nhịp trước có kết quả (chạm/hụt/đỡ); nhịp trước không có đòn → từ lúc nó chạy:
  - `'contact'` (mặc định): cùng người → đòn trước có kết quả + động tác ≥75%; người kia đáp trả → ngay sau kết quả (không cắt ngang cú nhảy né).
  - `'free'`: chính mình rảnh (hết động tác, đứng đất) — dùng cho phản công sau khi né/đỡ.
  - `'end'`: động tác của nhịp trước xong · `'land'`: không ai còn bay VÀ đã nằm yên (dùng trước kipUp) · `'up'`: mình đã đứng dậy hẳn.
  - `'near'`: trên không, cùng độ cao (±110px) và cách ngang ≤230px · số giây: chờ đúng chừng ấy.
  - `wait`: thêm giây · `maxWait` (mặc định 2.5s, quá → vẫn chạy + audit báo) · `with:true`: CÙNG FRAME với nhịp trước (cùng ra đòn; nhịp sau chờ TẤT CẢ có kết quả).
  - nhịp `slowmo` không thay 'nhịp trước' (chèn hiệu ứng thoải mái, vd `{ do:'slowmo', duration:0.3, scale:0.35, with:true }`).
- Tự áp sát: đòn đánh / quăng / nắm mà ngoài tầm → tự chạy tới (đòn: tầm MOVE_GAP, quăng: tầm tối đa − 70, nắm: 165px) rồi mới ra đòn. `approach:false` để tắt.
- Không chiến:
  - `{ by:'a', do:'airJump', chase:true }`: nhảy đuổi tới vị trí ĐOÁN TRƯỚC của đối thủ đang bay (theo trọng lực của nó), dừng trước mặt 150px.
  - Đòn ra khi mình đang bay (vd `{ do:'cross', after:'near' }`) → lấy lại thăng bằng, ra đòn, VẪN bay theo quán tính, tiếp đất bằng chân.
  - Người đang bị hất bay cũng phản công được (tự lấy lại thăng bằng, log `airControl`).
- `resist`: chống cự khi bị nắm (không thoát; muốn thoát dùng `breakFree`).
- `world.beatLog` ghi từng nhịp đã chạy (kể cả 'run(áp sát)'); audit báo nhịp chờ quá lâu.
- Hệ số nảy tường giảm (realistic 0.15 · cinematic 0.2 · anime 0.25 · superhuman 0.3): đập tường rồi rơi gần tường, không bật ngược về chỗ người đánh.
- Mẹo biên đạo: kéo xong muốn thúc gối thì ÔM CỔ trước (grab neck both) — người bị kéo đang loạng choạng nên gối thẳng dễ hụt. Đá vòng vào đầu → đối phương đỡ bằng `highBlock` (block thường hở đầu).

**Phase 7 — Thư viện đòn mở rộng (js/combat/library.js)**. Xem **"Demo thư viện (v2)"**. Mọi đòn: lấy đà → tăng tốc → chạm → theo đà → thu thế; lực văng tự ra từ tốc độ chi + đà thân.
| đòn | tầm vào (px) | ghi chú |
|---|---|---|
| `spinBackfist` | 190 | xoay 1 vòng, mu tay quất |
| `supermanPunch` | 330 | co chân sau, bật lao đấm (lao người: quá gần tự lùi lấy đà) |
| `hammerFist` | 175 | nện từ trên xuống (văng thấp) |
| `chargedPunch` | 360 | gồng tụ lực 0.6s (rung + hào quang) → bùng nổ lao tới |
| `uppercutPunch` | 175 | móc ngược tay không (Phase 5) |
| `pushKick` | 225 | teep, đạp bụng |
| `axeKick` | 215 | vung thẳng lên sát thân, bổ xuống mặt (văng đi xuống) |
| `spinHeelKick` | 240 | xoay 1 vòng, gót quét |
| `tornadoKick` | 340 | bật nhảy xoay 1 vòng, đá ở đỉnh (văng ~1000) |
| `kick540` | 360 | xoay 1.5 vòng, đá đúng lúc quay lại mặt đối thủ, đáp xong tự xoay lại (văng ~1300) |
| `dropkick` | 380 | 2 chân, người đá rơi NẰM (cần kipUp) |
| `meteorKick` | 360 | bật cao bổ chúc xuống; trên không: chỉ tư thế |
- Đỡ: `crossBlock` (chéo tay, che mặt + ngực; `hit:'crossBlock'`). highBlock chỉ che đầu — đá xoay vào thân thì dùng crossBlock.
- Nhào lộn: `frontFlip` (lộn trước, tiến 210), `aerialFlip` (nhào lộn duỗi người), `backLeap` (bật lùi 240). (`backflip` có sẵn.)
- Quăng mới (bảng THROWS, dùng như hipThrow): `suplex` (ưỡn cầu, B rơi SAU LƯNG A), `armDrag` (giật tay, B lộn qua trước mặt), `spinThrow` (xoay vòng rồi buông — vật lý), `overheadThrow` (nhấc qua đầu ném NGƯỢC ra sau — vật lý).
- `airThrow`: cả 2 đang bay, cách ≤240px → túm quật CHÚC xuống đất (thường sau uppercutPunch launchUp + airJump chase, `after:'near'`).
- Đạp tường: nhịp `{ do:'wallJump' }` → nhảy tới mép sân gần nhất (≤650px), bám 0.12s, đạp bật về phía đối thủ (thời gian bay theo khoảng cách) → nhịp sau `{ do:'flyingKick', after:'near', near:260 }`.
- `yawTurns` trên MOVES: số vòng xoay ngang (1.5 = 540). Audit miễn kiểm tra hướng mặt cho đòn có yaw.
- Timeline: đòn LAO NGƯỜI (root tiến >100px) mà đứng quá gần → tự `step(lùi lấy đà)`; quăng tự áp sát tới (tầm tối đa − 90); `after:'free'` cho phép ra lệnh khi đang quỳ đau (chỉ chờ khi nằm/bay); `after:'land'` coi người đang bị quăng là CHƯA tiếp đất; `near` dùng vị trí DỰ ĐOÁN lúc đòn chạm.
- Nằm SẤP (`lieFront`) + lệnh `kipUp`/`getup`/`struggleUp` → tự đổi sang `getUpFront` (chống tay → quỳ → đứng); kipUp chỉ hợp khi nằm ngửa. Tự lăn dậy (`recover`) từ nằm sấp cũng dùng getUpFront.
- Tiếp xúc mặt đất (v2): bàn chân/bàn tay không bao giờ xuống dưới đất; gối/khuỷu lọt đất → chọn hướng gập cao hơn.
- Audit v2: "chồng người" = capsule thân lồng nhau (không còn theo khoảng cách gốc).

**Phase 8 — Trình duyệt kỹ thuật (js/combat/techlib.js + js/techbrowser.js)**. Bảng "Trình duyệt kỹ thuật (combat v2)" ở cột trái (dưới Xuất video); mở thẳng bằng `index.html#tech=kick540` (thêm `&mirror`).
- Chọn kỹ thuật theo nhóm: Đấm · Đá · Đỡ/né (đối thủ đánh vào đúng loại đòn mà cách né/đỡ đó chống) · Nhào lộn · Nắm/quăng · Không chiến (tổ hợp: hất+đuổi+đấm, bị phản công trên không, quăng trên không, đạp tường).
- Xem trước trên engine thật → dùng lại ▶/⏸, thanh tua (←/→ từng frame khi dừng), Tốc độ 0.1–1×, Lặp, Xuất MP4. Đổi tham số → tự xem lại sau 0.25s.
- Tham số (chỉ bật khi hợp với kỹ thuật): Khoảng cách (px, được TÔN TRỌNG — không tự áp sát khi xem trước), Thời lượng ×, Độ cao × (đòn có nhảy), Vòng lộn × (nhào lộn), Xoay ngang (số vòng, đòn có yaw), Lực ×, Độ mạnh, Vật lý (thực tế/điện ảnh/anime/siêu nhân), Đối thủ (đứng chịu / đỡ / đỡ chéo / đỡ cao / gạt / ngả / cúi / lùi / nhảy né), Lật trái↔phải, Phát ngược (nhào lộn).
- Trường sự kiện tương ứng (dùng được trong mọi kịch bản v2): `hScale`, `rotScale`, `yawTurns`, `force`, `reverse`, `duration`, `physics`.
- Chuỗi 2 người: chọn "Ai làm" (Xanh/Đỏ) → "+ Thêm vào chuỗi" (chụp lại tham số hiện tại) → ↑↓✕ sắp xếp → "▶ Chạy chuỗi" (exchange, tự áp sát, tự chờ) → "⧉ JSON" (đưa vào ô JSON + copy, dán vào scripts.js để thành kịch bản). Chuỗi lưu trong localStorage.
- Đá ngang/vòng/thẳng/thấp dùng clip CMU thật: thời lượng gốc lấy theo đoạn clip.

**Vật thực tế — hông / chân làm điểm tựa (js/combat/takedowns.js)** — theo góp ý: nhấc bổng / ném bằng 2 tay / kéo tay là ngã thì phi thực tế.
Vật thật = 3 pha: **KUZUSHI** (nắm tay áo + cổ áo, kéo/đẩy cho đối thủ ngả mất thăng bằng) → **VÀO THẾ** (bước chân / xoay hông đặt điểm tựa) →
**THI TRIỂN** (chân móc / quét — bàn chân ghim đúng ống chân đối thủ) → đối thủ **ĐỔ THEO VẬT LÝ** quanh điểm tựa (vận tốc nhỏ, xoay vừa đủ ~90°, vòng xoay bị hãm khi sắp chạm đất) → rơi GẦN, không bay.
| đòn | khoảng cách vào | cách ngã |
|---|---|---|
| `osotoGari` — đại ngoại cắt | ≤210px (tự bước vào 55px) | móc gặt chân trụ từ ngoài → NGỬA ra sau |
| `ouchiGari` — móc chân trong | ≤200px | móc từ trong → NGỬA thẳng |
| `deashiBarai` — quét bàn chân | ≤210px | kéo hất + quét → 2 chân bay lên, ngã |
| `haraiGoshi` — quét hông | ≤210px | xoay hông, chân sau quét → LỘN QUA HÔNG, đáp lưng trước mặt người vật |
| `doubleLeg` — ôm 2 chân | ≤300px (lao vào 150px) | hạ thấp, vai đẩy bụng, ôm 2 đùi → NGỬA |
- Đo được (cinematic): đối thủ bị nhấc tối đa 4–10px (double-leg ~10, harai ~44 qua hông) — so với liftSlam 204px; rơi cách người vật 160–250px lúc chạm đất; nằm NGỬA (harai cũng đáp lưng).
- Trình duyệt kỹ thuật tách nhóm: **Vật thực tế (hông / chân)** vs **Quăng cách điệu (anime)** (liftSlam, suplex, spinThrow, overheadThrow, toss, armDrag) — dùng nhóm cách điệu khi cố ý làm phong cách anime/siêu nhân.
- Timeline: nhịp quăng/nắm tự CHỜ đối thủ đứng vững (không quăng người đang nằm / đang bật dậy). `gripFrom` trong THROWS: chỉ nắm khi đã áp sát (double-leg 40%).
- Cuồng chiến (v2): nhấc ném văng → `deashiBarai`; phản đòn → `haraiGoshi`. Nghiệm thu S1-09 "túm và quật" → `osotoGari`.

**Phase 9 — Nghiệm thu (js/combat/acceptance.js)**: 28 bài (spec 1: 14 test bắt buộc · spec 2: 14 acceptance preview) × 2 hồ sơ (realistic + anime) = 56 test `ACC-…`.
Xem trước: trình duyệt kỹ thuật → "Nghiệm thu (2 spec)" (dùng hồ sơ vật lý đang chọn), hoặc `index.html#acc=S2-06&prof=anime`. Chạy: `python -I -X utf8 tools/test_combat.py ACC`.

## 18. Phim dài (60s) — bài học nhịp độ (BẮT BUỘC)
- Kịch bản trên giao diện: **"Cuồng chiến – Rừng tre"**, **"Combo Overdrive"** (phim 60s, xuất 30 FPS), **"Cuồng chiến kiếm (v2)"**. Kịch bản v1 + demo/test đã xoá; mẫu cho test nằm trong `TEST_SCRIPTS` (js/combat/tests.js).
- **Độ dài VIDEO = thời gian mô phỏng + hitstop + slow-mo.** `slowmo.duration` là thời gian MÔ PHỎNG: video thật = duration / scale (0.3s ở scale 0.3 = 1s video; "đóng băng" 2s ở 0.02 = 100s!). Phim 60s: `duration` kịch bản ~52–57s.
- **Sai số độ dài cho phép: ±10s** (lý tưởng ±5s) so với độ dài khách yêu cầu (phim "30s" ra 25–40s, phim "60s" ra 50–70s đều đạt — test FILM đo `|VIDEO − mục tiêu| ≤ 10`). ƯU TIÊN NỘI DUNG: đừng cắt pha hay / ép nhịp để vừa khít giây; chỉ chỉnh `duration` sao cho người thắng thở dốc ~2–3s sau K.O.
- `fps: 30` ở đầu kịch bản = khung hình video xuất (mô phỏng luôn 60 Hz).
- Đừng lấp thời lượng bằng `wait` / đứng gườm: phim thành chậm, đơ. Lấp bằng CHUỖI ĐÒN (đòn sau mặc định `after:'contact'`, phản đòn ra ngay khi né/đỡ xong). Chỉ 1–2 khoảnh khắc lặng (mở màn, trước cú cuối).
- Vật lý nền `cinematic`; `physics:'anime'` chỉ cho vài cú lớn (anime cho cả phim → văng xa, đập tường, nằm lâu → mất nhịp).
- Né chắc ăn: đòn tay nhanh → `slip`/`parry`/`block`; đá vòng vào đầu → `highBlock`; đòn lao người / bay (gối bay, dropkick, meteor) → `backstep`. `duck` hay trễ với cross / đá CMU.
- Đòn sau `kipUp` dùng `after:'end'` (chờ dậy xong) — `'up'` có thể bắn cùng frame với kipUp → giật.
- Kiểm tra: `python -I -X utf8 tools/test_combat.py FILM` → số nhịp, VIDEO giây, giật, đòn/hồi, khoảng lặng dài nhất, kết quả từng đòn.

## 19. Nhịp DUEL (`pace: 'duel'`) — kỹ thuật (biên kịch xem BIENKICH.md)
Bật ở đầu kịch bản (combat v2). Kịch bản không có cờ này chạy như cũ.

**Nhịp & cảm giác**
- Khựng ≤ 2 frame, flash nhỏ (đòn `big` / chiêu `special` vẫn khựng mạnh).
- Nối combo khi đòn trước đạt 45%; ra đòn ×1.2; chạy ×1.35.
- Bị đánh bay (airKnockback / launch) → qua đỉnh quỹ đạo tự lộn lại, đáp bằng chân (`airRecover` → `landFeet`). Đòn có `down: true` → ngã, nằm 0.22 s rồi tự lăn dậy. Không cần `kipUp` sau mỗi cú văng.

**Nhịp mới** (`js/combat/duel.js`, timeline):

| Nhịp | Tác dụng |
|---|---|
| `crossOver` | lộn qua đầu, đổi bên |
| `slideIn` | lướt sát sàn |
| `airDash` | phụt phản lực, tia điện bám giày |
| `throwBlade` | luân bay vòng, va chạm v2 |
| `sceneCut` (`variant`: day / dusk / mist / night) | sang khu khác + tông màu |

**Camera tự động** (duel.js §4, `w.shot` / `w.shotLog`):
- **follow**: cú văng ≥ 650 px/s → cận điểm chạm 0.25 s rồi lia theo người bị văng.
- **close**: đòn lớn → cận người ra đòn.
- **compose**: ~1.4 s đổi bố cục (lệch, nghiêng, độ rộng).
- Biên kịch chỉ định bằng `cam: 'wide' | 'high' | 'close' | 'follow'` + `camFor`.

**Chiêu đặc biệt** (`special: true`)
- Dừng tập trung: chậm 0.3×, cận + nghiêng, nền tối, tia tập trung, vòng năng lượng hút vào.
- Bung: `big` → nổ + sóng xung kích.

**Hiệu ứng đòn** (học mau3): nét cào mảnh theo hướng lực + lõi chớp, tắt sau 2–4 frame.
- Nặng: thêm vệt cắt, mảnh vỡ, ít khói.
- Đặc biệt: thêm cầu nổ + tia điện.
- Vệt vung: dải lưỡi liềm dày từ khuỷu/gối tới mũi.

**Toàn thân ra chiêu** (`duelCommit`, áp cả keyframe lẫn mocap):
- Đòn tay: đổ thân, hạ hông, duỗi chân sau, tay kia vung ngược, vượt đà.
- Đòn chân: thân đối trọng, tay quăng mở.

**Bẫy đã gặp:**
- `up` / `land` phải chờ gốc < 20 px và không đang bị quăng — vừa đáp chân / đang bị nhấc mà ra lệnh thì gốc rơi tức thì (giật).
- Quăng / nắm chỉ khi đối thủ chạm đất.
- Đòn sau `crossOver` chờ `land`.

**Test:**
- `DU-01..08` (duel).
- `FILM-01/02`: số nhịp, VIDEO thật, giật (bỏ qua frame cắt cảnh), đòn/hồi, khoảng lặng.
