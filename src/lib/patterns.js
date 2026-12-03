// JAME CAT PATTERNS 4종 — 박스 안쪽 · 파우치 안감 · 포장지 · 베개 커버 · SNS · 웹 배경
// 규칙: 패턴은 한 면에 하나, 글자 뒤에는 연한 패턴만
const C = {
	ivory: '#F9F3F0',
	midnight: '#626788',
	lav: '#C4AECB',
	mist: '#EBE2EE',
	deep: '#414459',
	fur: '#464a6b'
};

const url = (w, h, body) =>
	`url("data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`
	)}")`;

const star = (x, y, s, fill) =>
	`<path d='M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z' fill='${fill}'/>`;

const moon = (x, y, r, fill, id) =>
	`<mask id='${id}'><rect x='${x - r - 1}' y='${y - r - 1}' width='${2 * r + 2}' height='${2 * r + 2}' fill='white'/><circle cx='${x + r * 0.45}' cy='${y - r * 0.3}' r='${r * 0.78}' fill='black'/></mask><circle cx='${x}' cy='${y}' r='${r}' fill='${fill}' mask='url(#${id})'/>`;

// 작은 잠든 고양이 머리 (감은 눈)
const cat = (x, y, s, fur = C.fur, eye = C.ivory) =>
	`<g transform='translate(${x} ${y}) scale(${s})'>` +
	`<path d='M-50 -14C-53-38-46-54-35-60C-23-53-12-45-6-39Z' fill='${fur}'/><path d='M50 -14C53-38 46-54 35-60C23-53 12-45 6-39Z' fill='${fur}'/>` +
	`<path d='M-42 -26C-43-39-39-47-34-50C-27-46-20-42-17-38Z' fill='${C.lav}'/><path d='M42 -26C43-39 39-47 34-50C27-46 20-42 17-38Z' fill='${C.lav}'/>` +
	`<ellipse cx='0' cy='0' rx='57' ry='45' fill='${fur}'/>` +
	`<path d='M-32 2Q-21 11-10 2M10 2Q21 11 32 2' fill='none' stroke='${eye}' stroke-width='5' stroke-linecap='round'/></g>`;

const cloud = (x, y, s, fill) =>
	`<path transform='translate(${x} ${y}) scale(${s})' d='M-40 10a18 18 0 0 1 14-26a24 24 0 0 1 44-6a20 20 0 0 1 32 16a14 14 0 0 1-2 26H-30a12 12 0 0 1-10-10Z' fill='${fill}'/>`;

// 01 잠든 고양이 반복
export const sleepingCats = (bg = C.ivory) =>
	url(
		140,
		120,
		`<rect width='140' height='120' fill='${bg}'/>` +
			cat(35, 36, 0.27) +
			cat(105, 96, 0.27) +
			star(105, 26, 5, C.lav) +
			star(35, 96, 5, C.lav) +
			`<circle cx='70' cy='60' r='2' fill='${C.lav}'/><circle cx='0' cy='60' r='2' fill='${C.lav}'/><circle cx='140' cy='60' r='2' fill='${C.lav}'/>`
	);

// 02 달과 고양이의 밤 (Deep Night)
export const moonCatNight = (bg = C.deep) =>
	url(
		180,
		150,
		`<rect width='180' height='150' fill='${bg}'/>` +
			moon(30, 30, 11, C.ivory, 'pm1') +
			moon(120, 100, 9, C.lav, 'pm2') +
			star(140, 28, 6, C.lav) +
			star(44, 118, 5, C.ivory) +
			`<circle cx='90' cy='50' r='1.8' fill='${C.ivory}'/><circle cx='165' cy='70' r='1.6' fill='${C.lav}'/><circle cx='10' cy='80' r='1.6' fill='${C.ivory}'/>` +
			`<path d='M70 130Q78 136 86 130M150 140Q158 146 166 140' fill='none' stroke='${C.lav}' stroke-width='2' stroke-linecap='round'/>`
	);

// 03 구름과 고양이
export const cloudCat = (bg = C.mist) =>
	url(
		180,
		140,
		`<rect width='180' height='140' fill='${bg}'/>` +
			cat(46, 24, 0.22) +
			cloud(46, 50, 0.85, C.ivory) +
			cat(136, 94, 0.22) +
			cloud(136, 120, 0.85, C.ivory) +
			star(130, 30, 5, C.lav) +
			star(40, 110, 4, C.lav)
	);

// 04 고양이 귀 물결
export const earWave = (bg = C.ivory) =>
	url(
		120,
		60,
		`<rect width='120' height='60' fill='${bg}'/>` +
			`<path d='M0 40C15 28 45 28 60 40S105 52 120 40' fill='none' stroke='${C.lav}' stroke-width='2.5' stroke-linecap='round'/>` +
			`<path d='M24 30l4-9 4 9M40 30l4-9 4 9' fill='none' stroke='${C.midnight}' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round'/>`
	);

export const patterns = { sleepingCats, moonCatNight, cloudCat, earWave };
