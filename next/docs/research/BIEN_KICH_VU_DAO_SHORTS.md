# Biên kịch, vũ đạo và hệ thống vũ khí cho phim stickman ngắn

Nghiên cứu cho StickmanShortsEngine · 12/12/2026 · Phim dọc 9:16, hai nhân vật, ít hoặc không thoại. Phần đo khán giả lấy YouTube Shorts làm bối cảnh. Đây là đề xuất để dựng thử, chưa có số liệu người xem của kênh.

**Đề xuất cho bản dựng kế tiếp** — Giữ hai lần va chân mở đầu của *Liên hoàn cước*. Cho Đỏ nhận ra mình cứ bắt chước nhịp của Xanh. Lần thứ ba, khán giả thấy Đỏ sắp lặp lại rồi chủ động đổi nhịp. Dành cú máy đẹp nhất cho khoảnh khắc lựa chọn ấy. Bản thử chỉ cần hai nhân vật, mặt nước và các chuyển động đã có.

[Đối chiếu phim hiện tại](#phim) · [Nguồn và bài học](#nguon) · [Cách viết](#viet) · [Vũ đạo](#vu-dao) · [Vũ khí và đạo cụ](#dao-cu) · [Hai bản dựng thử](#thu) · [Đo khán giả](#do) · [Ưu tiên engine](#engine)

<a id="phim"></a>

## 1. Xem lại Liên hoàn cước bằng mắt người xem

[Bảng 20 khung hình lấy trực tiếp từ trình phát](lien-hoan-cuoc-20-khung.jpg) · [Kịch bản tác giả](../../films/lien_hoan_cuoc.py) · [Bản engine thực sự phát](../../js/director/scripts.js#L232)

Đã chạy kịch bản bằng Edge qua trình phát của dự án, lấy thời điểm phát `videoT` khi nhật ký nhịp và va chạm thay đổi, rồi đối chiếu với các khung hình. Các mốc dưới đây tính bằng giây **trên video**, làm tròn tới 0,01 giây. Ví dụ lệnh K.O. ở khoảng 35,3 giây mô phỏng xuất hiện tại 39,90 giây phát vì có khựng và quay chậm. Phim dài khoảng 43,3 giây. Ảnh là mẫu tĩnh, nhận xét âm thanh bên dưới là đề xuất phối âm.

| Mốc phát | Điều quan sát được | Câu hỏi biên tập và cách thử |
|---|---|---|
| 0,48 | Ghi chú muốn Đỏ đỡ được. Engine ghi Xanh trúng. Hình đầu đã có xung đột trong nửa giây. | Có thể giữ cú trúng để Đỏ vào vai cửa dưới. Nếu cần hai bên ngang cơ, đổi cách dàn cảnh và kiểm lại phản ứng. |
| 1,72 và 5,07 | Cả hai lần engine báo va đòn đồng thời. Lần đầu ghi chú lại muốn cả hai cùng trúng. | Hai hình gần đối xứng tạo sẵn một quy luật. Cho người xem chờ xem ở lần ba ai sẽ làm khác. |
| 13,67–19,37 | Cách nhau 5,70 giây giữa hai kết quả va chạm. Đỏ lao đi lúc 14,38. Ở 16,50 và 18,50 hai người đã gần như về thế chờ. Nhịp kế bắt đầu 18,92. | Phần đầu khoảng này có di chuyển và đổi bên. Thử rút riêng phần chờ sau khi ổn định, hoặc để một người nhìn thấy dấu hiệu làm họ đổi ý. Đặt hai bản cạnh nhau khi xem. |
| 23,97–26,98 | Đỏ bật sức. Kịch bản muốn Đỏ chặn, đáp trả trúng rồi né. Thực tế Xanh trúng lúc 25,53, Đỏ bị né lúc 26,20, Xanh lại trúng lúc 26,98. | Đây có thể thành một cú lật giả rất hay nếu Đỏ nhận ra sức mạnh chưa giải quyết được vấn đề. Nếu muốn Đỏ thực sự lật thế tại đây, cả ba nhịp phải phục vụ ý đó. |
| 28,50–30,03 | Đạo cụ xuất hiện giữa lúc hai người còn chồng hình. Ở 29,10 chúng khá nhỏ trên nền tre. Hai nhịp cùng bắt đầu 29,60, kết quả là hai lần đỡ cách nhau 0,18 giây. | Ý đồ là một lần chạm chung. Chọn đúng một điểm nhìn và một âm nhấn nếu đó là sự kiện bắt buộc. Cần cho khán giả hiểu điều gì vừa thay đổi với cả hai. |
| 34,87–39,90 | Đỏ bắt đầu tụ lực, trúng ở 36,67, có chuyển động theo trục dọc, nước bắn và K.O. | Chiều cao khung dọc phát huy tác dụng ở cuối. Gieo hình ảnh mặt nước hoặc bóng phản chiếu từ đầu để người xem có thể nối hai đầu phim. |

### Vì sao báo đạt vẫn có thể kể sai chuyện

- **Ý đồ, lệnh đã sửa và kết quả thực tế là ba lớp riêng.** Ở nhịp 29, tác giả muốn Đỏ đáp trả trúng. Công cụ đổi phản ứng thành né. Bản phát giữ được sự liên tục về kỹ thuật nhưng đổi người chiếm ưu thế. Ngay cả khi lệnh đỡ còn nguyên, hình học vẫn có thể cho kết quả trúng như nhịp 28. [Kịch bản](../../films/lien_hoan_cuoc.py#L42) · [Lệnh đã sửa](../../js/director/scripts.js#L272) · [Quy tắc sửa](../../tools/film/filmdoctor.py#L87)
- **Một khoảng chờ có thể biến mất khỏi báo cáo.** Nhịp 23 có `after: 'near'` và `maxWait: 4.5`. Từ 14,38 đến 18,90 là khoảng 4,52 giây. Timeline chỉ ghi cảnh báo chờ quá lâu nếu chưa gán `maxWait`. Test FILM in khoảng lặng ra màn hình, điều kiện đạt xét số nhịp, giật, thời lượng và tỷ lệ dính hình. [Timeline](../../js/combat/timeline.js#L90) · [Kiểm tra FILM](../../js/tests/tests.js#L948)
- **Máy quay trong sổ tay có hai chỉ dẫn trái nhau.** Mục 2 khuyên đổi khung sau khoảng 1,5 giây, mục 7 phản ánh góp ý nhức đầu và khuyên giữ 3–4 giây. Ba bố cục nền đang dùng dài 3,6 / 3,2 / 3,6 giây, có thể bị góc máy theo sự kiện ghi đè. Nên quyết định theo thông tin cần thấy trong từng pha. [Sổ tay](../../../BIENKICH.md) · [Camera đang chạy](../../js/combat/duel.js#L213)

### Đọc lại phim mẫu của dự án

Hai bảng ảnh có sẵn của `mau3` cho thấy ở 7,75–13,75 giây, hàng rào và mép sàn khá ổn định, trong khi hai hình đổi bên và thay đổi độ cao liên tục. Từ 24 đến 38 giây, một đường ngang dài ở hậu cảnh giúp định vị hai người. Ở 40–44 giây, các mốc nền đổi rõ. Có thể học cách để nền làm thước đo chuyển động. Mẫu này nằm ngang và có phần đếm ngược, nên cần thử riêng cách mở đầu trên màn hình dọc. [Ảnh dày 0,25 giây](../../../out/vidbeat/mau3_day.jpg) · [Tổng quan cách 2 giây](../../../out/vidbeat/mau3_tongquan.jpg)

`vidbeat.py` đếm số cặp khung hình khác nhau vượt ngưỡng sáng và số lần vượt phân vị 90 của chính đoạn phim. Một lần lia máy có thể vượt ngưỡng nhiều khung liên tục. Một nhân vật đứng yên giữa nền chuyển động vẫn tạo sai khác. Vì vậy, con số “37 lần chuyển khung” trong sổ tay cần được kiểm lại bằng mắt trước khi dùng làm số lần cắt. Khi nghiên cứu thêm, ghi riêng **cắt cảnh, chuyển động máy, đổi người dẫn, thay đổi mục tiêu**. [Cách tính](../../../tools/vidbeat.py#L17)

<a id="nguon"></a>

## 2. Những gì có thể học từ các nguồn

| Nguồn và phạm vi | Điều rút ra | Áp dụng cho dự án |
|---|---|---|
| Cộng đồng stickman | Hyun’s Dojo chấm giải 2025 theo 65 điểm hoạt họa và 35 điểm kể chuyện, sáng tạo. Đây là tiêu chí của một giải cụ thể. | Khi duyệt, ghi cả phản hồi về chuyển động lẫn điều khiến khán giả nhớ nhân vật. [Thể lệ Hyun’s Dojo](https://www.hyunsdojo.com/?p=6572) |
| Phim stickman không thoại | Trong *Animation vs. Math*, người xem được làm quen với ký hiệu đơn giản trước khi hệ quả của chúng lớn dần. Phim dài gần 14 phút. | Mượn cách dạy một quy luật qua hình ảnh. Rút số lần biến đổi khi làm Short. [Phân tích của Cartoon Brew](https://www.cartoonbrew.com/shorts/alan-becker-animation-vs-math-short-231255.html) |
| Kể chuyện không thoại | Các đạo diễn Aardman kể họ loại những ý phải cần lời mới hiểu, giữ phần có thể diễn bằng hình và vẫn có cảm xúc. | Nếu phải viết “Đỏ đã hiểu ra” trong ghi chú, tìm một hành vi thay thế mà người xem có thể chỉ vào. [Phỏng vấn Aardman](https://www.awn.com/animationworld/aardman-baaack-cinemas-shaun-sheep-movie) |
| Biên đạo hoạt hình | Rodolphe Guenoden nói về cách mỗi cảnh hành động phản ánh một bước trong hành trình nhân vật, với phong cách riêng cho từng người. | Thử đổi màu hai nhân vật. Nếu khán giả vẫn gọi được ai đang làm gì bằng tính cách, vũ đạo đã kể chuyện. [Phỏng vấn về Kung Fu Panda 2](https://www.awn.com/animationworld/getting-more-fast-and-furious-kung-fu-panda-2) |
| Cách con người hiểu phim | Tổng quan nghiên cứu liên hệ quan hệ nhân quả với hiểu và nhớ truyện. Trong một thí nghiệm xem phim, đứt mạch hành động ảnh hưởng mạnh tới cách người xem chia sự kiện. | Dùng quan hệ “vì thế” giữa các pha. Sau khi đổi góc, giữ một chuyển động hoặc một điểm nhìn nối tiếp. Nghiên cứu này không đo tỷ lệ xem Shorts. [Tổng quan về nhân quả](https://pubmed.ncbi.nlm.nih.gov/38734531/) · [Magliano và Zacks](https://pubmed.ncbi.nlm.nih.gov/21972849/) |
| Dựng hình trước khi diễn | Disney bắt đầu từ phác thảo, dần làm rõ cảm xúc, nhịp và bố cục. Đội *Arcane* dùng storyboard để thiết kế chuyển động máy và mạch cảnh. | Duyệt vài hình then chốt cùng bản dựng thô có thời gian, sau đó mới chọn động tác nối. [Disney Story](https://www.disneyanimation.com/process/story/) · [Fortiche trả lời AWN](https://www.awn.com/animationworld/unveiling-arcane-conversation-pascal-charrue-and-alexis-wanneroy) |

<a id="viet"></a>

## 3. Viết một trận đấu thành câu chuyện

**Viết câu cuối trước.** Ví dụ “Đỏ thắng vì lần đầu tiên cậu chịu chậm hơn Xanh”. Câu này cho biết phải gieo thói quen nào ở đầu phim, Xanh sẽ khiến nó lộ ra thế nào và người xem cần thấy gì ở cuối.

| Việc cần quyết định | Ví dụ cụ thể | Dấu hiệu trên màn hình |
|---|---|---|
| Người xem đang chờ điều gì? | Hai người cứ chuyển động như soi gương. Ai sẽ phá nhịp? | Trùng hai dáng lớn, cùng bật khỏi tâm hình. |
| Mỗi người muốn gì? | Xanh muốn chứng minh mình luôn dẫn trước. Đỏ muốn theo kịp bằng mọi giá. | Xanh có thời gian ngoái nhìn. Đỏ vừa đáp đã vội bật theo. |
| Cái giá của thói quen là gì? | Càng đuổi theo, Đỏ càng hấp tấp. | Nhịp thở và dáng hồi phục hai người ngày càng khác. |
| Nhân vật biết thêm điều gì? | Trên mặt nước, Đỏ thấy mình cứ lặp lại hình Xanh. | Hai gợn sóng song hành. Đỏ nhìn xuống rồi nhìn lên. |
| Lựa chọn mới là gì? | Lần thứ ba Đỏ chủ động ngừng giữa tư thế quen. | Xanh vẫn đi hết đường cũ. Khán giả thấy khoảng trống nơi lẽ ra hai người gặp nhau. |
| Hình cuối trả lời ra sao? | Đỏ bình thản. Xanh lại bắt chước nhịp thở của Đỏ. | Hai vai hạ xuống lệch nhau, vai trò đã đổi. |

**Ba kiểu mở để thử cùng một phần thân phim**

- **Nghịch lý thị giác** — Hai hình khác màu chuyển động khớp nhau tuyệt đối. Một bên dừng, bóng dưới nước còn đi tiếp. Phương án này cần hiệu ứng phản chiếu độc lập.
- **Câu hỏi bằng hành động** — Mở ngay lúc hai dáng gần đối xứng sắp gặp nhau, để khán giả chờ kết quả. Có thể dựng bằng chuyển động hiện tại.
- **Tính cách** — Xanh thong thả đếm nhịp bằng mũi chân trong khi Đỏ đã thở dốc. Khi Xanh ngừng đếm, Đỏ vẫn tiếp tục. Cần diễn xuất nhỏ ở chân và vai.

**Cách tạo nhiều tập có bản sắc.** Giữ một thói quen dễ nhận ra và thay bài toán của từng tập. Ví dụ tập đầu Đỏ học cách chậm lại, tập sau Xanh phải kiên nhẫn chờ Đỏ cùng hoàn thành mục tiêu, tập thứ ba hai người mất dấu màu và khán giả phải nhận ra họ qua nhịp chuyển động. Mỗi tập tự trả lời câu hỏi đã mở. Hình cuối có thể gợi mối quan hệ cho tập sau.

**Phép thử khi cắt cảnh.** Thử bỏ cả một pha. Nếu nhân vật sau đó vẫn biết đúng từng ấy, muốn cùng một thứ, đứng ở cùng chỗ và người xem vẫn đoán kết quả như cũ, pha ấy có thể rút. Có thể giữ một nhịp thuần biểu diễn nếu nó là điểm thưởng mà màn mở đã hứa.

<a id="vu-dao"></a>

## 4. Vũ đạo đối kháng cho hai hình người que

### Dựng hai người như một cặp diễn viên

Một người có thể dẫn bằng chuyển động, người kia dẫn bằng phản ứng. Khi cả hai cùng bùng nổ, mắt người xem cần một đích chung. Tony Zhou phân tích cách đặt hành động và phản ứng chung hình. Một animator của *Spider-Man 2* kể đã dựng vài sự kiện chính bằng các dáng tương phản, rồi mới nối phần còn lại. [Every Frame a Painting](https://vimeo.com/113439313) · [Animation Mentor về dựng cảnh đối kháng](https://www.animationmentor.com/blog/whats-the-best-workflow-for-animating-a-shot/)

| Nhịp diễn | Đỏ | Xanh | Mắt khán giả |
|---|---|---|---|
| Báo trước | Hơi nhô người như sắp đi trước | Mới chỉ nghiêng đầu | Chuyển động sớm của Đỏ |
| Chờ | Đổi trọng tâm lần nữa vì sốt ruột | Giữ đường vai bình thản | Khoảng trống giữa họ |
| Bùng | Di chuyển thành một đường ngắn, dứt | Di chuyển theo cung rộng | Điểm hai đường hình gặp nhau |
| Hệ quả | Dư đà, phải lấy lại thăng bằng | Đã ổn định và quay đầu quan sát | Hai kết quả khác nhau trong cùng khung |
| Chuyển ý | Lần này ngẩng lên chậm | Mất tự tin, lặp lại tín hiệu cũ | Người vừa đổi quyết định |

Để thử ở 60 fps, lấy **một giây** làm bài tập. Phác các hình tại khung 0, 12, 18, 22, 36 và 59. Lần lượt là chờ, chuẩn bị, bùng chuyển động, điểm nhấn, nhận hệ quả, quyết định tiếp. Dựng lần hai bằng cách kéo dài chờ và rút đoạn nối, giữ tổng một giây. Nếu hai bản đọc ra hai tính cách khác nhau thì đã tìm được biến số đáng dùng. Đây là lịch thử tự đặt cho một động tác hoạt hình, có thể thay theo từng cảnh.

### Kiểm tra chuyển động từ lớn tới nhỏ

1. **Dáng và khoảng âm.** Tô đen nhân vật, ẩn vệt sáng. Kiểm tra đầu, thân, hướng chuyển động và khoảng hở giữa hai hình ở trước, trong và sau điểm nhấn. Cho phép nhập hình thật ngắn khi muốn người xem thấy chúng hợp thành một khối, sau đó tách rõ.
2. **Trọng lượng.** Theo đường đi của hông qua các hình. Điểm tựa đã đổi trước khi khối thân trôi đi chưa? Nếu hai bàn chân cùng trượt trên nền trong lúc nhân vật đang suy nghĩ, người xem có thể đọc thành mất thăng bằng. Khi đáp, thử cho thân dừng trước phần chi tiết phụ.
3. **Nhịp và khoảng cách từng hình.** Cùng một thời lượng, khoảng cách giữa các dáng có thể nhỏ dần, tăng vọt hoặc ngắt đột ngột. Xanh thiên về đường cong liền mạch. Đỏ thiên về hình khối rõ và khoảng ngừng. Cho hai người mượn nhịp của nhau đúng lúc tính cách thay đổi.
4. **Khoảng lặng có diễn xuất.** Giữ thân tương đối yên, chỉ đổi một chi tiết có nghĩa như góc đầu, vai hạ hoặc ánh sáng tắt. Một nhịp nghỉ là lúc nhân vật nhận ra điều gì đó. Cử động nền chỉ giúp cảnh còn sống.
5. **Mocap và cường điệu.** Lấy chuyển động thật làm tham chiếu cho chuyển trọng tâm. Chọn tư thế khán giả phải nhớ rồi điều chỉnh độ giữ và hình dáng. Phát 60 fps vẫn có thể giữ hình chính qua nhiều khung. Kiểm tra lại khi bỏ hiệu ứng nhòe và khi trả về tốc độ thật. [Nguyên lý hoạt hình](https://www.animationmentor.com/blog/tutorial-12-principles-of-animation/) · [Chuyển trọng tâm](https://www.animationmentor.com/blog/animation-tips-tricks-what-makes-or-breaks-a-good-body-mechanics-shot/) · [Giữ dáng có chuyển động](https://www.animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold/) · [Mark Edwards về thay đổi nhịp giữ hình](https://www.awn.com/animationworld/mark-edwards-talks-visual-development-puss-boots-last-wish)

### Camera dọc, hiệu ứng và âm thanh cùng kể một ý

| Thông tin quan trọng | Hình và máy quay | Âm thanh thử nghiệm |
|---|---|---|
| Ai đứng đâu | Cỡ trung có cả hai và một mốc cố định. Khi đổi bên, cho thấy đường đi qua nhau hoặc mở lại toàn cảnh. | Giữ tiếng nền liên tục qua chuyển góc để nối không gian. |
| Sắp có chuyện | Chừa khoảng trống theo hướng nhìn. Khi nhân vật chú ý đến vật nhỏ, bớt lá, bụi và vệt sáng cạnh nó. | Hạ bớt một lớp nhạc, cho tín hiệu của đạo cụ vào trước một nhịp. |
| Hai người cùng hành động | Cho hai đường hình hội vào một điểm. Dùng chiều cao để thấy người đi lên, người ở dưới và nơi sẽ đáp. | Dùng chung một âm nhấn cho một sự kiện. Chừa khoảng nghe dư âm. |
| Người xem cần hiểu ai vừa đổi ý | Giữ hình qua phản ứng, có thể tiến gần sau khi đã rõ vị trí. | Có thể bỏ âm nhấn khán giả đang chờ, để một tiếng thở hoặc giọt nước thay thế. |
| Đã phân thắng bại | Cần thấy tư thế của cả hai trước khi chữ K.O. phủ lên. Giữ phần đuôi đủ để thấy điều thay đổi. | Trả lại mô-típ đầu phim với một thay đổi nhỏ, như âm thứ hai tới trễ. |

Trong bảng ảnh hiện tại, các khung 16,50 và 18,50 dành nhiều diện tích phía trên cho rừng và trăng. Thử nâng cỡ nhân vật ở đoạn đọc phản ứng rồi trả khoảng trống khi có chuyển động dọc. Kiểm tra bản thu nhỏ ở kích thước điện thoại, đặc biệt mép phải và đáy có giao diện Shorts. [Dựng hành động và địa lý cảnh](https://blog.frame.io/2019/01/31/editing-action-scenes/) · [Disney Editorial & Sound](https://disneyanimation.com/process/editorial--sound/) · [Hướng dẫn vùng hiển thị YouTube](https://support.google.com/youtube/answer/16215842?hl=en)

<a id="dao-cu"></a>

## 5. Hệ thống vũ khí nhìn từ biên kịch và hoạt họa

### Hiện trạng trên màn hình

Bộ dựng nhanh khởi tạo hai nhân vật tay trống. `weaponDrop` nhận một loại chung cho cả hai. Hình đang rơi dùng một mẫu vẽ cố định, trong khi hình sau khi nhận có phân loại riêng. Đoạn này có thể tạo cảm giác đổi hình vô cớ nếu chỉ mở rộng danh sách tên. Cần duyệt ba hình cạnh nhau — vừa xuất hiện, lúc đổi chủ hoặc chạm tay, và sau khi ổn định. [Khởi tạo phim](../../tools/film/phim.py#L19) · [Cảnh rơi](../../js/combat/duel.js#L110) · [Hình khi nhân vật mang đạo cụ](../../js/combat/weapons.js#L127)

Ở *Liên hoàn cước*, thử kể lại đoạn cuối bằng lời sau khi bỏ hồi đạo cụ. Đỏ vẫn có thể bật sức, lên cao và thắng. Cách kiểm tra tiếp theo là dựng hai phiên bản, một bản rút hồi này và một bản cho đạo cụ gieo dấu hiệu từ sớm rồi buộc Đỏ phải chọn. Câu cần hỏi người xem là “Món đồ làm thay đổi quyết định nào?”.

### Thiết kế theo quy luật mà khán giả nhìn thấy

Mượn từ thiết kế phép thuật của Brandon Sanderson ý tưởng để khán giả hiểu quy luật trước khi nó giải quyết xung đột, khai thác giới hạn và phát triển sâu thứ đã có. Với hình ảnh nhỏ, mượn nguyên tắc nhận diện bằng bóng dáng và phân cấp hiệu ứng của Riot. Đây là suy luận thiết kế từ văn học và trò chơi, cần kiểm bằng phim của mình. [Quy luật và giới hạn](https://faq.brandonsanderson.com/knowledge-base/what-are-sandersons-laws-of-magic/) · [Phát triển ý tưởng đã có](https://www.brandonsanderson.com/blogs/blog/sandersons-third-law-of-magic) · [Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/)

**Mẫu hồ sơ cho từng đạo cụ giả tưởng**

| Câu hỏi biên kịch | Ví dụ “Vòng Vọng” |
|---|---|
| Nhìn thoáng qua nhận ra bằng gì? | Vòng tròn khuyết lơ lửng sau vai. Khi tắt, khe hở rộng hơn. Vẫn đọc được ở ảnh xám. |
| Quy luật nào diễn được bằng một hình ngắn? | Khi vòng khép lại, bóng sáng lặp đúng dáng vừa rồi của người đang mang vòng sau một tiếng chuông. |
| Giới hạn nào gây rắc rối? | Nó chỉ nhớ một dáng và không biết chủ nhân vừa đổi ý. |
| Ai biết điều gì? | Khán giả thấy bóng lặp trước. Xanh mải biểu diễn. Đỏ để ý từ lần hai. |
| Dấu hiệu nào báo sắp đổi trạng thái? | Khe hở hẹp dần, âm chuông chỉ vang lúc khe khép. Có thể hiểu khi tắt tiếng. |
| Hệ quả nào còn lại sau hiệu ứng? | Một dáng cũ vẫn hiện trong khi người thật đã dừng. Hai hình đối lập khiến khán giả nhận ra quy luật. |
| Nếu bỏ nó thì mất gì? | Mất khoảnh khắc Xanh nhận ra người đang thi với mình ở cuối chính là bóng của mình. |

**Ba hướng khác để lên ý tưởng cho cả loạt**

| Đạo cụ nguyên bản | Ngôn ngữ hình ảnh | Giới hạn và tình huống kịch |
|---|---|---|
| Dải Mực | Một nét đen uốn sau chuyển động, nhạt theo thời gian | Nét chỉ hiện trên nền sáng. Khi trời tối, nhân vật phải tự nhớ nhịp thay vì nhìn đường cũ. |
| Huy hiệu Đổi Màu | Hai nửa sáng tối hoán đổi màu của người mang | Màu đổi nhưng thói quen còn nguyên. Khán giả đoán ai là ai qua dáng đi trước khi màu trở lại. |
| Chuông Ngược | Cánh hoa trên mặt chuông mở mỗi khi cả hai cùng dừng | Càng tranh phần biểu diễn, chuông càng im. Muốn nghe nốt cuối, hai đối thủ phải cùng nhường nhịp. |

**Vòng đời hình ảnh đề xuất.** Ghi riêng nhận dạng vật, người đang mang, trạng thái nhìn thấy, dấu hiệu chuyển trạng thái và thông tin mà khán giả đã biết. Một vật có thể xuất hiện ở nền, được chú ý, gắn với một người, đổi trạng thái rồi rời cảnh. Mỗi lần đổi phải có hình trước và sau nhất quán. Khi vật rời khung, vẫn cần biết nó đang thuộc về ai để dựng góc tiếp. Dùng cùng ngôn ngữ hình dáng ở các cỡ cảnh. Thiết kế riêng tín hiệu khi một vật là **mục tiêu tranh giành**, **dấu hiệu nhận dạng** hay **nguồn quy luật**. Chỉ nên đặt một vai trò làm trọng tâm trong mỗi đoạn.

**Cách phân cấp hiệu ứng.** Lúc khán giả đang học quy luật, cho đạo cụ có độ tương phản cao nhất tại điểm cần nhìn. Khi họ đã hiểu, giảm tín hiệu về một nét hoặc một nhịp âm. Tới cao trào, cho người xem thấy cùng dấu hiệu ấy trong tình huống mới trước khi hiệu ứng lớn bật lên. Kiểm lại ở ảnh đen trắng, tắt âm, sau đó chỉ nghe âm để xem mỗi nhân vật còn có nhịp riêng hay không.

<a id="thu"></a>

## 6. Hai bản dựng thô để kiểm chứng

Các mốc là thời lượng **đề xuất** cho storyboard có thời gian (animatic). Đây là hai ý tưởng độc lập, chưa chạy qua trình sinh phim.

### Bản A · Lệch một nhịp · 30 giây

**Dùng lại thư viện hiện có.** Giữ Đỏ thắng, Xanh dẫn nhịp và rừng tre. Ưu tiên thử bản này trước vì nó kiểm được cách viết mà chưa cần thêm hệ thống mới. Phương án này bỏ hồi đạo cụ, dùng nhịp dừng và thay đổi tư thế sẵn có để diễn sự lựa chọn.

| Giây | Khung hình cần dựng | Điều người xem có thể dự đoán |
|---|---|---|
| 0–2 | Mở sát khoảnh khắc hai dáng đối xứng va nhau ở tâm hình. Gợn nước tách đôi. | Hai người ngang nhau. |
| 2–6 | Xanh ổn định trước, Đỏ vội lặp động tác. Cùng dáng đối xứng xuất hiện lần hai, Đỏ cần thêm một nhịp để lấy lại thăng bằng. | Xanh đang điều khiển tốc độ. |
| 6–11 | Khung rộng giữ lại qua pha đổi bên và chuyển động trên cao. Đỏ vừa đáp đã cố chạy theo. | Đỏ càng đuổi càng mệt. |
| 11–15 | Đỏ bùng sáng và vẫn chậm một nhịp. Xanh đứng yên nhìn lại. Đỏ thở, đứng thẳng, thôi đuổi. | Sức mạnh vẫn chưa giải quyết được chuyện gì. |
| 15–20 | Lặp đúng bố cục mở đầu. Xanh bắt đầu hình quen thuộc. Đỏ ở lại dưới đất. Chỗ đáng lẽ hai người gặp nhau chỉ còn một vệt nước. | Người xem tự phát hiện quy luật bị phá. |
| 20–26 | Giữ cả hai trong hình khi Xanh đi hết quán tính và Đỏ chuyển từ chờ sang chủ động. Dành chuyển động dọc và tiếng trầm lớn nhất cho kết quả. | Đỏ đã chọn được nhịp của mình. |
| 26–30 | Mặt nước lắng. Xanh nằm nghỉ, Đỏ lấy lại hơi. Khi dáng đã đọc được mới hiện K.O. | Hình kết trả lời sự đối xứng ban đầu. |

**Ba hình phải duyệt trước khi nối động tác** — hai người cùng ở tâm, Đỏ đuổi theo trong khi Xanh đã dừng, rồi tâm hình trống khi Đỏ quyết định ở lại. Nếu hình thứ ba giống lỗi hụt, kéo dài tư thế lựa chọn của Đỏ và cho Xanh phản ứng với khoảng trống. Nếu người xem vẫn kể rằng Đỏ thắng vì bật sức, thử bỏ hào quang ở bản sau.

### Bản B · Vòng Vọng · 24 giây

**Thử quy luật mới trước bằng hình phác.** Cần khả năng lưu dáng cũ và vẽ bóng độc lập để làm bản hoàn chỉnh.

| Giây | Dàn cảnh | Âm và dấu hiệu |
|---|---|---|
| 0–3 | Xanh cúi chào rồi đã đứng thẳng. Bóng phía sau mới cúi. Đỏ cúi đáp nhầm bóng. | Vòng khép, một tiếng chuông. Cú chào làm mẫu vô hại để khán giả học luật. |
| 3–8 | Cặp đấu chuyển động ăn ý. Xanh càng được chú ý càng phô trương. Bóng lặp dáng khoe chiến thắng khi Xanh đã làm động tác khác. | Cùng một tiếng chuông. Giữ vòng trong khung qua cả hai dáng. |
| 8–13 | Đỏ ngừng hẳn, chỉ còn Xanh và bóng thi chuyển động với nhau. Máy giữ rộng để thấy Đỏ đã đứng ngoài. | Nhạc rút dần. Chuông còn nguyên. |
| 13–19 | Xanh kiệt sức, lần đầu tự nhìn lại. Xanh cúi chào bóng. Cả khung chờ. Bóng chào lại y như đầu phim. | Chừa im lặng trước tiếng chuông cuối. |
| 19–24 | Đỏ bước vào chào. Xanh lần này đợi Đỏ đứng thẳng rồi mới đáp. Vòng mở và yên. | Kết bằng tiếng nước của hai bước chân. |

Ở bản B, kết quả cảm xúc là từ tranh phần trình diễn sang biết chờ nhau. Đạo cụ tạo cả trò đùa, khó khăn và câu trả lời. Có thể thử phiên bản dừng ở giây 19 nếu người xem đã hiểu trọn ý và phần đuôi làm mất nhịp.

<a id="do"></a>

## 7. Thu hút và giữ khán giả

Jenny Hoyos mô tả việc giành chú ý ngay giây đầu và kể những câu chuyện nhỏ trong cuộc trò chuyện với đội Shorts. Lấy đây làm kinh nghiệm sáng tạo để thử. YouTube mô tả nhiều tín hiệu gồm lựa chọn xem, thời gian và tỷ lệ xem, mức thích thú, cùng yếu tố cá nhân hóa và cạnh tranh. Dữ liệu này không đưa ra một mốc cắt cảnh hay tỷ lệ đạt chung cho mọi kênh. [YouTube phỏng vấn Jenny Hoyos](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/) · [Cách đề xuất Shorts](https://support.google.com/youtube/answer/11914225?co=YOUTUBE._YTVideoType%3Dshorts&hl=en)

### Trước khi xuất

Dùng thử hai nhóm nhỏ người chưa biết cốt truyện, chẳng hạn 3–5 người mỗi bản để bắt lỗi dễ thấy. Cho mỗi người xem một bản trước, tránh tiết lộ chủ đề “lệch nhịp”. Phát ở tốc độ thật trên điện thoại. Hỏi mở và ghi nguyên văn trước khi giải thích. Mẫu nhỏ chỉ giúp phát hiện điểm khó hiểu.

| Câu hỏi | Thứ cần kiểm tra |
|---|---|
| “Ở đầu bạn nghĩ sắp có chuyện gì?” | Có câu hỏi đủ cụ thể để người xem chờ kết quả hay chỉ biết có hai người sắp đấu? |
| “Đến lúc nào bạn đổi ý về ai sẽ thắng?” | Nếu họ chỉ nhớ chữ K.O., xem lại các dấu hiệu đổi thế. |
| “Vì sao kết thúc lại như vậy?” | Với bản A, xem họ có tự nhắc đến việc Đỏ thôi bắt chước hay chỉ nói Đỏ mạnh hơn. |
| “Bạn nhớ món đồ đó làm gì? Bạn biết từ lúc nào?” | Với bản B, xác định người xem học luật ở lần đầu, lần hai hay đến cuối vẫn phải đoán. |
| “Đoạn nào bạn muốn xem lại, và vì sao?” | Tách cảm giác thích xem lại khỏi nhu cầu tua lại để hiểu. |

Dựng thử **một biến mỗi lần**. Ví dụ cùng phần thân và âm nhạc, thay 2 giây mở đầu bằng dáng gương hoặc dáng Đỏ thở dốc. Lần thử khác giữ nguyên mở đầu, so đoạn nghỉ có quyết định với bản rút ngắn. Khi thử vai trò đạo cụ, giữ cốt truyện và thời lượng tương đương, thay thời điểm gieo dấu hiệu. Bản A và B ở trên khác nhiều yếu tố, phù hợp để chọn hướng sáng tạo.

### Sau khi đăng

| Điều muốn biết | Đọc trong YouTube Studio | Hướng kiểm tra |
|---|---|---|
| Họ có dừng lướt? | **Stayed to watch** cho biết tỷ lệ ở lại qua những giây đầu. | So các cách mở trong nhóm phim cùng độ dài, chủ đề và nguồn lưu lượng gần nhau. |
| Người đã ở lại xem tới đâu? | **Average view duration** và **Average percentage viewed** của Shorts tính trên lượt xem có tương tác và thời gian xem tương ứng. | Đọc cả số giây lẫn phần trăm. Một bản ngắn hơn có thể tăng tỷ lệ dù giảm thời gian xem. |
| Đoạn nào gây vấn đề? | Xem đường giữ chân nếu có. Điểm giảm có thể do bỏ qua hoặc rời đi. Đỉnh có thể do xem lại, chia sẻ hoặc thấy khó hiểu. | Đối chiếu mốc video với cảnh trước và sau. Dùng phản hồi người xem để kiểm tra giả thuyết. |
| Tập nào để lại dấu ấn? | Ghi nhận thích, chia sẻ, đăng ký và lời bình nhắc đúng tính cách, khoảnh khắc hay quy luật. | So theo cùng cửa sổ thời gian. Lưu cả ý kiến trái với dự đoán của nhóm. |

Từ 31/03/2025, lượt xem Shorts bao gồm các lần bắt đầu phát hoặc phát lại, không yêu cầu thời gian tối thiểu. **Engaged views** loại vòng lặp khỏi số lần người xem ở lại qua phần đầu. Dữ liệu giữ chân thường cần 1–2 ngày xử lý. YouTube ghi điều kiện cho tính năng tự đánh dấu các khoảnh khắc nổi bật là video dài ít nhất 60 giây và có ít nhất 100 lượt xem. Với bản 43,3 giây, hãy dựa vào số liệu thực tế Studio cung cấp. [Cách đếm lượt xem](https://support.google.com/youtube/answer/10059070?faq=5&hl=en) · [Định nghĩa chỉ số](https://support.google.com/youtube/answer/12220281) · [Cách đọc giữ chân](https://support.google.com/youtube/answer/9314415?hl=en)

**Mẫu ghi một lần thử**

> Tập và thời lượng · giả thuyết · một thay đổi · điều dự đoán người xem sẽ kể lại · nhận xét thực tế · mốc phát cần xem lại · nguồn lưu lượng · tuổi video khi đo · Stayed to watch · Engaged views · thời gian xem trung bình · phần trăm xem trung bình · quyết định cho bản sau.

So các tập đăng tự nhiên chỉ gợi ý tương quan vì nhóm người xem và bối cảnh phát hành khác nhau. Chưa có dữ liệu Analytics trong dự án để kết luận đoạn 13,67–19,37 làm mất người xem hoặc một bản dựng cụ thể sẽ tăng lượt xem.

<a id="engine"></a>

## 8. Ưu tiên phát triển sau khi duyệt hướng phim

| Thứ tự đề xuất | Việc cần giải quyết | Tiêu chí kiểm chứng |
|---|---|---|
| 1. Duyệt câu chuyện | Viết một câu kết và phác mở đầu, lần lặp, lựa chọn, hệ quả. Ghép ảnh theo thời gian với tiếng tạm. | Người xem kể được vì sao tình thế đổi khi tắt âm. |
| 2. Giữ ý đồ khi sinh phim | Phân biệt nhịp **bắt buộc cho cốt truyện** và nhịp **có thể thay thế**. Ghi kỳ vọng và kết quả độc lập với cờ hiệu ứng `special`. | Khi tác giả cần một lần đỡ, hai lần chạm riêng hoặc một pha né có chủ đích, báo đúng sai lệch theo từng nhịp. Giữ lại lời gốc và lý do sửa. |
| 3. Ghi mốc phát đầy đủ | Gắn mã nhịp cho cả các kết quả đỡ, né, va nhau, hụt, bị bỏ qua và chuyển trạng thái đạo cụ. Ghi thời gian chờ thực cùng lý do thoát điều kiện. | Dựng được bảng như mục 1 tự động, phân biệt hai người cùng hành động, thấy được cả lần chờ có `maxWait`. |
| 4. Mở rộng diễn xuất | Thử các biến thể thở, do dự, nhìn lại, đổi nhịp, hồi phục và giữ dáng trên cùng một cảnh. | Khán giả phân biệt được người hấp tấp và người bình tĩnh trong bản xám, không cần chữ. |
| 5. Thử một đạo cụ trọn vòng đời | Dựng hình trước, lúc chuyển và sau khi đổi trạng thái. Cho vật một tín hiệu hình và một âm riêng. | Sau một lượt, người xem nhận ra quy luật và giải thích được vai trò của món đồ trong đoạn kết. |
| 6. Mở rộng thư viện | Chỉ thêm biến thể khi đã xác định một ý đồ diễn xuất còn thiếu qua các bản thử. | Có ví dụ cảnh cụ thể cần chuyển động mới, có hình trước và sau để so. |

**Phiếu viết dùng ngay** — Ai muốn gì? Vì sao hai người không thể cùng đạt được? Mở bằng hình nào? Người xem vừa học quy luật gì? Lần lặp sau phải trả giá gì? Ai đổi ý và biểu hiện bằng dáng nào? Đạo cụ thay đổi lựa chọn nào? Hình kết trả lời hình mở ra sao? Những kết quả nào bắt buộc phải giữ khi engine tự sửa?

**Bản thử nên làm đầu tiên** — Dựng riêng ba hình ở bản A với cùng một bố cục. Nếu người xem nhìn ra lần thứ ba Đỏ chủ động dừng, có thể tiếp tục dựng phần nối. Nếu họ tưởng engine đánh hụt, sửa tín hiệu quyết định trước khi thêm hiệu ứng.
