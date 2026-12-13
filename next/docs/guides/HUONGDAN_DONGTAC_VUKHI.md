# Hướng dẫn thêm ĐỘNG TÁC mới và VŨ KHÍ mới (combat v2)

**Diễn hoạt cách điệu 2D** · Mở [phòng thử](../../index.html#move=inkMix) rồi chọn **Diễn hoạt 2D · Dáng và đạo cụ**. Xem [nghiên cứu, thư viện 15 động tác và cách chỉnh](../research/TU_THE_HOAT_HINH_2D.md) hoặc [bảng dáng chính](../research/hoi-quang-15-dang.jpg). Phim mẫu **Hồi quang** dùng các nhịp diễn và đạo cụ ánh sáng được dàn sẵn.

Tài liệu cho người biên đạo hoạt hình và người phát triển engine. Đọc kèm [sổ tay đạo diễn gốc](../../../DAODIEN.md) và [hướng dẫn kịch bản Next](HUONGDAN_KICHBAN.md).

[Thư viện biên đạo của Phá Cự Ly](../../js/combat/choreography.js) thêm `staffHeavySweep`, `knifeSlipIn` và `airStaffClash`. Nhịp ghép đôi dùng cùng đồng hồ mô phỏng để hai vai bay và kiểm vùng tiếp xúc của hai đạo cụ trước khi phát hiệu ứng, thả dao và xử lý đáp đất. Xem [bản thử ba đoạn](../../films/pha_cu_ly_vu_dao.json) và bài kiểm thử `NEXT-11`.

Mở **Trình duyệt kỹ thuật → Diễn xuất theo khung** để xem riêng 15 clip trong [acting.js](../../js/motion/acting.js). Đoạn `airCarry` dùng nội bộ để nối đường bay. Khi thêm clip, khai báo tên và nhóm trong [techlib.js](../../js/combat/techlib.js), ánh xạ từ khóa ở [framewriter.js](../../js/writer/framewriter.js), rồi kiểm chỗ ghép với hai hàng kế bên ở [frameboard.js](../../js/director/frameboard.js). Xem cả dáng đầu, dáng cuối và chân trụ sau khi tua.

---

## 0. Bản đồ nhanh — đòn nằm ở đâu

| File | Chứa gì | Khi nào sửa |
|---|---|---|
| `js/motion/moves.js` | `MOVES` gốc (đòn cũ), `POSES`, `runMove`, `MOVE_GAP`, `AIR_TAKEOFF`, `DEFENSE_LEAD`, `REACTIONS` | hiếm — chỉ khi đổi cơ chế |
| `js/combat/library.js` | đòn mới Phase 7 (`LIB_MOVES`), quăng cách điệu, quăng trên không, đạp tường | **thêm đòn đánh / nhào lộn / đỡ ở đây** |
| `js/combat/takedowns.js` | vật thực tế (hông/chân) | **thêm đòn vật thực tế ở đây** |
| `js/combat/grapple.js` | bảng `THROWS` + bộ máy quăng ghép đôi, nắm/kéo/thoát | quăng cách điệu, cơ chế nắm |
| `js/combat/hit.js` | va chạm hình học, bề mặt đánh (`strikeShapes`), đỡ/né | **thêm vũ khí** |
| `js/combat/physics.js` | văng theo vật lý, khối lượng chi | **thêm vũ khí** (khối lượng) |
| `js/combat/spatial.js` | capsule thân, tầm với (`LIMB_REACH`), `ATTACK_LIMB_OVERRIDE` | chi đánh nhận nhầm / vũ khí |
| `js/combat/timeline.js` | nhịp `exchange`, tự áp sát | ít khi |
| `js/combat/techlib.js` | danh mục trình duyệt kỹ thuật (`TECH_GROUPS`, `TECH_REGION`, `TECH_COMBO`) | **đưa đòn mới lên trình duyệt** |
| `js/tests/tests.js`, `acceptance.js` | test | **mỗi đòn mới thêm 1 test** |

Nguyên tắc: **thêm file/bảng, không sửa đòn cũ** (kịch bản cũ không `combat:'v2'` phải chạy y như trước — audit hồi quy kiểm điều này).

---

## 1. Số đo cơ thể (đặt độ cao đòn cho ĐÚNG)

Khung xương (`DIM` trong `stickman.js`): đầu bán kính 50 · thân 150 · cánh tay 92 + cẳng tay 88 = **tầm tay 180** (từ vai) · đùi 128 + ống chân 128 = **tầm chân 256** (từ hông).

Độ cao so với mặt đất khi đứng (tư thế thủ, `pelvisH ≈ 210`):

| Vùng | Cao (px) | `fFy` để đá trúng (chân, âm = lên) |
|---|---|---|
| tâm đầu (mặt) | ~430 | **−330 … −360** (đá xoay gót, đá bổ chạm mặt) |
| ngực | 300–360 | −270 … −300 (cộng thêm độ cao nhảy nếu bay) |
| bụng | ~270 | **−240 … −270** (teep / đá đẩy) |
| hông / đùi | ~210 | −180 … −210 → trúng **chân** (thường là SAI ý đồ) |

Bài học đã gặp: đặt `fFy −200` tưởng là bụng → thực ra trúng đùi. **Luôn đo bằng test** (mục 7), đừng đoán.

Tay (`hFx/hFy`) tính **từ vai** (vai cao ~360): `hFy −20 … +20` ≈ tầm mặt-ngực; `hFy −150` = giơ cao quá đầu.

---

## 2. Thêm ĐÒN ĐÁNH (đấm / đá / gối / chỏ)

### 2.1 Khuôn mẫu — dán vào `LIB_MOVES` trong `js/combat/library.js`

```js
myKick: {                                   // tên key = tên dùng trong kịch bản: { do:'myKick' }
  handsBusy: true, name: 'Tên tiếng Việt', dur: 0.6,         // thời lượng (giây)
  impact: { hitstop: 4, shake: 18 },                          // khựng + rung khi TRÚNG (hit system lo, không nổ khi hụt)
  root: { dx: 60, t0: 0.15, t1: 0.55, ease: 'easeInOutCubic' }, // bước/lao người (dx>0 = tiến). Nhảy: thêm h: 150, a0, a1
  // yaw: [0.12, 0.56], yawTurns: 1,        // xoay ngang (đòn xoay). 1.5 = 540 → đá đúng lúc quay lại mặt đối thủ
  keys: [
    { t: 0, pose: 'idle' },
    { t: 0.2,  ease: 'easeOutCubic', pose: { /* LẤY ĐÀ: co gối / kéo tay về */ } },
    { t: 0.45, ease: 'easeOutExpo',  pose: { /* CHẠM: chi duỗi đúng độ cao (mục 1) */ } },
    { t: 0.6,  ease: 'linear',       pose: { /* THEO ĐÀ: giữ / vượt qua điểm chạm */ } },
    { t: 1,    ease: 'easeInOutCubic', pose: 'idle' },        // THU THẾ
  ],
  face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.6],
  cues: [{ t: 0.3, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.45, do: 'kick', main: true }],   // main = LÚC CHẠM
},
```

Trường tư thế (`pose`): `pelvisH` (độ cao hông), `lean` (nghiêng thân, + = cúi tới, − = ngả sau), `headTilt`, `hFx/hFy` (tay trước), `hBx/hBy` (tay sau), `fFx/fFy` (chân trước), `fBx/fBy` (chân sau), `rot` (xoay cả người, rad), `piv` (tâm xoay cách hông), `aura` (hào quang 0–1), `wAng` (góc vũ khí). `pose: 'crouch' | 'tuck' | 'lying' | 'lieFront' | { base: 'tuck', …ghi đè }`.

**5 pha bắt buộc** (spec): lấy đà → tăng tốc → chạm (`main`) → theo đà → thu thế. Thiếu lấy đà = đòn "nhẹ" và **lực văng tự thấp** (lực văng = khối lượng chi × tốc độ đỉnh của chi — không khai báo).

### 2.2 Đăng ký thêm (cuối `library.js`)

```js
Object.assign(MOVE_GAP,   { myKick: 230 });   // khoảng cách 2 gốc lúc bắt đầu để chạm (timeline tự áp sát / lùi lấy đà)
Object.assign(AIR_TAKEOFF,{ myKick: 0.15 });  // CHỈ đòn bay: tỉ lệ thời gian rời đất (canh tầm trước lúc này)
Object.assign(ATTACK_LIMB_OVERRIDE, { myKick: 'footF' });   // chỉ khi engine nhận nhầm chi đánh
```
- `MOVE_GAP` ≈ (tầm chi + quãng tiến của root) − 20. Đòn lao người (`root.dx > 100`) đứng quá gần → timeline tự **lùi lấy đà**.
- Chi đánh tự suy từ tư thế lúc chạm (chi duỗi xa nhất). Nhầm khi chân duỗi **xuống** (đá chúc) / 2 chân cùng duỗi (dropkick) → dùng override.

### 2.3 Đưa lên trình duyệt kỹ thuật (`js/combat/techlib.js`)
Thêm key vào nhóm phù hợp trong `TECH_GROUPS` và vùng mặc định `TECH_REGION.myKick = 'face'`.

---

## 3. Thêm ĐỠ / NÉ

- Đòn đỡ (tay chắn): `layer: 'upper'`, tư thế 2 cẳng tay chắn trước vùng cần che. Thêm tên vào `GUARD_KEYS` (`hit.js`) — chỉ khi đang ở đòn này, **cánh tay mới là vật chắn**.
- Đòn né: thân phải RA KHỎI quỹ đạo đòn (cúi thì đừng đổ người tới — đầu sẽ lao vào nắm đấm). Thêm tên vào `DODGE_KEYS`.
- `DEFENSE_LEAD.myBlock = 0.09` (giây ra trước lúc chạm) → kịch bản dùng `hit:'myBlock'`. Né/đỡ chỉ chống đúng loại đòn (cúi né móc, nhảy né đá thấp, đỡ cao chỉ che đầu, đỡ chéo che mặt + ngực).

## 4. Thêm NHÀO LỘN
`rot` qua các key (± `TAU` = 1 vòng; + lộn trước, − lộn sau), `piv` ~60–80 (xoay quanh thân), `root.h` độ cao. Kết thúc `rot: ±TAU` (engine tự đưa về 0). Nhào lộn hỗ trợ **phát ngược** (`reverse:true`).

## 5. Thêm ĐÒN VẬT / QUĂNG (bảng `THROWS`)

### 5.1 Vật THỰC TẾ (khuyến khích) — `js/combat/takedowns.js`
3 pha: **kuzushi** (nắm cổ áo + tay áo, kéo/đẩy cho mất thăng bằng) → **vào thế** (bước/xoay hông) → **móc/quét chân** → đối thủ **đổ theo vật lý** quanh điểm tựa.
```js
myReap: {
  name: 'Tên', real: true, dur: 1.0, maxGap: 210, turn: null,     // turn: 0.3 nếu xoay lưng vào (đòn hông)
  release: 0.58, land: 2,
  grips: [['handF', 'torso', 0.05], ['handB', 'foreArmF', 0.6]],  // cổ áo + tay áo
  reap: ['footB', 0.44, 0.6],               // chân móc chạm ỐNG CHÂN đối thủ trong cửa sổ này
  path: [[0.3, 125, 0], [0.58, 122, 6], [1, 122, 6]],   // vị trí đối thủ so với người vật (dx trước mặt +, cao) — gần như đứng yên
  lean: [-0.3, -0.55],                      // đối thủ ngả (âm = ra sau, dương = đổ tới)
  root: { dx: 50, t0: 0.15, t1: 0.42 },     // người vật bước vào (tuỳ chọn); gripFrom: 0.4 nếu lao vào xa rồi mới nắm
  launch: { at: 0.58, angle: 35, speed: 330, w: 4.5 },   // ĐỔ: tốc độ nhỏ, xoay ~4–6 rad/s (≈90° tới đất). speed âm = đổ qua hông ra trước
  impact: { hitstop: 4, shake: 20 }, flip: false,
  att: [ [0.15, {…nắm}], [0.4, {…bước vào}], [0.5, {…chân móc co}], [0.64, {…gặt mạnh, cúi người}], [0.86, {…thu}] ],
},
```
Kiểm chứng bắt buộc (test `TD-*`): đối thủ bị nhấc ≤ 60px, rơi cách ≤ 280px, nằm đúng tư thế (ngửa/sấp), chân móc chạm thật, không giật.

### 5.2 Quăng CÁCH ĐIỆU (anime) — `grapple.js` / `library.js`
Như trên nhưng `path` cao (người bị quăng bay qua vai/đầu), `flip:true`, có thể có `slam` khi chạm đất. Xếp vào nhóm "Quăng cách điệu (anime)" trên trình duyệt — dùng có chủ ý cho phong cách anime/siêu nhân.

## 6. Tổ hợp / chuỗi
- Tổ hợp dựng sẵn cho trình duyệt: `TECH_COMBO['@myCombo'] = { name, beats:[…] }` (`techlib.js`).
- Trong kịch bản: `{ action:'exchange', with:'red', beats:[ { by:'a', do:'myKick', hit:'face', strength:'heavy', react:'airKnockback' }, … ] }` — xem `DAODIEN.md` §Phase 6.

## 7. Quy trình KIỂM TRA (bắt buộc trước khi dùng)

1. **Xem**: `index.html#tech=myKick` → chỉnh khoảng cách/độ cao, tua từng frame (←/→), bật ô **va chạm** (`#cdebug`) để thấy bề mặt đánh (cam), nhãn TRÚNG/ĐỠ/NÉ/HỤT và vùng trúng.
2. **Test**: thêm 1 test vào `js/tests/tests.js` (khuôn dưới), chạy `python -I -X utf8 tools/test/test_combat.py P7 --no-audit`.
   ```js
   { id: 'P7-99', name: 'myKick trúng mặt, văng hợp lý',
     script: { duration: 3, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 800, RED)],
               events: [{ t: 0.1, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'myKick', hit: 'face', strength: 'heavy', react: 'airKnockback' }] }] },
     end: w => { const o = outcomes(w, 'A'); return [o.some(e => e.result === 'hit' && e.region === 'face'), fmt(o)]; } },
   ```
3. **Hồi quy**: `python -I -X utf8 tools/test/test_combat.py` (toàn bộ test + audit 12 kịch bản) — kịch bản cũ phải giữ nguyên số lỗi.
4. Hay gặp: trúng **chân** thay vì bụng/mặt (chân quá thấp — mục 1) · **hụt** do đứng quá gần với đòn lao người (đặt `MOVE_GAP`) · văng **quá yếu** (thiếu lấy đà / chi vung chậm) · **giật** (root/snap quá nhanh: dùng `easeInOutCubic`).

---

## 8. VŨ KHÍ v2 (`js/combat/weapons.js`)

### 8.1 Hiện trạng
- Bảng `WEAPON_DEFS`: `katana` (2 tay), `staff` (gậy, 2 tay), `knife` (dao, 1 tay). Mỗi mục: `seg` (đoạn đánh/chắn dọc lưỡi, tính từ tay chính), `reach`, `mass`, `spacing` (tay phụ ghim vào cán bằng IK), `handle`, `idle` (thế thủ).
- Kích thước **cường điệu 2D**: lưỡi katana 203 > cánh tay 180; gậy 410 ≈ chiều cao người; dao 92.
- Vũ khí = vật cứng ở `J.handF`, hướng `J.wDir` (trường tư thế `wAng`: 0 trước, −1.57 lên, +1.57 xuống, ±3.14 sau).
- Va chạm v2: bề mặt đánh = thân vũ khí + quỹ đạo mũi; đang thủ → vũ khí là vật chắn (`block`); 2 vũ khí chạm nhau = `clash`.
- Hiệu ứng: vệt chém lưỡi liềm màu nhân vật + mép trắng; lưỡi phát sáng khi vung nhanh; lúc trúng có **vết cắt** sáng xuyên người (particle `cut`, `vfx.js`).
- Kiếm năng lượng / song luân cũ (`sword` / `chakram`) chỉ còn cho kịch bản cũ.

### 8.2 Đòn chém = MOCAP THẬT (không keyframe)
| Đòn | Clip | Nguồn |
|---|---|---|
| `kSlashDown` `kSlashDiag` `kSlashDiagR` `kSlashSide` `kSlashLow` | `cmu_katana_*` | CMU 02_07 (kiếm 2 tay) |
| `sStrikeOver` `sSwing` `sSweepLow` | `cmu_staff_*` | CMU 02_07 |
| `nSlash` `nBackSlash` `nRising` | `cmu_knife_*` | CMU 02_08 / 02_09 (kiếm 1 tay phải) |

Đâm (`kThrust`, `sThrust`, `nStab`) và thủ (`kGuard`, `sGuard`, `nGuard`) vẫn là keyframe vì CMU không có clip đâm.

- **Pipeline** `python -I tools/bvh/weapon_clips.py`:
  1. `bvh2stick.convert(..., blade='two'|'R'|'L')` → `wAng` mỗi frame = trục khuỷu → tay. Với 2 tay thì lấy trung điểm. Thành phần ngang hông tính như "ra sau", nên nhát chém ngang hiện thành cung sau → trước → sau.
  2. `stylize()` **cường điệu kiểu game 2D** (`STYLE` trong file):
     - nghiêng người ×1.4, tấn rộng ×1.25, hạ thấp 16;
     - vung lưỡi quá đà ×1.2;
     - lướt tới 70 px khi chém: chân trước bước, chân sau neo rồi kéo theo;
     - nhịp: lấy đà rồi khựng ở đỉnh → chém nhanh hơn 4 frame → theo đà rồi dừng mềm. Frame chạm giữ nguyên.
  3. `annotate()`: `meta.hit` (mũi đủ nhanh và vươn xa nhất), `reach`/`hitY`/`region` tính theo điểm 80 % lưỡi.
     - `techDefaultGap` = reach + 90.
     - Engine tự canh tầm theo `meta.reach`.
- **Engine**: bảng `REAL_WEAPON` (giống `REAL_KICKS`). Event `"kSlashDown"` tự đổi sang clip; `"real": false` → bỏ clip.
- **Thêm đòn vũ khí mới**:
  1. tìm clip (bảng phân tích độ cao / phương vị lưỡi theo thời gian — xem cách làm trong `weapon_clips.py`);
  2. thêm 1 dòng `CLIPS`;
  3. chạy script;
  4. thêm 1 dòng `REAL_WEAPON`;
  5. đưa vào `TECH_GROUPS`;
  6. chạy test `WP`.

### 8.3 Thêm VŨ KHÍ mới
1. Thêm 1 mục `WEAPON_DEFS` (`seg`, `reach`, `mass`, `spacing`, `handle`, `idle`).
2. Thêm nhánh vẽ trong `drawWeaponV2`.
3. Thêm tên vào `WEAPONS` (`main.js`).
4. Thêm `BLADE[tên]` trong `weapon_clips.py` (= `reach`), cắt clip, rồi thêm `REAL_WEAPON`.
5. Va chạm, chắn, khối lượng, tầm, vệt, vết cắt: tự có theo bảng.

### 8.4 Kiểm tra vũ khí
`python -I -X utf8 tools/test/test_combat.py WP`:
- WP-01..11: mỗi đòn chạy đúng clip, trúng bằng thân vũ khí, không giật.
- WP-12: chém vào thế thủ → `block` bằng lưỡi.
- WP-13: kích thước 2D.

Sau đó chạy `all` để audit 12 kịch bản cũ không đổi.
