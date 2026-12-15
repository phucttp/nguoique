# Đại chiến Thiếu Lâm và Tinh Túc

Spec của `dai_chien.py`, dành cho người soạn tiếp trận này. Người dùng giao Gemini, Codex và Claude tự chốt spec đêm 13/12/2026. Bản 2 và bản 3 làm ngày 14/12/2026.

## Ý chính

- Dùng đủ 35 thức trong thư mục `anh/`. Mỗi thức giữ một hình nhận diện và một hậu quả.
- Sáu hồi, một máy liền, hai bên giành thế qua lại 18 lần.
- Đỏ gãy một đao ở Thái Sơn Áp Đỉnh nên liều hóa Độc Long. Đao cuối mất ở Song Thủ Thôi Sơn.
- Ba hình cuối: chuông vàng rạn dưới Độc Long, treo trên đỉnh trời, lưu tinh giáng xuống.
- Quay chậm nhiều nhất bốn lần cả phim.
- Đỏ áp sát liên tục. Đòn của Xanh: né khoảng 80%, trúng khoảng 20%. Đo bằng `tools/film/do_ne.py`.
- Đòn nặng của Xanh: nén người (trừ khi đòn đã có cú xoay người lấy đà), đâm, khựng 8 khung, máy nhích vào, giữ thế tới khi Đỏ bay xa. Đỏ gập người ngay khung khựng, văng ngang, nằm ngửa và trượt lưng.
- Linh thú: rồng và hổ của Xanh, rắn của Đỏ. Vẽ sau lưng người, hiện ngay sau lúc trúng.

## Bảng nhịp, sinh từ `--soat`

Giờ trong bảng là giờ kịch bản. Giờ trên video trễ dần vì khựng và quay chậm, tới cuối phim khoảng 5 giây.

| # | Giây | Hồi | Thức | Chiêu | Lực | Thế | Ý đồ |
|---|---|---|---|---|---|---|---|
| 1 |   0.1–  1.1 | hồi 1 | TT1       | tu_doc               | lực 2 | thế +0 | Đỏ vuốt độc, Xanh dộng côn lập chưởng |
| 2 |   1.3–  2.7 | hồi 1 | TT2+TL1   | lien_chau_ho_the     | lực 3 | thế +1 | Liên châu phi đao bị côn xoay gạt hết |
| 3 |   2.8–  4.2 | hồi 1 | TL2       | kim_chung_trao       | lực 4 | thế +1 | Đỏ nhảy bổ vào chuông vàng, bật ngược |
| 4 |   4.3–  5.4 | hồi 1 | TL2       | su_tu_hong           | lực 4 | thế +1 | Tiếng hống thổi Đỏ cày lùi |
| 5 |   5.6–  6.5 | hồi 1 | TT-A      | hoa_cot_man_doc      | lực 3 | thế -1 | Đỏ đổi bài: lướt sàn, để độc bám vào côn |
| 6 |   6.8–  8.2 | hồi 1 | TL4       | xuyen_tam_lien_con   | lực 4 | thế +2 | Xanh đâm ba mũi hất Đỏ lên |
| 7 |   8.3–  9.4 | hồi 2 | TT12      | tu_doc_phan_con      | lực 4 | thế -1 | Mũi thứ tư bị gạt ghim sàn, Đỏ chạy trên côn, gối vào cằm |
| 8 |   9.4– 11.0 | hồi 2 | TT9       | bich_lan_lien_hoan_tram | lực 4 | thế -2 | Xanh choáng, Đỏ chém dồn rồi đá văng |
| 9 |  11.1– 14.0 | hồi 2 | TT7       | xa_hanh              | lực 4 | thế +1 | Đỏ luồn như rắn qua chín côn, tham thêm một bước nên ăn trọn |
| 10 |  14.3– 16.0 | hồi 2 | TL19      | thien_vuong_thac_thap | lực 4 | thế +2 | Đỏ tham kết, bổ từ trời, bị nâng hất ngược |
| 11 |  16.1– 17.2 | hồi 2 | TT-B      | thien_la_doc_chuong  | lực 3 | thế -1 | Đỏ bám theo đường châm, chưởng đẩy Xanh trượt |
| 12 |  17.3– 18.8 | hồi 2 | TL16      | o_long_ban_tru       | lực 4 | thế +2 | Đỏ lấn vào vòng côn, dính đuôi côn |
| 13 |  18.9– 20.9 | hồi 3 | TT5       | hu_thi_doc_cham      | lực 4 | thế -1 | Mưa châm, quét gót, đạp lưng |
| 14 |  21.0– 22.2 | hồi 3 | TT7       | tam_tieu_doc_vu      | lực 3 | thế -1 | Xanh đánh trúng bóng, bị rạch chân |
| 15 |  22.2– 24.2 | hồi 3 | TT11      | luon_con             | lực 4 | thế -1 | Đỏ né tám côn, vào sát đạp bật Xanh |
| 16 |  24.3– 26.0 | hồi 3 | TL18      | khoa_con_dot_kich    | lực 4 | thế +1 | Xanh khóa được tay đao, điểm ba nhịp |
| 17 |  26.1– 27.7 | hồi 3 | TT10      | u_minh_am_sat        | lực 4 | thế -2 | Đỏ hất cát, lộn qua đầu, đâm sau lưng |
| 18 |  27.8– 29.9 | hồi 3 | TT8       | leo_cuoi_vai         | lực 4 | thế -2 | Đỏ leo cưỡi vai bổ dao |
| 19 |  30.0– 31.5 | hồi 3 | TT4       | truu_tuy_chuong      | lực 4 | thế -2 | Chưởng độc làm tê tay côn |
| 20 |  31.6– 32.5 | hồi 3 | TT6       | kep_con_truot        | lực 4 | thế -2 | Tay tê bổ yếu, bị kẹp côn đá hàm |
| 21 |  32.6– 34.5 | hồi 3 | TT6       | hoa_cong             | lực 5 | thế -2 | Hóa Công hút lực, Xanh quỵ |
| 22 |  34.6– 36.9 | hồi 4 | TL11      | van_phat_trieu_tong  | lực 5 | thế +2 | Phật quang nổ bật tay độc, vạn ảnh côn |
| 23 |  37.1– 39.0 | hồi 4 | TL6       | phong_quyen_tan_van  | lực 4 | thế +2 | Côn cuốn gió dập khói, quét ba nhịp |
| 24 |  39.1– 40.9 | hồi 4 | TL3+TL14  | dat_ma_do_giang      | lực 4 | thế +1 | Sóng độc sát sàn, Xanh chống côn vượt qua giáng cước |
| 25 |  41.0– 43.0 | hồi 4 | TT12      | xuyen_con            | lực 4 | thế -1 | Đỏ né chín côn, lại đạp trúng |
| 26 |  43.1– 44.7 | hồi 4 | TL7       | ban_long_hoi_thu     | lực 4 | thế +2 | Giả lùi, hồi mã đâm ngược |
| 27 |  44.8– 46.8 | hồi 4 | TT3       | phi_thien            | lực 4 | thế -1 | Đỏ bay lên phóng đao từ trời, giành lại thế |
| 28 |  46.9– 48.8 | hồi 4 | TL10      | nhi_long_hi_hai      | lực 4 | thế +2 | Đầu côn trước bổ xuống, đầu sau hất lên, nghỉ một nhịp rồi đâm |
| 29 |  49.0– 50.4 | hồi 4 | TL5       | kim_cang_phuc_ho     | lực 4 | thế +1 | Đỏ liều ôm khóa, bị móc quật, lăn thoát |
| 30 |  50.5– 53.4 | hồi 4 | TL5       | ho_vo                | lực 5 | thế +2 | Đỏ né chín côn, côn thứ mười như hổ vồ |
| 31 |  53.6– 55.2 | hồi 5 | TL17      | trich_tinh_hoan_nguyet | lực 5 | thế +2 | Đỏ bổ từ trời lần nữa, lần này Xanh bật lên đón |
| 32 |  55.3– 57.0 | hồi 5 | TT11      | van_doc_xuyen_tam    | lực 5 | thế -2 | Nấp sau phi đao, húc vai, song đao xoáy |
| 33 |  57.1– 58.4 | hồi 5 | TL9       | tiem_long_thang      | lực 4 | thế +1 | Xanh nằm rạp luồn dưới, hất lên |
| 34 |  58.5– 59.9 | hồi 5 | TL9       | khong_trung_quat     | lực 5 | thế +2 | Đuổi theo quật Đỏ rơi sấp |
| 35 |  60.0– 61.9 | hồi 5 | TL8       | tam_con_ap_dinh      | lực 5 | thế +2 | Ba côn áp đỉnh, gãy một đao |
| 36 |  62.0– 62.9 | hồi 5 | TL8       | chan_dia             | lực 5 | thế +2 | Côn nện nứt sàn, Đỏ nảy lên |
| 37 |  63.0– 65.7 | hồi 6 | TT-C+TT13 | doc_long_giang_the   | lực 5 | thế -2 | Mất một đao, Đỏ hút hết độc hóa Độc Long, chuông vàng rạn |
| 38 |  65.8– 71.8 | hồi 6 | TL15+TL12+TL20 | phuc_ma_quy_nhat     | lực 5 | thế +2 | Thôi sơn phá đao, đưa lên trời, lưu tinh giáng xuống, thu thế |

Thế dương là Xanh đang lấn, âm là Đỏ đang lấn.

## Dựng lại

Chạy từ thư mục `next/`:

```
python -X utf8 films/soan/dai_chien.py x --soat
python -I -X utf8 tools/film/chinh_cham.py films/soan/dai_chien.py films/dai_chien.json 6
python -I -X utf8 tools/film/phim.py films/dai_chien.json --no-open --mp4 out/<tên mới>.mp4
```

Sửa chiêu trong `tuyet_chieu.py` xong phải chạy lại `chinh_cham.py`, vì giờ các đòn phía sau dời theo.
