"""저장됨 화면 캡처를 칸별 썸네일로 자른다.

capture/raw/ 의 캡처(920x2000, iPhone 저장됨 '모두' 탭)를 읽어
capture/tiles/ 에 t001.jpg ... 와 tiles.json 을 쓴다. 둘 다 저장소에 올리지 않는다(.gitignore).

- 같은 화면을 두 번 보낸 캡처는 하나만 쓴다.
- 칸 사이 흰 줄을 찾아 줄을 나누고, 위·아래가 잘린 칸도 남긴다(250px 미만은 버림).
- 앞 캡처와 겹쳐 찍힌 게시물은 한 번만 남긴다.

쓰는 법: python WK14/ut/slice_capture.py  (순서를 바꾸려면 ORDER 를 고친다)
"""
import json
import os
from PIL import Image, ImageChops, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "capture", "raw")
OUT = os.path.join(HERE, "capture", "tiles")

# 찍은 순서(위에서 아래로 내려간 순서). 화면 시각 기준, 같은 분이면 받은 순서.
ORDER = [13, 14, 15, 16, 17, 18, 19, 20, 33, 34, 35, 36, 37, 38,
         39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 21, 22, 23, 24]

COLS = [(1, 305), (309, 612), (616, 919)]   # 칸 사이 흰 줄 306-308, 613-615 를 뺀 범위
PITCH = 408.67                               # 줄 간격(칸 406 + 흰 줄 2~3)
TILE_H = 406
TOP_MIN, BOTTOM = 360, 2000


def white_frac(px, y, x0, x1):
    n = w = 0
    for x in range(x0, x1, 3):
        c = px[x, y]
        n += 1
        w += min(c) > 228
    return w / n


def find_rows(im):
    px = im.load()
    # 머리줄(흰 배경)이 끝나고 격자가 시작하는 곳
    top = None
    for y in range(TOP_MIN, 430):
        if min(white_frac(px, y, a, b) for a, b in COLS) < 0.9:
            top = y
            break
    # 세 칸 모두 흰 줄인 y 후보
    cand = [y for y in range(top + 5, BOTTOM)
            if all(white_frac(px, y, a, b) > 0.9 for a, b in COLS)]
    # 줄 간격에 가장 잘 맞는 위상
    best, best_o = -1, 0
    for o in range(0, 409):
        s = sum(1 for y in cand if abs(((y - o) % PITCH) - 0) < 3 or abs(((y - o) % PITCH) - PITCH) < 3)
        if s > best:
            best, best_o = s, o
    gaps = []
    k = 0
    while True:
        g = best_o + k * PITCH
        if g >= BOTTOM:
            break
        if g > top + 5:
            near = [y for y in cand if abs(y - g) < 4]
            if near:
                gaps.append((min(near), max(near)))
            else:
                gaps.append((round(g), round(g) + 1))
        k += 1
    rows = []
    start = top
    for g0, g1 in gaps:
        rows.append((start, g0))
        start = g1 + 1
    rows.append((start, BOTTOM))
    out = []
    for i, (a, b) in enumerate(rows):
        h = b - a
        if h < 250:
            continue
        cut = "top" if (i == 0 and h < TILE_H - 4) else ("bottom" if h < TILE_H - 4 else "")
        out.append((a, b, cut))
    return top, out


def key_band(t, cut):
    """칸 안 같은 위치(칸 기준 y 130~300)를 잘라 작게 만든 비교용 이미지"""
    h = t.size[1]
    off = TILE_H - h if cut == "top" else 0      # 이 조각이 칸의 어디부터인지
    a, b = max(0, 130 - off), min(h, 300 - off)
    if b - a < 60:
        return None
    return t.crop((0, a, t.size[0], b)).convert("L").resize((30, 17))


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith((".jpg", ".png", ".json")):
            os.remove(os.path.join(OUT, f))
    seen, items, dup, n = [], [], 0, 0
    for s in ORDER:
        im = Image.open(os.path.join(RAW, f"in_{s}.webp")).convert("RGB")
        top, rows = find_rows(im)
        for r, (a, b, cut) in enumerate(rows):
            for c, (x0, x1) in enumerate(COLS):
                t = im.crop((x0, a, x1, b))
                k = key_band(t, cut)
                same = None
                if k is not None:
                    for prev in seen[-12:]:          # 앞 화면 마지막 줄들과만 비교
                        if prev["k"] is not None and ImageStat.Stat(ImageChops.difference(k, prev["k"])).mean[0] < 9:
                            same = prev
                            break
                if same:
                    dup += 1
                    # 더 온전한 쪽을 남긴다
                    if t.size[1] > same["h"]:
                        t.save(os.path.join(OUT, same["file"]), quality=88)
                        same["h"] = t.size[1]
                        items[same["i"]].update(h=t.size[1], cut=cut, screen=s)
                    continue
                n += 1
                name = f"t{n:03d}.jpg"
                t.save(os.path.join(OUT, name), quality=88)
                items.append({"file": name, "screen": s, "row": r, "col": c, "h": t.size[1], "cut": cut})
                seen.append({"k": k, "file": name, "h": t.size[1], "i": len(items) - 1})
        print(f"in_{s}: top {top}, rows {[(a, b, cut) for a, b, cut in rows]}")
    with open(os.path.join(OUT, "tiles.json"), "w", encoding="utf-8") as fp:
        json.dump(items, fp, ensure_ascii=False, indent=1)
    print(f"{n} tiles, {dup} duplicates dropped")


if __name__ == "__main__":
    main()
