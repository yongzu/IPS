"""랜딩페이지 이미지를 만든다. capture.sh 로 찍은 화면(1206x2622)을 회색 바탕에 폰 모양으로 놓아 ../img/*.webp 로 저장한다.
쓰는 법: python build.py <찍은 화면 폴더>
숫자는 모두 1920 폭 기준이고 1.5배(2880)로 저장한다."""
import sys, glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
SRC, HERE = Path(sys.argv[1]), Path(__file__).resolve().parent
OUT, TILES = HERE.parent / "img", HERE.parents[2] / "WK14/ut/capture/tiles"
K, BG = 1.5, (229, 229, 231)
px = lambda v: round(v * K)

def mask(w, h, r, n=4):
    m = Image.new("L", (w * n, h * n), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * n - 1, h * n - 1), r * n, fill=255)
    return m.resize((w, h), Image.LANCZOS)

def phone(cv, name, x, y, w, shadow=True):
    """왼쪽 위 (x, y), 화면 폭 w. 얇은 검은 테두리"""
    W, b, r = px(w), px(w * .022), px(w * .135); H = round(W * 874 / 402); X, Y = px(x), px(y)
    if shadow:
        p = px(70); s = Image.new("L", (W + 2 * b + 2 * p, H + 2 * b + 2 * p), 0)
        s.paste(60, (p, p), mask(W + 2 * b, H + 2 * b, r + b, 1)); s = s.filter(ImageFilter.GaussianBlur(px(26)))
        cv.paste((40, 40, 46), (X - b - p, Y - b - p + px(18)), s)
    cv.paste((17, 17, 18), (X - b, Y - b), mask(W + 2 * b, H + 2 * b, r + b))
    im = Image.open(SRC / f"{name}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    cv.paste(im, (X, Y), mask(W, H, r))

def canvas(w=1920, h=1080, bg=BG): return Image.new("RGB", (px(w), px(h)), bg)
def save(cv, name): cv.save(OUT / f"{name}.webp", quality=82, method=5); print(name, cv.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
def row(name, shots, w=420, gap=120, y=None, h=1080, bg=BG, W=1920):
    cv = canvas(W, h, bg); n = len(shots); ph = w * 874 / 402; x = (W - n * w - (n - 1) * gap) / 2
    for i, s in enumerate(shots): phone(cv, s, x + i * (w + gap), (h - ph) / 2 if y is None else y, w)
    save(cv, name)

OUT.mkdir(exist_ok=True)
# 첫 화면. 아래 양쪽에 글이 올라가므로 폰은 가운데
row("hero", ["zoom5"], w=620, h=1800, y=190)
cv = canvas(1080, 1350); phone(cv, "zoom5", 270, 90, 540)       # 폰 화면용: 제목이 폰 위에 얹혀서 아래를 바탕색으로 덮는다
f = Image.linear_gradient("L").resize((cv.width, px(260))); cv.paste(BG, (0, px(800)), f); cv.paste(BG, (0, px(1060), cv.width, cv.height)); save(cv, "hero-m")
# 가득 쌓인 저장물
n, g = 12, 2; cv = canvas(bg=(255, 255, 255)); tw = (1920 - g * (n - 1)) / n; th = tw * 4 / 3; fs = sorted(glob.glob(str(TILES / "*.jpg")))
for i in range(n * 6):   # 사람 얼굴이 적은 구간
    x, y = i % n * (tw + g), i // n * (th + g)
    if y < 1080: cv.paste(Image.open(fs[i + 308]).convert("RGB").resize((px(tw) + 1, px(th) + 1), Image.LANCZOS), (px(x), px(y)))
save(cv, "pile")
row("flow", ["reelcheck", "filter", "merge1"])
cv = canvas(); phone(cv, "filter", 480, 110, 960); save(cv, "concept")
# 세로로 긴 모음: 세 줄을 어긋나게
cv = canvas(1920, 2160); w = 540; ph = w * 874 / 402; x0 = (1920 - 3 * w - 2 * 80) / 2
for c, (dy, l) in enumerate([(-520, ["homemenu", "saved", "merge2"]), (-140, ["date", "reelcheck", "split1"]), (-760, ["heart", "related", "cols"])]):
    for i, s in enumerate(l):
        phone(cv, s, x0 + c * (w + 80), dy + i * (ph + 80), w)
save(cv, "concept-all")
cv = canvas(); phone(cv, "reelmenu", 610, -560, 700); save(cv, "save-menu")
row("save-steps", ["reel", "reelmenu", "reelcheck"])
row("find-1", ["filter", "date", "zoom7"])
row("find-2", ["related", "heart", "sort"])
cv = canvas(); phone(cv, "cols", 580, 110, 760); save(cv, "manage")
row("merge", ["merge1", "merge2", "merge3"])
row("split", ["split1", "split2", "split3"])
for name, s in [("to-save", "reelcheck"), ("as-find", "asis"), ("to-find", "filter"), ("to-manage", "merge1")]: row(name, [s], W=960)
row("end", ["homemenu", "saved", "related", "cols"], w=400, gap=60)
