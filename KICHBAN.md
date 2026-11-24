# Định dạng kịch bản đạo diễn (Director Script)

Dán JSON có mảng `beats` vào ô kịch bản → **đạo diễn tự động** dựng ra timeline chi tiết:
tự lướt vào đúng tầm đánh, canh giờ đỡ/né/trúng đòn khớp với cú đánh, chọn phản ứng hợp vũ khí,
giữ nhân vật trong khung hình, tự đứng dậy sau khi gục, gắn hitstop/rung/tiếng.
Bấm **📄 JSON chi tiết** để xem/chỉnh tay timeline đã dựng.

```json
{
  "title": "SUNSET DUEL", "subtitle": "...", "seed": 3,
  "fighters": [
    { "id": "blue",   "color": "#00d2ff", "weapon": "sword",   "boots": true },
    { "id": "orange", "color": "#ff6b00", "weapon": "chakram" }
  ],
  "beats": [ ... ]
}
```

## Các loại pha (`beats[].type`)

| type | trường | ý nghĩa |
|---|---|---|
| `standoff` | `dur` | đứng thủ thế, gườm nhau |
| `flow` | `who`, `dur` | "múa" bằng chuyển động thật từ video: tự nối các đoạn nối mượt được (motion graph) |
| `exchange` | `attacker`, `move`, `result` | 1 đòn + phản ứng của đối thủ |
| `combo` | `attacker`, `moves[]`, `results[]` | chuỗi đòn liên tiếp (nghỉ rất ngắn) |
| `clash` | `dur` (tuỳ chọn) | 2 bên khoá vũ khí giằng co trong vòm năng lượng |
| `auto` | `count`, `first` (tuỳ chọn) | đạo diễn tự chọn `count` pha (đòn, combo, khoá vũ khí) |
| `finisher` | `attacker`, `result` (mặc định `launch`) | chiêu kết liễu |
| `recover` | `who` | nhân vật đang nằm đứng dậy |
| `victory` | `who` | tư thế chiến thắng |

- `move`: tên chiêu trong thư viện, `"vid"` (bốc 1 đòn thật từ video, đúng khoảng cách + thời điểm va chạm như video), `"vid#12"` (đoạn số 12 trong `MOCAP.clips`) hoặc `"auto"` (tự chọn hợp vũ khí):
  `slash, uppercut, flipSlash, overhead, thrust, spinSlash, flyingKick, doublePunch, throwChakram, finisher`
- `result`: `block` (đỡ — luân thì có thể xoay khiên) · `hit` (trúng, bật lùi) · `dodge` (nhảy né) ·
  `launch` (văng + nằm gục, pha sau tự đứng dậy) · `whiff` (hụt) · `auto`
- `seed`: đổi số → các lựa chọn `auto` ra khác.
- `mocap` (0..1, mặc định 0.4): tỉ lệ đòn `auto` lấy từ video thay vì thư viện chiêu.
- Có thể ghi thêm `hitstop`, `shake` trong `exchange` để ép độ khựng/rung của cú đánh.

## Ghi chú cho người viết kịch bản (kể cả AI)
- Chỉ cần mô tả **ai đánh, chiêu gì, kết quả gì** theo thứ tự — không cần thời gian, toạ độ.
- Xen kẽ người tấn công để trận có qua có lại; dùng `combo` cho đoạn dồn ép, `clash` làm cao trào giữa trận,
  `finisher` + `victory` để kết.
- 6–10 pha ≈ video Shorts 15–25 giây.
