# Hướng dẫn thêm dữ liệu động tác (Mocap từ video)

Mục tiêu: càng nhiều video tham chiếu tốt → kho chuyển động càng lớn → nhân vật càng mượt, đòn càng đa dạng,
đạo diễn tự động càng ít lặp lại.

---

## 1. Chọn video thế nào (quan trọng nhất)

Công cụ nhận diện nhân vật **bằng màu**, rồi khớp bộ xương stickman vào hình. Video càng "sạch" thì càng chính xác.

| Tiêu chí | Tốt ✅ | Tránh ❌ |
|---|---|---|
| Kiểu nhân vật | stickman **tô màu đặc**, mỗi nhân vật **1 màu riêng** (xanh, cam, đỏ, tím...) | stickman nét mảnh đen trắng, nhân vật cùng màu, có áo/giáp che thân |
| Màu nền | nền **khác hẳn** màu nhân vật (nền trời/tường xám, tối) | nền trùng tông với nhân vật (vd nhân vật cam trên nền lửa/hoàng hôn rực) |
| Góc máy | **nhìn ngang** (side view), thấy rõ cả người | quay từ trên xuống, chéo sâu 3D, cận mặt |
| Camera | đứng yên hoặc lia chậm, ít cắt cảnh | rung lắc, zoom liên tục, cắt cảnh mỗi 0.5s |
| Hiệu ứng | có hiệu ứng nhưng **không che người** quá lâu | nổ sáng trắng toàn màn hình liên tục, khói che người |
| Độ phân giải | ≥ 720p | 360p, mờ, nén nát |
| Tốc độ khung | 24–60 fps | video bị tua nhanh/chậm |
| Độ dài | 10 giây – vài phút, **nhiều pha đánh rõ ràng** | toàn cảnh nói chuyện, đứng im |

**Mẹo cắt đoạn:** chỉ cần giữ phần có đánh nhau. Cắt bỏ intro, outro, màn hình chữ, quảng cáo.
Nhiều đoạn ngắn chất lượng tốt hơn 1 video dài lẫn lộn.

**Ưu tiên nội dung động tác** (để kho cân đối):
- đòn kiếm / vũ khí cầm tay: chém ngang, chém dọc, đâm, chém hất, lộn chém
- vũ khí ném / bay: ném, bắt lại, né vật bay
- tay không: đấm, đá, đá xoay
- di chuyển: lướt, nhảy, lộn, chạy, đáp đất
- phản ứng: đỡ, bị đánh bật, văng, ngã, đứng dậy

## 2. Bản quyền khi lấy video từ YouTube

- Video trên YouTube thuộc bản quyền người làm. Dùng làm **tham khảo chuyển động** (học tư thế, nhịp)
  thì rủi ro thấp; **không** dùng lại hình ảnh gốc, và **không** dựng lại y nguyên một cảnh/đoạn
  choreography của họ để đăng.
- Engine dùng mocap theo kiểu **cắt nhỏ thành kho đoạn ngắn** rồi đạo diễn trộn lại với thư viện chiêu
  → clip ra khác hẳn video gốc. Giữ cách dùng này.
- Tốt nhất về lâu dài: tự làm/tự quay video tham chiếu, hoặc dùng video có giấy phép cho phép tái sử dụng.

## 3. Đưa video vào dự án

1. Đặt file vào thư mục `Video/`, đặt tên ngắn không dấu: `Video/mau2.mp4`, `Video/kiem_dao.mp4`...
2. Ghi lại vài dòng gửi kèm (để xử lý đúng):
   - nhân vật nào màu gì, cầm vũ khí gì (vd: "đỏ = rìu, tím = tay không")
   - đoạn nào hay nhất (giây), đoạn nào bỏ (vd: "bỏ 0–5s intro")
   - nhân vật nào muốn học kiểu đánh nào
3. Nhắn Claude: **"xử lý video Video/mau2.mp4"** + mấy dòng trên. Phần còn lại Claude làm.

## 4. Quy trình xử lý (Claude làm — ghi lại để biết đang xảy ra gì)

Công cụ ở `tools/roto/` (Python + OpenCV + numpy, chạy được trên máy này):

| Bước | Lệnh | Kết quả |
|---|---|---|
| 0. Dò màu | xem frame mẫu, chỉnh ngưỡng màu HSV trong `skel.py → masks()` cho từng nhân vật | mask tách nhân vật sạch |
| 1. Bắt chuyển động | `set ROTO_VIDEO=Video/mau2.mp4` rồi `python tools/roto/track.py 0 9999 track_mau2.json` | khung xương mỗi frame (~1 phút xử lý / 1 giây video) |
| 2. Kiểm tra bằng mắt | `python tools/roto/overlay.py track_mau2.json ov.png 1,2,3...` | ảnh khung xương đè lên video |
| 3. Đổi sang engine | `python tools/roto/convert.py track_mau2.json js/mocap.js` | tư thế engine từng frame, tự nội suy frame lỗi, làm mượt nhẹ |
| 4. Cắt kho đoạn | `python tools/roto/segment.py js/mocap.js` | đoạn ngắn + phân loại (attack/move/air/idle/motion) + bảng nối mượt |
| 5. So sánh | `python tools/roto/compare.py both 0 6 cmp.png 0.5,1,1.5` | video gốc cạnh engine |

Cách khớp: dùng chính bộ xương engine (đầu to, thân ngắn, tay chân dài theo tỉ lệ trong `stickman.js`),
neo đầu = khối tròn dày nhất, dịch/xoay/co giãn cho trùng mask, frame sau bắt đầu từ frame trước;
lưỡi kiếm sáng được tách riêng để biết góc vũ khí và tay cầm.

## 5. Nhiều video → 1 kho chung (khi có video thứ 2)

Hiện `js/mocap.js` chứa dữ liệu của `mau1.mp4`. Khi thêm video, Claude sẽ:
- lưu mỗi video thành 1 nguồn riêng (`src` = `mau1.blue`, `mau2.do`...) trong cùng kho,
- gắn **phong cách** cho mỗi nguồn (kiếm / luân / tay không / rìu...) để đạo diễn chỉ lấy đòn hợp vũ khí,
- chuẩn hoá tỉ lệ người giữa các video (người trong video khác có thể to/nhỏ, chân dài/ngắn khác),
- loại đoạn kém (khớp sai, bị che nhiều) khỏi kho.

## 6. Mỗi video mới sẽ cải thiện gì

- **Mượt hơn:** nhiều đoạn → motion graph có nhiều lựa chọn nối đoạn có tư thế gần nhau → ít "khựng" ở chỗ nối.
- **Ít lặp:** đạo diễn có nhiều đòn để bốc.
- **Phong cách mới:** mỗi vũ khí/nhân vật mới trong video → 1 phong cách đánh mới cho nhân vật trong engine.

## 7. Giới hạn hiện tại

- Nhân vật bị hiệu ứng che gần hết → frame đó được nội suy (đúng hướng, kém chi tiết).
- Hai nhân vật **cùng màu** → chưa tách được.
- Vũ khí ném/bay (song luân) **chưa được dò** → đang làm tiếp: dò vũ khí theo màu riêng để biết lúc ném/bắt và quỹ đạo bay.
- Cảnh quay 3D/góc chéo → khung xương 2D sẽ sai tỉ lệ.
