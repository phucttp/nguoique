"""MẪU: một trận ghép hoàn toàn từ thư viện đòn. Chép tệp này để bắt đầu phim mới. Cách dùng: docs/guides/THU_VIEN_DON.md.
python -X utf8 films/soan/mau_kho_don.py --soat            bảng nhịp và so với tập 2, chưa dựng hình
python -X utf8 tools/film/lam_phim.py mau_kho_don          dựng, kiểm, ra films/mau_kho_don.json"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kho_don import dung
D=dict                                                     # the: dương là Xanh lấn, âm là Đỏ. doi=True: Xanh và Đỏ đổi vai trong đòn đó
BO=[('da_xoay_truy_bo',D(the=-1,hoi=1,y='Đỏ thắng ngay cú đầu, gài cú đá sẽ bị bắt bài')),
    ('bon_cuoc_lien',D(the=-1,hoi=1)),
    ('bung_ong_mat_cho',D(the=-1,hoi=1)),
    ('lao_day_nguc',D(the=1,hoi=1,y='Xanh trả ngay, không làm cọc đứng đỡ')),
    ('ap_sat_muoi_hai',D(the=0,hoi=2,doi=True)),
    ('hai_dam_dung_nhau',D(the=0,hoi=2,doi=True)),
    ('quet_nhun_dap',D(the=-1,hoi=2)),
    ('xoay_lung_tong',D(the=1,hoi=2)),
    ('doi_ong_chan',D(the=0,hoi=2,doi=True)),
    ('ban_phach_lon_gay',D(the=1,hoi=2)),
    ('bon_cuoc_khong',D(the=-1,hoi=2)),
    ('tam_thu',D(the=1,hoi=2,doi=True)),
    ('dap_tay_bat_troi',D(the=-1,hoi=2,doi=True)),
    ('rong_ho_va_cuoc',D(the=0,hoi=3)),
    ('leo_vai_bo_cho',D(the=-1,hoi=3,y='Đáy của Xanh: đỡ được mà khuỵu')),
    ('chup_chan_len_troi',D(the=2,hoi=4,y='Đỏ lặp lại cú đá mở màn, Xanh đã thuộc bài')),
    ('ghi_dam_ket',D(the=2,hoi=4))]
if __name__=='__main__':dung(BO,__file__,canh='vodang',vat=[])      # vat=[]: không rải vật cản, vì cây tùng từng che người ở nhịp kết
