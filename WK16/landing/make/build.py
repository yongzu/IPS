"""랜딩페이지 이미지를 만든다. capture.sh 로 찍은 화면(1206x2622)을 회색 바탕에 폰 모양으로 놓아 ../img/*.webp 로 저장한다.
쓰는 법: python build.py <찍은 화면 폴더>
숫자는 모두 1920 폭 기준이고 1.5배(2880)로 저장한다."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
SRC, HERE = Path(sys.argv[1]), Path(__file__).resolve().parent
OUT = HERE.parent / "img"
K, BG, GRAY = 1.5, (229, 229, 231), (243, 243, 243)   # GRAY: 회색 화면(g-)의 바탕. 비교 이미지(compare.py)와 같은 바탕, 테두리, 회색 단계
LV = [round(51 + v * 204 / 255) for v in range(256)] * 3
px = lambda v: round(v * K)

def mask(w, h, r, n=4):
    m = Image.new("L", (w * n, h * n), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * n - 1, h * n - 1), r * n, fill=255)
    return m.resize((w, h), Image.LANCZOS)

def phone(cv, name, x, y, w, shadow=True):
    """왼쪽 위 (x, y), 화면 폭 w. 얇은 검은 테두리"""
    gray = name.startswith("g-"); W, b, r = px(w), px(w * .022), px(w * .135); H = round(W * 874 / 402); X, Y = px(x), px(y)
    if shadow:
        p = px(70); s = Image.new("L", (W + 2 * b + 2 * p, H + 2 * b + 2 * p), 0)
        s.paste(38, (p, p), mask(W + 2 * b, H + 2 * b, r + b, 1)); s = s.filter(ImageFilter.GaussianBlur(px(26)))
        cv.paste((51, 51, 51), (X - b - p, Y - b - p + px(18)), s)
    cv.paste((51, 51, 51) if gray else (17, 17, 18), (X - b, Y - b), mask(W + 2 * b, H + 2 * b, r + b))
    im = Image.open(SRC / f"{name}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    if gray: im = im.convert("L").convert("RGB").point(LV)
    cv.paste(im, (X, Y), mask(W, H, r))

def canvas(w=1920, h=1080, bg=BG): return Image.new("RGB", (px(w), px(h)), bg)
def save(cv, name): cv.save(OUT / f"{name}.webp", quality=82, method=5); print(name, cv.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
def row(name, shots, w=420, gap=120, y=None, h=1080, bg=BG, W=1920):
    cv = canvas(W, h, bg); n = len(shots); ph = w * 874 / 402; x = (W - n * w - (n - 1) * gap) / 2
    for i, s in enumerate(shots): phone(cv, s, x + i * (w + gap), (h - ph) / 2 if y is None else y, w)
    save(cv, name)

OUT.mkdir(exist_ok=True)
# 세로로 긴 모음: 세 줄을 어긋나게
cv = canvas(1920, 2160); w = 540; ph = w * 874 / 402; x0 = (1920 - 3 * w - 2 * 80) / 2
for c, (dy, l) in enumerate([(-520, ["homemenu", "saved", "merge2"]), (-140, ["date", "reelcheck", "split1"]), (-760, ["fav", "related", "cols"])]):
    for i, s in enumerate(l):
        phone(cv, s, x0 + c * (w + 80), dy + i * (ph + 80), w)
save(cv, "concept-all")
cv = canvas(bg=GRAY); phone(cv, "g-reelmenu", 610, -560, 700); save(cv, "save-menu")
row("save-steps", ["g-reel", "g-reelmenu", "g-reelcheck"], bg=GRAY)
row("find-1", ["g-filter5", "g-date", "g-zoom7"], bg=GRAY)
row("find-2", ["g-related", "g-fav", "g-sort"], bg=GRAY)
row("manage", ["g-split1", "g-merge1", "g-move"], bg=GRAY)
row("end", ["homemenu", "saved", "related", "cols"], w=400, gap=60)
