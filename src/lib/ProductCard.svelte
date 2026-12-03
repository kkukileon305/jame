<script>
	import CatArt from './CatArt.svelte';
	import { formatPrice, poseOf } from './products.js';
	import { imageSrc } from './catalog.svelte.js';
	import { track, gaItem, ecommerce } from './track.js';
	let { p, index = 0, list = '전체 상품' } = $props();
	const onSelect = () =>
		track('select_item', { item_list_name: list, ecommerce: { item_list_name: list, ...ecommerce([gaItem(p, { index, item_list_name: list })]) } });
</script>

<a class="card" href="#/product/{p.id}" onclick={onSelect}>
	<!-- 카드: 흰색 또는 Lavender Mist -->
	<div class="art" class:mist={index % 2 === 1} class:photo={p.image}>
		{#if p.image}
			<img src={imageSrc(p)} alt={p.name} loading="lazy" />
		{:else}
			<CatArt pose={poseOf(p)} />
		{/if}
		<span class="soon">{p.hidden ? '단품 숨김' : '준비중'}</span>
	</div>
	<div class="info">
		<span class="cat">{p.category}{#if p.components?.length}<span class="set">세트 · {p.components.length}종</span>{/if}</span>
		<h3>{p.name}</h3>
		{#if p.blocks}
			<p class="note">{p.blocks}</p>
		{/if}
		<p class="price">{formatPrice(p.price)}</p>
		{#if p.colors?.length}
			<p class="dots" aria-label="색상 {p.colors.length}가지: {p.colors.map((c) => c.name).join(', ')}">
				{#each p.colors.slice(0, 5) as c}<span style:--c={c.hex}></span>{/each}
				{#if p.colors.length > 5}<em>+{p.colors.length - 5}</em>{/if}
			</p>
		{/if}
	</div>
</a>

<style>
	.card {
		display: block;
		text-decoration: none;
		color: inherit;
	}
	.art {
		position: relative;
		aspect-ratio: 1;
		border-radius: var(--radius);
		background: var(--card);
		box-shadow: var(--shadow);
		padding: 12%;
		transition:
			transform 0.25s ease,
			box-shadow 0.25s ease;
	}
	.art.mist {
		background: var(--lav-soft);
	}
	.art.photo {
		padding: 0;
		overflow: hidden;
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.card:hover .art {
		transform: translateY(-4px);
		box-shadow: 0 14px 28px rgba(65, 68, 89, 0.14);
	}
	.soon {
		position: absolute;
		top: 12px;
		left: 12px;
		font-size: 13px;
		padding: 3px 10px;
		border-radius: 999px;
		background: var(--ivory);
		color: var(--deep);
	}
	.art.mist .soon {
		background: #fff;
	}
	.info {
		padding: 14px 4px 0;
	}
	.cat {
		font-size: 13px;
		color: var(--ink-soft);
	}
	.set {
		margin-left: 6px;
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--lav-soft);
		color: var(--ink);
		font-size: 12px;
	}
	.info h3 {
		font-size: 21px;
		margin: 2px 0 2px;
		overflow-wrap: anywhere;
	}
	.note {
		margin: 0;
		font-size: 15px;
		color: var(--ink);
	}
	.price {
		margin: 6px 0 0;
		font-family: var(--display);
		font-size: 18px;
		color: var(--brand);
	}
	.dots {
		display: flex;
		align-items: center;
		gap: 5px;
		margin: 8px 0 0;
	}
	.dots span {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--c);
		box-shadow: 0 0 0 1px var(--line);
	}
	.dots em {
		font-style: normal;
		font-size: 12px;
		color: var(--ink-soft);
		margin-left: 2px;
	}
	@media (max-width: 600px) {
		.set {
		margin-left: 6px;
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--lav-soft);
		color: var(--ink);
		font-size: 12px;
	}
	.info h3 {
			font-size: 18px;
		}
		.note {
			font-size: 14px;
		}
	}
</style>
