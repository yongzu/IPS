"""앱 아이콘 만들기: 검은 바탕에 흰 책갈피(저장). 인스타그램 로고는 쓰지 않는다. 모서리는 아이폰·안드로이드가 알아서 자른다.
실행: python WK14/proto/icons/make_icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw
S = 2048                                   # 크게 그려서 줄인다
im = Image.new("RGB", (S, S), "#0c1014")
d = ImageDraw.Draw(im)
u = S / 100
L, R, T, B, V, r = 32.5, 67.5, 23, 78, 61, 3.5   # 왼쪽, 오른쪽, 위, 아래 끝, 가운데 홈, 모서리 둥글기
# 모서리가 둥근 다각형: 안쪽으로 줄인 다각형을 채우고, 같은 자리를 굵은 둥근 선으로 두른다
m = (B - V) / (R - 50); o = r * (1 + m * m) ** .5   # 아래 빗변의 기울기와, 안쪽으로 r 들어간 만큼의 세로 거리
yb = V + m * (R - r - 50) - o
inner = [(L + r, T + r), (R - r, T + r), (R - r, yb), (50, V - o), (L + r, yb)]
p = [(x * u, y * u) for x, y in inner]
d.polygon(p, fill="#fff")
d.line(p + [p[0]], fill="#fff", width=round(2 * r * u))
for x, y in p:
    d.ellipse([x - r * u, y - r * u, x + r * u, y + r * u], fill="#fff")
for n in (180, 192, 512):
    im.resize((n, n), Image.LANCZOS).save(Path(__file__).parent / f"icon-{n}.png", optimize=True)
