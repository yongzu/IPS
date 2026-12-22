#!/bin/bash
# 프로토타입 화면을 3배 크기(1206x2622)로 찍는다. 로컬 서버(5512)가 켜져 있어야 한다. 실패하면(빨강·흰 화면) 네 번까지 다시 찍는다.
# asis(지금 화면)는 옛 버전을 WK14/_old 에 꺼내 둬야 찍힌다. 그래서 기본 목록에서 뺐고, 없으면 build.py 가 as-find 를 건너뛴다.
# 쓰는 법: bash capture.sh <저장할 폴더> [화면 이름...]
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; PY="C:/Users/yongz/AppData/Local/Programs/Python/Python312/python.exe"; O="$1"; shift
L="${*:-home homemenu reel reelmenu reelcheck saved filter date zoom5 zoom7 sort fav related cols merge1 merge2 merge3 split1 split2 split3}"
ok() { "$PY" -c "
import sys; from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB').resize((40,87)); c=im.getcolors(4000)
sys.exit(any(n>1200 and (p==(255,0,0)) or n>3200 and p==(255,255,255) for n,p in c))" "$O/$1.png" 2>/dev/null; }
shoot() { for t in 1 2 3 4; do "$E" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$O/prof_$1" --force-prefers-reduced-motion --force-device-scale-factor=3 --virtual-time-budget=20000 --window-size=402,874 --screenshot="$O/$1.png" "http://localhost:5512/WK16/landing/make/screen.html?s=$1" >/dev/null 2>&1; ok "$1" && return; done; echo "실패: $1"; }
# 예전 화면이 캐시로 찍히지 않게 임시 프로필을 비우고 시작한다
rm -rf "$O"/prof_*; n=0; for s in $L; do shoot "$s" & n=$((n+1)); [ $((n % 2)) = 0 ] && wait; done; wait
