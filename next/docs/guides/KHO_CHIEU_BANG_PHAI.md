# Kho chiêu thức bang phái

Dành cho người soạn kịch bản. Bối cảnh: võ hiệp Kim Dung, Tinh Túc (Đỏ, đoản đao, độc) đấu Thiếu Lâm (Xanh, trường côn).

Trang này sinh từ `films/soan/kho_bang_phai.json` bằng `python -X utf8 films/soan/trang_kho.py`. Sửa kho rồi chạy lại, đừng sửa tay ở đây.

## Dùng thế nào

```
python -X utf8 films/soan/thu_vien.py --kho              # từng thức, khung nào dựng được
python -X utf8 films/soan/thu_vien.py kim_chung_trao thu.json
```

Cột "Chiêu dựng được" là tên gọi trong `chieu('tên', giây, chỗ đứng)`. Đó là chiêu gần ý nhất đang có, không phải bản chép đúng từng nét hình. Ô trống là chưa dựng.

## Các phái

- **Phái Tinh Túc** (Đỏ, đoản đao). Hiểm, nhanh, dùng độc và ám khí, áp sát rồi hút công lực. Dấu ấn: khói độc xanh lục, lửa Bích Lân.
- **Phái Thiếu Lâm** (Xanh, trường côn). Chính trực, vững tấn, đòn nặng, lấy thủ làm gốc rồi phản công. Dấu ấn: kim quang, chuông khí, sóng âm, đất nứt.

Bật màu và hiệu ứng phái trong phim bằng `flow.sect = {a:'thieulam', b:'tinhtuc'}`. Các hiệu ứng gọi qua mốc `cues` với `fx`:

| `fx` | Hiệu ứng |
|---|---|
| `docKhi` | Khói độc tỏa quanh người |
| `tuDoc` | Độc tụ vào lưỡi đao |
| `bichLan` | Lửa Bích Lân bùng xanh lục |
| `kimQuang` | Kim quang quanh thân |
| `kimChung` | Chuông khí vàng bao người |
| `suTuHong` | Sóng âm Sư Tử Hống |
| `nutDat` | Đất nứt dưới đầu côn |

`flow.drain` là luồng công lực bị hút từ người này sang người kia (Hóa Công Đại Pháp).

## Các thức

### Tinh Túc Độc Đao, thức thứ nhất: Bích Lân Độc Áp

Mã `tt_doc_dao_1`, 7/10 khung có chiêu.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Khởi thế - Tụ độc | Thủ thế Tinh Túc, đao bốc khí độc | `tu_doc` |
| 2 | Quỷ ảnh áp sát | Lướt thấp tiếp cận, vệt khói độc |  |
| 3 | Phi đao độc | Phóng đao độc tầm xa quấy rối | `am_khi` |
| 4 | Côn gạt ám khí | Xanh xoay gậy gạt ám khí, khói độc bốc | `lien_chau_ho_the` |
| 5 | Luồn đòn bọc sườn | Đỏ luồn dưới tầm gậy, lách sát sườn | `chui_con_dam_bung` |
| 6 | Khóa côn tước đà | Khóa chặt thân gậy, bộc phát Hóa Công | `chup_con_giang` |
| 7 | Cắt gân hạ bộ | Độc đao chém thấp vào chân đối thủ | `dam_co_cat_dui` |
| 8 | Leo người bẻ góc | Leo người, khống chế thân trên | `leo_cuoi_vai` |
| 9 | Bích Lân Quỷ Hỏa | Song đao phát độc hỏa chí mạng |  |
| 10 | Đoạt thế dứt điểm | Xanh ngã gục, Đỏ thu thế kết thúc chiêu |  |

### Tinh Túc Độc Đao, thức thứ hai: Liên Châu Hủ Cốt

Mã `tt_doc_dao_2`, 7/10 khung có chiêu.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Hoàn thế - Kết độc | Đỏ vặn thế kết độc, khói độc lan rộng mặt đất | `tu_doc` |
| 2 | Liên châu ám khí | Xoay người phóng liên tiếp ám khí tẩm độc | `lien_chau_ho_the` |
| 3 | Côn múa phá độc | Xanh xoay côn thành khiên, gạt phăng ám khí | `lien_chau_ho_the` |
| 4 | Quỷ ảnh độn vụ | Đỏ lặn mất vào khói độc, áp sát từ góc tối |  |
| 5 | Đột kích phá túc | Từ trong màn khói đột kích, chém thấp vào chân | `dam_co_cat_dui` |
| 6 | Đỡ đao đoạt tấn | Xanh kịp găm gậy chặn đao, thế giằng co | `quy_goi_do_dam` |
| 7 | Hóa Công thấu cốt | Vận Hóa Công Đại Pháp, hút kiệt lực đối thủ | `hoa_cong` |
| 8 | Thừa cơ đoạt bộ | Đối thủ suy kiệt, Đỏ lướt vòng ra sau lưng | `lon_qua_dau` |
| 9 | Bích Lân song sát | Song đao chém chéo, bộc phát Bích Lân Hỏa |  |
| 10 | Tinh Túc bế thức | Xanh gục ngã, Đỏ thu đao kết thúc thức thứ hai |  |

### Tinh Túc Độc Đao, thức thứ ba: Bích Lân Độc Vụ Phi Thiên

Mã `tt_doc_dao_3`, 4/10 khung có chiêu. Dựng gọn trong một nhịp: `tuyet_chieu.phi_thien()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tụ kình - Hóa độc | Tụ kình bộc độc, khói độc cuộn xoáy quanh thân | `tu_doc` |
| 2 | Đạp đà phi thiên | Bật nhảy vọt lên cao, đạp gió tung đao |  |
| 3 | Phi đao quấy nhiễu | Trên không phóng liên hoàn ám khí xuống |  |
| 4 | Côn múa bạt ám khí | Xanh vung gậy múa tròn phá ám khí | `lien_chau_ho_the` |
| 5 | Không chiến giáng thế | Đỏ xé khói độc lao chúc xuống từ trên không |  |
| 6 | Đỡ đòn giằng co | Xanh dựng gậy đỡ chém từ trên cao | `nhay_bo_dung_con` |
| 7 | Đu người Hóa Công | Đu người khống chế, vận Hóa Công Đại Pháp |  |
| 8 | Đạp ngã phá thế | Đạp đà văng ngược, chém bồi phá thế thủ | `xoay_da_ngang` |
| 9 | Bích Lân bạo phát | Bộc phát Bích Lân Hỏa chí mạng |  |
| 10 | Tinh Túc thâu thế | Đối thủ gục ngã, Đỏ thu thế Tinh Túc |  |

### Tinh Túc Độc Đao, thức thứ tư: Trừu Tủy Đoạt Mệnh

Mã `tt_doc_dao_4`, 3/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7.png`. Dựng gọn trong một nhịp: `tuyet_chieu.truu_tuy()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tụ độc chưởng đao | Đỏ kẹp đao ngược, tay kia tụ độc khí Trừu Tủy Chưởng | `tu_doc` |
| 2 | Lướt thấp né côn | Xanh quét ngang trường côn, Đỏ cúi thấp lướt qua | `chui_con_dam_bung` |
| 3 | Điểm huyệt cổ tay | Đỏ vỗ độc chưởng điểm trúng cổ tay cầm côn |  |
| 4 | Độc khí xâm nhập | Độc khí lan dọc cánh tay khiến Xanh tê cứng |  |
| 5 | Rạch chéo phá thủ | Đỏ vung đoản đao rạch chéo phá vỡ thế thủ |  |
| 6 | Kẹp côn thúc gối | Kẹp chặt thân côn, thúc gối mạnh vào bụng Xanh |  |
| 7 | Trừu Tủy liên chưởng | Đỏ tung liên hoàn Trừu Tủy Chưởng đánh trúng ngực | `hoa_cong` |
| 8 | Chấn độc lùi bước | Kình độc thấu xương khiến Xanh loạng choạng rơi côn |  |
| 9 | Độc đao đoạt mệnh | Đỏ lao tới chém chữ thập bùng độc hỏa dứt điểm |  |
| 10 | Thu chưởng định thế | Xanh gục ngã, Đỏ hạ tấn thu đao hoàn tất chiêu |  |

### Tinh Túc Độc Đao, thức thứ năm: Hủ Thi Độc Châm

Mã `tt_doc_dao_5`, 2/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (1).png`. Dựng gọn trong một nhịp: `tuyet_chieu.doc_cham()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Lùi bước tàng châm | Đỏ lùi nửa bước giấu tay, ngầm tụ Hủ Thi Độc Châm |  |
| 2 | Phất tay tung châm | Phất tay phóng mưa châm độc phủ kín phía trước | `am_khi` |
| 3 | Xoay côn chắn châm | Xanh vội xoay côn đỡ mưa châm, tầm nhìn bị che | `lien_chau_ho_the` |
| 4 | Lộn người ném đao | Đỏ lộn ngang phóng dao vòng qua góc khuất côn |  |
| 5 | Côn gạt mất đà | Xanh xoay người gạt đao, để lộ sơ hở phần hạ bộ |  |
| 6 | Trượt thấp gạt chân | Đỏ trượt sát đất quét chân kết hợp chém gót |  |
| 7 | Đạp lưng mượn đà | Đạp mạnh lên lưng Xanh bật vọt lên không trung |  |
| 8 | Không trung phóng châm | Trên không phóng tiếp loạt châm độc khóa đường lui |  |
| 9 | Giáng đao phá trận | Đỏ chúc người bổ song đao độc dứt điểm đối thủ |  |
| 10 | Tinh Túc thu châm | Địch bất tỉnh, Đỏ thu đao khép lại thức thứ năm |  |

### Tinh Túc Độc Đao, thức thứ sáu: Hóa Công Phá Côn

Mã `tt_doc_dao_6`, 4/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (2).png`. Dựng gọn trong một nhịp: `tuyet_chieu.kep_con()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Dụ côn giáng xuống | Đỏ hạ thấp song đao cố ý dụ Xanh bổ côn từ cao |  |
| 2 | Song đao kẹp côn | Xanh bổ côn xuống, Đỏ bắt chéo song đao kẹp cứng | `khoa_dao_qua_dau` |
| 3 | Trượt côn áp sát | Đỏ mượn thân côn làm đường dẫn, trượt vọt áp sát |  |
| 4 | Bám tay Hóa Công | Bám chặt cánh tay Xanh, vận Hóa Công Đại Pháp hút lực | `hoa_cong` |
| 5 | Xanh kiệt sức khuỵu gối | Nội lực bị hút cạn khiến Xanh khuỵu gối mất sức | `hoa_cong` |
| 6 | Giật côn hất ngược | Đỏ tiện đà giật mạnh thân côn làm Xanh chao đảo |  |
| 7 | Đá xoay đoạt côn | Tung cước xoay đạp trúng hàm, đánh văng trường côn | `da_xoay_khong` |
| 8 | Chém liên hoàn sườn | Song đao chém liên tiếp vào sườn không cho trở tay |  |
| 9 | Hút kình bạo phát | Phóng ngược kình độc bạo phát hất văng đối thủ |  |
| 10 | Thu công đắc thế | Xanh kiệt lực gục ngã, Đỏ thu công đứng vững |  |

### Tinh Túc Độc Đao, thức thứ bảy: Tam Tiếu Độc Vụ

Mã `tt_doc_dao_7`, 1/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (3).png`. Dựng gọn trong một nhịp: `tuyet_chieu.tam_tieu()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Rải bột Tam Tiếu | Đỏ tung độc phấn Tiêu Dao Tam Tiếu phủ kín sàn đấu |  |
| 2 | Ảo ảnh phân thân | Thân pháp quỷ dị tạo nhiều ảo ảnh vây quanh Xanh |  |
| 3 | Xanh đánh hụt bóng | Xanh vung côn quét mạnh nhưng chỉ trúng tàn ảnh |  |
| 4 | Đột kích sau gáy | Chân thân Đỏ hiện ra sau lưng, vung đao chém lén |  |
| 5 | Xanh giật côn đỡ | Xanh kịp giật ngược đuôi côn đỡ hiểm sau lưng |  |
| 6 | Vòng người cắt gân | Đỏ xoay người cực nhanh lướt sang rạch nhượng chân | `dam_co_cat_dui` |
| 7 | Độc vụ mê tâm | Hít phải độc vụ khiến Xanh hoa mắt mất phương hướng |  |
| 8 | Liên ảnh chém chéo | Đỏ lướt zíc-zắc tung liên hoàn nhát chém cực hiểm |  |
| 9 | Phá vụ kết liễu | Nhát đao dứt điểm xé tan màn sương đánh gục Xanh |  |
| 10 | Độc vụ tiêu tán | Màn khói dần tan, Đỏ bắt chéo song đao kết thúc |  |

### Tinh Túc Độc Đao, thức thứ tám: Xích Luyện Xà Đao

Mã `tt_doc_dao_8`, 2/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (4).png`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Xà bộ hạ thân | Đỏ ép sát người xuống đất như mãng xà rình mồi |  |
| 2 | Luồn sát mặt đất | Xanh đâm côn thẳng, Đỏ uốn thân lách sát mặt sàn |  |
| 3 | Quấn chân leo thân | Đỏ áp sát quấn chân, men theo thân người leo vọt lên | `leo_cuoi_vai` |
| 4 | Kẹp cổ khóa vai | Cưỡi lên vai kẹp chặt cổ, khống chế hoàn toàn Xanh | `leo_cuoi_vai` |
| 5 | Xanh giãy giụa hất | Xanh vung côn dữ dội tìm cách hất Đỏ rơi xuống |  |
| 6 | Kéo cổ quật ngã | Đỏ vặn hông kẹp cổ quật lộn ngược Xanh xuống sàn |  |
| 7 | Đạp ngực bật ngược | Đạp mạnh lên ngực đối thủ bật lộn ra giữ khoảng cách |  |
| 8 | Xà đao lao tới | Đỏ phóng thấp như rắn độc lao thẳng tới đâm bồi |  |
| 9 | Song nha xuyên tâm | Song đao đâm chéo tựa răng độc đánh gục đối thủ |  |
| 10 | Xà thế thu đao | Xanh bại trận, Đỏ thu người giữ nguyên thế Xà Đao |  |

### Tinh Túc Độc Đao, thức thứ chín: Bích Lân Liên Hoàn Trảm

Mã `tt_doc_dao_9`, 0/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (5).png`. Dựng gọn trong một nhịp: `tuyet_chieu.lien_hoan_tram()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Ma sát khởi hỏa | Đỏ quẹt song đao đánh lửa, bùng cháy Bích Lân Hỏa |  |
| 2 | Hỏa ảnh xông tới | Lao vọt vào cận chiến kéo theo vệt lửa độc dày đặc |  |
| 3 | Trảm đao ép thủ | Song đao hỏa chém dồn dập khiến Xanh lùi liên tục |  |
| 4 | Xoay trục toàn phong | Xoay người như con quay tạo vòng lửa độc bao vây |  |
| 5 | Chém gạt hất côn | Hất ngược trường côn lên cao, mở toang trung lộ |  |
| 6 | Đá vòng hất tung | Tung cước móc ngược đá văng Xanh lên không trung |  |
| 7 | Phi thân truy trảm | Đỏ bật nhảy vọt theo truy sát ngay giữa bầu trời |  |
| 8 | Không trung liên trảm | Chém liên hoàn trên không để lại lưới lửa Bích Lân |  |
| 9 | Hỏa diệm giáng trảm | Lộn vòng bổ song đao lửa nện Xanh sập xuống đất |  |
| 10 | Tắt hỏa thu đao | Lửa độc tắt dần, Đỏ tiếp đất thu song đao hoàn thức |  |

### Tinh Túc Độc Đao, thức thứ mười: U Minh Ám Sát

Mã `tt_doc_dao_10`, 1/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (6).png`. Dựng gọn trong một nhịp: `tuyet_chieu.u_minh()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Giả bại lùi bước | Đỏ giả vờ trúng đòn lùi lại, cố tình nhử Xanh đuổi theo |  |
| 2 | Xanh thừa thắng truy kích | Xanh tưởng địch suy yếu, lao mạnh tới đâm côn |  |
| 3 | Đá cát tung độc | Đỏ bất ngờ hất chân tung cát trộn độc phấn che mắt |  |
| 4 | Lộn ngược qua đầu | Lộn nhào sát qua đỉnh đầu vượt ra phía sau Xanh | `lon_qua_dau` |
| 5 | Tiếp đất âm thầm | Tiếp đất không một tiếng động ngay sau tử góc |  |
| 6 | Kẹp cổ bịt miệng | Bất ngờ vòng tay khóa cổ từ sau lưng đối thủ |  |
| 7 | Đâm hiểm sau sườn | Lạnh lùng đâm dao độc vào mạng sườn khiến Xanh cứng đờ |  |
| 8 | Rút đao đạp lưng | Rút đao xoay người đạp mạnh vào lưng đẩy Xanh ngã chúi |  |
| 9 | Đoạt mệnh nhất kích | Lướt ngang tung một nhát U Minh Trảm kết liễu |  |
| 10 | Ẩn thân thu đao | Đỏ quay lưng thu đao lạnh lùng kết thúc ám sát |  |

### Tinh Túc Độc Đao, thức thứ mười một: Vạn Độc Xuyên Tâm

Mã `tt_doc_dao_11`, 2/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (7).png`. Dựng gọn trong một nhịp: `tuyet_chieu.xuyen_tam()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Bật nhảy lùi xa | Đỏ bật lộn lùi ra xa, rút loạt phi đao tẩm kịch độc |  |
| 2 | Phi đao tứ hướng | Phóng năm mũi phi đao bay cong theo nhiều tầng cao thấp | `lien_chau_ho_the` |
| 3 | Xanh loay hoay đỡ | Xanh phải vung côn liên tục đỡ trên gạt dưới | `lien_chau_ho_the` |
| 4 | Mượn đao che thân | Đỏ nấp ngay sau đường bay phi đao lao thẳng tới |  |
| 5 | Xanh vừa gạt mũi cuối | Xanh vừa gạt xong mũi cuối thì Đỏ đã áp sát trước mặt |  |
| 6 | Húc vai phá trụ | Đỏ húc mạnh vai ép sát, làm côn dài mất tác dụng |  |
| 7 | Song đao khóa côn | Khóa xoắn đoản đao hất văng trường côn khỏi tay Xanh |  |
| 8 | Tụ độc mũi đao | Kéo song đao về hông, dồn toàn bộ độc khí lên mũi |  |
| 9 | Vạn Độc Xuyên Tâm | Phóng thẳng song đao xoay tròn xuyên phá trung tâm |  |
| 10 | Thu thế đoản đao | Xanh gục ngã hoàn toàn, Đỏ vẩy đao thu thế |  |

### Tinh Túc Độc Đao, thức thứ mười hai: Tử Độc Phản Côn

Mã `tt_doc_dao_12`, 0/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (8).png`. Dựng gọn trong một nhịp: `tuyet_chieu.phan_con()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Xanh bổ côn nặng | Xanh dồn sức giáng một côn cực nặng từ trên cao |  |
| 2 | Nghiêng đao tả lực | Đỏ lách nhẹ, nghiêng đao gạt lệch mũi côn xuống đất |  |
| 3 | Đạp thân côn vọt lên | Thừa lúc côn ghim đất, Đỏ đạp thẳng lên thân côn chạy tới |  |
| 4 | Lên gối đập cằm | Từ trên côn tung gối bay thúc mạnh thẳng vào cằm Xanh |  |
| 5 | Xanh ngửa người mất thế | Xanh ngửa cổ choáng váng, thế thủ hoàn toàn vỡ vụn |  |
| 6 | Chém ngược cắt tay | Đỏ tiếp đất vung dao rạch ngược làm rơi trường côn |  |
| 7 | Độc chưởng chấn lưng | Lướt vòng sau lưng vỗ mạnh một chưởng độc vào sống lưng |  |
| 8 | Kéo cổ vật ngã | Tiện đà quét chân vật mạnh Xanh đập lưng xuống sàn |  |
| 9 | Tử độc giáng đao | Bổ song đao tử độc dứt điểm khép lại pha phản công |  |
| 10 | Đứng trên côn gãy | Đỏ đặt chân lên trường côn, ngạo nghễ thu đao |  |

### Tinh Túc Độc Đao, thức thứ mười ba: Tinh Túc Độc Tôn

Mã `tt_doc_dao_13`, 3/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_n5o715n5o715n5o7 (9).png`. Dựng gọn trong một nhịp: `tuyet_chieu.doc_long()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Vạn độc quy thân | Đỏ vận toàn bộ công lực Tinh Túc, độc hỏa cuộn quanh thân | `tu_doc` |
| 2 | Quỷ ảnh thuấn di | Thân pháp đạt đỉnh điểm, hóa làn khói lao vọt tới Xanh |  |
| 3 | Song đao phá côn | Song đao độc hỏa chém nặng làm rung chuyển trường côn |  |
| 4 | Hóa Công triệt lực | Áp sát vận Hóa Công Đại Pháp hút kiệt kình lực đối thủ | `hoa_cong` |
| 5 | Trừu Tủy hất tung | Đánh một chưởng Trừu Tủy hất Xanh bay vọt lên trời | `hoa_cong` |
| 6 | Vạn đao không chiến | Đỏ hóa nhiều tàn ảnh chém liên hoàn giữa không trung |  |
| 7 | Bích Lân tụ đỉnh | Trên đỉnh không hội tụ Bích Lân Quỷ Hỏa cực đại |  |
| 8 | Độc Long giáng thế | Lao xuống như cuồng phong lửa độc giáng đòn chung cực |  |
| 9 | Bích Lân diệt địa | Độc hỏa bùng nổ rung chuyển mặt đất, Xanh đại bại |  |
| 10 | Tinh Túc độc tôn | Khói lửa dần tan, Đỏ ngạo nghễ hoàn tất bộ Độc Đao |  |

### Tinh Túc Độc Đao, tuyệt thức 1: Hóa Cốt Mạn Độc

Mã `tt_tuyet_1`, 0/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_ty4fvrty4fvrty4f.png`. Dựng gọn trong một nhịp: `tuyet_chieu.hoa_cot()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tụ độc nhập đao | Đỏ dồn độc khí xanh tím phủ kín mũi song đao |  |
| 2 | Quỷ ảnh lướt sàn | Lướt sát mặt sàn như bóng ma, kéo theo vệt độc khí |  |
| 3 | Liếm đao đoạt thế | Vung đao chém ngang tầm thấp ép Xanh nhấc chân |  |
| 4 | Xanh lùi côn thủ | Xanh lùi nửa bước, dựng ngang côn cản thế tiến công |  |
| 5 | Độc kình lan sượt | Đỏ lướt sượt qua người, phóng luồng độc kình bám riết |  |
| 6 | Mạn độc thấm kình | Độc khí âm ỉ lan theo thân côn, làm tê cứng cánh tay |  |
| 7 | Thân pháp trễ nhịp | Độc tố phát tác khiến nhịp vung côn của Xanh chậm lại |  |
| 8 | Độc chưởng bồi đòn | Đỏ nhân lúc đối thủ trễ nhịp, đánh chưởng độc trúng ngực |  |
| 9 | Khói độc bùng phát | Luồng mạn độc bùng phát dữ dội, hất Xanh lùi bật ra |  |
| 10 | Độc khí lảng vảng | Đỏ giữ thế áp chế, làn độc vụ lảng vảng khắp sàn đấu |  |

### Tinh Túc Độc Đao, tuyệt thức 2: Thiên La Độc Chưởng

Mã `tt_tuyet_2`, 0/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_ty4fvrty4fvrty4f (1).png`. Dựng gọn trong một nhịp: `tuyet_chieu.thien_la_chuong()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tụ độc nhập chưởng | Đỏ dồn độc khí cuộn xoáy vào lòng bàn tay |  |
| 2 | Phóng châm mở đường | Bắn ám khí độc châm thăm dò ép Xanh phải thủ |  |
| 3 | Xanh xoay côn gạt châm | Xanh quay côn gạt bật toàn bộ độc châm |  |
| 4 | Đỏ áp sát thừa cơ | Đỏ bám sát đường châm lướt nhanh áp sát tầm gần |  |
| 5 | Thiên la độc chưởng | Đẩy chưởng độc cuồn cuộn như lưới trời phủ tới |  |
| 6 | Chưởng kình chấn động | Lực chưởng độc đánh chấn vào thân côn rung chuyển |  |
| 7 | Độc khí bao vây | Khói độc tỏa rộng quấn chặt tầm di chuyển của Xanh |  |
| 8 | Đao chưởng song hành | Đỏ đánh nối tiếp song đao và độc chưởng không dứt (`VÚT!`, `BỐP!`) |  |
| 9 | Hất lùi đối thủ | Xanh bị chấn lùi trượt dài trên mặt sàn |  |
| 10 | Độc võng ngưng tụ | Đỏ thu thế giữ thế trận, độc khí giăng kín không gian |  |

### Tinh Túc Độc Đao, tuyệt thức 3: Vạn Độc Quy Tông

Mã `tt_tuyet_3`, 0/10 khung có chiêu. Nguồn: `anh/TinhTuc/Gemini_Generated_Image_ty4fvrty4fvrty4f (2).png`. Dựng gọn trong một nhịp: `tuyet_chieu.doc_long()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Vạn độc hội tụ | Đỏ hút toàn bộ độc khí xung quanh hội tụ về thân |  |
| 2 | Độc lốc cuộn thân | Khói độc cuộn xoáy thành lốc tối bao quanh người Đỏ |  |
| 3 | Xanh ghìm côn nghênh chiến | Xanh hạ thấp trọng tâm, siết chặt côn đón cơn bão độc |  |
| 4 | Bứt tốc hóa tàn ảnh | Đỏ lao vọt với tốc độ cực cao, để lại vệt tàn ảnh độc |  |
| 5 | Vạn độc quy tông | Dồn toàn lực quy tông, tung đòn quét kèm sóng độc |  |
| 6 | Sóng độc chấn địa | Sóng kình độc lan rộng làm rung chuyển mặt sàn |  |
| 7 | Đòn đánh xuyên phá | Lực đánh dồn ép mạnh vào thân côn của Xanh |  |
| 8 | Quét văng lùi xa | Xanh bị hất văng lùi xa khỏi tâm chấn độc |  |
| 9 | Độc vụ bùng nổ | Màn khói độc bùng nổ phủ rộng khắp khu vực |  |
| 10 | Quy tông thu độc | Đỏ thu độc khí về thân, kết thúc tuyệt thức Vạn Độc Quy Tông |  |

### Thiếu Lâm Phục Ma Côn, thức thứ nhất: Vi Đà Giáng Ma

Mã `tl_phuc_ma_1`, 8/10 khung có chiêu.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Vi Đà thủ thế | Vi Đà lập chưởng, giữ vững tâm thế trước độc đao | `lap_chuong` |
| 2 | Đỏ lướt đao đột kích | Đỏ lướt thấp áp sát, chém đoản đao tẩm độc | `chui_con_dam_bung` |
| 3 | Kim Cang bạt côn | Vung côn gạt phăng đường chém, chặn đứng đòn độc | `quy_goi_do_dam` |
| 4 | Đỏ phi đao ám khí | Đỏ văng người phóng phi đao tẩm độc quấy rối | `am_khi` |
| 5 | Xoay côn hộ thể | Xoay côn tròn kìn kịt phá ám khí, hộ thể bất hoại | `lien_chau_ho_the` |
| 6 | Chấn côn đập đất | Hạ tấn chấn côn, phát lực thổi tan màn độc khí | `dong_con` |
| 7 | Đạp đà lướt côn | Đạp đà lướt tới, vung côn phản công cương mãnh |  |
| 8 | Bổ côn phá thế | Bổ côn từ trên cao, đè bẹp song đao của Đỏ | `khoa_dao_qua_dau` |
| 9 | Phục Ma giáng thế | Bộc phát Phục Ma Trượng, đập mạnh chấn động nứt đất | `bo_con_lan_thoat` |
| 10 | Thu côn lập chưởng | Địch ngã phục, Xanh thu côn lập chưởng từ bi |  |

### Thiếu Lâm Phục Ma Côn, thức thứ hai: Kim Cang Phá Vụ

Mã `tl_phuc_ma_2`, 8/10 khung có chiêu.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Độc vụ vây khốn | Đỏ tung màn khói độc, ẩn thân bao vây tứ phía |  |
| 2 | Quỷ ảnh leo vai | Đỏ bất ngờ lao ra từ khói, nhảy leo khóa vai | `leo_cuoi_vai` |
| 3 | Kim Chung hộ thể | Xanh vận Kim Chung Tráo, chuông khí bật văng Đỏ | `kim_chung_trao` |
| 4 | Sư Tử Hống chấn | Hét lớn Sư Tử Hống, sóng âm thổi tan khói độc | `su_tu_hong` |
| 5 | Chống côn phi thân | Xanh chống côn xuống đất, bật đà phóng tới | `chong_con_da` |
| 6 | Đạt Ma hoành tảo | Quét côn tầm thấp cực mạnh, phá tan thế trụ | `xoay_quet_nga` |
| 7 | Xuyên tâm liên côn | Đâm liên hoàn ba mũi côn đẩy Đỏ bay lên cao | `xuyen_tam_lien_con` |
| 8 | Đằng không xoay côn | Xanh bật nhảy lên không, vung côn xoay trục |  |
| 9 | Lôi Đình phục ma | Giáng côn thẳng xuống, nện Đỏ cắm sập mặt đất | `bo_con_lan_thoat` |
| 10 | Định côn quy nguyên | Xanh cắm côn xuống đất, lập chưởng tĩnh tâm | `lap_chuong` |

### Thiếu Lâm Phục Ma Côn, thức thứ ba: Đạt Ma Độ Giang

Mã `tl_phuc_ma_3`, 5/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3.png`. Dựng gọn trong một nhịp: `tuyet_chieu.do_giang()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Cắm côn lập thế | Đỏ rải độc phấn sát đất, Xanh ghim côn định thế |  |
| 2 | Đạp côn vượt độc | Xanh đạp đỉnh côn bay lên, tránh sạch luồng độc |  |
| 3 | Phi thân đạp không | Mượn lực côn bật ngang, lướt nhanh trên không |  |
| 4 | Đỏ phóng ám khí | Đỏ vội tung liên hoàn phi tiêu chặn giữa trời | `am_khi` |
| 5 | Không trung bạt đao | Xanh xoay côn giữa không, gạt sạch ám khí | `lien_chau_ho_the` |
| 6 | Giáng cước phá thủ | Lao xuống tung phi cước (…) | `dap_bay` |
| 7 | Tiếp đất xoay côn | Tiếp đất hạ tấn nhẹ nhàng, xoay côn lấy đà |  |
| 8 | Lướt côn quét trụ | Lướt sát mặt đất, (…) | `xoay_quet_nga` |
| 9 | Độ giang nhất kích | Bổ côn dứt khoát đánh gục địch xuống mặt sàn | `bo_con_lan_thoat` |
| 10 | Thu côn tĩnh tọa | Xanh thu côn bái lễ, hoàn tất thế Độ Giang |  |

### Thiếu Lâm Phục Ma Côn, thức thứ tư: La Hán Xuyên Lâm

Mã `tl_phuc_ma_4`, 2/10 khung có chiêu. Nguồn: `anh/ThieuLam/jj.png`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Cung bộ thủ côn | Xanh hạ cung bộ, mũi côn chỉ thẳng đối thủ |  |
| 2 | Song đao loạn trảm | Đỏ áp sát tung liên hoàn song đao chém tới |  |
| 3 | Điểm côn phá đao | Đầu côn (…), làm lệch đường đao |  |
| 4 | Tam liên xuyên tâm | Đâm côn thẳng ba nhịp liên tiếp ép lùi Đỏ | `xuyen_tam_lien_con` |
| 5 | Lách thân né độc | Đỏ vung dao độc quét thấp, Xanh lùi nửa bước né |  |
| 6 | Chọc đất bắn đá | Chọc côn hất đất đá (…) làm Đỏ lúng túng |  |
| 7 | Độc long xuyên vân | Dồn kình toàn thân phóng mũi côn xoáy xuyên tới |  |
| 8 | Xuyên thủ đoạt đao | Mũi côn phá vỡ thế đỡ, hất văng một đoản đao |  |
| 9 | Đẩy kình thấu ngực | (…), kình lực hất văng Đỏ | `choc_bung` |
| 10 | La Hán thu thế | Xanh rút côn về hông, định thế La Hán vững chãi |  |

### Thiếu Lâm Phục Ma Côn, thức thứ năm: Kim Cang Phục Hổ

Mã `tl_phuc_ma_5`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/d.png`. Dựng gọn trong một nhịp: `tuyet_chieu.phuc_ho()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Áp sát khóa người | Đỏ lách qua tầm côn, (…) |  |
| 2 | Trụ tấn hóa lực | Xanh hạ tấn vững như núi, trụ cứng chống vật |  |
| 3 | Đòn bẩy kẹp cổ | (…) |  |
| 4 | Bẻ khớp đoạt thế | (…), phá khóa của Đỏ |  |
| 5 | Thúc gối phá bụng | (…) làm Đỏ gập người |  |
| 6 | Móc chân quật ngã | (…) quật ngược đối thủ |  |
| 7 | Nện lưng xuống đất | Đỏ bị quật ngửa đập lưng nảy bụi dưới đất |  |
| 8 | Đè côn khóa ngực | (…) |  |
| 9 | Chấn côn phục hổ | Truyền kình qua côn chấn áp khiến Đỏ bất động |  |
| 10 | Phục hổ thu côn | Xanh lùi bước thu côn, kết thúc thế Phục Hổ |  |

### Thiếu Lâm Phục Ma Côn, thức thứ sáu: Phong Quyển Tàn Vân

Mã `tl_phuc_ma_6`, 2/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3ffyyy.png`. Dựng gọn trong một nhịp: `tuyet_chieu.phong_quyen()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Bích Lân quỷ hỏa | Đỏ phóng Bích Lân Hỏa cuồn cuộn lao tới Xanh |  |
| 2 | Khởi côn tụ phong | Xanh vung côn quay tròn, khởi tạo luồng gió mạnh |  |
| 3 | Xoay côn cuồng phong | Côn xoay thành lốc xoáy kín mít trước thân | `lien_chau_ho_the` |
| 4 | Hút tan độc hỏa | Vòng gió côn cuốn phăng và dập tắt lửa độc |  |
| 5 | Lướt gió áp sát | Vừa xoay côn vừa lướt nhanh ép sát đối thủ |  |
| 6 | Liên hoàn quét ngang | Đánh ngang trái phải liên tiếp không cho Đỏ thở | `quat_quet_nhay_bo` |
| 7 | Đảo côn vòng lưng | Xoay côn qua lưng né đâm, đổi hướng phản đòn |  |
| 8 | Cuồng phong hất tung | Quay thân 360 độ quét mạnh hất Đỏ xoay trên không |  |
| 9 | Tàn vân phá kích | Quất ngang một côn cực mạnh hất Đỏ văng xa |  |
| 10 | Gió lặng thu côn | Gió lặng khói tan, Xanh gác côn lên vai định thế |  |

### Thiếu Lâm Phục Ma Côn, thức thứ bảy: Bàn Long Hồi Thủ

Mã `tl_phuc_ma_7`, 2/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (1).png`. Dựng gọn trong một nhịp: `tuyet_chieu.hoi_thu()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tàng côn dụ địch | Xanh giấu côn sau lưng, cố ý lộ sơ hở dụ địch |  |
| 2 | Đỏ trúng kế lao tới | Đỏ tưởng cơ hội, lao vọt tới đâm lén sau lưng |  |
| 3 | Hồi mã đâm ngược | Xanh đột ngột (…) |  |
| 4 | Xoay trục gạt đao | Xoay người gạt phăng song đao, đảo ngược thế trận |  |
| 5 | Quấn côn khóa tay | (…) khiến hắn mất thăng bằng |  |
| 6 | Chỏ kích chấn ngực | Áp sát (…) |  |
| 7 | Bàn long phản quét | Vung đầu côn (…) |  |
| 8 | Đạp hông đẩy đà | (…), tạo khoảng trống để vung côn | `chong_con_da` |
| 9 | Hồi thủ giáng kích | Bổ côn chéo dứt điểm đánh gục hoàn toàn đối thủ | `bo_con_lan_thoat` |
| 10 | Thu côn hồi thế | Xanh thu côn sau lưng, giữ thế Bàn Long thanh thản |  |

### Thiếu Lâm Phục Ma Côn, thức thứ tám: Thái Sơn Áp Đỉnh

Mã `tl_phuc_ma_8`, 10/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (2).png`. Phim trọn thức: `films/tl_phuc_ma_8.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tụ lực đại khai | Xanh giơ cao trường côn, tụ kình lực nặng tựa núi | `tam_con_ap_dinh` |
| 2 | Nhất côn áp đỉnh | Bổ côn thứ nhất từ trên cao, ép Đỏ khuỵu gối đỡ | `tam_con_ap_dinh` |
| 3 | Nhị côn liên áp | Côn thứ hai giáng liên tiếp, tia lửa bắn tung tóe | `tam_con_ap_dinh` |
| 4 | Tam côn phá thủ | Côn thứ ba phá toang thế đỡ song đao của Đỏ | `tam_con_ap_dinh` |
| 5 | Chấn địa lún sàn | Sức nặng côn làm nứt toác mặt đất, hất Đỏ nảy lên | `chan_dia` |
| 6 | Tung người nâng côn | Xanh bật nhảy cao lên không, vung côn tụ đại lực | `thai_son_giang` |
| 7 | Đỏ hoảng loạn đỡ | Đỏ hốt hoảng dựng song đao chống đỡ phía dưới | `thai_son_giang` |
| 8 | Thái Sơn giáng hạ | Xanh đổ người giáng côn nặng tựa Thái Sơn đè đỉnh | `thai_son_giang` |
| 9 | Địa liệt phục ma | Mặt đất sụp lún, kình lực đè bẹp hoàn toàn Đỏ | `thai_son_giang` |
| 10 | Đứng thẳng định tâm | Xanh đứng thẳng chống côn, khí thế uy nghiêm | `lap_chuong` |

### Thiếu Lâm Phục Ma Côn, thức thứ chín: Tiềm Long Xuất Uyên

Mã `tl_phuc_ma_9`, 9/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (3).png`. Phim trọn thức: `films/tl_phuc_ma_9.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Phác bộ ẩn thân | Xanh hạ tấn Phác Bộ cực thấp, ép sát mặt đất | `tiem_long_thang` |
| 2 | Đỏ chém tầm cao | Đỏ lao tới chém ngang tầm cao, hụt qua đầu Xanh | `tiem_long_thang` |
| 3 | Trượt thấp luồn dưới | Xanh trượt thấp luồn thẳng vào từ góc dưới thân Đỏ | `tiem_long_thang` |
| 4 | Tiềm long thăng thiên | Bật người hất ngược côn từ dưới lên cực mạnh | `tiem_long_thang` |
| 5 | Hất địch lên không | Đỏ bị hất văng lộn ngược bay cao lên không trung | `tiem_long_thang` |
| 6 | Liên côn truy kích | Xanh vung côn đánh bồi hai nhịp đẩy Đỏ cao thêm | `lien_con_truy_kich` |
| 7 | Đạp đất xoay người | Đạp mạnh mặt đất bật nhảy xoáy theo lên trời | `khong_trung_quat` |
| 8 | Không trung kẹp côn | Giữa không vung côn quật mạnh vào lưng đối thủ | `khong_trung_quat` |
| 9 | Rơi đập mặt sàn | Đỏ rơi thẳng cắm mặt xuống đất, bụi bốc mù mịt | `khong_trung_quat` |
| 10 | Hạ bộ thu côn | Xanh tiếp đất nhẹ tựa lông hồng, thu côn hoàn thế |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười: Nhị Long Hí Hải

Mã `tl_phuc_ma_10`, 1/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (4).png`. Dựng gọn trong một nhịp: `tuyet_chieu.nhi_long()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Trung bình cầm côn | Xanh nắm giữa thân côn, sẵn sàng đánh song đầu |  |
| 2 | Thượng đầu điểm mặt | Đầu côn trên đánh nhanh (…) ép Đỏ giơ đao đỡ |  |
| 3 | Hạ đầu quét gối | Đầu côn dưới bất ngờ (…) | `xoay_quet_nga` |
| 4 | Tả hữu liên hoàn | Đánh luân phiên hai đầu côn (…) dồn dập |  |
| 5 | Khóa đao phản kích | Đỏ vừa đỡ đầu này liền dính đòn từ đầu côn kia |  |
| 6 | Song đầu loạn ảnh | Múa côn tạo dày đặc ảnh ảo ép Đỏ lùi liên tục |  |
| 7 | Đảo tay hất đao | Đổi tay linh hoạt gạt bung hai đoản đao ra ngoài |  |
| 8 | Liên kích thượng hạ | (…) liền mạch không một kẽ hở |  |
| 9 | Song long xuất kích | Dồn lực phóng côn đánh văng Đỏ ngã lăn ra đất |  |
| 10 | Thu côn định tức | Xanh xoay côn thu ngang trước bụng, điều hòa hơi thở |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười một: Vạn Phật Triều Tông

Mã `tl_phuc_ma_11`, 1/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (5).png`. Dựng gọn trong một nhịp: `tuyet_chieu.van_phat()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Hóa Công hút lực | Đỏ bám chặt thân côn, vận Hóa Công Đại Pháp hút lực | `hoa_cong` |
| 2 | Dịch Cân vận khí | Xanh vận nội công Dịch Cân Kinh truyền vào trường côn |  |
| 3 | Phật quang chấn độc | Nội kình bùng nổ dọc thân côn đánh bật tay Đỏ |  |
| 4 | Độc khí phản phệ | Độc công bị phản phệ khiến Đỏ choáng váng lùi bước |  |
| 5 | Nhất côn hóa vạn | Xanh đâm côn thần tốc, hóa thành vạn ảnh côn áp tới |  |
| 6 | Tứ phía vây công | Đỏ không kịp đỡ, trúng liên hoàn kình côn tứ phía |  |
| 7 | Tụ khí đỉnh côn | Xanh thu toàn bộ kình lực tụ sáng rực tại đầu côn |  |
| 8 | Vạn Phật xuất kích | Đẩy thẳng trường côn phóng luồng Phật quang cuồn cuộn |  |
| 9 | Phá ma tịnh địa | Kình khí đánh gục Đỏ, thanh tẩy sạch toàn bộ độc vụ |  |
| 10 | Hợp chưởng niệm Phật | Xanh chắp tay niệm Phật, khép lại thế Vạn Phật |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười hai: Phục Ma Quy Nhất

Mã `tl_phuc_ma_12`, 4/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_5kw3155kw3155kw3 (6).png`. Dựng gọn trong một nhịp: `tuyet_chieu.quy_nhat()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tử chiến bạo độc | Đỏ dốc toàn lực Bích Lân Độc, liều mạng lao vào |  |
| 2 | Kim Chung bất hoại | Xanh vận Kim Chung Tráo tối thượng, đỡ trọn sát chiêu | `kim_chung_trao` |
| 3 | Sư Tử Hống phá khí | Gầm vang Sư Tử Hống đánh tan toàn bộ tà khí | `su_tu_hong` |
| 4 | Phá đao đoạt khí | Vung côn cực mạnh hất bay cả song đao của Đỏ |  |
| 5 | Liên côn thăng không | Đánh liên hoàn đẩy Đỏ vọt cao lên giữa bầu trời | `choc_quet_hat` |
| 6 | Chống côn phi thiên | Xanh đạp gió bay vượt lên đỉnh đầu đối thủ |  |
| 7 | Đỉnh không quy nhất | Trên đỉnh không gom trọn tinh hoa thập nhị thức côn |  |
| 8 | Lưu tinh phục ma | Lao xuống tựa sao băng giáng đòn Phục Ma chung cực |  |
| 9 | Chấn thiên liệt địa | Côn chạm đất rung chuyển trời đất, Đỏ đại bại hoàn toàn |  |
| 10 | Quy nhất viên mãn | Xanh cắm côn lập chưởng, viên mãn bộ Phục Ma Côn | `lap_chuong` |

### Thiếu Lâm Phục Ma Côn, thức thứ mười bốn: Đạt Ma Độ Giang

Mã `tl_phuc_ma_14`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_gx1po4gx1po4gx1p.png`. Dựng gọn trong một nhịp: `tuyet_chieu.do_giang()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Ma khí tập kích | Đỏ tung tà khí bủa vây, phóng đao áp sát mãnh liệt |  |
| 2 | Chống côn mượn lực | Xanh cắm mạnh đầu côn xuống đất, mượn thế chuẩn bị bật nhảy |  |
| 3 | Đằng không phi độ | Đu côn bật vọt bổng lên không, né gọn sát chiêu của đối thủ |  |
| 4 | Toàn phong chuyển thế | Xoay thân 360 độ trên không, xoay chuyển thế côn linh hoạt |  |
| 5 | Đạp gió lướt mây | Lướt trên không trung tựa Đạt Ma lướt sóng, áp đảo từ trên cao |  |
| 6 | Tụ kình đỉnh không | Hội tụ toàn bộ kình lực Đạt Ma trên đỉnh cao không trung |  |
| 7 | Giáng côn trảm ma | Lao xuống như sao băng giáng đòn bổ hiểm từ trên trời |  |
| 8 | Chấn phá song đao | Kình lực cực mạnh đánh văng song đao, phá tan thế thủ của Đỏ |  |
| 9 | Đạt Ma bình chướng | Côn chấn xuống đất rung chuyển, Đỏ văng xa đại bại |  |
| 10 | Độ giang viên mãn | Xanh thong dong thu thế bái phật, viên mãn thức Đạt Ma Độ Giang |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười lăm: Song Thủ Thôi Sơn

Mã `tl_phuc_ma_15`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul.png`. Dựng gọn trong một nhịp: `tuyet_chieu.quy_nhat()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Ma ảnh xung kích | Đỏ dồn tà khí, cầm song đao lao thẳng vào đánh vỗ mặt |  |
| 2 | Trầm tấn tụ kình | Xanh hạ thấp tấn, thu ngang côn sát ngực dồn nội lực |  |
| 3 | Ngạnh kháng song đao | Đỏ chém tới, Xanh dùng thân côn đỡ cứng trực diện |  |
| 4 | Xoay hông phát lực | Xanh đạp mạnh chân sau, xoay hông truyền kình ra hai tay |  |
| 5 | Song thủ thôi sơn | Hai tay đẩy ngang côn phóng kình lực như dời núi |  |
| 6 | Phá thủ chấn thương | Lực đẩy cực mạnh phá tan thế thủ, hất tung song đao |  |
| 7 | Xung kích bật lùi | Đỏ trúng kình lực, cả người bị húc văng lùi về sau |  |
| 8 | Trượt dài trên đất | Đỏ trượt dài trên mặt sàn, cày nát bụi đất mù mịt |  |
| 9 | Va đập bại trận | Đỏ văng mạnh đập người xuống đất, nằm bẹp bất động |  |
| 10 | Định tấn thu côn | Xanh thu côn đứng vững, kết thúc thức Song Thủ Thôi Sơn |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười sáu: Ô Long Bàn Trụ

Mã `tl_phuc_ma_16`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul (1).png`. Dựng gọn trong một nhịp: `tuyet_chieu.o_long()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Độc vụ tứ phía | Đỏ phun khói độc, phóng phi đao bao vây tứ phía |  |
| 2 | Khởi thế bàn trụ | Xanh đứng vững trung tâm, bắt đầu xoay côn sát thân |  |
| 3 | Toàn phong hộ thể | Thân côn quay tít như rồng đen quấn cột tạo thành lốc |  |
| 4 | Đánh tan ám khí | Vòng côn kín kẽ gạt bay toàn bộ phi đao và khói độc |  |
| 5 | Đỏ liều mạng áp sát | Đỏ thừa thế lao sát vào tầm gần định đâm lén |  |
| 6 | Mượn đà quấn khóa | Xanh thuận chiều xoay côn, quấn chặt gạt lệch tay đao |  |
| 7 | Long vĩ phản kích | Đuôi côn quất ngược cực nhanh đánh thẳng vào sườn Đỏ |  |
| 8 | Liên hoàn chấn côn | Xanh bồi thêm một côn xoay hông hất tung đối thủ |  |
| 9 | Độc khí tiêu tán | Đỏ văng ngã xuống đất, luồng tà khí hoàn toàn tan biến |  |
| 10 | Thu côn tĩnh tâm | Xanh dừng vòng côn, đứng thẳng hoàn tất Ô Long Bàn Trụ |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười bảy: Trích Tinh Hoán Nguyệt

Mã `tl_phuc_ma_17`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul (2).png`. Dựng gọn trong một nhịp: `tuyet_chieu.trich_tinh()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Ưng kích trường không | Đỏ bật cao lên không trung, giơ song đao bổ chụp xuống |  |
| 2 | Hạ tấn ẩn côn | Xanh hạ thấp trọng tâm, giấu côn sát đất tích lực |  |
| 3 | Đằng không phản khởi | Xanh đạp đất bật vọt lên cao, co gối đón đầu đối thủ |  |
| 4 | Vung côn móc ngược | Vung côn theo đường vòng cung móc ngược từ dưới lên |  |
| 5 | Trích tinh phá đao | Mũi côn hất cực mạnh đánh bật song đao bay lên trời |  |
| 6 | Hoán nguyệt đảo thế | Xanh xoay người trên không đổi thế, ép côn đè ngược lại |  |
| 7 | Bổ côn không chiến | Đập mạnh thân côn trúng ngực đẩy Đỏ rơi thẳng xuống |  |
| 8 | Rơi tự do đập sàn | Đỏ rơi mạnh đập lưng xuống sàn, khói bụi tung mù mịt |  |
| 9 | Khinh công tiếp địa | Xanh nhẹ nhàng tiếp đất vững vàng, côn chống bên thân |  |
| 10 | Lập côn định thế | Xanh thu côn bái thế, viên mãn thức Trích Tinh Hoán Nguyệt |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười tám: Khóa Côn Đột Kích

Mã `tl_phuc_ma_18`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul (3).png`. Dựng gọn trong một nhịp: `tuyet_chieu.khoa_con()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Song đao liên hoàn | Đỏ áp sát cực gần, chém song đao dồn dập vào mặt Xanh |  |
| 2 | Tả hữu phong tỏa | Xanh cầm giữa thân côn, xoay tay đỡ gọn từng nhát chém |  |
| 3 | Nhập nội khóa đao | Xanh tiến sát một bước, ép thân côn khóa chặt cổ tay Đỏ |  |
| 4 | Giằng co cự ly gần | Hai bên ghìm lực sát mặt, tia lửa tóe lên dữ dội |  |
| 5 | Đổi tay trượt côn | Xanh bất ngờ trượt tay đổi trục, xoay đầu côn còn lại |  |
| 6 | Thốn kình đột kích | Đầu côn đâm chớp nhoáng ở cự ly ngắn trúng ngay bụng Đỏ |  |
| 7 | Liên điểm phá thế | Tiếp đà gõ liên tiếp hai nhịp khiến Đỏ bật ngửa mất trụ |  |
| 8 | Hất côn đoạt khí | Xanh hất mạnh thân côn làm song đao của Đỏ văng khỏi tay |  |
| 9 | Chấn ngã đối thủ | Đỏ mất đà ngã ngửa ra sau, nằm gục trên mặt sàn |  |
| 10 | Thu côn phòng thủ | Xanh kéo côn về thế thủ, hoàn thành Khóa Côn Đột Kích |  |

### Thiếu Lâm Phục Ma Côn, thức thứ mười chín: Thiên Vương Thác Tháp

Mã `tl_phuc_ma_19`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul (4).png`. Dựng gọn trong một nhịp: `tuyet_chieu.thac_thap()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Lôi đình áp đỉnh | Đỏ nhảy vọt lên cao, dồn toàn lực bổ song đao xuống đỉnh đầu |  |
| 2 | Trụ tấn nghênh địch | Xanh đứng tấn vững như bàn thạch, hai tay nắm ngang côn |  |
| 3 | Cử côn kình thiên | Nâng ngang côn lên đỉnh đầu đỡ trọn cú chém ngàn cân |  |
| 4 | Lực áp chấn địa | Áp lực cực lớn khiến nền đất dưới chân Xanh nứt toác |  |
| 5 | Vận khí thác tháp | Xanh gồng nội lực, hai tay đẩy căng côn như nâng bảo tháp |  |
| 6 | Phản chấn xung thiên | Kình lực bùng nổ hất ngược toàn bộ sức ép trở lại |  |
| 7 | Hất tung lên trời | Đỏ bị hất văng bay bổng ngược lên cao giữa không trung |  |
| 8 | Song đao rơi rụng | Đỏ lộn nhào mất kiểm soát trên không, rơi cả song đao |  |
| 9 | Trọng thương rơi xuống | Đỏ rơi phịch mạnh xuống mặt đất, bụi bặm bốc cao |  |
| 10 | Uy nghi định thế | Xanh hạ côn đứng thẳng uy nghi, tròn thức Thiên Vương Thác Tháp |  |

### Thiếu Lâm Phục Ma Côn, thức thứ hai mươi: Thu Thế Quy Nguyên

Mã `tl_phuc_ma_20`, 0/10 khung có chiêu. Nguồn: `anh/ThieuLam/Gemini_Generated_Image_shulkoshulkoshul (5).png`. Dựng gọn trong một nhịp: `tuyet_chieu.quy_nhat()`, xem ở `films/dai_chien.json`.

| # | Khung | Nội dung | Chiêu dựng được |
|---|---|---|---|
| 1 | Tàn khí phản phệ | Đỏ gượng dậy liều chết tung luồng tà khí cuối cùng |  |
| 2 | Lập côn chấn địa | Xanh điềm tĩnh dựng thẳng côn, cắm mạnh xuống mặt sàn |  |
| 3 | Phật quang chấn tà | Sóng kình lực lan tỏa thành vòng tròn đánh tan toàn bộ tà khí |  |
| 4 | Tà khí tiêu vong | Đỏ bị chấn lùi ngã gục hẳn, ma khí tan biến sạch sẽ |  |
| 5 | Chuyển côn hồi hoàn | Xanh nhấc nhẹ côn xoay một vòng gọn gàng trước ngực |  |
| 6 | Ẩn côn sau lưng | Đưa côn giấu chéo gọn gàng ra phía sau lưng bằng tay trái |  |
| 7 | Thu bộ điều tức | Thu hẹp bước chân đứng thẳng, thả lỏng vai và cánh tay |  |
| 8 | Lập chưởng bái Phật | Tay phải dựng thẳng lập chưởng trước ngực, thần thái an nhiên |  |
| 9 | Khí quy đan điền | Hơi thở điều hòa, bụi đất và kình lực quanh chân lắng dần |  |
| 10 | Công đức viên mãn | Xanh đứng tĩnh tại giữa sàn, viên mãn trọn bộ Nhị Thập Phục Ma Côn |  |
