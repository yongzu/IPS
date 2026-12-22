# board.html(저장 · 탐색 · 관리 한 장)과 process.html(과정 도식)을 1920x1080 과 두 배(3840x2160) PNG 로 찍어 ../img/ 에 둔다. 로컬 서버(5512)가 켜져 있어야 한다.
# 쓰는 법: python board.py <임시 폴더> [board|process]
import subprocess, sys, pathlib, shutil
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
out = pathlib.Path(__file__).resolve().parent.parent / "img"
for page in sys.argv[2:] or ["board", "process"]:
    for scale, name in [(1, f"{page}.png"), (2, f"{page}@2x.png")]:
        prof = f"{sys.argv[1]}/prof_{page}{scale}"; shutil.rmtree(prof, ignore_errors=True)
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}", f"--force-device-scale-factor={scale}",
                        "--virtual-time-budget=8000", "--window-size=1920,1080", f"--screenshot={out / name}", f"http://localhost:5512/WK16/landing/make/{page}.html"], capture_output=True, timeout=60)
        print(name, (out / name).stat().st_size)
