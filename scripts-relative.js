// adapter-static fallback 페이지는 절대경로(/_app)로 나오므로, 어느 경로에 올려도 동작하도록 상대경로로 바꿉니다.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'build/index.html';
writeFileSync(f, readFileSync(f, 'utf8').replace(/(["'])\/(app|favicon)/g, '$1./$2'));
console.log('relative paths applied');
