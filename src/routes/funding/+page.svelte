<script>
	// 펀딩 페이지 (텀블벅 형식) — UI만. 결제·후원 저장은 아직 없어요.
	import { catalog, imageSrc } from '$lib/catalog.svelte.js';
	import { formatPrice, poseOf, partsOf, isSet } from '$lib/products.js';
	import { moonCatNight } from '$lib/patterns.js';
	import CatArt from '$lib/CatArt.svelte';
	import Routine from '$lib/Routine.svelte';
	import { onMount } from 'svelte';
	import { track, gaItem, ecommerce } from '$lib/track.js';

	const PROMO = { promotion_id: 'funding-2026', promotion_name: 'JAME 단잠 키트 펀딩' };
	onMount(() => track('view_promotion', { ...PROMO, ecommerce: { ...PROMO, items: [] } }));

	// 화면 확인용 예시 수치 (실제 펀딩 데이터가 아니에요)
	const project = {
		goal: 3000000,
		raised: 1284000,
		backers: 87,
		start: '2026-12-15',
		end: '2027-01-14',
		payDay: '2027-01-15'
	};
	let pct = $derived(Math.round((project.raised / project.goal) * 100));
	const daysLeft = (() => {
		const end = new Date(project.end + 'T23:59:59+09:00');
		return Math.max(0, Math.ceil((end - new Date()) / 86400000));
	})();
	const won = (n) => n.toLocaleString('ko-KR');
	const dot = (d) => d.replaceAll('-', '.');

	// 리워드: 메인에 보이고 가격이 정해진 상품. 세트가 먼저, 낮은 가격 순
	let rewards = $derived(
		catalog.items
			.filter((p) => !p.hidden && p.price != null)
			.sort((a, b) => Number(isSet(b)) - Number(isSet(a)) || a.price - b.price)
	);
	let unpriced = $derived(catalog.items.filter((p) => !p.hidden && p.price == null).length);

	let tab = $state('story');
	let picked = $state(null); // 'none' | product id
	let qty = $state(1);
	let extra = $state('');
	let liked = $state(false);
	let notice = $state('');

	let reward = $derived(picked && picked !== 'none' ? rewards.find((r) => r.id === picked) : null);
	let extraNum = $derived(Math.max(0, Math.floor(Number(extra) || 0)));
	let total = $derived((reward ? reward.price * qty : 0) + extraNum);
	let minOk = $derived(picked === 'none' ? extraNum >= 1000 : !!reward);

	const rewardName = (id) => (id === 'none' ? '리워드 없이 후원' : rewards.find((r) => r.id === id)?.name ?? id);

	function pick(id) {
		picked = picked === id ? null : id;
		qty = 1;
		notice = '';
		if (picked) {
			const r = picked === 'none' ? null : rewards.find((x) => x.id === picked);
			track('select_reward', {
				...PROMO,
				reward_id: picked,
				reward_name: rewardName(picked),
				value: r?.price ?? 0,
				currency: 'KRW',
				ecommerce: ecommerce(r ? [gaItem(r, { quantity: 1 })] : [], r?.price ?? 0)
			});
		}
	}
	function back() {
		notice = minOk ? '후원 결제는 아직 준비 중이에요. 펀딩이 열리면 바로 알려드릴게요.' : '';
		if (!minOk) return;
		track('pledge_click', {
			...PROMO,
			reward_id: picked,
			reward_name: rewardName(picked),
			quantity: reward ? qty : 0,
			extra_amount: extraNum,
			value: total,
			currency: 'KRW',
			ecommerce: ecommerce(reward ? [gaItem(reward, { quantity: qty })] : [], total)
		});
	}
	const toRewards = () => document.getElementById('rewards')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
</script>

<svelte:head><title>펀딩 · JAME 단잠 키트</title></svelte:head>

<!-- 1 프로젝트 첫 화면 -->
<section class="wrap top">
	<p class="cat"><span class="badge">라이프스타일 · 여행</span> <span class="sample">화면 확인용 예시 수치예요</span></p>
	<h1>낯선 방도 내 방처럼, JAME 단잠 키트</h1>
	<p class="sub">여행 가방에 쏙 들어가는 숙면 루틴 키트. 잠잠이 골라 담은 첫 컬렉션을 펀딩으로 먼저 만나요.</p>

	<div class="hero">
		<div class="visual" style:--pat={moonCatNight()}>
			<span class="v-art"><CatArt pose="moon" outline={true} label="달 위 잠잠" /></span>
		</div>

		<aside class="stats">
			<div class="stat">
				<span class="lab">모인 금액</span>
				<p class="big"><strong>{won(project.raised)}</strong>원 <em>{pct}%</em></p>
			</div>
			<div class="stat">
				<span class="lab">남은 시간</span>
				<p class="big"><strong>{daysLeft}</strong>일</p>
			</div>
			<div class="stat">
				<span class="lab">후원자</span>
				<p class="big"><strong>{won(project.backers)}</strong>명</p>
			</div>

			<div class="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="목표 달성률">
				<span style:width="{Math.min(pct, 100)}%"></span>
			</div>

			<dl class="meta">
				<div><dt>목표 금액</dt><dd>{won(project.goal)}원</dd></div>
				<div><dt>펀딩 기간</dt><dd>{dot(project.start)} ~ {dot(project.end)}</dd></div>
				<div><dt>결제</dt><dd>목표 달성 시 {dot(project.payDay)}에 결제돼요</dd></div>
			</dl>

			<div class="acts">
				<button type="button" class="icon-btn" class:on={liked} onclick={() => (liked = !liked)} aria-pressed={liked} aria-label="관심 프로젝트">
					<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2 0 3.4 1.1 4.2 2.4h2.4c.8-1.3 2.2-2.4 4.2-2.4 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20Z" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /></svg>
				</button>
				<button type="button" class="btn solid wide" onclick={toRewards}>이 프로젝트 후원하기</button>
			</div>
		</aside>
	</div>
</section>

<!-- 2 탭 + 본문 / 리워드 -->
<div class="tabs-bar">
	<nav class="wrap tabs" aria-label="프로젝트 메뉴">
		{#each [['story', '프로젝트 소개'], ['plan', '펀딩 안내'], ['notice', '공지']] as [k, l]}
			<button type="button" class:on={tab === k} aria-current={tab === k ? 'page' : undefined} onclick={() => (tab = k)}>{l}</button>
		{/each}
	</nav>
</div>

<div class="wrap body">
	<article class="content">
		{#if tab === 'story'}
			<section>
				<span class="caption">Story</span>
				<h2 class="section-title">여행 첫날밤, 새벽 2시까지 천장 본 적 있나요?</h2>
				<p>낯선 베개, 커튼 틈 빛, 옆방 소리. 잠잠도 그랬어요. 그래서 어디서든 내 잠자리를 만드는 물건을 하나씩 골라 키트에 담았어요.</p>
			</section>
			<section>
				<span class="caption">Sleep ritual</span>
				<h2 class="section-title">이렇게 써요</h2>
				<Routine />
			</section>
			<section>
				<span class="caption">Why JAME</span>
				<h2 class="section-title">JAME는 ‘잠에’예요</h2>
				<p>소리 내 읽으면 ‘잠에’. 잠의 낯가림을 없애는 브랜드예요. 펀딩으로 모인 응원은 첫 생산 수량과 포장재를 정하는 데 쓰여요.</p>
			</section>
		{:else if tab === 'plan'}
			<section>
				<h2 class="section-title">펀딩 안내</h2>
				<ul class="info">
					<li><b>결제 방식</b>목표 금액을 달성하면 펀딩 마감 다음 날 한 번에 결제돼요. 달성하지 못하면 결제되지 않아요.</li>
					<li><b>리워드 발송</b>발송 일정은 펀딩이 열릴 때 함께 알려드릴게요.</li>
					<li><b>후원 취소</b>펀딩 마감 전까지는 언제든 취소할 수 있어요.</li>
				</ul>
				<p class="muted small">위 내용은 화면 확인용 안내예요. 실제 정책은 펀딩 오픈 전에 확정돼요.</p>
			</section>
		{:else}
			<section class="empty-n">
				<span class="z"><CatArt pose="cloud" /></span>
				<p>아직 공지가 없어요. 펀딩이 열리면 소식을 올릴게요.</p>
			</section>
		{/if}
	</article>

	<!-- 리워드 선택 -->
	<aside id="rewards" class="rewards">
		<h2>리워드 선택</h2>

		<div class="rw" class:sel={picked === 'none'}>
			<button type="button" class="rw-head" onclick={() => pick('none')} aria-expanded={picked === 'none'}>
				<span class="rw-price">1,000원 +</span>
				<span class="rw-name">리워드 없이 후원하기</span>
				<span class="rw-desc">마음만 보내도 잠잠이 기뻐해요.</span>
			</button>
			{#if picked === 'none'}
				<div class="rw-body">
					<label class="extra">
						<span>후원 금액</span>
						<span class="won-in"><input type="number" min="1000" step="1000" inputmode="numeric" bind:value={extra} placeholder="1,000원 이상" />원</span>
					</label>
					{@render summary()}
				</div>
			{/if}
		</div>

		{#each rewards as r (r.id)}
			{@const parts = partsOf(r, catalog.items)}
			<div class="rw" class:sel={picked === r.id}>
				<button type="button" class="rw-head" onclick={() => pick(r.id)} aria-expanded={picked === r.id}>
					<span class="rw-top">
						<span class="rw-price">{won(r.price)}원 +</span>
						{#if isSet(r)}<span class="tag">세트</span>{/if}
					</span>
					<span class="rw-row">
						<span class="rw-thumb" class:photo={r.image}>
							{#if r.image}<img src={imageSrc(r)} alt="" loading="lazy" />{:else}<CatArt pose={poseOf(r)} />{/if}
						</span>
						<span>
							<span class="rw-name">{r.name}</span>
							{#if r.blocks}<span class="rw-desc">{r.blocks}</span>{/if}
						</span>
					</span>
					{#if parts.length}
						<ul class="rw-parts">
							{#each parts as c}<li>{c.label}{c.qty > 1 ? ` × ${c.qty}` : ''}</li>{/each}
						</ul>
					{/if}
				</button>
				{#if picked === r.id}
					<div class="rw-body">
						<div class="qty">
							<span>수량</span>
							<div class="stepper">
								<button type="button" onclick={() => (qty = Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="수량 줄이기">−</button>
								<output aria-live="polite">{qty}</output>
								<button type="button" onclick={() => (qty = Math.min(10, qty + 1))} disabled={qty >= 10} aria-label="수량 늘리기">+</button>
							</div>
						</div>
						<label class="extra">
							<span>추가 후원금 (선택)</span>
							<span class="won-in"><input type="number" min="0" step="1000" inputmode="numeric" bind:value={extra} placeholder="0" />원</span>
						</label>
						{@render summary()}
					</div>
				{/if}
			</div>
		{/each}

		{#if unpriced}
			<p class="muted small">가격이 정해지지 않은 상품 {unpriced}개는 가격이 정해지면 리워드로 열려요.</p>
		{/if}
	</aside>
</div>

{#snippet summary()}
	<div class="sum">
		<div class="total"><span>총 후원 금액</span><strong>{won(total)}원</strong></div>
		<button type="button" class="btn solid wide" onclick={back} disabled={!minOk}>후원하기</button>
		{#if notice}<p class="notice" role="status">{notice}</p>{/if}
	</div>
{/snippet}

<!-- 모바일: 하단 고정 버튼 -->
<div class="m-bar">
	<span><strong>{pct}%</strong> 달성 · {daysLeft}일 남음</span>
	<button type="button" class="btn solid" onclick={toRewards}>후원하기</button>
</div>

<style>
	.top {
		padding-top: 32px;
	}
	.cat {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 0 0 10px;
	}
	.sample {
		font-size: 13px;
		color: var(--ink-soft);
	}
	h1 {
		font-size: clamp(32px, 4.2vw, 48px);
		margin: 0 0 8px;
	}
	.sub {
		margin: 0 0 24px;
		font-size: 17px;
		max-width: 40em;
	}
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		gap: clamp(20px, 3vw, 40px);
		align-items: start;
	}
	.visual {
		aspect-ratio: 4 / 3;
		border-radius: 24px;
		background-color: var(--deep);
		background-image: var(--pat);
		display: grid;
		place-items: center;
		box-shadow: var(--shadow);
	}
	.v-art {
		width: min(46%, 300px);
	}
	.stats {
		display: grid;
		gap: 16px;
	}
	.stat .lab {
		font-size: 14px;
		color: var(--ink-soft);
	}
	.big {
		margin: 2px 0 0;
		font-size: 17px;
	}
	.big strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(30px, 3vw, 38px);
		color: var(--title);
		font-variant-numeric: tabular-nums;
	}
	.big em {
		font-style: normal;
		font-family: var(--display);
		font-size: 22px;
		color: var(--brand);
		margin-left: 6px;
	}
	.bar {
		height: 10px;
		border-radius: 999px;
		background: var(--lav-soft);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--brand);
	}
	.meta {
		margin: 0;
		padding: 14px 16px;
		border-radius: 16px;
		background: var(--card);
		box-shadow: var(--shadow);
		display: grid;
		gap: 6px;
		font-size: 14px;
	}
	.meta div {
		display: grid;
		grid-template-columns: 5.5em 1fr;
	}
	.meta dt {
		color: var(--ink-soft);
	}
	.meta dd {
		margin: 0;
	}
	.acts {
		display: flex;
		gap: 8px;
	}
	.icon-btn {
		flex: none;
		width: 54px;
		height: 54px;
		border-radius: 50%;
		border: 1.5px solid var(--line);
		background: var(--card);
		color: var(--ink-soft);
		display: grid;
		place-items: center;
		cursor: pointer;
	}
	.icon-btn.on {
		color: #b4566e;
	}
	.wide {
		flex: 1;
		width: 100%;
		min-height: 54px;
		font-size: 17px;
	}

	.tabs-bar {
		margin-top: 48px;
		border-bottom: 1px solid var(--line);
		position: sticky;
		top: 74px;
		z-index: 5;
		background: color-mix(in srgb, var(--bg) 92%, transparent);
		backdrop-filter: blur(8px);
	}
	.tabs {
		display: flex;
		gap: 24px;
	}
	.tabs button {
		border: 0;
		background: none;
		padding: 14px 0 12px;
		font: 16px var(--sans);
		color: var(--ink-soft);
		border-bottom: 2.5px solid transparent;
		cursor: pointer;
	}
	.tabs button.on {
		color: var(--ink);
		border-bottom-color: var(--brand);
		font-family: var(--display);
		font-size: 17px;
	}

	.body {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		gap: clamp(20px, 3vw, 40px);
		align-items: start;
		padding-top: 32px;
	}
	.content section {
		margin-bottom: 48px;
	}
	.content h2 {
		margin: 4px 0 14px;
	}
	.content p {
		font-size: 17px;
		margin: 0;
	}
	.info {
		list-style: none;
		padding: 0;
		margin: 0 0 14px;
		display: grid;
		gap: 10px;
	}
	.info li {
		display: grid;
		gap: 2px;
		padding: 14px 16px;
		border-radius: 16px;
		background: var(--card);
	}
	.info b {
		font-family: var(--display);
		font-weight: 400;
		color: var(--title);
	}
	.small {
		font-size: 13px !important;
	}
	.empty-n {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 8px;
		padding: 40px 0;
	}
	.z {
		width: 140px;
	}

	.rewards {
		position: sticky;
		top: 140px;
		display: grid;
		gap: 12px;
		max-height: calc(100vh - 160px);
		overflow-y: auto;
		padding: 2px 4px 16px 2px;
	}
	.rewards {
		scroll-margin-top: 140px;
	}
	.rewards h2 {
		font-size: 22px;
	}
	.rw {
		border-radius: 18px;
		background: var(--card);
		border: 1.5px solid var(--line);
		overflow: hidden;
	}
	.rw.sel {
		border-color: var(--brand);
		box-shadow: var(--shadow);
	}
	.rw-head {
		display: grid;
		gap: 6px;
		width: 100%;
		text-align: left;
		padding: 16px 18px;
		border: 0;
		background: none;
		color: var(--ink);
		font: 15px var(--sans);
		cursor: pointer;
	}
	.rw-top {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.rw-price {
		font-family: var(--display);
		font-size: 22px;
		color: var(--title);
	}
	.tag {
		font-size: 12px;
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--lav-soft);
	}
	.rw-row {
		display: grid;
		grid-template-columns: 56px minmax(0, 1fr);
		gap: 12px;
		align-items: center;
	}
	.rw-thumb {
		width: 56px;
		height: 56px;
		border-radius: 12px;
		background: var(--lav-soft);
		padding: 4px;
		overflow: hidden;
	}
	.rw-thumb.photo {
		padding: 0;
	}
	.rw-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.rw-name {
		display: block;
		font-size: 16px;
	}
	.rw-desc {
		display: block;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.rw-parts {
		margin: 4px 0 0;
		padding: 10px 12px 10px 28px;
		border-radius: 12px;
		background: var(--bg);
		font-size: 13px;
		color: var(--ink-soft);
		columns: 2;
		column-gap: 20px;
	}
	.rw-body {
		display: grid;
		gap: 12px;
		padding: 0 18px 18px;
		border-top: 1px solid var(--line);
		padding-top: 14px;
	}
	.qty {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.stepper {
		display: flex;
		align-items: center;
		border: 1.5px solid var(--line);
		border-radius: 999px;
	}
	.stepper button {
		width: 44px;
		height: 40px;
		border: 0;
		background: none;
		color: var(--ink);
		font-size: 20px;
		cursor: pointer;
	}
	.stepper button:disabled {
		opacity: 0.35;
		cursor: default;
	}
	.stepper output {
		min-width: 2em;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}
	.extra {
		display: grid;
		gap: 6px;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.won-in {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--ink);
	}
	.won-in input {
		flex: 1;
		font: 16px var(--sans);
		min-height: 46px;
		padding: 0 14px;
		border-radius: 14px;
		border: 1.5px solid var(--line);
		background: var(--bg);
		color: var(--ink);
		text-align: right;
	}
	.sum {
		display: grid;
		gap: 10px;
	}
	.total {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.total strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: 24px;
		color: var(--title);
		font-variant-numeric: tabular-nums;
	}
	.notice {
		margin: 0;
		padding: 10px 12px;
		border-radius: 12px;
		background: var(--lav-soft);
		font-size: 14px;
	}

	.m-bar {
		display: none;
	}

	@media (max-width: 900px) {
		.hero,
		.body {
			grid-template-columns: 1fr;
		}
		.rewards {
			position: static;
			max-height: none;
			overflow: visible;
		}
		.tabs-bar {
			top: 0;
			position: static;
		}
	}
	@media (max-width: 600px) {
		.m-bar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 12px;
			position: sticky;
			bottom: 0;
			z-index: 8;
			padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
			background: var(--card);
			border-top: 1px solid var(--line);
			box-shadow: 0 -6px 18px rgba(65, 68, 89, 0.08);
			font-size: 14px;
		}
		.m-bar strong {
			font-family: var(--display);
			font-weight: 400;
			font-size: 18px;
			color: var(--brand);
		}
		.rw-parts {
			columns: 1;
		}
	}
</style>
