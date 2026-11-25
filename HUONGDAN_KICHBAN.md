# HƯỚNG DẪN: KỊCH BẢN TỰ NHIÊN → BỘ LỌC → ĐẠO DIỄN

Luồng: **bạn viết kịch bản bằng lời thường** → Claude **lọc + chỉnh** → Claude viết `films/<ten>.py` → `tools/phim.py` tự chữa lỗi, canh độ dài, mở phát.
Claude báo lại ngắn gọn: dòng kết quả + **những chỗ đã đổi so với kịch bản gốc** (và lý do).

---

## 1. Bạn viết thế nào (càng tự nhiên càng được)

Không cần đúng mẫu. Chỉ cần có các ý sau (thiếu thì Claude tự điền):

```
Tên phim: ...            Độ dài: ~30s / ~60s
Nhân vật: Đỏ = (tính cách / lối đánh), Xanh = (...)
Mạch: ai áp đảo trước, ai lật kèo, ai thắng
Diễn biến: (gạch đầu dòng theo thứ tự, tả bằng lời)
  - Xanh lao vào đá xoay trúng mặt Đỏ
  - Đỏ chụp chân quăng qua vai
  - Hai bên bay lên đánh nhau trên không ...
Cảnh muốn nhấn: (chiêu đặc biệt, khoảnh khắc chậm, cú kết)
```

## 2. Bộ lọc của Claude (Claude làm, bạn không cần nhớ)

### 2.1 Dịch lời → đòn
| Bạn viết | Đạo diễn hiểu |
|---|---|
| đấm thẳng / đấm nhanh | `jab`, `cross` |
| móc | `hook` |
| đấm cực mạnh / tụ lực / gồng | `chargedPunch` (lao người) |
| đá thấp / quét chân | `lowKick` |
| đá vòng / đá ngang / đá thẳng | `roundKick` / `sideKick` / `frontKick` |
| đá xoay / xoay gót | `spinHeelKick` |
| đá lốc xoáy trên không | `tornadoKick` · xoay nhiều vòng = `whirlwindKick` (toàn phong cước) · xoay 1.5 vòng = `kick540` |
| đá bướm (thân nằm ngang xoay) | `butterflyKick` |
| quét xoay sát đất / tảo địa | `spinSweep` |
| đá lộn ngược hất chân lên trời | `risingFlipKick` |
| đá xoạc / chẻ đôi trên không | `splitKick` |
| phi cước chúc xuống từ trên cao | `divingKick` |
| đá bay / phi cước | `flyingKick` · gối bay = `flyingKnee` |
| đá chẻ từ trên xuống | `axeKick` |
| quăng qua hông / qua vai / xoay vòng / suplex / móc chân | `hipThrow` / `shoulderThrow` / `spinThrow` / `suplex` / `osotoGari` |
| chộp giữa trời nện xuống | `airThrow` (sau khi bật lên đuổi theo) |
| lao tới bằng phản lực / lướt nhanh | `airDash` |
| đạp thân trúc bật lại | `stalkJump` |
| lộn qua đầu đổi bên | `crossOver` |
| hất tung lên rồi đánh trên không | công thức **air combo** |
| vũ khí rơi xuống / nhặt dao | `weaponDrop` (dao) → đòn dao `nSlash` `nBackSlash` `nRising` `nStab`, đỡ = `nGuard` |
| bùng sức / hoá cuồng / tăng tốc | `overdrive` |
| chậm lại / slow-mo | `slowmo` |
| K.O. / hạ gục | công thức **cú kết** (hất lên trăng → nện xuống nước → K.O. → người thắng thở dốc) |
| né / cúi / lùi tránh / nhảy tránh | `slip` / `duck` / `backstep` / `jump` |
| đỡ / đỡ chéo / gạt | `block` / `crossBlock` / `parry` |

### 2.2 Chỉnh cho chắc diễn được (Claude tự sửa, có báo lại)
- **Chiêu đặc biệt phải trúng**: không để chiêu gồng / đặc biệt bị né (khán giả hụt hẫng). Tối đa 2–3 chiêu / phim.
- **Đòn quăng**: đối thủ phải đang đứng. Kịch bản bảo "vừa ngã đã bị quăng" → Claude thêm nhịp đứng dậy.
- **Mỗi cú ngã / quăng tốn ~2–2.5s** (người bị quật đứng dậy) → nhiều quăng thì phim dài ra hoặc Claude bớt cú ngã thật (đổi thành đòn nhẹ, đối thủ đáp chân).
- **Hook 2 giây đầu**: nếu mở màn chậm (đứng nhìn nhau lâu) → Claude đưa 1 đòn chạm vào giây đầu.
- **Cao trào cuối**: phải có cú kết lớn + người thắng đứng thở dốc ~3s; không kết đột ngột.
- **Leo thang**: đòn cuối phim phải "to" hơn đầu phim (đất → trên không → bùng sức).
- **Độ dài**: được lệch ±10s so với yêu cầu; ưu tiên nội dung.

### 2.3 Chưa làm được → Claude đổi sang thứ gần nhất
| Bạn muốn | Hiện tại |
|---|---|
| > 2 nhân vật | chỉ 2 người (Đỏ, Xanh) |
| vũ khí (kiếm, gậy) | DAO: đã có (rơi từ trời giữa phim). Kiếm / gậy: chưa nối vào quy trình nhanh |
| bối cảnh khác rừng tre | rừng tre (có nước, thân trúc gãy); sân thượng: thử nghiệm |
| lời thoại, chữ trên màn hình | chỉ tiêu đề đầu phim + chữ K.O. |
| máu, chém đứt | không có (chỉ hiệu ứng va chạm, nước bắn, trúc gãy) |
| camera tự chọn từng cảnh | camera tự động (theo người bị văng / cận chiêu đặc biệt); muốn góc rộng / góc cao ở nhịp nào thì nói, Claude gắn `cam` |

## 3. Claude trả lại gì
```
✓ <Tên>: 25/25 nhịp · lỗi 0 · K.O. @23.7s · video 30.5s (mục tiêu 30±10) · bác sĩ chữa 2
Đã đổi: (1) "đá bay ngay khi vừa ngã" → thêm nhịp đứng dậy; (2) "3 người" → còn 2 ...
Đề xuất thêm vào engine: #1 nhiều nhân vật (gặp 1 lần) ...
```
Edge mở phát luôn.

**Giai đoạn đầu: mọi chỗ bộ lọc phải né đều ghi vào `ENGINE_BACKLOG.md`** (tăng "lần gặp" nếu đã có) và báo trong mục "Đề xuất thêm vào engine" → bạn chọn mục nào làm để engine ngày càng đủ. Muốn sửa: nói "đoạn X đổi thành Y" → Claude sửa `films/<ten>.py` → chạy lại (vài giây).
