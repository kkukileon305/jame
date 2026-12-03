// 시간에 따라 테마를 자동으로 바꿔요 (보는 사람의 기기 시계 기준).
// 저녁 18시 ~ 다음 날 아침 6시: 어두운 테마 / 그 외: 밝은 테마
export const DARK_FROM = 18;
export const LIGHT_FROM = 6;

// choice: 'auto' | 'light' | 'dark'  (테스트용 테마 버튼이 바꿔요)
export const theme = $state({ mode: 'light', choice: 'auto' });

const modeAt = (d = new Date()) => {
	const h = d.getHours();
	return h >= DARK_FROM || h < LIGHT_FROM ? 'dark' : 'light';
};

function apply() {
	theme.mode = theme.choice === 'auto' ? modeAt() : theme.choice;
	document.documentElement.dataset.mode = theme.mode;
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', theme.mode === 'dark' ? '#2f3142' : '#f9f3f0');
}

const ORDER = ['auto', 'light', 'dark'];
export const CHOICE_LABEL = { auto: '자동', light: '밝게', dark: '어둡게' };

// 테스트용: 자동 → 밝게 → 어둡게 순서로 바꿔요 (새로고침하면 자동으로 돌아가요)
export function cycleTheme() {
	theme.choice = ORDER[(ORDER.indexOf(theme.choice) + 1) % ORDER.length];
	apply();
}

// 페이지를 켜둔 채로 18시/6시가 지나도 바뀌도록 1분마다 확인
export function startThemeClock() {
	apply();
	const id = setInterval(apply, 60_000);
	const onVisible = () => document.visibilityState === 'visible' && apply();
	document.addEventListener('visibilitychange', onVisible);
	return () => {
		clearInterval(id);
		document.removeEventListener('visibilitychange', onVisible);
	};
}
