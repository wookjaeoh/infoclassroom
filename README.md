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

```bash
cp .env.example .env
npm install
npx prisma migrate dev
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
- Prisma + SQLite (로컬)
- 세션: JWT 쿠키 (`jose`)

## Vercel 배포

1. Neon/Supabase 등 Postgres 생성
2. `prisma/schema.prisma`의 `provider`를 `postgresql`로 변경
3. Vercel 환경변수: `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_SIGNUP_CODE`
4. 빌드 시 `prisma migrate deploy` 실행

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npx prisma studio` | DB GUI |
