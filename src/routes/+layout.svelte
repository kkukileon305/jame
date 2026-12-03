<script>
	import '../app.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { trackPage } from '$lib/track.js';
	import Logo from '$lib/Logo.svelte';
	import Countdown from '$lib/Countdown.svelte';
	import CodeChip from '$lib/CodeChip.svelte';
	import { moonCatNight } from '$lib/patterns.js';
	import { startThemeClock, cycleTheme, theme, CHOICE_LABEL } from '$lib/theme.svelte.js';
	import { startCatalog, catalog } from '$lib/catalog.svelte.js';
	import { auth, signOut } from '$lib/supa.svelte.js';
	import AuthDialog from '$lib/AuthDialog.svelte';

	let authDlg = $state();
	// Claude 아티팩트 안에서는 Claude 권한을 쓰니까 로그인 버튼은 모양만 있어요
	const authOn = () => catalog.backend === 'supabase';
	const openAuth = (m) => authOn() && authDlg?.open(m);

	let { children } = $props();
	let path = $derived(page.route.id === '/product/[id]' ? '/' : page.route.id);

	// GA4 페이지뷰: 해시 주소가 바뀔 때마다 (#/funding → /funding)
	// 보고서에 보이는 이름은 짧게: 메인 / 상품: 귀마개 + 케이스 / 펀딩 / 브랜드 이야기
	const PAGE_NAMES = { '/': '메인', '/funding': '펀딩', '/about': '브랜드 이야기', '/export': '사진 내보내기' };
	function gaTitle(path) {
		if (PAGE_NAMES[path]) return PAGE_NAMES[path];
		const m = path.match(/^\/product\/(.+)$/);
		if (m) {
			const p = catalog.items.find((x) => x.id === decodeURIComponent(m[1]));
			return '상품: ' + (p ? p.name.replace(/^JAME\s+/, '') : m[1]);
		}
		return path;
	}
	afterNavigate(() => {
		const path = '/' + (location.hash.replace(/^#\/?/, '').split('?')[0] || '');
		setTimeout(() => trackPage(path, gaTitle(path)), 0);
	});

	onMount(() => {
		startCatalog();
		return startThemeClock();
	});
</script>

<header class="top">
	<div class="wrap bar">
		<!-- 로고 기본형 · 화면 최소 가로 80px -->
		<div class="left">
		<a href="#/" class="brand" aria-label="JAME 홈"><Logo height={44} /></a>

		<nav class="menu" aria-label="주 메뉴">
			<a href="#/" aria-current={path === '/' ? 'page' : undefined}>전체 상품</a>
			<a href="#/about" aria-current={path === '/about' ? 'page' : undefined}>브랜드 이야기</a>
			<a href="#/funding" aria-current={path === '/funding' ? 'page' : undefined}>펀딩</a>
		</nav>
		</div>

		<!-- 헤더 가운데: 17:50까지 남은 시간 -->
		<div class="timer"><Countdown hour={17} minute={50}><CodeChip /></Countdown></div>

		<div class="account">
			<!-- 테스트용 테마 버튼: 자동 → 밝게 → 어둡게 -->
			<button
				type="button"
				class="theme-btn"
				onclick={cycleTheme}
				aria-label="테마 바꾸기, 지금은 {CHOICE_LABEL[theme.choice]}"
				title="테스트용 테마 바꾸기"
			>
				<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
					{#if theme.choice === 'auto'}
						<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8" />
						<path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
					{:else if theme.choice === 'light'}
						<circle cx="12" cy="12" r="4.5" fill="currentColor" />
						<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
					{:else}
						<path d="M19 14.5A8 8 0 1 1 9.5 5a6.3 6.3 0 0 0 9.5 9.5Z" fill="currentColor" />
					{/if}
				</svg>
				<span>{CHOICE_LABEL[theme.choice]}</span>
			</button>
			{#if catalog.backend === 'supabase' && auth.email}
				<span class="who" title={auth.email}>{auth.isAdmin ? '관리자' : auth.email.split('@')[0]}</span>
				<button type="button" class="btn sub" onclick={signOut}>로그아웃</button>
			{:else}
				<button type="button" class="btn sub" onclick={() => openAuth('login')}>로그인</button>
				<button type="button" class="btn solid" onclick={() => openAuth('signup')}>회원가입</button>
			{/if}
		</div>
	</div>
</header>

<AuthDialog bind:this={authDlg} />

<main>
	{@render children()}
</main>

<footer class="foot">
	<div class="strip" style:background-image={moonCatNight()} aria-hidden="true"></div>
	<div class="wrap foot-in">
		<div>
			<!-- 로고 가로형: 기본형 + SLEEP RITUAL KIT -->
			<div class="h-logo">
				<Logo height={46} />
				<span class="caption">Sleep Ritual Kit</span>
			</div>
			<p class="voice">오늘 밤도 내 방처럼 자요. zzz</p>
		</div>
		<div class="foot-info">
			<p>고객센터 · 오픈 준비중이에요</p>
			<p>사업자 정보 · 등록 준비중이에요</p>
			<p>© {new Date().getFullYear()} JAME</p>
		</div>
	</div>
</footer>

<style>
	.top {
		position: sticky;
		top: 0;
		z-index: 10;
		background: color-mix(in srgb, var(--bg) 90%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
	}
	/* 왼쪽(로고·메뉴) | 가운데(타이머) | 오른쪽(버튼) */
	.bar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 16px;
		min-height: 74px;
	}
	.left {
		display: flex;
		align-items: center;
		gap: 24px;
	}
	.timer {
		justify-self: center;
	}
	.account {
		justify-self: end;
	}
	.brand {
		display: flex;
		flex: none;
	}
	.menu {
		display: flex;
		gap: 4px;
	}
	.menu a {
		padding: 10px 16px;
		border-radius: 999px;
		color: var(--ink);
		text-decoration: none;
	}
	.menu a:hover {
		background: var(--lav-soft);
	}
	.menu a[aria-current='page'] {
		background: var(--lav-soft);
		font-family: var(--display);
		font-size: 17px;
	}
	.account {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: none;
	}
	.theme-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 40px;
		padding: 0 14px 0 12px;
		border-radius: 999px;
		border: 1.5px dashed var(--lav);
		background: transparent;
		color: var(--ink);
		font: 14px var(--sans);
		cursor: pointer;
	}
	.theme-btn:hover {
		background: var(--lav-soft);
	}

	.foot {
		margin-top: 96px;
		background: var(--deep);
		color: var(--ivory);
		--logo-ink: var(--ivory);
		--logo-accent: var(--lavender);
	}
	.strip {
		height: 44px;
		opacity: 0.9;
	}
	.foot-in {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 24px;
		padding-block: 40px 48px;
	}
	.h-logo {
		display: flex;
		align-items: center;
		gap: 14px;
	}
	.h-logo .caption {
		color: #d9d2de;
		border-left: 1px solid #6b6e85;
		padding-left: 14px;
	}
	.voice {
		margin: 12px 0 0;
		color: #d9d2de;
	}
	.foot-info p {
		margin: 0 0 4px;
		font-size: 14px;
		color: #d9d2de;
	}

	/* 1080px 이하: 2줄 — [로고 | 버튼] / [메뉴 | 타이머] */
	@media (max-width: 1080px) {
		.bar {
			grid-template-columns: auto minmax(0, 1fr) auto;
			gap: 4px 12px;
			padding-block: 8px 4px;
		}
		.left {
			display: contents;
		}
		.brand {
			grid-row: 1;
			grid-column: 1;
		}
		.account {
			grid-row: 1;
			grid-column: 2 / 4;
			justify-self: end;
		}
		.menu {
			grid-row: 2;
			grid-column: 1 / 3;
			min-width: 0;
		}
		.timer {
			grid-row: 2;
			grid-column: 3;
			justify-self: end;
		}
	}
	@media (max-width: 400px) {
		.timer :global(.cd .lab) {
			display: none;
		}
		.menu {
			gap: 12px !important;
		}
		.menu a {
			font-size: 14px !important;
		}
		.timer :global(.cd) {
			padding: 0 8px !important;
		}
	}
	@media (max-width: 720px) {
		.bar {
			min-height: 0;
			gap: 2px 8px;
			padding-block: 8px 0;
		}
		.timer :global(.cd) {
			min-height: 34px;
			padding: 0 10px;
			gap: 5px;
			font-size: 13px;
		}
		.timer :global(.cd strong) {
			font-size: 16px;
			min-width: 0;
		}
		.timer :global(.cd > svg) {
			display: none;
		}
		.brand :global(svg) {
			height: 40px !important;
		}
		.account {
			gap: 6px;
		}
		.theme-btn {
			min-height: 38px;
			padding: 0 10px;
		}
		.theme-btn span {
			display: none;
		}
		.account .btn {
			min-height: 38px;
			padding-inline: 14px;
			font-size: 14px;
		}
		.menu {
			margin: 4px 0 0;
			gap: 16px;
			min-width: 0;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.menu a {
			flex: none;
			font-size: 15px;
			white-space: nowrap;
			padding: 10px 0 9px;
			border-radius: 0;
			border-bottom: 2px solid transparent;
		}
		.menu a:hover,
		.menu a[aria-current='page'] {
			background: none;
		}
		.menu a[aria-current='page'] {
			border-bottom-color: var(--brand);
		}
	}
	.who {
		max-width: 9em;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 14px;
		color: var(--ink-soft);
		padding: 0 4px;
	}
</style>
