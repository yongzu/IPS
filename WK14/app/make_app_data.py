"""저장됨 앱(WK14/app)용 data.js 를 만든다.

읽는 것: WK14/ut/capture/tiles/tiles.json 과 t001.jpg ... (slice_capture.py 결과, 저장소에 없음)
쓰는 것: WK14/app/data.js  (이미지는 넣지 않고 파일 이름, 날짜, 하트, 계정, 비슷한 것만)

- 저장 날짜(t)와 하트(heart)는 tiles.json 값을 그대로 쓴다(시드로 지어낸 값).
- 계정: 캡처에서 같은 계정으로 보이는 묶음 둘만 '계정 A', '계정 B'로 묶고, 나머지는 '계정 N'(모두 다름).
- 비슷한 때 저장한 비슷한 것: 저장 날짜 ±21일 안에서 색 분포가 가장 가까운 4개.
- 좋아요 수는 시드로 지어낸 값(화면 모양용).

쓰는 법: python WK14/app/make_app_data.py
"""
import json
import os
import random
from datetime import date
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TILES = os.path.join(HERE, "..", "ut", "capture", "tiles")
OUT = os.path.join(HERE, "data.js")

GROUPS = {"계정 A": [118, 245, 278, 291], "계정 B": [206, 263, 300, 313]}
WINDOW = 21
NEAR = 4


def px3(im):
    b = im.tobytes()
    return [tuple(b[i:i + 3]) for i in range(0, len(b), 3)]


def feat(path):
    """칸 위 아이콘을 피하려고 가운데 80%만 보고, 4x4 색 평균 + 거친 색 분포"""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    im = im.crop((int(w * .1), int(h * .1), int(w * .9), int(h * .9)))
    small = px3(im.resize((4, 4)))
    q = [0] * 64
    for r, g, b in px3(im.resize((48, 64))):
        q[(r >> 6) * 16 + (g >> 6) * 4 + (b >> 6)] += 1
    n = sum(q)
    return [c / 255 for px in small for c in px], [c / n for c in q]


def dist(a, b):
    pa, ha = a
    pb, hb = b
    d1 = sum((x - y) ** 2 for x, y in zip(pa, pb)) / len(pa)
    d2 = sum(abs(x - y) for x, y in zip(ha, hb)) / 2
    return d1 * 2 + d2


def main():
    tiles = json.load(open(os.path.join(TILES, "tiles.json"), encoding="utf-8"))
    acc = {}
    for name, ks in GROUPS.items():
        for k in ks:
            acc[k] = name
    rnd = random.Random(20261208)
    feats = [feat(os.path.join(TILES, t["file"])) for t in tiles]
    days = [date.fromisoformat(t["t"]).toordinal() for t in tiles]
    items = []
    n_other = 0
    for i, t in enumerate(tiles):
        k = i + 1
        if k not in acc:
            n_other += 1
            acc[k] = f"계정 {n_other + 2}"
        # 같은 계정 것은 '같은 계정에서 저장한 것'에 따로 나오므로 뺀다(묶음 밖 계정은 모두 달라 겹치지 않음)
        cand = [j for j in range(len(tiles)) if j != i and abs(days[j] - days[i]) <= WINDOW
                and acc.get(j + 1) != acc[k]]
        cand.sort(key=lambda j: dist(feats[i], feats[j]))
        items.append({
            "k": k,
            "f": t["file"][:-4],
            "d": t["t"],
            "h": 1 if t["heart"] else 0,
            "cut": t["cut"],
            "likes": int(rnd.lognormvariate(6.5, 1.3)),
            "near": [j + 1 for j in cand[:NEAR]],
        })
    for it in items:
        it["a"] = acc[it["k"]]
    with open(OUT, "w", encoding="utf-8") as fp:
        fp.write("// make_app_data.py 가 만든 파일. 고치지 말고 스크립트를 다시 돌린다.\n")
        fp.write("window.SAVED = ")
        json.dump(items, fp, ensure_ascii=False, separators=(",", ":"))
        fp.write(";\n")
    print(f"{len(items)} items -> {OUT}")


if __name__ == "__main__":
    main()
