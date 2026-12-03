<script>
	import Logo from '$lib/Logo.svelte';
	import CatArt from '$lib/CatArt.svelte';
	import { sleepingCats, earWave } from '$lib/patterns.js';
	import { theme } from '$lib/theme.svelte.js';

	const elements = [
		{ k: 'moon', name: '초승달', text: '밤, 잠드는 시간' },
		{ k: 'star', name: '반짝 별', text: '잠들기 전 작은 설렘' },
		{ k: 'wave', name: '물결선', text: '덮은 이불, 숨결 같은 편안한 리듬' },
		{ k: 'eyes', name: '감은 눈', text: '어디서든 편히 잠든 상태' },
		{ k: 'hand', name: '손글씨 JAME', text: '‘잠에’의 부드러운 발음, 손으로 쓴 따뜻함' }
	];
	const profile = [
		['성격', '낯선 곳에선 예민하지만, 자기만의 잠자리를 만들 줄 알아요.'],
		['스토리', '여행 가방 속, 숙소 베개 위, 초승달 위. 어디서든 결국 잠드는 ‘잠의 달인’이에요.'],
		['말투', '짧고 다정한 해요체에 zzz를 붙여요.'],
		['하는 일', '구성품 쓰는 법을 알려주고, SNS에서 여행 밤 이야기를 나눠요.']
	];
	const poses = [
		['moon', '달 위에서 잠든 잠잠', '대표 이미지 · 앱 아이콘'],
		['mask', '안대 쓴 잠잠', '안대 · 빛 차단 구성품'],
		['cloud', '이불 덮은 잠잠', '미스트 · 베개 커버'],
		['case', '캐리어 속 잠잠', '여행 · 숙소 · 이벤트']
	];
	const voice = ['오늘 밤도 내 방처럼 자요 zzz', '장바구니에 쏙 담았어요', '오늘의 목적지: 꿀잠'];
</script>

<svelte:head><title>브랜드 이야기 · JAME</title></svelte:head>

<section class="band" style:background-image={sleepingCats(theme.mode === 'dark' ? '#3a3d52' : '#F9F3F0')}>
	<div class="logo-card"><Logo height={128} /></div>
</section>

<section class="wrap story">
	<span class="caption">Brand story</span>
	<h1>JAME는 ‘잠에’예요</h1>
	<p class="lead">
		프랑스어처럼 보이지만, 소리 내 읽으면 한국어 ‘잠에’(잠에 들다)예요. JAME는 잠의 낯가림을 없애는 브랜드예요.
		낯선 곳에서도 내 방 같은 밤을 보낼 수 있도록 여행 가방에 쏙 들어가는 잠자리 물건을 만들어요.
	</p>
</section>

<section class="wrap block">
	<span class="caption">Logo</span>
	<h2 class="section-title">로고에 담은 이야기</h2>
	<ul class="els">
		{#each elements as e}
			<li class="card-box">
				<svg viewBox="0 0 80 60" aria-hidden="true">
					{#if e.k === 'moon'}
						<mask id="am"><rect width="80" height="60" fill="#fff" /><circle cx="48" cy="22" r="16" fill="#000" /></mask>
						<circle cx="38" cy="32" r="20" fill="#C4AECB" mask="url(#am)" />
					{:else if e.k === 'star'}
						<path d="M40 10Q43 27 60 30Q43 33 40 50Q37 33 20 30Q37 27 40 10Z" fill="var(--brand)" />
					{:else if e.k === 'wave'}
						<path d="M8 32C20 20 32 20 40 30S60 42 72 30" fill="none" stroke="#C4AECB" stroke-width="5" stroke-linecap="round" />
					{:else if e.k === 'eyes'}
						<g fill="none" stroke="var(--brand)" stroke-width="3.5" stroke-linecap="round"><path d="M14 26Q24 36 34 26M46 26Q56 36 66 26M18 32l-3 5M24 34v6M30 32l3 5M50 32l-3 5M56 34v6M62 32l3 5" /></g>
					{:else}
						<text x="40" y="40" text-anchor="middle" font-family="var(--display)" font-size="26" fill="var(--brand)">JAME</text>
					{/if}
				</svg>
				<strong>{e.name}</strong>
				<span>{e.text}</span>
			</li>
		{/each}
	</ul>
</section>

<section class="wrap block">
	<span class="caption">Character</span>
	<h2 class="section-title">잠의 달인, 잠잠</h2>
	<div class="char">
		<div class="char-art card-box"><CatArt pose="moon" label="잠잠" /></div>
		<dl class="profile">
			{#each profile as [k, v]}<div><dt>{k}</dt><dd>{v}</dd></div>{/each}
		</dl>
	</div>
	<ul class="poses">
		{#each poses as [pose, name, use], i}
			<li class="card-box" class:mist={i % 2 === 1}>
				<span class="p-art"><CatArt {pose} /></span>
				<strong>{name}</strong>
				<span class="muted">{use}</span>
			</li>
		{/each}
	</ul>
</section>

<section class="voice">
	<div class="ears" style:background-image={earWave(theme.mode === 'dark' ? '#2f3142' : '#F9F3F0')} aria-hidden="true"></div>
	<div class="wrap v-in">
		<span class="caption">Voice &amp; tone</span>
		<h2 class="section-title">잠잠은 이렇게 말해요</h2>
		<ul>
			{#each voice as v}<li class="card-box">“{v}”</li>{/each}
		</ul>
		<p class="muted">해요체로 짧고 다정하게. 효과를 부풀려 말하지 않아요.</p>
		<a class="btn solid" href="#/">준비중인 상품 보기</a>
	</div>
</section>

<style>
	.band {
		display: grid;
		place-items: center;
		padding: clamp(40px, 6vw, 72px) 16px;
	}
	.logo-card {
		background: var(--bg);
		border-radius: 28px;
		padding: 20px 40px;
		box-shadow: var(--shadow);
	}
	.story {
		max-width: 820px;
		text-align: center;
		padding-top: 56px;
	}
	h1 {
		font-size: clamp(40px, 5vw, 56px);
		margin: 6px 0 18px;
	}
	.lead {
		font-size: 18px;
		margin: 0 auto;
		max-width: 36em;
	}
	.block {
		margin-top: 72px;
	}
	.block h2 {
		margin: 4px 0 22px;
	}
	.els {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 12px;
	}
	.els li {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 4px;
		padding: 18px 12px 20px;
	}
	.els svg {
		width: 80px;
		height: 60px;
	}
	.els strong,
	.poses strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: 19px;
		color: var(--title);
	}
	.els span {
		font-size: 14px;
	}
	.char {
		display: grid;
		grid-template-columns: 260px minmax(0, 1fr);
		gap: 28px;
		align-items: center;
	}
	.char-art {
		padding: 20px;
	}
	.profile {
		margin: 0;
		border-top: 1px solid var(--line);
	}
	.profile div {
		display: grid;
		grid-template-columns: 5.5em 1fr;
		gap: 8px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
	}
	dt {
		font-family: var(--display);
		color: var(--title);
		font-size: 17px;
	}
	dd {
		margin: 0;
	}
	.poses {
		list-style: none;
		padding: 0;
		margin: 20px 0 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}
	.poses li {
		display: grid;
		justify-items: center;
		text-align: center;
		padding: 16px 12px 18px;
	}
	.poses li.mist {
		background: var(--lav-soft);
	}
	.p-art {
		width: 70%;
	}
	.poses .muted {
		font-size: 14px;
	}
	.voice {
		margin-top: 80px;
		background: var(--lav-soft);
		padding-bottom: 56px;
	}
	.ears {
		height: 60px;
		margin-bottom: 36px;
	}
	.v-in {
		text-align: center;
	}
	.voice h2 {
		margin: 4px 0 20px;
	}
	.voice ul {
		list-style: none;
		padding: 0;
		margin: 0 0 18px;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
	}
	.voice li {
		padding: 12px 20px;
		font-family: var(--display);
		font-size: 19px;
		color: var(--title);
	}
	.voice p {
		margin: 0 0 26px;
	}
	@media (max-width: 900px) {
		.els {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 720px) {
		.els,
		.poses {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.char {
			grid-template-columns: 1fr;
			justify-items: center;
		}
		.char-art {
			width: 220px;
		}
		.logo-card {
			padding: 14px 22px;
		}
		.logo-card :global(svg) {
			height: 90px !important;
		}
	}
</style>
