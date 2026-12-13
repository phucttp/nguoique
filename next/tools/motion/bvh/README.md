# BVH importer → Stickman Shorts Engine

Nhập chuyển động mocap (BVH) thành track cho action `mocap` của engine. **Không sửa engine**: xuất cùng định dạng với `js/motion/mocap.js`.

## Dùng

```bash
# 1 clip → js/motion/mocap_bvh/<tên>.json (+ .preview.json để so khung xương gốc)
python -I tools/motion/bvh/bvh2stick.py <file.bvh> <tên> [--fps 30] [--from s] [--to s] [--mirror] [--yaw auto|độ] [--front left|right] --src "..." --license "..."
# gộp clip mới và nhóm từ khóa → js/motion/motion_packs.js, giữ nguyên js/motion/mocap_bvh.js
python -I tools/motion/bvh/bvh2stick.py --build
# xem track mới trong tools/motion/motion-browser.html
```

Trong kịch bản: `{ "t": 0.3, "actor": "blue", "action": "mocap", "src": "cmu_walk", "from": 0, "to": 2.8, "travel": 1 }`
(`travel: 1` = đúng quãng di chuyển thật, chân không trượt). Xem nhanh: `index.html#mocap=cmu_walk:0-2.8`.

## Kết nối kho mới với kịch bản tiếng Việt

[CMU](https://mocap.cs.cmu.edu/faqs.php) phát hành dữ liệu gốc dưới dạng ASF/AMC và dẫn tới các bản chuyển đổi của bên thứ ba. Repo hiện có BVH đã chuyển đổi và các track JSON 2D. Với [Mixamo](https://helpx.adobe.com/creative-cloud/help/mixamo-rigging-animation.html), nếu đầu vào là FBX, cần xuất riêng bộ xương chuyển động thành [BVH qua Blender](https://docs.blender.org/manual/en/latest/files/import_export/bvh.html) trước. Công cụ nhận tên xương như `mixamorig:LeftArm` và `mixamorig1_LeftArm`.

Ví dụ với một tệp BVH đã có trên máy, chạy trong thư mục `next`

```powershell
python -I -X utf8 tools/motion/bvh/bvh2stick.py "duong_dan/flip.bvh" flip_02 --intent flip --up-axis Y --src "Thư viện cá nhân"
python -I -X utf8 tools/motion/bvh/bvh2stick.py --build
```

Chọn tên track mới để tránh ghi đè track cũ. Nếu tệp có trục đứng Z, dùng `--up-axis Z`. Sau khi build, nạp lại trang. Viết “nhào lộn” nhiều lần để bộ chọn duyệt các biến thể trong nhóm `flip`. Với một kiểu cụ thể như “lộn sau”, gắn `--intent backflip` cho track tương ứng. Danh sách đầy đủ nằm ở `python -I tools/motion/bvh/bvh2stick.py --help`. Khi bỏ qua intent, track vẫn dùng được theo mã trong JSON.

Kiểm thử bằng `python -I -X utf8 tools/motion/bvh/test_import.py`. Bài thử tên xương dùng cùng dữ liệu CMU 87_03 trước và sau khi thêm tiền tố Mixamo. Chưa kiểm tra trên FBX thật.

## Nguồn tham chiếu diễn hoạt

- [Endless Reference](https://endlessreference.com/about) cung cấp tư liệu để so hướng chuyển động và nhịp qua các góc quay. [PoseMy.Art](https://posemy.art/) giúp kiểm tra bóng dáng ở góc ngang.
- [Alan Becker, 12 Principles of Animation](https://www.youtube.com/watch?v=uDqjIdI4bF4) và [Animation Mentor](https://content.animationmentor.com/pdfs/AnimationMentor_TipsTricks_EveryAnimator.pdf#page=55) là tài liệu tham khảo về lấy đà và nhịp. Trong engine, phần nắn thời gian trên không giữ các mốc rời sàn, dáng chính và tiếp đất. Âm thanh bám theo cùng mốc chuyển động. Các nguồn video và công cụ dựng dáng không tự tải vào kho.

## Pipeline
1. **Parse** HIERARCHY / ROOT / JOINT / OFFSET / CHANNELS / End Site / MOTION / Frames / Frame Time.
2. **Forward kinematics** → vị trí 3D từng khớp mỗi frame (thứ tự xoay theo CHANNELS).
3. **Resample** về `--fps` (lọc hộp chống răng cưa).
4. **Retarget**: map khớp (bảng `MAP`, hỗ trợ tên CMU + Biovision phổ biến) → hông, cổ, đầu, vai, khuỷu, tay, gối, cổ chân.
   Camera nhìn ngang, vuông góc hướng mặt trung bình (`--yaw` để chọn góc khác, `--mirror` để lật).
   Scale theo chiều dài chân → 256 (engine). Độ dài đoạn xương giữ ổn định nhờ IK của engine.
   **Tay** co giãn riêng (`armScale` = 180 / chiều dài tay nguồn) → tay duỗi thẳng của người thật = tay thẳng của engine.
   **Duỗi lại chi bị chiếu ngắn**: đá vòng cầu / đấm về phía camera → vector 2D hông→chân, vai→tay kéo về độ dài 3D thật (tối đa ×1.7).
5. **Mặt sàn + root motion**: X = hông theo hướng mặt, `yOff` khi cả 2 chân rời sàn.
6. **Foot lock**: chạm đất = cổ chân thấp + gần đứng yên → ghim vị trí thế giới (chuyển mềm 3 frame). Lưu `contact` (bit 1 = chân trước, 2 = chân sau).
7. Xuất: pose engine từng frame + hướng gập khuỷu/gối + `meta` (nguồn, giấy phép, fps, thời lượng, mapping).

## Nguồn & giấy phép
| Nguồn | Trạng thái |
|---|---|
| **CMU** (mocap.cs.cmu.edu), BVH do Bruce Hahne chuyển (mirror github una-dinosauria/cmu-mocap) | Dùng được: *free for all uses*, được đưa vào sản phẩm thương mại, **không được bán lại dữ liệu**. Ghi công: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." |
| KinemIQ, SFU | Chưa xác minh giấy phép, **chưa dùng** |
| AMASS | Cần đăng ký, giấy phép phi thương mại → không hợp kênh kiếm tiền |


## Clip vũ khí (tools/bvh/weapon_clips.py)
CMU 02_07 (kiếm 2 tay) / 02_08, 02_09 (kiếm 1 tay) → `cmu_katana_*`, `cmu_staff_*`, `cmu_knife_*`.
`--blade two|L|R`: `wAng` = trục khuỷu → tay (hướng lưỡi thật). Script còn cường điệu kiểu game 2D (`STYLE`) và tính `meta.hit/reach/region` theo lưỡi.
Engine dùng qua bảng `REAL_WEAPON` (js/combat/weapons.js). Chi tiết: HUONGDAN_DONGTAC_VUKHI.md mục 8.

## Thư viện thử nghiệm 40 clip (tools/bvh/collect.py)

| nhóm | track (`src`) | dài (s) | nguồn CMU |
|---|---|---|---|
| Thủ thế | `cmu_guard_boxing` | 3.0 | 13_17 boxing [1.0–4.0s] |
| Thủ thế | `cmu_guard_boxing2` | 3.0 | 14_01 boxing [1.0–4.0s] |
| Thủ thế | `cmu_guard_defensive` | 3.0 | 76_04 defensive guard pose [0.5–3.5s] |
| Thủ thế | `cmu_guard_stand` | 3.0 | 77_02 standing [0.5–3.5s] |
| Thủ thế | `cmu_guard_kata` | 3.0 | 135_01 Bassai [0.5–3.5s] |
| Đi / chạy | `cmu_walk` | 2.5 | 02_01 walk [0.3–2.8s] |
| Đi / chạy | `cmu_walk2` | 2.2 | 02_02 walk [0.3–2.5s] |
| Đi / chạy | `cmu_run` | 0.933 | 09_01 run [0.3–1.23s] |
| Đi / chạy | `cmu_jog` | 1.067 | 16_35 run/jog [0.3–1.37s] |
| Đi / chạy | `cmu_runjog` | 1.167 | 02_03 run/jog [0.3–1.47s] |
| Đấm | `cmu_punch_strike_1` | 1.1 | 02_05 punch/strike [10.85–11.95s] |
| Đấm | `cmu_punch_strike_2` | 1.1 | 02_05 punch/strike [12.38–13.48s] |
| Đấm | `cmu_punch_boxing_1` | 1.1 | 13_17 boxing [1.38–2.48s] |
| Đấm | `cmu_punch_boxing_2` | 1.1 | 13_17 boxing [10.38–11.48s] |
| Đấm | `cmu_punch_oiduki_1` | 1.1 | 135_09 Oiduki [10.35–11.45s] |
| Đấm | `cmu_punch_oiduki_2` | 1.1 | 135_09 Oiduki [13.68–14.78s] |
| Đấm | `cmu_punch_seq_1` | 1.1 | 143_23 Punching [1.32–2.42s] |
| Đấm | `cmu_punch_seq_2` | 1.1 | 143_23 Punching [4.42–5.52s] |
| Đấm | `cmu_punch_left` | 1.1 | 144_13 Left_Punch_Sequence001 [8.72–9.82s] |
| Đấm | `cmu_punch_combo` | 1.1 | 144_20 Punch_Sequence [14.18–15.28s] |
| Đá | `cmu_kick_front_1` | 1.4 | 135_04 Front Kick [4.17–5.57s] |
| Đá | `cmu_kick_front_2` | 1.4 | 135_04 Front Kick [6.07–7.47s] |
| Đá | `cmu_kick_round_1` | 1.4 | 135_07 Mawashigeri [3.0–4.4s] |
| Đá | `cmu_kick_round_2` | 1.4 | 135_07 Mawashigeri [5.73–7.13s] |
| Đá | `cmu_kick_side_1` | 1.4 | 135_11 Yokogeri [4.4–5.8s] |
| Đá | `cmu_kick_side_2` | 1.4 | 135_11 Yokogeri [17.07–18.47s] |
| Đá | `cmu_kick` | 1.4 | 74_03 kick [0.97–2.37s] |
| Đá | `cmu_kick_b` | 1.4 | 74_04 kick [0.73–2.13s] |
| Đá | `cmu_kick_jump` | 1.4 | 90_05 jump kick [1.73–3.13s] |
| Đá | `cmu_kick_knee` | 1.4 | 86_06 walking, running, kicking, punching, knee kicking, [28.53–29.93s] |
| Né / đỡ | `cmu_block_low` | 1.1 | 135_05 Gedanbarai [6.05–7.15s] |
| Né / đỡ | `cmu_block_knife` | 1.1 | 135_10 Syutouuke [13.92–15.02s] |
| Né / đỡ | `cmu_duck` | 2.3 | 77_09 duck to avoid flying object [4.3–6.6s] |
| Né / đỡ | `cmu_dodge_side` | 1.133 | 78_29 DefensiveMoveSideToSide           CleanedGRS [0.3–1.43s] |
| Né / đỡ | `cmu_duck_run` | 1.133 | 127_29 Run Duck Underneath [0.63–1.77s] |
| Ngã / đứng dậy | `cmu_fall_face` | 2.3 | 90_16 fall on face [2.8–5.1s] |
| Ngã / đứng dậy | `cmu_fall_rugpull` | 2.1 | 90_18 RugPullFall [0.3–2.4s] |
| Ngã / đứng dậy | `cmu_getup_floor` | 2.3 | 111_06 Get up from floor [8.67–10.97s] |
| Ngã / đứng dậy | `cmu_getup_floor2` | 2.3 | 111_07 Get up from floor [12.3–14.6s] |
| Ngã / đứng dậy | `cmu_laydown_getup` | 2.3 | 113_08 Lay down and get up [0.57–2.87s] |

Tạo lại: `python -I -X utf8 tools/bvh/collect.py` (cắt tự động: đấm = đỉnh tốc độ×độ duỗi tay, đá = đỉnh chân cao, ngã = hông sụt, dậy = hông lên). Ảnh kiểm tra cả thư viện: `python -I tools/bvh/sheet.py out.png`.
Đã xử lý: frame 0 của BVH cgspeed là T-pose → bỏ 0.5s đầu khi dò. Đá ngang/vòng cầu bị chiếu ngắn → bước "duỗi lại". Vẫn có thể chọn góc khác bằng `--yaw`.

## Gọi clip như chiêu (bước 2)
`tools/bvh/annotate.py` (collect.py tự gọi) gắn meta: `hit` (giây va chạm), `limb` (handF/handB/footF/footB), `reach` (tầm với tại lúc chạm),
`hitY` + `region` (vùng trúng), `rootAtHit`, `loop` [a,b] (frame nối vòng cho guard/đi/chạy).
Engine: action = tên clip, `target`/`hit`/`strength` → tự canh tầm + va chạm; `loop: true` + `duration` → lặp. Chi tiết: DAODIEN.md §13.

## Motion Browser (bước 3)
Mở `tools/motion/motion-browser.html` (hoặc link trong trang chính → Công cụ nâng cao → Mocap).
Duyệt/lọc clip theo nhóm · xem trước khung xương (dựng bằng đúng IK của engine) · Play/Pause · tua (kéo thanh thời gian) · ←/→ từng frame ·
tốc độ 0.1×–2× · Lật · Tại chỗ (bỏ root motion) · Lặp theo điểm nối · bóng mờ · đánh dấu chạm đất / frame va chạm / điểm lặp ·
cắt clip (I / O) · copy event JSON dùng ngay trong kịch bản · Export JSON (đã cắt/lật, cùng định dạng track) → bỏ vào `js/motion/mocap_bvh/` rồi `bvh2stick.py --build`.
URL: `motion-browser.html#clip=cmu_walk&t=1.2`.
