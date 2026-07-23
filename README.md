# 정보교육실 예약 웹앱

교사들이 정보교육실을 **날짜 + 교시** 단위로 예약하는 웹앱입니다.

## 기능 (1차)

- 아이디/비밀번호 가입·로그인 (내선/교무실 전화)
- 관리자 가입 코드로 최초 관리자 생성
- 승인 전 로그인 불가, 거절 후 동일 계정 재신청
- 당월·교시(1~7) 그리드, 비연속 다중 슬롯 예약 + 메모
- 본인 취소 / 관리자 강제 취소 (수정 없음)
- 모바일 우선 UI

## 시작하기

Postgres가 필요합니다. (로컬 Docker, Neon 무료 티어 등)

```bash
cp .env.example .env
# .env 에 DATABASE_URL / SESSION_SECRET / ADMIN_SIGNUP_CODE 설정
npm install
npx prisma migrate deploy
npm run dev
```

브라우저에서 http://localhost:3000

### 첫 관리자 만들기

1. `.env`의 `ADMIN_SIGNUP_CODE` 확인
2. `/register`에서 「관리자 가입 코드가 있습니다」 체크 후 가입
3. 바로 로그인 가능 (자동 승인)

일반 교사는 가입 후 관리자가 `/admin/users`에서 승인해야 로그인됩니다.

## 기술 스택

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL
- 세션: JWT 쿠키 (`jose`)

## Vercel 배포

1. Neon/Supabase 등에서 Postgres 생성 후 connection string 복사
2. [Vercel](https://vercel.com) → GitHub 저장소 `infoclassroom` Import
3. Environment Variables 등록:
   - `DATABASE_URL` — Postgres URL (`?sslmode=require` 권장)
   - `SESSION_SECRET` — 32자 이상 랜덤 문자열
   - `ADMIN_SIGNUP_CODE` — 관리자 가입 코드
4. Deploy (빌드 시 `prisma migrate deploy` 자동 실행)
5. 배포 URL의 `/register`에서 관리자 계정 생성

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 마이그레이션 + 프로덕션 빌드 |
| `npm run db:deploy` | 마이그레이션만 적용 |
| `npx prisma studio` | DB GUI |
