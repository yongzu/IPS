"""랜딩페이지 이미지를 만든다. capture.sh 로 찍은 화면(1206x2622)을 회색 바탕에 폰 모양으로 놓아 ../img/*.webp 로 저장한다.
쓰는 법: python build.py <찍은 화면 폴더>
숫자는 모두 1920 폭 기준이고 1.5배(2880)로 저장한다."""
import sys
from pathlib import Path
from PIL import Image
import mock
SRC, HERE = Path(sys.argv[1]), Path(__file__).resolve().parent
OUT = HERE.parent / "img"
K, BG, GRAY = 1.5, (229, 229, 231), (243, 243, 243)   # GRAY: 회색 화면(g-)의 바탕. 비교 이미지(compare.py)와 같은 바탕
px = lambda v: round(v * K)

def phone(cv, name, cx, cy, w):
    """가운데 (cx, cy), 화면 폭 w. 폰은 사용자가 준 아이폰 목업(mock.py)"""
    mock.put(cv, SRC / f"{name}.png", px(cx), px(cy), px(w), name.startswith("g-"), px(26), px(18))

def canvas(w=1920, h=1080, bg=BG): return Image.new("RGB", (px(w), px(h)), bg)
def save(cv, name): cv.save(OUT / f"{name}.webp", quality=82, method=5); print(name, cv.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
def row(name, shots, w=410, h=1080, bg=BG, W=1920):
    """폰을 한 줄로. 폰 사이와 양옆의 간격이 같고, 사이는 100 을 넘지 않는다"""
    cv = canvas(W, h, bg); n = len(shots); pw = mock.size(w)[0]; gap = min((W - n * pw) / (n + 1), 100); x = (W - n * pw - (n - 1) * gap) / 2
    for i, s in enumerate(shots): phone(cv, s, x + i * (pw + gap) + pw / 2, h / 2, w)
    save(cv, name)

OUT.mkdir(exist_ok=True)
row("save-steps", ["g-reel", "g-reelmenu", "g-reelcheck"], bg=GRAY)
row("find-1", ["g-filter5", "g-date", "g-zoom7"], bg=GRAY)
row("find-2", ["g-related", "g-fav", "g-sort"], bg=GRAY)
row("manage", ["g-split1", "g-merge1", "g-move"], bg=GRAY)
row("end", ["reelcheck", "zoom7", "related", "cols"], w=370)
