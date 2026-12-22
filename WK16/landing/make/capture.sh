#!/bin/bash
# 프로토타입 화면을 3배 크기(1206x2622)로 찍는다. 로컬 서버(5512)가 켜져 있어야 한다. 실패하면(빨강·흰 화면) 네 번까지 다시 찍는다.
# 이름 앞에 g- 를 붙이면 사진 대신 회색 칸으로 찍는다(Save, Find, Manage 이미지).
# 쓰는 법: bash capture.sh <저장할 폴더> [화면 이름...]
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; PY="C:/Users/yongz/AppData/Local/Programs/Python/Python312/python.exe"; O="$1"; shift
L="${*:-homemenu reelcheck saved date fav related cols merge2 split1 g-reel g-reelmenu g-reelcheck g-filter5 g-date g-zoom7 g-related g-fav g-sort g-split1 g-merge1 g-move}"
ok() { "$PY" -c "
import sys; from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB').resize((40,87)); c=im.getcolors(4000)
sys.exit(any(n>1200 and (p==(255,0,0)) or n>3200 and p==(255,255,255) for n,p in c))" "$O/$1.png" 2>/dev/null; }
shoot() { for t in 1 2 3 4; do "$E" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$O/prof_$1" --force-prefers-reduced-motion --force-device-scale-factor=3 --virtual-time-budget=20000 --window-size=402,874 --screenshot="$O/$1.png" "http://localhost:5512/WK16/landing/make/screen.html?s=${1#g-}$([[ $1 = g-* ]] && echo "&g=1")" >/dev/null 2>&1; ok "$1" && return; done; echo "실패: $1"; }
# 예전 화면이 캐시로 찍히지 않게 임시 프로필을 비우고 시작한다
for s in $L; do rm -rf "$O/prof_$s"; done; n=0; for s in $L; do shoot "$s" & n=$((n+1)); [ $((n % 2)) = 0 ] && wait; done; wait
