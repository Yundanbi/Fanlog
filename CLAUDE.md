# Fanlog — LCK 직관일기 앱

LCK 팬들이 경기장 방문 순간을 기록하고, 응원 팀·선수의 직관 기록을 모아보는 모바일 우선 웹앱(PWA).
티켓 한 장으로 경기 정보를 자동 완성하는 것이 핵심 차별화 포인트. 단순 기록을 넘어 LCK 팬의 직관 추억을 모아가는 개인화된 다이어리 서비스.

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 14+ (App Router) + TypeScript |
| 스타일 | Tailwind CSS + shadcn/ui |
| 백엔드 / DB | Supabase (PostgreSQL + RLS) |
| 인증 | Supabase Auth |
| 파일 저장 | Supabase Storage |
| OCR | Claude API Vision — Next.js Route Handler에서 서버 측 호출 |

---

## 개발 원칙

1. **모바일 우선** — 모든 UI는 375px 기준으로 먼저 디자인하고 데스크톱으로 확장한다.
2. **기능 단위 커밋** — 하나의 기능이 동작하면 바로 커밋한다. 큰 변경을 한꺼번에 쌓지 않는다.
3. **쉬운 설명** — 변경 내용은 코딩 초보자도 이해할 수 있게 한국어로 설명한다.
4. **시크릿 보호** — API 키·DB URL 등 민감 정보는 `.env.local`에만 보관하고 절대 커밋하지 않는다.
5. **RLS로 프라이버시** — Supabase Row Level Security를 통해 내 기록은 나만 조회·수정할 수 있도록 보장한다.

---

## 환경 변수 (.env.local)

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
ANTHROPIC_API_KEY=...        # 서버 전용, NEXT_PUBLIC_ 붙이지 않기
```

> `.env.local`은 `.gitignore`에 반드시 포함되어 있어야 한다.

---

## 주요 기능

### 최초 사용자 설정
- 응원 팀·선수 선택 (중복 가능), 최애 선수 설정
- 마이페이지에서 언제든 수정 가능

### 직관 기록 등록
- **티켓 OCR (핵심)** — 실물/모바일 티켓 촬영 → Claude Vision API로 경기일·시간·대진·좌석 자동 추출 → 기록 자동 생성
- **수동 기록** — 티켓 없는 경우 경기 날짜·팀·사진·후기 직접 입력
- 여러 장 티켓 한 번에 등록 (추후 확장)

### 경기별 세부 기록
- 대진 및 경기 결과, 사용된 챔피언 정보
- 경기 사진·티켓 보관, 후기·메모
- **나만의 MVP 선정** — 경기별 MVP 직접 선택, ON/OFF 가능, 누적 통계

### 나의 직관 기록 (통계)
- 직관 횟수, 팀별·선수별 직관 횟수, 팀별 직관 승률
- 월별·연도별 직관 캘린더
- 직관 사진 모아보기, MVP 선정 통계

### 추후 확장
- LCK 외 e스포츠 리그, 야구 등 타 스포츠
- 굿즈 컬렉션, 직관 기록 공유·공개 프로필
- 친구와 함께한 직관 기록, 연간 직관 결산 카드

---

## 프로젝트 구조 (예정)

```
app/
  (auth)/          # 로그인·회원가입 페이지
  (main)/          # 인증 필요 페이지
    onboarding/    # 최초 응원팀·선수 설정
    diary/         # 직관 기록 목록·상세·작성
    stats/         # 통계·캘린더 페이지
    mypage/        # 응원팀·선수 설정 수정
  api/
    ocr/           # Claude Vision 호출 Route Handler
components/        # 공용 UI 컴포넌트
lib/
  supabase/        # Supabase 클라이언트 (server / client)
  claude.ts        # Claude API 래퍼
```

---

## Supabase RLS 정책 기본 패턴

```sql
-- 본인 행만 조회 가능
CREATE POLICY "owner select" ON diary_entries
  FOR SELECT USING (auth.uid() = user_id);

-- 본인만 삽입
CREATE POLICY "owner insert" ON diary_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

---

## Claude API OCR 흐름

```
클라이언트                Route Handler (/api/ocr)         Anthropic
─────────────            ──────────────────────────       ──────────
사진 업로드 →  multipart  →  이미지 base64 변환
                              + 프롬프트 조합           →  Vision 호출
                         ←  JSON(날짜, 팀, 좌석 등)   ←  응답
     ← 자동 완성된 폼 ←
```

서버 Route Handler에서만 `ANTHROPIC_API_KEY`를 사용한다. 클라이언트 코드에는 절대 노출하지 않는다.

---

## 커밋 메시지 규칙

```
feat: 새 기능
fix:  버그 수정
style: UI·스타일만 변경
refactor: 기능 변화 없이 코드 정리
chore: 설정, 패키지 등 기타
```

예) `feat: 직관 기록 작성 폼 추가`

---

## 개발 순서 (권장)

1. Next.js + Supabase 초기 세팅 & 인증 (로그인/회원가입)
2. 온보딩 — 응원 팀·선수·최애 선수 설정
3. 직관 기록 CRUD (수동 입력: 경기일·팀·후기)
4. 사진·티켓 업로드 (Supabase Storage)
5. 티켓 OCR (Claude Vision Route Handler → 자동 입력)
6. 나만의 MVP 기능
7. 통계 페이지 (직관 횟수·승률·캘린더)
8. PWA 설정 (manifest, service worker)
9. UI 다듬기 & 배포 (Vercel)
