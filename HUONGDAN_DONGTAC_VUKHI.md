# Hướng dẫn thêm ĐỘNG TÁC mới và VŨ KHÍ mới (combat v2)

Tài liệu cho người viết đòn / biên đạo (và Claude khi được nhờ thêm đòn). Đọc kèm `DAODIEN.md` (cách dùng đòn trong kịch bản).

---

## 0. Bản đồ nhanh — đòn nằm ở đâu

| File | Chứa gì | Khi nào sửa |
|---|---|---|
| `js/moves.js` | `MOVES` gốc (đòn cũ), `POSES`, `runMove`, `MOVE_GAP`, `AIR_TAKEOFF`, `DEFENSE_LEAD`, `REACTIONS` | hiếm — chỉ khi đổi cơ chế |
| `js/combat/library.js` | đòn mới Phase 7 (`LIB_MOVES`), quăng cách điệu, quăng trên không, đạp tường | **thêm đòn đánh / nhào lộn / đỡ ở đây** |
| `js/combat/takedowns.js` | vật thực tế (hông/chân) | **thêm đòn vật thực tế ở đây** |
| `js/combat/grapple.js` | bảng `THROWS` + bộ máy quăng ghép đôi, nắm/kéo/thoát | quăng cách điệu, cơ chế nắm |
| `js/combat/hit.js` | va chạm hình học, bề mặt đánh (`strikeShapes`), đỡ/né | **thêm vũ khí** |
| `js/combat/physics.js` | văng theo vật lý, khối lượng chi | **thêm vũ khí** (khối lượng) |
| `js/combat/spatial.js` | capsule thân, tầm với (`LIMB_REACH`), `ATTACK_LIMB_OVERRIDE` | chi đánh nhận nhầm / vũ khí |
| `js/combat/timeline.js` | nhịp `exchange`, tự áp sát | ít khi |
| `js/combat/techlib.js` | danh mục trình duyệt kỹ thuật (`TECH_GROUPS`, `TECH_REGION`, `TECH_COMBO`) | **đưa đòn mới lên trình duyệt** |
| `js/combat/tests.js`, `acceptance.js` | test | **mỗi đòn mới thêm 1 test** |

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
2. **Test**: thêm 1 test vào `js/combat/tests.js` (khuôn dưới), chạy `python -I -X utf8 tools/test_combat.py P7 --no-audit`.
   ```js
   { id: 'P7-99', name: 'myKick trúng mặt, văng hợp lý',
     script: { duration: 3, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 800, RED)],
               events: [{ t: 0.1, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'myKick', hit: 'face', strength: 'heavy', react: 'airKnockback' }] }] },
     end: w => { const o = outcomes(w, 'A'); return [o.some(e => e.result === 'hit' && e.region === 'face'), fmt(o)]; } },
   ```
3. **Hồi quy**: `python -I -X utf8 tools/test_combat.py` (toàn bộ test + audit 12 kịch bản) — kịch bản cũ phải giữ nguyên số lỗi.
4. Hay gặp: trúng **chân** thay vì bụng/mặt (chân quá thấp — mục 1) · **hụt** do đứng quá gần với đòn lao người (đặt `MOVE_GAP`) · văng **quá yếu** (thiếu lấy đà / chi vung chậm) · **giật** (root/snap quá nhanh: dùng `easeInOutCubic`).

---

## 8. Thêm VŨ KHÍ mới

### 8.1 Hiện trạng
Engine có 3 loại, **viết cứng** theo tên: `'none'` (tay không), `'sword'` (kiếm năng lượng, `SWORD_LEN = 185`), `'chakram'` (song luân lửa, `CHAKRAM_R = 46`). Hướng vũ khí = trường tư thế `wAng` → `J.wDir` (tay trước).
Hệ combat v2 mới xử lý đầy đủ **tay không** và **lưỡi kiếm** (bề mặt đánh). Song luân trong v2 hiện mới tính như **nắm đấm** (chưa có bề mặt đánh riêng) — xem 8.3.

### 8.2 Các chỗ phải sửa khi thêm vũ khí (ví dụ: `staff` — gậy dài)

| # | File · chỗ | Việc |
|---|---|---|
| 1 | `js/main.js` · `const WEAPONS` | thêm `'staff'` (kịch bản mới dùng được `weapon:'staff'`) |
| 2 | `js/stickman.js` · `idlePose(t, ph, weapon)` | thế thủ khi cầm vũ khí (2 tay nắm gậy, `wAng`) |
| 3 | `js/stickman.js` · `drawActor` (gần `drawEnergySword`) + hàm vẽ mới trong `js/vfx.js` (như `drawEnergySword`) | vẽ vũ khí theo `J.handF` + `J.wDir` (gậy: nối 2 tay, kéo dài 2 đầu) |
| 4 | `js/stickman.js` · `weaponSample()` + `js/vfx.js` · `drawTrail` | vệt chuyển động khi vung |
| 5 | `js/vfx.js` · `strike`, `slam`, điểm nổ (các chỗ `SWORD_LEN`) | điểm nổ hiệu ứng ở đầu vũ khí |
| 6 | `js/combat/hit.js` · `strikeShapes(a, limb, rec)` | **bề mặt đánh** = capsule thân vũ khí (gậy: từ tay sau tới đầu gậy, bán kính ~10) + quỹ đạo đầu vũ khí từ frame trước → đòn nhanh không lọt |
| 7 | `js/combat/hit.js` · đỡ (`gC` trong `resolveAttacks`) | vũ khí **chắn đòn**: khi đang thủ, cộng capsule vũ khí vào danh sách vật chắn (đỡ bằng gậy / gạt bằng kiếm) |
| 8 | `js/combat/spatial.js` · `getReachDistance` / `LIMB_REACH` | tầm với = tầm tay + chiều dài vũ khí (để `isWithinAttackRange` và tự áp sát đúng) |
| 9 | `js/combat/physics.js` · `launchPhys` (khối lượng `m` theo chi) | khối lượng hiệu dụng vũ khí (gậy ~0.3, kiếm ~0.18) → lực văng tự đúng |
| 10 | `js/main.js` · `applyHit` (danh sách điểm `c`, dòng có `SWORD_LEN`) | chỉ cho kịch bản CŨ (không v2) |
| 11 | `js/combat/spatial.js` · `drawCombatDebug` | vẽ capsule vũ khí trong lớp debug |
| 12 | Đòn riêng của vũ khí (chém, đâm, quét, xoay gậy): `LIB_MOVES` + `MOVE_GAP` (nhớ cộng chiều dài vũ khí) + `TECH_GROUPS` nhóm "Vũ khí" | |
| 13 | Ném vũ khí (phi tiêu, ném luân): `vfx.js` · `throwChakram` / `shuriken` + `drawProjectiles` | projectile bay riêng; muốn va chạm v2 thì kiểm capsule thân đối thủ mỗi frame như `resolveAttacks` |

### 8.3 Đề xuất trước khi thêm nhiều vũ khí
Vì 13 chỗ trên đang viết cứng theo tên, nên **gom thành bảng `WEAPON_DEFS`** (1 file `js/combat/weapons.js`):
```js
WEAPON_DEFS.staff = {
  len: 260, mass: 0.3, radius: 10, twoHanded: true,
  idle: (t, ph) => ({ …tư thế thủ }),
  shape: (J) => [{ A: J.handB, B: tip(J, 130), r: 10 }],     // bề mặt đánh + vật chắn
  draw: (a, J) => { … },  tip: (J) => …,                     // vẽ + điểm nổ + vệt
};
```
rồi 13 chỗ trên chỉ việc tra `WEAPON_DEFS[a.weapon]`. Sau đó thêm vũ khí mới = 1 mục bảng + đòn riêng. Song luân (`chakram`) chuyển sang bảng này sẽ có luôn bề mặt đánh v2 đúng. *(Chưa làm — cần anh/chị đồng ý vì đụng vẽ + va chạm của kiếm/luân đang chạy.)*

### 8.4 Kiểm tra vũ khí
Test tối thiểu: (1) chém/đâm trúng đúng vùng ở tầm `MOVE_GAP`, (2) ngoài tầm (tính cả chiều dài vũ khí) → hụt, (3) đỡ bằng vũ khí → `block`, (4) lực văng so với tay không (gậy > nắm đấm), (5) kịch bản cũ có kiếm/luân (Tháp nước, Rừng tre…) audit không đổi.
