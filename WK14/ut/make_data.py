"""UT 데이터 만들기: data.js(저장물 400개)와 tasks.js(과제 두 세트).

쓰는 법 (01_IPS 폴더 어디서든):
    python WK14/ut/make_data.py            data.js만 다시 만든다. tasks.js가 있으면 그대로 둔다.
    python WK14/ut/make_data.py --tasks    tasks.js도 새로 만든다 (손으로 고친 단서가 지워진다).

- 썸네일: img/k01 ~ img/k10 폴더에 이미지가 있으면 그것을 쓰고, 없으면 자리 표시(색 칸)로 40개씩 만든다.
- 저장 날짜, 계정, 하트는 지어낸 값이다. 같은 시드라 몇 번을 돌려도 같은 결과가 나온다.
- 계정 이름은 지어낸 것이다. 실제 계정과 겹칠 수 있으니 공개 자료에는 쓰지 않는다.
"""
import json
import random
import sys
import datetime as dt
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
SEED = 20261208
PER = 40  # 이미지가 없을 때 키워드마다 만드는 자리 표시 수
START, END = dt.date(2024, 12, 1), dt.date(2026, 12, 1)
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp"}

# 키워드 (img 폴더 k01 ~ k10 순서). 캡처한 키워드로 바꿔 쓴다.
KEYWORDS = ["파스타 레시피", "제주 카페", "겨울 코디", "홈트", "인테리어",
            "강아지", "일본 여행", "전시", "네일", "캠핑"]
STEMS = [
    ["cook", "pasta", "kitchen", "recipe"], ["cafe", "jeju", "coffee", "island"],
    ["look", "ootd", "closet", "style"], ["fit", "move", "body", "gym"],
    ["room", "house", "space", "deco"], ["dog", "puppy", "mung", "walk"],
    ["trip", "tokyo", "osaka", "travel"], ["art", "gallery", "museum", "show"],
    ["nail", "hand", "color", "polish"], ["camp", "tent", "forest", "outdoor"],
]
TAILS = ["_log", ".note", "_daily", ".home", "_lab", ".diary"]


def images(kid):
    d = HERE / "img" / kid
    if not d.is_dir():
        return []
    return sorted(p for p in d.iterdir() if p.suffix.lower() in IMG_EXT)


def clamp(d):
    return max(START, min(END, d))


def make_items(rng):
    span = (END - START).days
    items = []
    for ki, _ in enumerate(KEYWORDS):
        kid = f"k{ki + 1:02d}"
        imgs = images(kid)
        n = len(imgs) or PER
        # 실제처럼 몰아서 저장한 시기 2~3번 (여행 전, 계절 바뀔 때 같은)
        bursts = [START + dt.timedelta(days=rng.randint(20, span - 20)) for _ in range(rng.choice((2, 3)))]
        accs = []
        while len(accs) < 8:
            a = f"{rng.choice(STEMS[ki])}{rng.choice(TAILS)}{rng.randint(2, 98)}"
            if a not in accs:
                accs.append(a)
        weights = [8, 5, 4, 3, 2, 2, 1, 1]  # 몇 계정에서 많이 저장
        for i in range(n):
            if rng.random() < 0.7:
                d = rng.choice(bursts) + dt.timedelta(days=round(rng.gauss(0, 8)))
            else:
                d = START + dt.timedelta(days=rng.randint(0, span))
            items.append({
                "id": f"{kid}-{i + 1:03d}", "k": kid, "n": i + 1,
                "acc": rng.choices(accs, weights)[0],
                "t": clamp(d).isoformat(),
                "heart": rng.random() < 0.1,
                "src": imgs[i].relative_to(HERE).as_posix() if imgs else "",
            })
    rng.shuffle(items)
    items.sort(key=lambda x: x["t"], reverse=True)  # 최근 저장순. 같은 날은 섞인 순서
    return items


def make_tasks(items, rng):
    kw = {f"k{i + 1:02d}": name for i, name in enumerate(KEYWORDS)}
    acc_n = Counter(it["acc"] for it in items)
    n = len(items)
    used = set()

    def pick(ok, lo, hi):
        cands = [it for it in items[int(lo * n):int(hi * n)] if it["id"] not in used and ok(it)]
        it = rng.choice(cands)
        used.add(it["id"])
        return it

    def label(it):
        return f"{kw[it['k']]} #{it['n']}"

    note = "자리 표시용 단서. 실제 썸네일이 들어오면 생김새로 다시 쓸 것"
    sets = []
    for s in (1, 2):
        it = pick(lambda x: True, .02, .06)
        practice = {"id": f"s{s}-p", "kind": "practice", "practice": True, "target": it["id"],
                    "cue": f"연습: {label(it)}", "note": note}
        tasks = []
        it = pick(lambda x: True, .35, .75)
        y, m, _ = it["t"].split("-")
        tasks.append({"id": f"s{s}-date", "kind": "date", "target": it["id"],
                      "cue": f"{y}년 {int(m)}월쯤 저장한 {label(it)}", "note": note})
        it = pick(lambda x: True, .2, .5)
        tasks.append({"id": f"s{s}-look", "kind": "look", "target": it["id"],
                      "cue": label(it), "note": note})
        it = pick(lambda x: x["heart"], .25, .95)
        tasks.append({"id": f"s{s}-heart", "kind": "heart", "target": it["id"],
                      "cue": f"특히 마음에 들었던 {label(it)}", "note": note})
        it = pick(lambda x: True, .93, 1.0)
        tasks.append({"id": f"s{s}-order", "kind": "order", "target": it["id"],
                      "cue": f"저장을 처음 시작했을 무렵 저장한 {label(it)}", "note": note})
        it = pick(lambda x: acc_n[x["acc"]] >= 3, .3, .8)
        tasks.append({"id": f"s{s}-related", "kind": "related", "target": it["id"],
                      "cue": f"@{it['acc']} 계정에서 저장한 {label(it)}", "note": note})
        rng.shuffle(tasks)
        sets.append([practice] + tasks)
    return {"limitSec": 90, "sets": sets}


def write_js(path, var, obj):
    body = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    path.write_text(f"window.{var} = {body};\n", encoding="utf-8")


def main():
    rng = random.Random(SEED)
    items = make_items(rng)
    keywords = [{"id": f"k{i + 1:02d}", "name": name} for i, name in enumerate(KEYWORDS)]
    write_js(HERE / "data.js", "UT_DATA", {"keywords": keywords, "items": items})
    print(f"data.js: 저장물 {len(items)}개, 이미지 {sum(1 for x in items if x['src'])}개, "
          f"하트 {sum(x['heart'] for x in items)}개, {items[-1]['t']} ~ {items[0]['t']}")
    tpath = HERE / "tasks.js"
    if "--tasks" in sys.argv or not tpath.exists():
        write_js(tpath, "UT_TASKS", make_tasks(items, random.Random(SEED + 1)))
        print("tasks.js: 새로 만듦")
    else:
        print("tasks.js: 그대로 둠 (새로 만들려면 --tasks)")


if __name__ == "__main__":
    main()
