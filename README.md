# JAME · 잠에 — 여행용 숙면 키트 쇼핑몰

SvelteKit 2 (Svelte 5) SPA, adapter-static, 해시 라우터.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # build/ 폴더에 정적 파일 생성
```

## Vercel 배포

`vercel.json`에 설정이 들어 있어요. Vercel에서 이 저장소를 Import 하면 그대로 배포돼요.
(Build Command `npm run build`, Output Directory `build`)

## 데이터

- **Claude 아티팩트 안:** Claude 공유 DB(`window.claude.use('db')`)와 Claude 권한을 써요.
- **그 밖(Vercel 등):** Supabase를 써요 (`src/lib/supa.svelte.js`).
  - 처음 한 번 `supabase/setup.sql`을 Supabase SQL Editor에서 실행하세요. 테이블, 보안 규칙, 사진 버킷(`product-images`), 지금 상품 데이터가 만들어져요.
  - `admins` 테이블에 있는 이메일로 로그인하면 상품 추가·수정·삭제, 사진 업로드, 인증번호 수정이 열려요.
  - URL과 publishable 키는 코드에 기본값이 있고, Vercel 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`로 바꿀 수 있어요. service_role 키는 절대 넣지 마세요.
- 둘 다 안 되면 `src/lib/products.js`의 기본 목록을 보여줘요.
