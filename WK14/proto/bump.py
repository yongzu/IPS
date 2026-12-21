"""프로토타입 파일 주소의 버전(?v=)을 지금 시각으로 바꾼다. CSS·JS를 고친 뒤 한 번 실행한다.
브라우저가 예전 kit.js·proto.css 를 붙들고 있으면 새로 넣은 아이콘이나 모양이 빠져 보이기 때문이다.
실행: python WK14/proto/bump.py
"""
import re, time
from pathlib import Path
v = time.strftime("%m%d%H%M")
root = Path(__file__).resolve().parent.parent
for name in ("proto", "app", "reels"):
    p = root / name / "index.html"
    b = p.read_bytes().decode("utf-8")
    b, n = re.subn(r'((?:<script src|<link rel="stylesheet" href|data-src)="[^"?]+\.(?:js|css|html))(?:\?v=\w+)?"', rf'\1?v={v}"', b)
    p.write_bytes(b.encode("utf-8"))
    print(name, n, v)
