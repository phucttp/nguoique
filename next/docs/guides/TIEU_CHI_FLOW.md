# Tiêu chí chất lượng cho phim đánh liền mạch

Mọi đoạn phim kiểu `flow` phải qua cùng bảng này trước khi đưa người dùng xem. Đoạn cũ cũng phải chấm lại khi bảng có thêm tiêu chí, để cả phim đồng đều.

## Phần đo được

Chạy: `python -X utf8 tools/film/cham_tieu_chi.py films/pha_cu_ly_1.json films/pha_cu_ly_10_31.json`

| # | Tiêu chí | Ngưỡng đạt |
|---|---|---|
| 1 | Đòn chạm thật vào đối thủ hay vũ khí | hở tối đa 25 px, đòn dừng ở mép thân (`short`) tối đa 55 px |
| 2 | Đá duỗi hết chân, đấm đâm vươn hết tay lúc chạm | chân từ 88%, tay cầm dao hay đấm từ 85%, tay trước cầm côn hai tay từ 65%. Giẫm lên côn lấy đà (`step`) không tính |
| 3 | Đỡ bằng cả thân rồi thụng người | hông xuống dưới 140 px trong 0,15 giây sau khi đỡ |
| 4 | Hai tay bám côn | tay sau rời côn 0 bước |
| 5 | Nhảy có nhún lấy đà | hông hạ ít nhất 15% trước khi rời đất |
| 6 | Đáp đất có sức nặng | hông xuống dưới 125 px sau khi chạm đất |
| 7 | Không đứng hình | không quãng nào cả hai cùng gần như đứng yên quá 0,12 giây, không tính cảnh mở đầu trước chữ CHIẾN! |
| 8 | Không giật khớp | không khớp nào đổi vận tốc quá 110 px trong một bước |
| 9 | Người nằm trong khung | lọt ra ngoài tối đa 20 px |
| 10 | Lề an toàn | đầu và hông cách mép ít nhất 12% bề ngang |
| 11 | Tách đầu | lúc chạm, hai đầu cách nhau ít nhất 100 px |
| 12 | Chân trụ | chân đang trụ không trôi quá 45 px, hai chân không cùng rời sàn quá 0,07 giây khi không nhảy |
| 13 | Thấy khựng | trong lúc khựng, máy không dịch quá 1,5 px mỗi khung |
| 14 | Có phản lực | người trúng đòn vào thân dời ít nhất 35 px trong 0,17 giây |
| 15 | Ngã và dậy | nằm trên sàn thì tay sau rời côn; từ lúc ngồi lên tới khi đứng mất ít nhất 0,28 giây, trừ khi lăn thoát |

## Phần phải nhìn

- **Dáng:** đổi liên tục, hiếm khi về thế thủ. Không lặp đòn, không lặp kiểu nhảy.
- **Nhảy:** cú nào cũng có lý do là đánh, né hoặc giữ cự ly. Bị hất lên thì không tính.
- **Đá:** gối nén sát ngực trước, bung, giữ một nhịp, thu gối về rồi mới hạ. Đạp thẳng ngả khoảng 20 độ, đá cao mới ngả sâu.
- **Trúng đòn:** người bị đánh gập chữ C ngay khung chạm, rồi trượt hoặc văng.
- **Tính cách:** Xanh lực lưỡng, đòn nặng, giữ cự ly. Đỏ nhanh, mưu mẹo, áp sát đâm chỗ hiểm.
- **Khóa và vật:** thấy được bàn tay nắm, hai đầu tách nhau. Lúc ngã thấy rõ lưng chạm đất.
- **Xoay người:** thấy được dáng quay lưng, không lướt qua thành một nét.
- **Máy quay:** một máy liền, không cắt, không nghiêng, người nhỏ trong khung dọc.
- **Luật đầy đủ:** [RANG_BUOC_PHIM.md](RANG_BUOC_PHIM.md).
- **Đòn chí mạng:** chỉ một lần ở cuối phim, các lần khác hụt sát nút.
- **Góc nhìn:** mặc định 2.5D nghiêng nhẹ. Mỗi thức một đến hai lần đổi góc ở đòn đắt nhất, máy xoay liền rồi trở về, không cắt. Góc mới phải cho thấy điều góc ngang không thấy được.
