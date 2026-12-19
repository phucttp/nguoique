# Linh vật và tính cách động tác

**Shorts 9:16 · Canvas 2D/2.5D · 60 fps.** Xanh Thiếu Lâm (La Hán Quyền) ép sân bằng tấn thấp và chưởng nặng. Đỏ Cái Bang (Giáng Long Chưởng) đổi trục, lướt và phá thế bằng điểm huyệt giả tưởng.

**Quy ước.** `H` là chiều cao người que đứng thẳng, từ sàn đến đỉnh đầu. `α` là độ đục, từ 0 đến 1. `F00` bắt đầu lần vận công, `T` là khung chạm và `J` là khung bật của pha khinh công. Hai đầu khoảng khung đều được tính. Một khung bằng khoảng 16,7 ms. Các số dưới đây là thông số dựng thử, lấy ý đồ hình ảnh từ nguồn tham chiếu.

## 1. Tham chiếu và quy tắc chuyển sang canvas

| Ý | Quan sát và thông số áp dụng | Nguồn |
| --- | --- | --- |
| Linh vật báo vận công | Đội VFX *Kung Fu Panda 3* dùng ngôn ngữ vòng đồ họa cho khí. Đạo diễn Jennifer Yuh Nelson mô tả bài toán giữ dáng rồng dễ nhận ra dù hình được tạo bằng lửa chuyển động. Dựng ảnh linh vật phía sau người, dùng 5–8 khung hiện, 5–8 khung để đọc bóng rõ và 6–10 khung co. Cho nét đầu/lưng đọc rõ ở α 0,44–0,50, giữ thân nhân vật ở α 1. | [fxguide, phỏng vấn đội VFX](https://www.fxguide.com/fxfeatured/effects-solutions-the-making-of-kung-fu-panda-3/), [Jennifer Yuh Nelson, phỏng vấn về rồng khí](https://www.yahoo.com/entertainment/kung-fu-panda-3-helmer-153047193.html) |
| Khí đã nạp và dấu hiệu trên tay chân | Denjin Charge của Ryu trong *Street Fighter 6* cho thấy nhịp nạp trước rồi dành năng lượng cho đòn sau. Dùng một đầu sáng và đuôi thuôn để báo năng lượng đang nằm trên đúng chi sẽ dùng. Hổ chuyển thành vệt vàng dày 0,020H, quay 1 vòng/18 khung. Rồng chuyển thành vệt cam dày 0,014H, quay 1 vòng/12 khung. Mỗi vệt chỉ chiếm khoảng nửa elip tại một thời điểm. Giảm bề dày và alpha dọc theo đuôi như cách kiểm soát trail trong Unity. | [Capcom, hướng dẫn Ryu](https://www.youtube.com/watch?v=iAs1p3LVdAs), [Red Bull, mục Denjin Charge](https://www.redbull.com/us-en/ryu-character-guide-street-fighter-6), [Unity, chiều rộng và gradient của trail](https://docs.unity.com/en-us/engine/6000.3/manual/visual-effects/lines-trails-billboards/rendering-trails/draw-configure-trail-behind-moving-gameobject) |
| Đòn có sức nặng | Muriel Cartwright (*Skullgirls*) mô tả việc giữ cả hai nhân vật đúng tư thế chạm. Sakurai phân tích cách chỉnh độ rung theo cú đánh. Đặt hit-stop chưởng ở T…T+4, flash trắng ngà–cam ở T…T+1, rồi mới cho Đỏ bật đi ở T+5. Rung camera theo trục chưởng trong 7 khung với biên ngang cực đại 0,024H, biên dọc 0,008H và tắt dần. | [Cartwright, GDC Animation Bootcamp](https://media.gdcvault.com/GDC2014/Presentations/Cartwright_Muriel_Animation_Bootcamp_Fluid.pdf#page=23), [Sakurai, Eight Hit Stop Techniques](https://www.youtube.com/watch?v=tycbMSjDDLg), [Eiserloh, GDC Juicing Your Cameras With Math](https://www.gdcvault.com/play/1023557/Math-for-Game-Programmers-Juicing) |
| Nứt sàn, đá và bụi | Bài VFX của Gabriel Aguiar tách vết vỡ và mảnh bay. Cho nứt xuất hiện ngay dưới chân trụ ở T, đá bật ở T+5…T+7 và bụi trườn thấp từ T+7. Vết nứt có 3 nhánh dài 0,25–0,65H, nét 0,008–0,016H màu `#51413A`. Dùng 4–6 mảnh cỡ 0,025–0,070H, tốc độ bật ban đầu 0,035–0,060H/khung. Bụi `#C8B9A5` α ≤ 0,32 rồi tan trong 18–24 khung. | [Gabriel Aguiar, Ground Cracks](https://www.youtube.com/watch?v=qiAiVa0HtyE), [Ground Slash, mục Debris ở 19:04](https://www.youtube.com/watch?v=qh3TEYUN6cA&t=1144s) |
| Khinh công | David Bordwell phân tích King Hu dựng cú bay qua ba nhịp bật–lướt–đáp. Hồi ký đoàn phim giải thích các thân tre đi ngang khung giúp cảnh *A Touch of Zen* có cảm giác nhanh. Trong nền trắng, giữ bóng Xanh và đường sàn làm mốc, để 2 vệt san hô `#EA5752`, dày 0,009H, α 0,30, dài 0,18–0,32H. Bật 3 khung, lướt 11, đáp 4. Tốc độ ngang ở đoạn lướt đạt 0,08–0,11H/khung. | [Bordwell, phân tích dựng cảnh bay](https://www.davidbordwell.net/blog/2013/06/page/2/), [Hong Kong Film Archive, Making of A Touch of Zen](https://www.filmarchive.gov.hk/documents/6.-Research-and-Publication/06-04_Electronic-Publications/ebook_eng_01.pdf#page=193) |
| Điểm huyệt và phá thế | Các cảnh chi-blocking của *Avatar* dùng phản ứng cơ thể để cho thấy nhân vật mất khả năng tiếp tục động tác. *Kung Fu Panda* cho thấy cùng một chiêu có thể cho kết quả khác khi đối thủ thay đổi. Cho Đỏ chạm một dấu khí tím hư cấu lơ lửng sau đầu Xanh. Dấu rộng 0,045H, sáng 1 khung, tắt trong 4 khung sau chạm. Xanh khựng cục bộ 2 khung rồi hạ thế, còn Đỏ tiếp tục bay. | [Avatar, các cảnh chi-blocking](https://www.youtube.com/watch?v=EntMMsANjT0), [Kung Fu Panda, kịch bản cảnh Tai Lung và Po](https://imsdb.com/scripts/Kung-Fu-Panda.html) |

## 2. Một lần cường hóa ở 60 fps

Khi vận công, đặt hổ/rồng ở lớp sau thân chủ nhân. Khí co về đúng cẳng tay đã chọn từ F00. Khi ra đòn, hiệu ứng chỉ còn vệt bám chi và tia tan tại điểm chạm. Dấu huyệt tím thuộc về quy ước kể chuyện riêng của Cái Bang. Giữ bảng màu tách khỏi khí rồng để người xem đọc được chức năng ngay.

| Nhịp | Xanh · hổ vàng, cẳng tay phải | Đỏ · rồng lửa, cẳng tay ra chưởng |
| --- | --- | --- |
| Vận công | **F00–07.** Hạ tấn khoảng 0,07H. 3 đốm khí vàng thấp sau thân, mỗi đốm 0,016H, α 0 → 0,25. | **F00–05.** Lắng xuống khoảng 0,035H, áo/thân xoay nhẹ theo nhịp. 3 đốm cam sau vai, 0,012H, α 0 → 0,28. |
| Linh vật hiện | **F08–15.** Hổ hiện tại chỗ, kích thước bao 0,70H × 0,55H → 1,25H × 0,80H (rộng × cao), α 0 → 0,48. Vàng `#F3B33E`, nét sáng `#FFE6A0`. | **F06–10.** Rồng hiện cuộn sau thân, 0,55H × 0,65H → 0,95H × 1,10H, α 0 → 0,44. Đỏ cam `#F4543C`, viền `#FFAA43`. |
| Đọc dáng | **F16–23.** Giữ 8 khung, α 0,48, dao động kích thước ≤ 0,03H. Ưu tiên đầu và lưng hổ trên khoảng trắng. | **F11–15.** Giữ 5 khung, α 0,44. Dao động thân ≤ 0,04H, đầu rồng giữ nguyên phía sau vai. |
| Co và nhập khí | **F24–33.** Thu tâm về giữa cẳng tay, co cụm từ kích thước đỉnh về 0,09H, α 0,48 → 0. Dáng hổ mất đi ở F33. | **F16–21.** Thu về giữa cẳng tay từ kích thước đỉnh về 0,07H, α 0,44 → 0. Dáng rồng mất đi ở F21. |
| Khép quỹ đạo | **F34–39.** Mở elip có bán trục 0,11H × 0,055H, nghiêng khoảng 25° so với trục chi. Đầu vệt đi 120° trong 6 khung, α 0,25 → 0,80, bề dày 0,010H → 0,020H. | **F22–27.** Mở elip 0,09H × 0,040H, nghiêng khoảng 35°. Đầu vệt đi 180° trong 6 khung, α 0,25 → 0,82, bề dày 0,007H → 0,014H. |
| Vệt tồn tại đến khi ra đòn | **F40–58.** Quay 20°/khung, hơn 1 vòng trong nhịp giữ và vung chưởng. Đầu vàng α 0,80, đuôi α 0,08, đuôi dài cung 170°. Lấy đà F40–53, đưa tay F54–58. | **F28–42.** Quay 30°/khung, 1¼ vòng trong nhịp giữ và ra đòn. Đầu cam α 0,82, đuôi α 0,06, đuôi dài cung 150°. F28–31 giữ thế, F32–38 lấy đà, F39–42 bung chưởng. |
| Chạm và tắt | **T = F59.** Ép vệt về 0,04H tại lòng bàn tay, tăng α đến 0,90 trong 1 khung. T+1…T+6 rã thành 3–4 tia cục bộ, dài tối đa 0,09H, α về 0. | **T = F43.** Ép vệt về 0,025H, α 0,90 trong 1 khung. T+1…T+4 rã thành 2–3 tia ngắn ≤ 0,05H, α về 0. |

**Gắn vệt với rig.** Lấy tâm và hướng từ hai đầu khớp của cùng một cẳng tay. Vẽ nửa elip phía xa trước chi, nửa gần sau chi. Đầu giữ bề dày trong khoảng 20° đầu, đuôi thu về 0,003H. Khi dùng cẳng chân, chốt bộ phận đó từ đầu lần vận công và lấy trục giữa hai khớp của cẳng chân. Trong phần chờ thêm trước khi ra đòn, tiếp tục vòng quay từ pha hiện tại. Khi đánh hụt, rút vệt ngược về tâm chi và tắt trong 6 khung đối với Xanh, 4 khung đối với Đỏ. Khi vận công bị cắt giữa chừng, hạ alpha của lớp hiện tại về 0 trong 4 khung.

## 3. Tính cách động tác

| Thành phần | Thiếu Lâm · Xanh | Cái Bang · Đỏ |
| --- | --- | --- |
| Tư thế chờ | Hai chân cách 0,60–0,72H, hông thấp, vai gần ngang. Nhịp thở 48–60 khung, độ nhấp nhô ≤ 0,015H. | Hai chân cách 0,35–0,48H, thân hơi nghiêng, lòng bàn tay mở. Chuyển trọng tâm ngang 0,04H trong 14–18 khung. |
| Bộ pháp và ép sân | Bước áp 0,20–0,30H qua 12–16 khung. Đặt chân rõ 3 khung trước khi thân bắt kịp. Chân trụ khóa vào tọa độ sàn, hai bước dồn Đỏ sát biên. | Lướt chéo 0,35–0,55H trong 6–9 khung. Hông dẫn theo đường cong, thân xoay sau 1–2 khung. Đổi nhịp để Xanh dồn lực theo hướng cũ. |
| Lấy đà → chạm → giữ | Chưởng nặng mẫu **14 + 5** khung lấy đà và đưa tay, **1** khung chạm, **4** khung giữ bổ sung. Xanh thu thế trong 12–16 khung, nền chân vững. | Chưởng phá thế **7 + 4** khung lấy đà và bung tay, **1** khung chạm, **1** khung giữ thế tay. Điểm huyệt trên không dùng 1 khung chạm dấu, Đỏ tiếp tục lướt. |
| Người trúng đòn | Đỏ nén thân khoảng 0,06H ở T. T+5 mới bật chân, hông đi trước, tay chân trễ 2 khung. Bay 12–15 khung theo cung thấp, vận tốc ngang đầu 0,12–0,14H/khung và giảm khoảng 6% mỗi khung. Đáp rồi trượt thêm 0,20–0,35H. | Xanh đang xoay thì khựng cục bộ T+1…T+2, sau đó tay hạ và hông trễ 3–5 khung. Xanh chuyển từ hai chân trụ sang một gối trong 8–12 khung, tâm ngang dịch ≤ 0,12H. |
| Hậu quả trên sàn | T bắt đầu nứt dưới chân trụ. T+2…T+4 lan vết nứt. T+5…T+7 bắn đá, T+7 bụi thấp trườn ra. Vết nứt đứng ở tọa độ sàn đến hết trận. | Vệt bụi nhỏ ở điểm bật hoặc đáp, rộng 0,08–0,15H, α ≤ 0,22, tan trong 6–10 khung. Giữ đường sàn liền mạch ở điểm chạm dấu khí. |

**Thứ tự vẽ ở cú chưởng nặng.** T đặt chớp đường kính 0,16H gắn vào điểm chạm. Rig và tọa độ hai nhân vật đứng đến hết T+4, đồng hồ camera, chớp và vết nứt vẫn chạy. Camera lệch ngang lần đầu theo hướng chưởng rồi dao động tắt dần ở T+6. Đá và bụi nằm ở độ sâu sàn, bụi cao ≤ 0,12H. Giữ khung rộng khi Đỏ bắt đầu văng, sau hit-stop mới nới hoặc dịch máy một chút nếu có nguy cơ cắt đầu hay chân.

**Nhịp khinh công qua đầu.** J…J+2 bật, J+3…J+13 lướt, J+14…J+17 đáp. Để một khoảng trắng 0,08–0,15H giữa hai dáng ở đỉnh cung. J+9 cho dấu khí tím `#9A51C7` hiện phía sau đầu, cách đường viền khoảng 0,06H, α 0,65. Chạm dấu ở J+11, lóe tím nhạt `#E6BBFF` α 0,90 trong 1 khung rồi tắt ở J+15. Xanh khựng J+12…J+13. Khi đưa vào animatic dọc, đặt Xanh thấp hơn giữa khung để phần trên còn chỗ cho cung lướt. Giữ nét quỹ đạo ra phía Đỏ đáp.

## 4. Ba cách gài cú lật cuối

| Phương án | Gài ở đâu và khán giả thấy gì | Trả ở cuối trận |
| --- | --- | --- |
| **Đỏ thắng nhờ nhử nhịp đổi trụ của Xanh.** | Đầu trận, hai chưởng Xanh đều có cùng nhịp chân trước làm sàn rung, sau đó vai mới theo. Giữa trận, cho Đỏ thử lướt sớm một lần và bị ép lùi. Sau khi bị đánh văng, Đỏ nhìn chân trụ, giữ thấp thêm một nhịp. | Nhắc lại đúng khung cận bàn chân nện. Đỏ chờ đến lúc Xanh đã dồn thân rồi mới bật qua đầu, chạm dấu khí sau gáy trong lúc Xanh còn xoay theo hướng cũ. Xanh mất thế, Đỏ đáp vững. Storyboard 3 dựng khoảnh khắc trả này. |
| **Xanh thắng nhờ đã tập khóa dấu khí.** | Khoảng một phần ba trận, Đỏ chạm thành công, Xanh khựng rồi quỳ. Ở giữa trận, Xanh thử một nhịp thở có chủ ý trước cú nhử của Đỏ. Dấu khí tím lóe nửa chừng rồi tắt, chân trụ vẫn ghì sàn. Lặp cùng tiếng thở và nét hạ vai ở cả lần thử lẫn lần trả. | Đỏ thấy Xanh để lộ dấu khí và lướt vào đường quen. Xanh khóa dấu bằng nhịp thở đã gài, giữ được chân trụ và chặn đường đáp. Một chưởng ngắn hất Đỏ ra khỏi sàn đấu. |
| **Đỏ thắng nhờ kéo Xanh về đúng phiến sàn đã rạn.** | Ngay cú chưởng lớn giữa trận, lia đủ lâu để thấy một đường nứt hình chữ Y cắt ngang một phiến sàn. Lần hai đi qua, chân trụ Xanh làm mép phiến nhích nhẹ. Đỏ thử lướt qua mép ngoài và để lại một vệt bụi mỏng trên phần sàn chắc. | Đỏ nhử Xanh trở lại đúng vết chữ Y. Mở góc để thấy phiến nghiêng khi Xanh nện trụ. Đỏ lướt qua mặt sàn chắc, chạm dấu khí để ngắt đà sửa thế. Xanh khuỵu ngay trên phiến đã được gài. |

## 5. Dùng ba storyboard

Ba tấm 3:4 đọc từ trái sang phải, từ trên xuống. Các ô là tư thế chính, lấy thời lượng từ bảng 60 fps khi dựng 9:16.

- **Ảnh 1.** Ô 01–02 hạ tấn và tụ khí, 03–05 hiện rồi co hổ, 06–08 chuyển và quay vệt vàng, 09–10 chạm và tắt. Ô 09 minh họa điểm tắt của vệt, lực phản ứng đầy đủ nằm ở ảnh 2.
- **Ảnh 2.** Ô 05–06 giữ tư thế chạm, ô 07 đá và Đỏ cùng bắt đầu bật lên, ô 08–10 cho thấy quãng văng, đáp và nứt còn lại.
- **Ảnh 3.** Ô 03–05 bật và qua đầu, ô 06–07 hiện và chạm dấu khí tím lơ lửng sau đầu Xanh, ô 08–10 Xanh khựng rồi Đỏ đáp. Khi dựng, cho Đỏ tiếp tục sang phải từ ô 05 đến ô 09. Mũi tên ở ô 06 của ảnh minh họa cong ngược hướng chuyển động dự kiến.

<details>
<summary>Đề bài đã dùng với công cụ tạo ảnh</summary>

**Ảnh 1**

```text
Generate a NEW storyboard sheet. The attached Vietnamese storyboard is a style reference ONLY. Portrait 3:4 aspect ratio (864:1152). Solid pure white paper. Exactly 10 equal rectangular storyboard panels in a grid of 2 columns x 5 rows, read left-to-right then top-to-bottom. Narrow gutters and generous 4% outer margins. Compact header. Thin black panel frames, pure white backgrounds, simple gray horizontal ground line and subtle gray contact shadows. Full-body solid blue and red 2D stick figures, simple round faceless heads, round smooth tubular limbs, black outline, expressive readable poses. Friendly classic hand-drawn animation production storyboard matching the reference, brief motion arrows, no realism, no blood. Consistent characters and relative scale. Black Vietnamese sans-serif print, correct accents, no extra text. Each panel has exact numbered label in top left and the exact short caption given below, placed legibly at its bottom. Keep all borders inside page. Clearly distinguish the key action in each panel.
Header "THIẾU LÂM · HỔ VÀNG NHẬP KHÍ".
Blue Shaolin on a white stage. The only materialized animal is a translucent golden tiger behind Blue, it is an emblem visible strictly while charging in panels 03,04,05 only. In 06 it is already an abstract light, never depict a tiger in panels 06 through 10. The light becomes one simple gold elliptical orbit around Blue's right forearm. From panel 09 Red is a second figure on the opposite side. Left-to-right action direction. 
01 "Hạ tấn" — Blue plants both feet.
02 "Tụ khí" — Blue holds stance, subtle amber flecks behind torso.
03 "Hổ hiện" — translucent amber silhouette rises behind Blue.
04 "Hổ rõ" — golden translucent tiger clearly readable behind torso, Blue still charging, tiger faces sideways, remains in place.
05 "Hổ co" — ghostlike outline shrinks toward Blue’s right forearm.
06 "Khí nhập tay" — just abstract compact golden light at right forearm, no animal.
07 "Vệt quấn tay" — one gold ellipse in front of and behind right forearm, no body aura.
08 "Giữ khí" — Blue holds, same forearm orbit visible.
09 "Chạm" — Blue’s cartoon open palm taps Red's upper torso, forearm orbit flattens to a small local gold spark; no animal, no projectile.
10 "Vệt tắt" — both full figures visible, ordinary recovery pose, clean white negative space, no glowing effect.
```

**Ảnh 2**

```text
Generate a NEW storyboard sheet. The attached Vietnamese storyboard is a style reference ONLY. Portrait 3:4 aspect ratio (864:1152). Solid pure white paper. Exactly 10 equal rectangular storyboard panels in a grid of 2 columns x 5 rows, read left-to-right then top-to-bottom. Narrow gutters and generous 4% outer margins. Compact header. Thin black panel frames, pure white backgrounds, simple gray horizontal ground line and subtle gray contact shadows. Full-body solid blue and red 2D stick figures, simple round faceless heads, round smooth tubular limbs, black outline, expressive readable poses. Friendly classic hand-drawn animation production storyboard matching the reference, brief motion arrows, no realism, no blood. Consistent characters and relative scale. Black Vietnamese sans-serif print, correct accents, no extra text. Each panel has exact numbered label in top left and the exact short caption given below, placed legibly at its bottom. Keep all borders inside page. Clearly distinguish the key action in each panel.
Header "THIẾU LÂM · CHƯỞNG NẶNG".
Blue Shaolin left, Red right. Original cartoon fantastical power, no animals anywhere. Orange-white comic flash, small brown-gray floor rocks, restrained dust. Ground cracks from Blue’s planted foot at impact, then Red flies and lands. No close anatomy or realism.
01 "Đỏ lùi" — two fighters full-body facing each other, Red moves right.
02 "Xanh hạ tấn" — Blue settles low and wide, heavy stable silhouette.
03 "Dồn lực" — Blue holds coil, open palm held close, Red guards.
04 "Chưởng tới" — follow-through begins, both silhouettes readable.
05 "Chạm" — cartoon open palm contacts Red's upper torso, compact white-orange burst, Red compresses, first thin cracks at Blue’s planted foot.
06 "Khựng" — near-identical contact pose and small black motion emphasis, floor fracture radiates at front foot.
07 "Đá bật" — irregular small stones jump from floor fissure, Red's feet lift just now.
08 "Đỏ văng" — Red travels far right, feet airborne in simple exaggerated C silhouette, Blue stays rooted.
09 "Đỏ rơi" — Red lands at right, low small beige dust puff, a few chips descend.
10 "Bụi lắng" — Blue balanced, Red seated at far right, floor cracks remain.
```

**Ảnh 3**

```text
Generate a NEW storyboard sheet. The attached Vietnamese storyboard is a style reference ONLY. Portrait 3:4 aspect ratio (864:1152). Solid pure white paper. Exactly 10 equal rectangular storyboard panels in a grid of 2 columns x 5 rows, read left-to-right then top-to-bottom. Narrow gutters and generous 4% outer margins. Compact header. Thin black panel frames, pure white backgrounds, simple gray horizontal ground line and subtle gray contact shadows. Full-body solid blue and red 2D stick figures, simple round faceless heads, round smooth tubular limbs, black outline, expressive readable poses. Friendly classic hand-drawn animation production storyboard matching the reference, brief motion arrows, no realism, no blood. Consistent characters and relative scale. Black Vietnamese sans-serif print, correct accents, no extra text. Each panel has exact numbered label in top left and the exact short caption given below, placed legibly at its bottom. Keep all borders inside page. Clearly distinguish the key action in each panel.
Header "CÁI BANG · KHINH CÔNG ĐIỂM HUYỆT".
Red and Blue are completely faceless original 2D stick figures with simple round heads. Supernatural comic fantasy tag, no injury. An imaginary lilac magic target floats outside Blue's outline behind the head, continuously separated from the silhouette by a white margin. Red only touches the floating lilac symbol, no body contact. Emphasize the overhead airborne arc and opponent delayed cartoon freeze. No tiger or dragon.
01 "Xanh áp sát" — Blue advances, Red crouches to left.
02 "Đỏ đổi hướng" — Red shifts sideways with slender motion cue.
03 "Rời đất" — Red lifts from left, shallow white dust, Blue planted.
04 "Lướt qua đầu" — Red sweeps directly over top of Blue on a sleek arc, generous white spacing.
05 "Qua đỉnh cung" — Red just behind and above Blue, thin coral trail fades.
06 "Dấu huyệt hiện" — a tiny lilac fantasy diamond floats behind Blue’s head, outside silhouette with white gap; Red descends toward symbol.
07 "Chạm dấu khí" — Red taps only the floating lilac diamond, compact lilac magic glint, keep distinct white gap to the featureless Blue body.
08 "Xanh khựng" — Blue freezes comically mid-turn upright, Red continues down and away.
09 "Đỏ tiếp đất" — Red lands lightly at right, Blue kneels slowly.
10 "Phá thế" — Red returns to quiet standing stance, Blue kneels with lowered guard, symbol gone.
```

**Lượt chỉnh ảnh 3 đã chọn**

```text
Edit this original sheet preserving the exact 3:4 format and its visual style. The important panel 07 is already perfect; preserve ALL panels pixel-for-pixel except for two minor corrections in panels 08 and 10. Panel 08 (right column, row 4) correction: move Red's same curled pose straight upward so both Red feet and Red hand are one head diameter above the floor, clearly still airborne, with ground shadow at its original position; keep Red to the right of Blue. Preserve Blue, purple symbol, arrow, frame label and caption. Panel 10 (right column, row 5) correction: reverse the horizontal positions of the two figures inside the drawing area only, to match panel 09 directly to its left. The kneeling Blue must be left and standing Red must be right, turning to face each other. Keep the horizontal ground line, shadows, exact label "10. Phá thế" and exact caption "Phá thế". The art and label in panel 07 must stay as in the original reference, with Red’s real trailing hand and two ordinary human legs. Preserve all of panels 01 to 07 and 09 unchanged; keep the original correct Vietnamese text.
```

</details>
