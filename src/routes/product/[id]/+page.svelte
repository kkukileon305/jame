<script>
	import { formatPrice, kitItems, lines, faqs, isKit as kitOf, poseOf, blocksLabel, partsOf, setsContaining } from '$lib/products.js';
	import { catalog, imageSrc, blobSrc } from '$lib/catalog.svelte.js';
	import { goto } from '$app/navigation';
	import ProductForm from '$lib/ProductForm.svelte';
	import CatArt from '$lib/CatArt.svelte';
	import ProductCard from '$lib/ProductCard.svelte';
	import Routine from '$lib/Routine.svelte';
	import LineCompare from '$lib/LineCompare.svelte';
	import { cloudCat } from '$lib/patterns.js';
	import { track, gaItem, ecommerce } from '$lib/track.js';

	let { data } = $props();
	let p = $derived(catalog.items.find((x) => x.id === data.id));
	let isKit = $derived(p ? kitOf(p) : false);
	let line = $derived(p?.line ? lines[p.line] : null);
	let items = $derived(kitItems(catalog.items));
	// 세트 상품 구성품 (직접 정한 것). 없으면 키트는 예전처럼 전체 구성품을 보여줘요
	let parts = $derived(p ? partsOf(p, catalog.items, color?.name ?? null) : []);
	let hasParts = $derived(parts.length > 0);
	let totalQty = $derived(parts.reduce((n, c) => n + (c.qty ?? 1), 0));
	let related = $derived(p ? kitItems(catalog.items).filter((x) => x.id !== p.id).slice(0, 4) : []);
	let editable = $derived(catalog.source === 'db' && catalog.canWrite);
	// 숨긴 단품: 세트로만 살 수 있어요
	let inSets = $derived(p ? setsContaining(p, catalog.items) : []);
	let loading = $derived(catalog.status === 'loading' || catalog.status === 'idle');
	let form;
	let toast = $state('');
	function saved() {
		toast = '상품 정보를 고쳤어요.';
		setTimeout(() => (toast = ''), 3000);
	}
	function deleted(id, name) {
		try { sessionStorage.setItem('jame-toast', `‘${name}’을(를) 지웠어요.`); } catch {}
		goto('#/');
	}

	// 색 옵션: 고른 색의 사진 → 없으면 기본 사진 → 없으면 그림
	let colorIdx = $state(0);
	let lastId = null;
	$effect.pre(() => {
		if (p?.id !== lastId) {
			lastId = p?.id;
			colorIdx = 0;
		}
	});
	let colors = $derived(p?.colors ?? []);
	let color = $derived(colors[colorIdx] ?? null);
	let mainSrc = $derived(blobSrc(color?.image) ?? imageSrc(p));

	const toItems = () => document.getElementById('items')?.scrollIntoView({ behavior: 'smooth' });

	// GA4: 상세 보기 (상품마다 한 번, 불러오기가 끝난 뒤)
	let viewed = null;
	$effect(() => {
		if (!p || loading || viewed === p.id) return;
		viewed = p.id;
		track('view_item', { ecommerce: ecommerce([gaItem(p)]) });
	});
	// GA4: 구매하기 클릭 (결제는 아직 없어요)
	function buy() {
		const it = gaItem(p, { quantity: 1, ...(color ? { item_variant: color.name } : {}) });
		track('begin_checkout', { ecommerce: ecommerce([it]) });
		toast = '구매는 출시 후에 열려요. 조금만 기다려 주세요!';
		setTimeout(() => (toast = ''), 3000);
	}
</script>

<svelte:head><title>{p ? p.name : '상품'} · JAME</title></svelte:head>

{#snippet partsBlock()}
	<section id="items" class="block">
		<span class="caption">What's inside</span>
		<h2 class="section-title">구성품 {parts.length}가지 한눈에</h2>
		<ul class="items">
			{#each parts as c, i}
				<li>
					{#if c.linked}
						{@const src = blobSrc(c.colorObj?.image) ?? imageSrc(c.linked)}
						<a href="#/product/{c.linked.id}" class="item card-box" class:mist={i % 2 === 1}>
							<span class="i-art" class:photo={src}>{#if src}<img src={src} alt="" loading="lazy" />{:else}<CatArt pose={poseOf(c.linked)} />{/if}</span>
							<strong>{c.label}{#if c.qty > 1}<em class="q"> × {c.qty}</em>{/if}</strong>
							{#if c.colorObj}
								<span class="pc"><i style:background={c.colorObj.hex}></i>{c.colorObj.name}</span>
							{:else if c.linked.blocks}
								<span class="muted">{c.linked.blocks}</span>
							{/if}
						</a>
					{:else}
						<div class="item card-box" class:mist={i % 2 === 1}>
							<span class="i-art"><CatArt pose="face" /></span>
							<strong>{c.label}{#if c.qty > 1}<em class="q"> × {c.qty}</em>{/if}</strong>
							<span class="muted">세트에만 들어 있어요</span>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

{#if !p}
	<div class="wrap missing">
		{#if loading}
			<p class="muted">상품 정보를 불러오고 있어요…</p>
		{:else}
			<span class="m-art"><CatArt pose="moon" /></span>
			<h1>상품을 찾을 수 없어요</h1>
			<p class="muted">주소가 바뀌었거나 아직 없는 상품이에요.</p>
			<a class="btn solid" href="#/">전체 상품 보기</a>
		{/if}
	</div>
{:else}
<div class="wrap">
	<nav class="crumbs" aria-label="경로">
		<a href="#/">전체 상품</a> <span aria-hidden="true">›</span> <span>{p.category}</span>
	</nav>

	<!-- 1 첫 화면 -->
	<section class="detail">
		{#if mainSrc}
			<div class="art photo"><img src={mainSrc} alt={color ? `${p.name} ${color.name}` : p.name} /></div>
		{:else}
			<div class="art" style:--pat={cloudCat()}>
				<div class="art-in"><CatArt pose={poseOf(p)} label={p.name} /></div>
			</div>
		{/if}

		<div class="info">
			<div class="top-row">
				<span class="badge">{p.hidden ? '단품 숨김 · 세트 전용' : '출시 준비중'}</span>
				{#if editable}
					<button type="button" class="btn sub edit" onclick={() => form.open(p)}>상품 정보 수정</button>
				{/if}
			</div>
			<p class="caption cat">{isKit && line ? `${line.name} 라인` : p.category}</p>
			<h1>{p.name}</h1>
			<p class="price">{formatPrice(p.price)}</p>

			{#if colors.length}
				<div class="opt">
					<p class="opt-l">색상 <strong>{color?.name}</strong></p>
					<div class="sws" role="radiogroup" aria-label="색상 고르기">
						{#each colors as c, i}
							<button
								type="button"
								class="sw"
								role="radio"
								aria-checked={i === colorIdx}
								aria-label={c.name}
								title={c.name}
								style:--c={c.hex}
								onclick={() => (colorIdx = i)}
							></button>
						{/each}
					</div>
				</div>
			{/if}

			<dl>
				{#if isKit}
					{#if line}
						<div><dt>패키지</dt><dd>{line.pkg}</dd></div>
						<div><dt>이럴 때</dt><dd>{line.target}</dd></div>
					{:else if p.blocks}
						<div><dt>소개</dt><dd>{p.blocks}</dd></div>
					{/if}
					{#if !hasParts}<div><dt>구성</dt><dd>구성품 {items.length}가지 중 라인별로 골라 담아요</dd></div>{/if}
				{:else}
					{#if p.blocks}<div><dt>{blocksLabel(p)}</dt><dd>{p.blocks}</dd></div>{/if}
					{#if p.point}<div><dt>디자인</dt><dd>{p.point}</dd></div>{/if}
				{/if}
				{#if hasParts}
					<div><dt>구성</dt><dd>{parts.length}가지{totalQty !== parts.length ? ` · 모두 ${totalQty}개` : ''}</dd></div>
				{/if}
				<div><dt>출시일</dt><dd>곧 알려드릴게요</dd></div>
			</dl>

			{#if p.hidden}
				<div class="set-only">
					<b>세트로만 살 수 있어요</b>
					{#if inSets.length}
						<span>이 상품이 들어 있는 세트:
							{#each inSets as st, i}{i ? ', ' : ''}<a href="#/product/{st.id}">{st.name}</a>{/each}
						</span>
					{:else}
						<span>아직 이 상품이 들어 있는 세트가 없어요.</span>
					{/if}
				</div>
			{:else}
			<div class="actions">
				<button type="button" class="btn solid" onclick={buy}>구매하기</button>
				{#if isKit || hasParts}
					<button type="button" class="btn sub" onclick={toItems}>구성품 보기</button>
				{:else}
					<button type="button" class="btn sub" disabled>장바구니</button>
				{/if}
			</div>
			<p class="hint muted">출시되면 여기서 바로 살 수 있어요.</p>
			{/if}
		</div>
	</section>

	{#if isKit}
		<!-- 2 공감 -->
		<section class="empathy card-box">
			<span class="e-art"><CatArt pose="cloud" /></span>
			<div>
				<h2 class="section-title">여행 첫날밤, 새벽 2시까지 천장 본 적 있나요?</h2>
				<p>낯선 방이 낯설지 않도록, 잠잠이 하나씩 골라 담았어요.</p>
			</div>
		</section>

		<!-- 3 구성품 -->
		{#if hasParts}
			{@render partsBlock()}
		{:else}
		<section id="items" class="block">
			<span class="caption">What's inside</span>
			<h2 class="section-title">구성품 {items.length}가지 한눈에</h2>
			<ul class="items">
				{#each items as it, i (it.id)}
					<li>
						<a href="#/product/{it.id}" class="item card-box" class:mist={i % 2 === 1}>
							<span class="i-art" class:photo={it.image}>{#if it.image}<img src={imageSrc(it)} alt="" loading="lazy" />{:else}<CatArt pose={poseOf(it)} />{/if}</span>
							<strong>{it.name}</strong>
							{#if it.blocks}<span class="muted">{it.blocks}</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
		{/if}

		<!-- 4 사용 루틴 -->
		<section class="block">
			<span class="caption">Sleep ritual</span>
			<h2 class="section-title">이렇게 써요</h2>
			<Routine />
		</section>

		<!-- 5 라인 비교 -->
		<section class="block">
			<span class="caption">Two lines</span>
			<h2 class="section-title">선물 박스 vs 하드 파우치</h2>
			<LineCompare />
		</section>

		<!-- 6 후기 · FAQ -->
		<section class="block qa">
			<div>
				<span class="caption">Reviews</span>
				<h2 class="section-title">후기</h2>
				<div class="empty card-box">
					<span class="z"><CatArt pose="moon" /></span>
					<p>아직 후기가 없어요.<br />출시 후 실제 구매하신 분들의 후기만 보여드릴게요.</p>
				</div>
			</div>
			<div>
				<span class="caption">FAQ</span>
				<h2 class="section-title">자주 묻는 질문</h2>
				{#each faqs as f}
					<details class="card-box">
						<summary>{f.q}</summary>
						<p>{f.a}</p>
					</details>
				{/each}
			</div>
		</section>
	{:else}
		{#if hasParts}{@render partsBlock()}{/if}
		<section class="block">
			<span class="caption">Sleep ritual</span>
			<h2 class="section-title">루틴 속 {p.name}</h2>
			<Routine />
		</section>
		<section class="block">
			<h2 class="section-title">함께 준비하는 구성품</h2>
			<ul class="related">
				{#each related as r, i (r.id)}<li><ProductCard p={r} index={i} list="함께 보면 좋은 상품" /></li>{/each}
			</ul>
		</section>
	{/if}
</div>
{/if}

<ProductForm bind:this={form} onsaved={saved} ondeleted={deleted} />
<div class="toast" class:on={toast} role="status" aria-live="polite">{toast}</div>

<style>
	.missing {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 10px;
		padding: 80px 0 20px;
	}
	.m-art {
		width: 140px;
	}
	.top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.edit {
		min-height: 40px;
		font-size: 15px;
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: 24px;
		transform: translate(-50%, 20px);
		padding: 12px 22px;
		border-radius: 999px;
		background: var(--deep);
		color: var(--ivory);
		opacity: 0;
		pointer-events: none;
		transition:
			opacity 0.2s,
			transform 0.2s;
		z-index: 30;
	}
	.toast.on {
		opacity: 1;
		transform: translate(-50%, 0);
	}
	.crumbs {
		padding: 24px 0 10px;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.crumbs a {
		text-decoration: none;
	}
	.detail {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: clamp(24px, 4vw, 56px);
	}
	/* 글자 뒤가 아닌 그림 뒤라 패턴 사용 (한 면에 하나) */
	.art {
		aspect-ratio: 1;
		border-radius: 28px;
		background-image: var(--pat);
		display: grid;
		place-items: center;
		box-shadow: var(--shadow);
	}
	.art.photo {
		overflow: hidden;
		background: var(--card);
	}
	.art.photo img,
	.i-art.photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.i-art.photo {
		aspect-ratio: 1;
		border-radius: 14px;
		overflow: hidden;
	}
	.art-in {
		width: 72%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--ivory);
		padding: 8%;
		box-shadow: 0 10px 24px rgba(65, 68, 89, 0.12);
	}
	.cat {
		margin: 16px 0 4px;
	}
	h1 {
		font-size: clamp(36px, 4.4vw, 52px);
		overflow-wrap: anywhere;
	}
	.opt {
		margin: -8px 0 22px;
	}
	.opt-l {
		margin: 0 0 8px;
		color: var(--ink-soft);
		font-size: 15px;
	}
	.opt-l strong {
		color: var(--ink);
		font-weight: 400;
		margin-left: 6px;
	}
	.sws {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.sw {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		border: 0;
		background: var(--c);
		box-shadow:
			inset 0 0 0 2px rgba(255, 255, 255, 0.7),
			0 0 0 1px var(--line);
		cursor: pointer;
	}
	.sw[aria-checked='true'] {
		box-shadow:
			inset 0 0 0 3px var(--bg),
			0 0 0 2px var(--brand);
	}
	.price {
		font-family: var(--display);
		font-size: 26px;
		color: var(--brand);
		margin: 10px 0 22px;
	}
	dl {
		margin: 0 0 26px;
		border-top: 1px solid var(--line);
	}
	dl div {
		display: grid;
		grid-template-columns: 6em 1fr;
		padding: 13px 0;
		border-bottom: 1px solid var(--line);
	}
	dt {
		color: var(--ink-soft);
	}
	dd {
		margin: 0;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.actions .btn {
		min-height: 54px;
		font-size: 17px;
	}
	.hint {
		font-size: 14px;
		margin-top: 12px;
	}

	.block {
		margin-top: 80px;
	}
	.block h2 {
		margin: 4px 0 22px;
	}
	.empathy {
		margin-top: 72px;
		display: grid;
		grid-template-columns: 150px minmax(0, 1fr);
		gap: 24px;
		align-items: center;
		padding: 24px 32px;
		background: var(--lav-soft);
		box-shadow: none;
	}
	.empathy p {
		margin: 8px 0 0;
	}
	.items {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
	}
	.item {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 2px;
		padding: 18px 12px 18px;
		text-decoration: none;
		color: inherit;
	}
	.item.mist {
		background: var(--lav-soft);
	}
	.i-art {
		width: 62%;
		margin-bottom: 6px;
	}
	.item strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: 19px;
		color: var(--title);
	}
	.item .muted {
		font-size: 14px;
	}
	.pc {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		color: var(--ink);
	}
	.pc i {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		box-shadow: 0 0 0 1px var(--line);
	}
	.q {
		font-style: normal;
		font-family: var(--sans);
		font-size: 15px;
		color: var(--ink-soft);
	}
	.set-only {
		display: grid;
		gap: 6px;
		padding: 16px 18px;
		border-radius: 16px;
		background: var(--lav-soft);
	}
	.set-only b {
		font-family: var(--display);
		font-weight: 400;
		font-size: 19px;
		color: var(--title);
	}
	.set-only a {
		color: var(--ink);
		text-decoration: underline;
	}
	.qa {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		gap: 32px;
	}
	.empty {
		display: grid;
		justify-items: center;
		text-align: center;
		padding: 28px 20px;
	}
	.z {
		width: 120px;
	}
	details {
		margin-bottom: 10px;
		padding: 0 20px;
	}
	summary {
		cursor: pointer;
		padding: 16px 0;
		font-family: var(--display);
		font-size: 18px;
		color: var(--title);
	}
	details p {
		margin: 0 0 16px;
	}
	.related {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 20px;
	}

	@media (max-width: 720px) {
		.detail,
		.pc {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		color: var(--ink);
	}
	.pc i {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		box-shadow: 0 0 0 1px var(--line);
	}
	.q {
		font-style: normal;
		font-family: var(--sans);
		font-size: 15px;
		color: var(--ink-soft);
	}
	.set-only {
		display: grid;
		gap: 6px;
		padding: 16px 18px;
		border-radius: 16px;
		background: var(--lav-soft);
	}
	.set-only b {
		font-family: var(--display);
		font-weight: 400;
		font-size: 19px;
		color: var(--title);
	}
	.set-only a {
		color: var(--ink);
		text-decoration: underline;
	}
	.qa {
			grid-template-columns: 1fr;
		}
		.empathy {
			grid-template-columns: 1fr;
			justify-items: center;
			text-align: center;
			padding: 22px;
		}
		.e-art {
			width: 120px;
		}
		.items,
		.related {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
