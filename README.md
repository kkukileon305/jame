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

- Claude 아티팩트에서 열면 공유 DB(`window.claude.use('db')`)의 상품을 쓰고, 상품 추가·수정, 사진 업로드, 인증번호 저장이 돼요.
- 그 밖의 곳(Vercel 등)에서는 `src/lib/products.js`의 기본 목록(`seedProducts`)을 보여주고, 수정 버튼은 숨겨져요.
