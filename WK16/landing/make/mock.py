"""찍은 화면을 아이폰 목업에 끼운다. build.py 와 compare.py 가 함께 쓴다.
iphone.png: 사용자가 준 피그마 목업(Phi Design Institute, 3838:11069)을 823x1677 그대로 내려받은 것. 화면 자리는 투명하다.
목업 파일만 따로 공개하지 않으려고 저장소에는 올리지 않는다(.gitignore). 없으면 피그마에서 다시 내보낸다."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
M = Image.open(Path(__file__).resolve().parent / "iphone.png").convert("RGBA")
MW, MH = M.size; SX, SY, SW, SH, R = 38, 32, 746, 1618, 111   # 목업 안에서 화면 자리(피그마 값)
LV = [round(51 + v * 204 / 255) for v in range(256)]          # 가장 어두운 색을 #333 에 맞추는 회색 단계

def rounded(w, h, r, n=3):
    m = Image.new("L", (w * n, h * n), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * n - 1, h * n - 1), r * n, fill=255); return m.resize((w, h), Image.LANCZOS)
def size(w): return w * MW / SW, w * MH / SW                   # 화면 폭이 w 일 때 목업 전체의 크기

def put(cv, shot, cx, cy, w, gray, blur, drop, dark=38):
    """RGB 그림 cv 의 (cx, cy) 를 가운데로, 화면 폭 w 픽셀. blur, drop = 그림자의 흐림과 내려간 거리"""
    k = w / SW; W, H = round(MW * k), round(MH * k); X, Y = round(cx - W / 2), round(cy - H / 2)
    f = Image.new("RGBA", (W, H), 0); o = 3 * k               # 화면은 테두리 밑으로 조금 들어가게 넣어 틈이 보이지 않게 한다
    w1, h1 = round(SW * k + 2 * o), round(SH * k + 2 * o); im = Image.open(shot).convert("RGB").resize((w1, h1), Image.LANCZOS)
    f.paste(im, (round(SX * k - o), round(SY * k - o)), rounded(w1, h1, round(R * k)))
    f.alpha_composite(M.resize((W, H), Image.LANCZOS))
    a = f.getchannel("A"); rgb = f.convert("RGB")
    if gray: rgb = rgb.convert("L").point(LV).convert("RGB")
    p = blur * 3; s = Image.new("L", (W + 2 * p, H + 2 * p), 0); s.paste(a.point(lambda v: v * dark // 255), (p, p)); s = s.filter(ImageFilter.GaussianBlur(blur))
    cv.paste((51, 51, 51), (X - p, Y - p + drop), s); cv.paste(rgb, (X, Y), a)
