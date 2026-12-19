# Chấm âm thanh

[cham_am.py](../../tools/film/cham_am.py) so tiếng của một phim với tập 2. Tập 2 là tâm, không phải trần: khác tập 2 trong mức an toàn vẫn được tính là tốt.

```
python -X utf8 tools/film/cham_am.py films/x.json              chỉ tiếng đòn, dùng lúc chưa có nhạc
python -X utf8 tools/film/cham_am.py films/x.json out/x.mp4    bản đã có nhạc
```

`lam_phim.py` và `xuat_tap.py` tự chạy nó. Video có đoạn mở đầu thì thêm `--lech=` số giây của đoạn đó.

## Ba vùng

| Vùng | Nghĩa | Điểm |
|---|---|---|
| GIỐNG | Gần như tập 2 | 100 |
| SÁNG TẠO | Khác tập 2 nhưng còn an toàn. Cứ để nếu nghe hay | 70 tới 100 |
| COI LẠI | Ra ngoài vùng sáng tạo | dưới 70 |

Một chỗ hỏng không được các chỗ tốt che: rớt một mục thì cả phim tối đa 84. Rớt mục nặng ký, rớt hai mục, hoặc có lỗi kỹ thuật thì tối đa 69.

## Tiêu chí

Cột "Sáng tạo tới" là được lệch bao nhiêu so với tập 2 về phía xấu. Lệch về phía tốt không bị trừ.

| Tiêu chí | Vì sao | Tập 2 | Sáng tạo tới | Nặng |
|---|---|---|---|---|
| Giây đầu to | Người lướt quyết định ngay ở đây | bằng cả phim | 6 dB | 3 |
| Nhạc không át đòn | Nghe bản trộn vẫn theo được từng cú | 95% | 16% | 3 |
| Đòn nổi trên nền | Điện thoại mở nhỏ vẫn nghe đòn | 11 dB | 5 dB | 3 |
| Đòn yếu nhất vẫn nghe ra | Không cú nào bị chìm | 9 dB | 5 dB | 2 |
| Cú nặng to hơn cú nhẹ | Cú nào cũng to thì cú lớn hết nổi | 2,4 dB | 4 dB | 2 |
| Hút rồi nổ | Lặng trước, bung sau | 15 dB | 9 dB | 2 |
| Các cú khác màu nhau | Lặp một tiếng thì chán tai | 2,2 dB | 1,1 dB | 2 |
| Quãng không có gì mới | Lâu không có tiếng mới thì người xem lướt | 0,5 giây | 0,9 giây | 2 |
| Còn lại gì trên loa nhỏ | Loa điện thoại phát trầm kém | mất 2,7 dB | 5 dB | 2 |
| Đòn hụt có tiếng gió | Hụt mà im thì như lỗi | 8 dB | 7 dB | 1 |
| Có lúc to lúc nhỏ | Đều một mức thì mệt | 11 dB | 5 dB | 1 |
| Phần sau to hơn phần trước | Phim phải dâng lên | 1,2 dB | 4 dB | 1 |

**Lỗi kỹ thuật không có vùng sáng tạo:** vỡ tiếng, lệch hình quá 35 ms so với tập 2, khúc sớm khúc trễ, nhỏ hơn tập 2 quá 4 dB, hai kênh triệt nhau.

Số tâm nằm ở [chuan_am.json](../../films/chuan_am.json). Có phim thắng tập 2 thì chạy thêm `--lam-chuan` để đổi tâm, và chỉ làm khi người dùng bảo.

## Đã thử bộ chấm thế nào

[thu_cham_am.py](../../tools/film/thu_cham_am.py) cố tình làm hỏng tiếng tập 2 rồi xem máy có bắt được không. Sửa bộ chấm xong phải chạy lại.

- **Phải giữ điểm cao:** bản gốc 100, nhỏ đi 2 dB 100, trễ 20 ms 99.
- **Phải bị bắt, và đã bắt đủ:** trễ 80 ms, sớm 70 ms, nhạc át, ù nền, nén phẳng, giây đầu im, mất một phần ba số cú, mọi cú cùng một tiếng, chỉ còn trầm, vỡ tiếng, im 2 giây, đòn hụt không gió.

Tập 1 (`Dai-chien-60-v5.mp4`) được 69: đòn chìm, cú yếu không nghe ra, to nhỏ đều đều. Riêng mục "nhạc không át đòn" của phim cũ chưa chắc đúng, vì tiếng đòn phải dựng lại bằng engine bây giờ.

## Giới hạn

- Máy đo tiếng **rõ, có lực, khớp hình**. Máy không biết giai điệu hay hay dở, tiếng đấm đã tai hay chưa. Claude cũng không nghe được. Phần đó người dùng nghe.
- Mới có hai phim có số người xem, và hai phim khác nhau nhiều thứ ngoài âm thanh. Chưa thể nói điểm cao thì nhiều người xem. Mỗi tập đăng xong nên ghi điểm cạnh % xem để kiểm lại.
- Độ rộng vùng sáng tạo do Claude đặt từ các ca thử, chưa kiểm bằng tai người.
