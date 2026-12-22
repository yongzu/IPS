"""As-is, To-be 비교 이미지 여섯 장(960x1080 자리, 두 배 크기)을 찍어 ../img/cmp-*.webp 로 저장한다. 로컬 서버(5512)가 켜져 있어야 한다.
As-is 는 asis.html(지금 앱을 다시 그린 것), To-be 는 screen.html?g=1(프로토타입 실제 화면에서 사진만 회색 칸으로 바꾼 것). 색은 회색 단계로 바꾸고 가장 어두운 색을 #333 에 맞춘다.
쓰는 법: python compare.py <임시 폴더> [이름...]"""
import subprocess, sys, shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
import mock
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
TMP, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / "img"
U = "http://localhost:5512/WK16/landing/make/"
ALL = {"as-save": "asis.html?s=save", "to-save": "screen.html?g=1&s=reelmenu", "as-find": "asis.html?s=find", "to-find": "screen.html?g=1&s=filter5", "as-manage": "asis.html?s=manage", "to-manage": "screen.html?g=1&s=merge1"}

def shoot(n):
    prof, png = TMP / f"cmp_{n}", TMP / f"cmp_{n}.png"
    for _ in range(3):
        shutil.rmtree(prof, ignore_errors=True); png.unlink(missing_ok=True)
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}", "--force-prefers-reduced-motion", "--force-device-scale-factor=3",
                        "--virtual-time-budget=20000", "--window-size=402,874", f"--screenshot={png}", U + ALL[n]], capture_output=True, timeout=60)
        if png.exists() and len(set(Image.open(png).convert("L").resize((40, 87)).tobytes())) > 20: return n
    raise SystemExit(f"실패: {n}")

def frame(n):
    cv = Image.new("RGB", (1920, 2160), (243, 243, 243)); mock.put(cv, TMP / f"cmp_{n}.png", 960, 1080, 840, True, 56, 24)
    cv.save(OUT / f"cmp-{n}.webp", quality=86, method=5); print(n, (OUT / f"cmp-{n}.webp").stat().st_size // 1024, "KB")

names = sys.argv[2:] or list(ALL)
with ThreadPoolExecutor(3) as ex:
    for n in ex.map(shoot, names): frame(n)
