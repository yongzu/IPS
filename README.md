# 01_IPS

과목 작업 폴더이자 GitHub 저장소입니다.

```
01_IPS/
├─ previous/       WK12까지의 이전 작업 (기존 저장소 내용 + 로컬 자료)
├─ WK13/ ~ WK16/   주차별 작업
├─ Source/         수업 원문 PDF (로컬에만)
├─ index.html      랜딩페이지 (https://yongzu.github.io/IPS/ → WK16/landing/)
├─ works.html      작업 폴더 목록 (이전 첫 화면)
├─ COURSE.md       수업 전체 기준 요약 — 구간별 과제, 제출물 기준, 루브릭
├─ STATUS.md       작업 기록과 인계 (WK13부터)
└─ README.md
```

작업 전에 [COURSE.md](./COURSE.md)에서 이번 주가 속한 구간과 제출물을 확인합니다. WK13~WK15는 수업의 12~15주차 구간(1 Pager web ver. · 프로토타입 · 공개 게시물)에 해당합니다.

## 주차

| 주차 | 기간 | 내용 |
|---|---|---|
| WK13 | ~ 12/6 (일) | 하나의 피처로 좁히기, 프로토타이핑, 랜딩페이지, 메타 디자이너 Q&A 질문 (`WK13/meta-qna.md`), 프로토타입 뼈대 (`WK13/proto/`), 케이스 스터디 (`WK13/case/`) |
| WK14 | 12/7 (월) ~ 12/13 (일) | |
| WK15 | 12/14 (월) ~ 12/20 (일) | |
| WK16 | 12/21 (월) ~ 12/27 (일) | 랜딩페이지 (`WK16/landing/`), 모션그래픽 (`WK16/motion/`) |

그 주에 한 작업은 해당 주차 폴더에 둡니다.

## GitHub에 올리지 않는 것 (`.gitignore`)

- 원본·대용량: `*.psd`, `*.ai`, `*.indd`, `*.mp4`, `*.mov` — 로컬에만 있으므로 따로 백업하세요.
- 강의 배포 자료: `Source/` 안의 PDF
- `node_modules/`, `.env`, `.claude/`
