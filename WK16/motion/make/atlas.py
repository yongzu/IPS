# 저장됨 썸네일 120장을 9:16 으로 잘라 한 장(atlas.webp, 12 x 10칸)으로 모은다. PIL 필요
import colorsys, glob, os, random
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "../../../WK14/ut/capture/tiles")
W, H, C, R = 200, 356, 12, 10
pool = []
for f in sorted(glob.glob(SRC + "/*.jpg")):
    im = Image.open(f).convert("RGB"); w, h = im.size
    cw = min(w, h * W / H); ch = cw * H / W
    x, y = max(0, (w - cw) / 2 - w * .055), (h - ch) / 2     # 오른쪽 위 릴스 배지가 걸리지 않게 조금 왼쪽을 자른다
    im = im.crop((int(x), int(y), int(x + cw), int(y + ch)))
    st = ImageStat.Stat(im.resize((24, 42))); mean = sum(st.mean) / 3; dev = sum(st.stddev) / 3
    sat = ImageStat.Stat(im.convert("HSV").resize((24, 42))).mean[1]
    if mean > 205 or mean < 22 or dev < 22: continue          # 흰 바탕·검은 바탕에서 카드로 보이지 않는 것은 뺀다
    pool.append((sat + dev, f, im))
pool.sort(key=lambda p: -p[0]); pool = pool[:C * R]
random.Random(7).shuffle(pool)
out = Image.new("RGB", (W * C, H * R))
for i, (_, f, im) in enumerate(pool): out.paste(im.resize((W, H), Image.LANCZOS), (i % C * W, i // C * H))
dst = os.path.join(HERE, "../atlas.webp"); out.save(dst, quality=72, method=6)
print(len(pool), out.size, os.path.getsize(dst) // 1024, "KB", Image.open(SRC + "/t001.jpg").size)
out.resize((1200, 1780)).save(os.environ["PREV"], quality=80)
