"""import nhe: hạ ưu tiên tiến trình (Windows) để dựng và chấm phim không làm lag máy. Trình duyệt mở sau đó cũng theo mức này."""
import sys
if sys.platform == 'win32':
    import ctypes
    k = ctypes.windll.kernel32
    k.GetCurrentProcess.restype = ctypes.c_void_p
    k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()), 0x4000)      # BELOW_NORMAL
