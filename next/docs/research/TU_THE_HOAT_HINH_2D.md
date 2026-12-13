# Hồi quang · Tư thế và chuyển động 2D

Điều cần đọc đầu tiên là ý định của nhân vật. Dừng phim khi Đỏ ngoái lại. Nếu tắt màu và vệt sao mà vẫn thấy hướng chú ý đã đổi, tư thế đang làm được việc của nó.

![15 khoảnh khắc chính trích từ trình phát](hoi-quang-15-dang.jpg)

## Cách xem và thử

Mở [index.html](../../index.html), chọn **Hồi quang** để xem hai nhân vật biểu diễn. Mở **Diễn hoạt 2D · Dáng và đạo cụ** để kiểm từng đoạn.

1. Chọn **Nhật thực**, bấm **Dáng chính**, bật **Bóng đen**. So khoảng trống giữa cẳng chân đang nâng và tay phía trước ở mức 0%, 100% và 125%. Mức 0% giữ lại phiên bản tiết chế của dáng. Mức 100% là bản tác giả vẽ.
2. Bỏ **Bóng đen**, đổi **Trăng non**, **Tinh cầu** hoặc **Tay không**. Hai lựa chọn đầu thay hình ở tay và giữ các vệt diễn riêng. Tay không tắt các hiệu ứng ánh sáng của động tác. **Theo động tác** khôi phục phối hợp gốc.
3. Bấm **Xem** ở tốc độ 0,25×, sau đó xem ở 1×. Dừng và dùng phím ← → để xem từng khung. Nút **Cả phim** áp các lựa chọn hiện tại cho cả hai nhân vật. Chọn lại **Hồi quang** ở nhóm Kịch bản để xem bản mặc định.

## Bài học đưa vào bản dựng

**Đọc hình trước khi thêm hiệu ứng.** Khi đánh giá tư thế, Anthony Wong gợi ý xét ý nghĩa, bóng hình, đường chuyển động chính và sự đối lập giữa các phần cơ thể. Với người que, bàn tay dễ biến mất nếu nằm sát thân. Trong bản dựng, nét qua gối và khuỷu chỉ bo một đoạn ngắn. Phần lưng vẫn cong để nối đầu với hông. Dáng thu và dáng mở có khoảng trống giữa các chi khác nhau. [Animation Mentor · Building Appealing Character Poses](https://www.animationmentor.com/blog/tutorial-building-appealing-character-poses-for-animation/)

**Phóng đại bằng cả thời gian.** Một dáng chuyển tiếp có thể chỉ lướt qua mắt người xem, còn dáng chính cần thời gian để nhìn. Bản thử cho phép người dựng chỉ định khung giữ. Chẳng hạn, Nhật thực giữ dáng cuối từ khung 80 đến 94 trong đoạn 124 khung. Đây là lựa chọn cho phim này ở 60 fps. [Animation Mentor · Exaggeration](https://www.animationmentor.com/blog/exaggeration-the-12-basic-principles-of-animation/)

**Tách chuyển động chính và chuyển động phụ.** Disney mô tả sự phối hợp giữa lấy đà, biến dạng, nhịp điệu và chuyển động tiếp diễn. Trong engine cũ, khớp có lò xo và tay lại bám đích qua một lần làm mượt. Ở các clip 2D mới, khớp bám dáng được vẽ, còn dải lụa trễ theo quán tính. Nhờ đó nét chính dừng đúng khung trong khi hình vẫn có chuyển động. [Disney Animation · Animation](https://www.disneyanimation.com/process/animation/)

**Chọn điểm nhìn cho từng nhịp.** Khi nhiều nhân vật cùng diễn, khoảng trống và độ tương phản quyết định mắt sẽ theo ai. Mở đầu, Đỏ nâng vầng trăng vàng còn Xanh ôm một ngôi sao. Ở giữa phim, hai người lần lượt chiếm tầng cao rồi cùng rời bậc mây. Cuối phim, hai vệt sáng hội tụ thành một bông hoa. [Disney Animation · The Art of Crowds Animation, mục 3.1](https://cdn.disneyanimation.com/uploads/publications/SIGGRAPH_2025_The_Art_of_Crowds_Animation.pdf)

## Nhịp diễn của phim

| Thời gian | Mục đích | Động tác trong thư viện |
|---|---|---|
| 0–1,30 s | Giới thiệu hai hình dễ phân biệt ở cỡ nhỏ | `inkMoon`, `inkStar` |
| 1,30–3,97 s | Đối chiếu đường cong, đường thẳng và hình elip | `inkSweep`, `inkSpark`, `inkGuard` |
| 3,97–7,60 s | Đưa mắt từ mặt nước lên bậc mây qua ba cung và chùm sao | `inkTriple`, `inkVault`, `inkPulse` |
| 7,60–9,43 s | Hai dáng trên không tạo thành hình đối xứng | `inkDive` |
| 9,43–13,53 s | Đổi nét tay, chân và ánh nhìn. Sao quay về phía sau | `inkMix`, `inkRipple`, `inkReturn` |
| 13,53–17,37 s | Dải sáng nối hai người, một người cuộn lên cao rồi cả hai trở lại mặt hồ | `inkLift`, `inkRoll`, `inkDive`, `inkVault` |
| 17,37–20,55 s | Hợp hai màu và hạ nhịp | `inkBloom` |

## Tái sử dụng

[Thư viện](../../js/render/ink.js) có 22 dáng gốc trong `POSES`, 15 đoạn trong `MOVES` và bản dựng trong `inkFilm()`. Có thể thử riêng [bay chém](../../index.html#move=inkDive), [ngoái bóng](../../index.html#move=inkReturn) hoặc [lộn đôi](../../index.html#move=inkLift). Chọn **Công cụ nâng cao** để xem JSON tương ứng.

- `inkScale` nhận 0 đến 1,25. Hệ số chỉnh biên độ diễn của thân, đầu và tay. Mốc đáp và thời lượng giữ nguyên.
- `inkStage: true` bật máy dọc, dải lụa và ba điểm đáp `cloudLeft`, `cloudCenter`, `cloudRight`. Các điểm này dùng chung tọa độ cho nền vẽ và đích hoạt hình.
- `inkRelic` nhận `auto`, `moon`, `star` hoặc `plain`. `inkSilhouette: true` dùng bản bóng đen để kiểm tra đường nét, kể cả khi xuất video.
- Dùng `runCombatTests('INK')` để kiểm tra dáng chính, vòng lộn, các khớp trong khung và hai tầng địa hình. Kiểm thêm bằng mắt khi đổi thời lượng hoặc đổi đạo cụ.

Các cung sáng, sao và pha vật đôi là chuyển động giả tưởng theo thời gian đã dàn dựng. Chúng chưa có bộ tính va chạm riêng. Các bậc mây là vị trí đáp định trước. Những phim cũ giữ cách diễn ban đầu.
