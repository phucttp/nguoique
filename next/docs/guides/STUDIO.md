# Stickman Shorts Engine · Studio

Để [sinh phim từ kịch bản](HUONGDAN_KICHBAN.md), mở [index.html](../../index.html). Để dựng thủ công, mở [Studio](../../index.html#studio) bằng Edge hoặc Chrome. Lần đầu Studio tạo 10 pha từ mã 127. Các lần sau Studio mở bản nháp gần nhất trong trình duyệt. Bấm **Mới** để bắt đầu với một pha. Dùng **Lưu JSON** trước khi chuyển sang máy khác hoặc xóa dữ liệu trình duyệt.

## Dựng một đoạn

1. Mở dòng **Vai & tự dựng**. Chọn màu và đạo cụ cho A và B. Chọn nền rừng trúc, thác nước hoặc mái nhà. Cùng mã, cùng số pha và cùng thiết lập sẽ tạo lại cùng một bản dựng. **Đổi mã và dựng** thay cả danh sách pha, có thể hoàn tác.
2. Chọn một dòng thời gian hoặc bấm **+ Pha**. Chọn **Vai dẫn**, **Diễn xuất** và **Vai còn lại**. Có thể dùng phản ứng tự phối hoặc ghép hai động tác độc lập. Các mục trong nhóm **Dàn cảnh** đã bao gồm chỉ dẫn diễn xuất cho cả hai vai.
3. Bấm **Xem pha** để phát tới mốc kế tiếp. Nút phát chính tiếp tục xem cả phim. Khi dừng, dùng ← và → để lùi và tiến từng khung. Chọn một pha rồi dùng **Nhân đôi**, **↑**, **↓** hoặc **Xóa**. Hai nút ↶ và ↷ áp dụng trong phiên này.
4. Với động tác nhóm **Nét vẽ 2D**, mở **Sửa dáng theo khung hình**. Chọn dáng, thời điểm và đường nội suy vào khung đó. **+** chèn khung ở giữa hai mốc, **−** bỏ khung, **▶** xem mốc. Khung đầu và cuối giữ nguyên thời điểm. Chuyển động gốc, hiệu ứng, âm thanh và quỹ đạo bay của mẫu được giữ riêng. Tùy chỉnh dáng chỉ áp dụng cho vai dẫn trong pha đang chọn. Đổi động tác sẽ bỏ tùy chỉnh của pha đó.
5. Mở **Canh nhịp và độ cao**. Số âm cho vai phụ bắt đầu sớm hơn. 12 khung tương đương 0,2 giây ở tốc độ phim 1×. **Di chuyển mocap** điều chỉnh phần dịch ngang của track, từ 0 đến 1. Engine giới hạn quãng đi để hai nhân vật còn trong sân. Độ cao tác động tới các pha có quỹ đạo bay do engine tạo.
6. **Bật lên điểm cao** dùng bậc mây trên hồ và tháp nước trên mái nhà. **Lướt đổi bên** cho hai vai đi qua nhau ở hai độ cao. Có thể đổi rừng và thác theo pha. Mái nhà áp dụng cho cả dự án.
7. **Tốc độ** gần nút âm thanh chỉ thay đổi xem trước. **Tốc độ phim** trong thiết lập dự án thay đổi cả bản xuất. BPM bằng 0 tắt nhạc nền, vẫn giữ tiếng động. Nút loa điều khiển cả âm thanh khi xuất.
8. **Xuất MP4** dựng từng khung ngay trong trang nên không rớt khung. Phim 30 giây mất chừng nửa phút, tệp vào thư mục Tải xuống, tên theo tệp phim đã mở. Bấm lại nút để huỷ. Trình duyệt cũ thiếu WebCodecs thì máy tự quay về cách ghi theo thời gian thực, lúc đó phải giữ tab hiện.

## Lưu và mở lại

| Đầu ra | Cách sử dụng |
| --- | --- |
| Bản nháp | Tự lưu một dự án trong localStorage nếu trình duyệt cho phép. |
| Lưu JSON | Tệp `.studio.json` chứa danh sách pha, hai vai, thiết lập và các dáng chỉnh tay. Dùng nút **Mở**. |
| Xuất events | Tệp `.events.json` chứa lịch diễn chi tiết. Dán vào **Công cụ nâng cao → Kịch bản JSON** để phát. |
| Thư viện phim có sẵn | Xem phim cũ rồi bấm **Trở về dự án đang dựng**. |

## API trong trình duyệt

```js
const project = Studio.project()
const draft = Studio.generate(project, 127, 10)
draft.clips[2] = Studio.clip('inkMix', 'B')
draft.clips[2].keys = Studio.keys('inkMix')
draft.clips[2].keys[1].shape = 'Open'
draft.clips[2].place = 'falls'
const script = Studio.compile(draft)
const simulation = new World(parseScript(JSON.stringify(script)))
while (!simulation.done) simulation.tick()
console.log(simulation.cutFrames, simulation.videoT)
```

- [studio.js](../../js/director/studio.js) quản lý định dạng `stickman-studio/1`, thư viện, sinh pha và biên dịch. Dùng `Array.from(Studio.moves.values())` để xem các mã. `Studio.compile` trả thời gian kịch bản.
- [director.js](../../js/director/director.js) tạo sự kiện cho hai vai. [main.js](../../js/ui/main.js) chạy thử ở 60 Hz để xác định các mốc video thật, tính cả khung dừng, rồi đặt các mức nhạc theo mốc đó.
- [studiopanel.js](../../js/ui/studiopanel.js) quản lý trình dựng và bản nháp. [ink.js](../../js/render/ink.js) định nghĩa bộ dáng. [Motion Browser](../../tools/motion/motion-browser.html) dùng để xem dữ liệu chuyển động. Xem [mocap từ video](../../../HUONGDAN_MOCAP.md) và [nhập BVH vào Next](../../tools/motion/bvh/README.md) khi bổ sung nguồn.
- Chạy nhóm kiểm thử qua [index.html#test=STUDIO](../../index.html#test=STUDIO) hoặc `python -I -X utf8 tools/test/test_combat.py STUDIO --no-audit`.

Studio v1 hỗ trợ hai nhân vật và tối đa 80 pha. Tệp dự án lưu mã tham chiếu chuyển động, cần mở với bản engine có cùng thư viện. Các track CMU và clip gốc đã được chuẩn bị trong project. Giao diện chưa nhập thẳng FBX/BVH và chưa tự học từ video mới. Bộ tự dựng dùng quy tắc và mã ngẫu nhiên. Chất lượng từng cặp động tác vẫn cần người dựng xem lại.
