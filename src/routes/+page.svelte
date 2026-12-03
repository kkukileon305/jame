<script>
	import { categoriesOf } from '$lib/products.js';
	import { catalog } from '$lib/catalog.svelte.js';
	import ProductForm from '$lib/ProductForm.svelte';
	import { moonCatNight } from '$lib/patterns.js';
	import CatArt from '$lib/CatArt.svelte';
	import ProductCard from '$lib/ProductCard.svelte';
	import Routine from '$lib/Routine.svelte';
	import LineCompare from '$lib/LineCompare.svelte';
	import { track, gaItem, ecommerce } from '$lib/track.js';

	// 숨긴 단품은 메인에서 빼고, 편집하는 사람에게만 '단품방지' 버튼으로 보여줘요
	const HIDDEN = '단품방지';
	let editable = $derived(catalog.source === 'db' && catalog.canWrite);
	let visible = $derived(catalog.items.filter((p) => !p.hidden));
	let hiddenItems = $derived(catalog.items.filter((p) => p.hidden));
	let cats = $derived(['전체', ...categoriesOf(visible), ...(editable ? [HIDDEN] : [])]);
	let active = $state('전체');
	let list = $derived(
		active === HIDDEN ? hiddenItems : active === '전체' ? visible : visible.filter((p) => p.category === active)
	);
	const count = (c) =>
		c === HIDDEN ? hiddenItems.length : c === '전체' ? visible.length : visible.filter((p) => p.category === c).length;
	let form;
	let toast = $state('');

	function say(t) {
		toast = t;
		setTimeout(() => (toast = ''), 3000);
	}
	function saved(id, isNew) {
		say(isNew ? '상품을 추가했어요.' : '상품 정보를 고쳤어요.');
	}
	// 상세 페이지에서 지우고 돌아왔을 때 안내
	$effect(() => {
		try {
			const t = sessionStorage.getItem('jame-toast');
			if (t) {
				sessionStorage.removeItem('jame-toast');
				say(t);
			}
		} catch {}
	});

	// GA4: 상품 목록 노출 (불러오기가 끝난 뒤, 칩을 바꿀 때마다 한 번)
	let lastList = '';
	$effect(() => {
		if (catalog.status === 'idle' || catalog.status === 'loading') return;
		const key = `${active}|${list.map((p) => p.id).join(',')}`;
		if (key === lastList) return;
		lastList = key;
		const name = active === '전체' ? '전체 상품' : active;
		track('view_item_list', {
			item_list_name: name,
			ecommerce: { item_list_name: name, ...ecommerce(list.map((p, i) => gaItem(p, { index: i, item_list_name: name }))) }
		});
	});

	function show(cat, label) {
		track('select_promotion', { promotion_id: 'hero', promotion_name: '첫 화면', creative_slot: label, ecommerce: { promotion_id: 'hero', promotion_name: '첫 화면', creative_slot: label, items: [] } });
		active = cat;
		document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
	}
</script>

<svelte:head><title>JAME · 잠에 · Sleep Ritual Kit</title></svelte:head>

<!-- 1 첫 화면: 달 위 고양이 + 슬로건 + 구매 버튼 -->
<section class="hero" style:--pat={moonCatNight()}>
	<div class="wrap hero-in">
		<div class="copy">
			<span class="caption">JAME · 잠에 · Sleep ritual kit</span>
			<h1>낯선 방도 내 방처럼,<br />오늘 밤은 푹 자요</h1>
			<p>JAME는 소리 내 읽으면 ‘잠에’예요. 여행 가방에 내 방 같은 밤을 담아 드릴게요.</p>
			<div class="cta">
				<button type="button" class="btn inv" onclick={() => show('키트', '구매하기')}>구매하기</button>
				<button type="button" class="btn sub" onclick={() => show('전체', '구성품 보기')}>구성품 보기</button>
			</div>
		</div>
		<div class="mark">
			<CatArt pose="moon" outline={true} label="달 위에서 잠든 고양이 잠잠" />
		</div>
	</div>
</section>

<section id="products" class="wrap products">
	<div class="head">
		<h2 class="section-title">전체 상품</h2>
		<div class="head-r">
			<p class="muted">최근 등록순으로 보여드려요.</p>
			{#if editable}
				{#if catalog.backend === 'claude'}<a class="btn sub add" href="#/export">사진 내보내기</a>{/if}
				<button type="button" class="btn solid add" onclick={() => form.open()}>+ 상품 추가</button>
			{/if}
		</div>
	</div>
	{#if catalog.note}<p class="note" role="status">{catalog.note}</p>{/if}

	<div class="chips" role="tablist" aria-label="카테고리">
		{#each cats as c (c)}
			<button type="button" role="tab" class="chip" class:guard={c === HIDDEN} aria-selected={active === c} onclick={() => (active = c)}>
				{c} <span class="n">{count(c)}</span>
			</button>
		{/each}
	</div>

	{#if active === HIDDEN}
		<p class="guard-note">메인에 안 보이는 단품이에요. 카드를 눌러 상세에서 ‘상품 정보 수정’으로 고치거나 숨기기를 풀 수 있어요.</p>
	{/if}
	{#if list.length}
		<ul class="grid">
			{#each list as p, i (p.id)}
				<li><ProductCard {p} index={i} list={active === '전체' ? '전체 상품' : active} /></li>
			{/each}
		</ul>
	{:else}
		<p class="empty muted">{#if active === HIDDEN}숨긴 단품이 없어요. 상품 수정에서 ‘단품 숨기기’를 켜면 여기에 모여요.{:else}아직 상품이 없어요.{#if editable} 오른쪽 위 ‘상품 추가’로 첫 상품을 넣어 보세요.{/if}{/if}</p>
	{/if}
</section>

<ProductForm bind:this={form} onsaved={saved} ondeleted={(id, name) => say(`‘${name}’을(를) 지웠어요.`)} />
<div class="toast" class:on={toast} role="status" aria-live="polite">{toast}</div>

<!-- 2 공감 -->
<section class="empathy">
	<div class="wrap emp-in">
		<span class="art"><CatArt pose="cloud" /></span>
		<div>
			<h2 class="section-title">여행 첫날밤,<br />새벽 2시까지 천장 본 적 있나요?</h2>
			<p>낯선 베개, 커튼 틈 빛, 옆방 소리. 잠잠도 그랬어요. 그래서 어디서든 내 잠자리를 만드는 물건들을 챙겼어요.</p>
		</div>
	</div>
</section>

<!-- 4 사용 루틴 -->
<section class="wrap block">
	<span class="caption">Sleep ritual</span>
	<h2 class="section-title">잠잠의 잠들기 루틴</h2>
	<Routine />
</section>

<!-- 5 라인 비교 -->
<section class="wrap block">
	<span class="caption">Two lines</span>
	<h2 class="section-title">나에게 맞는 키트 고르기</h2>
	<LineCompare />
</section>

<style>
	.hero {
		background-color: var(--deep);
		background-image:
			linear-gradient(90deg, var(--deep) 36%, color-mix(in srgb, var(--deep) 60%, transparent) 60%, color-mix(in srgb, var(--deep) 20%, transparent) 100%),
			var(--pat);
		color: var(--ivory);
	}
	.hero-in {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
		gap: clamp(24px, 4vw, 56px);
		padding-block: clamp(40px, 6vw, 80px);
	}
	.hero .caption {
		color: #d9d2de;
	}
	h1 {
		font-size: clamp(40px, 5vw, 56px);
		color: var(--ivory);
		margin: 14px 0 16px;
	}
	.copy p {
		font-size: 17px;
		color: #e4dee8;
		max-width: 30em;
		margin: 0 0 28px;
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	/* Deep Night 바탕 위 기본 버튼은 반전 */
	.btn.inv {
		background: var(--ivory);
		color: var(--deep);
	}
	.btn.inv:hover {
		background: #fff;
	}
	.hero .btn.sub {
		background: var(--mist);
		color: var(--deep);
	}
	.mark {
		justify-self: center;
		width: min(100%, 340px);
		filter: drop-shadow(0 18px 30px rgba(0, 0, 0, 0.25));
	}

	.products {
		padding-top: 56px;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 16px;
	}
	.head p {
		margin: 0;
	}
	.head-r {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 16px;
	}
	.add {
		min-height: 42px;
	}
	.note {
		margin: 12px 0 0;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.empty {
		padding: 48px 0;
		text-align: center;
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
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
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
	.chips {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		padding: 18px 2px 10px;
		margin-bottom: 14px;
		scrollbar-width: none;
	}
	.chip {
		flex: none;
		min-height: 44px;
		padding: 0 18px;
		border-radius: 999px;
		border: 0;
		background: var(--card);
		box-shadow: var(--shadow);
		color: var(--ink);
		font: 16px var(--sans);
		cursor: pointer;
	}
	.chip.guard {
		border: 1.5px dashed var(--lav);
		box-shadow: none;
		background: transparent;
	}
	.chip.guard[aria-selected='true'] {
		background: var(--deep);
		color: var(--ivory);
		border-color: var(--deep);
	}
	.guard-note {
		margin: 0 0 16px;
		padding: 12px 16px;
		border-radius: 14px;
		background: var(--lav-soft);
		font-size: 14px;
	}
	.chip .n {
		color: var(--ink-soft);
		font-size: 13px;
	}
	.chip[aria-selected='true'] {
		background: var(--brand);
		color: var(--on-brand);
	}
	.chip[aria-selected='true'] .n {
		color: inherit;
		opacity: 0.8;
	}
	.grid {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
		gap: 28px 20px;
	}

	.empathy {
		margin-top: 88px;
		background: var(--lav-soft);
	}
	.emp-in {
		display: grid;
		grid-template-columns: 220px minmax(0, 1fr);
		gap: 32px;
		align-items: center;
		padding-block: 44px;
	}
	.empathy p {
		font-size: 17px;
		margin: 12px 0 0;
		max-width: 34em;
	}
	.block {
		margin-top: 80px;
	}
	.block h2 {
		margin: 4px 0 22px;
	}

	@media (max-width: 720px) {
		.hero {
			background-image:
				linear-gradient(180deg, color-mix(in srgb, var(--deep) 30%, transparent) 0, color-mix(in srgb, var(--deep) 70%, transparent) 240px, var(--deep) 320px),
				var(--pat);
		}
		.hero-in {
			grid-template-columns: 1fr;
		}
		.mark {
			order: -1;
			width: 220px;
		}
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 22px 12px;
		}
		.emp-in {
			grid-template-columns: 1fr;
			justify-items: center;
			text-align: center;
		}
		.emp-in .art {
			width: 160px;
		}
	}
</style>
