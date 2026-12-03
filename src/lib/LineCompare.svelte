<script>
	import CatArt from './CatArt.svelte';
	import { lines } from './products.js';
	const rows = [
		{ key: 'gift', pose: 'gift', href: '#/product/kit-gift' },
		{ key: 'premium', pose: 'case', href: '#/product/kit-premium' }
	];
</script>

<!-- 라인 비교: 선물 박스 vs 하드 파우치 -->
<div class="compare">
	{#each rows as r, i}
		<a class="line card-box" class:mist={i === 1} href={r.href}>
			<span class="art"><CatArt pose={r.pose} /></span>
			<div>
				<span class="caption">{i === 0 ? 'Gift line' : 'Travel premium'}</span>
				<h3>{lines[r.key].name}</h3>
				<dl>
					<div><dt>패키지</dt><dd>{lines[r.key].pkg}</dd></div>
					<div><dt>이럴 때</dt><dd>{lines[r.key].target}</dd></div>
				</dl>
			</div>
		</a>
	{/each}
</div>

<style>
	.compare {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}
	.line {
		display: grid;
		grid-template-columns: 140px minmax(0, 1fr);
		gap: 18px;
		align-items: center;
		padding: 20px 24px 20px 16px;
		text-decoration: none;
		color: inherit;
		transition: transform 0.2s;
	}
	.line:hover {
		transform: translateY(-3px);
	}
	.line.mist {
		background: var(--lav-soft);
	}
	h3 {
		font-size: 24px;
		margin: 2px 0 8px;
	}
	dl {
		margin: 0;
	}
	dl div {
		display: grid;
		grid-template-columns: 4.5em 1fr;
		padding: 4px 0;
	}
	dt {
		color: var(--ink-soft);
	}
	dd {
		margin: 0;
	}
	@media (max-width: 720px) {
		.compare {
			grid-template-columns: 1fr;
		}
		.line {
			grid-template-columns: 100px minmax(0, 1fr);
		}
	}
</style>
