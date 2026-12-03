<script>
	import CatArt from './CatArt.svelte';
	import { routine } from './products.js';
</script>

<!-- 사용 루틴: 빛 막기 → 베개 커버 + 미스트 → 귀마개·안대 -->
<ol class="routine">
	{#each routine as r, i}
		<li class="card-box">
			<span class="num">{i + 1}</span>
			<div class="arts">
				{#each r.poses as pose}<span class="a"><CatArt {pose} /></span>{/each}
			</div>
			<h3>{r.step}</h3>
			<p>{r.text}</p>
		</li>
	{/each}
</ol>

<style>
	.routine {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 16px;
		counter-reset: s;
	}
	li {
		position: relative;
		padding: 22px 22px 24px;
	}
	.num {
		position: absolute;
		top: 16px;
		left: 16px;
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--brand);
		color: var(--on-brand);
		font-family: var(--display);
		font-size: 18px;
	}
	.arts {
		display: flex;
		justify-content: center;
		gap: 4px;
		margin: 6px 0 10px;
	}
	.a {
		width: 42%;
		max-width: 120px;
	}
	h3 {
		font-size: 22px;
	}
	p {
		margin: 4px 0 0;
	}
	@media (max-width: 720px) {
		.routine {
			grid-template-columns: 1fr;
		}
		.a {
			max-width: 96px;
		}
	}
</style>
