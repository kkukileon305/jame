<script>
	// 잠잠 (달 위 잠든 검은 고양이) 포즈 · 구성품 일러스트
	// 규칙: 고양이는 항상 감은 눈 / 같은 틀·같은 선 굵기·둥근 끝 / 어두운 바탕에서는 Dream Lavender 테두리
	import { theme } from './theme.svelte.js';

	let { pose = 'moon', size = '100%', label = '', outline = null } = $props();

	const C = {
		fur: '#464a6b',
		furDark: '#3b3e5b',
		ivory: '#fbf6f3',
		midnight: '#626788',
		lav: '#c4aecb',
		mist: '#ebe2ee',
		deep: '#414459'
	};
	let edge = $derived(outline ?? theme.mode === 'dark');
	let es = $derived(edge ? C.lav : 'none');

	// 두 원으로 만든 초승달 (안쪽 원이 바깥 원을 가림)
	function crescent(cx, cy, R, ix, iy, r) {
		const d = Math.hypot(ix - cx, iy - cy);
		const a = (R * R - r * r + d * d) / (2 * d);
		const h = Math.sqrt(R * R - a * a);
		const mx = cx + (a * (ix - cx)) / d,
			my = cy + (a * (iy - cy)) / d;
		const p1 = [mx + (h * (iy - cy)) / d, my - (h * (ix - cx)) / d];
		const p2 = [mx - (h * (iy - cy)) / d, my + (h * (ix - cx)) / d];
		return `M${p1[0]} ${p1[1]} A${R} ${R} 0 1 0 ${p2[0]} ${p2[1]} A${r} ${r} 0 1 1 ${p1[0]} ${p1[1]}Z`;
	}
	const star = (x, y, s) =>
		`M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`;
</script>

{#snippet head(x, y, s, eyes = true)}
	<g transform="translate({x} {y}) scale({s})">
		<path d="M-50 -14C-53-38-46-54-35-60C-23-53-12-45-6-39Z" fill={C.fur} stroke={es} stroke-width="3" stroke-linejoin="round" />
		<path d="M50 -14C53-38 46-54 35-60C23-53 12-45 6-39Z" fill={C.fur} stroke={es} stroke-width="3" stroke-linejoin="round" />
		<path d="M-42 -26C-43-39-39-47-34-50C-27-46-20-42-17-38Z" fill={C.lav} />
		<path d="M42 -26C43-39 39-47 34-50C27-46 20-42 17-38Z" fill={C.lav} />
		<ellipse cx="0" cy="0" rx="57" ry="45" fill={C.fur} stroke={es} stroke-width="3" />
		<ellipse cx="-14" cy="-22" rx="22" ry="9" fill="#fff" opacity="0.06" />
		{#if eyes}
			<g fill="none" stroke={C.ivory} stroke-width="3.2" stroke-linecap="round">
				<path d="M-33 6Q-21 16-9 6M-29 12l-3 5M-21 14v6M-13 12l3 5" />
				<path d="M9 6Q21 16 33 6M13 12l-3 5M21 14v6M29 12l3 5" />
			</g>
		{/if}
	</g>
{/snippet}

{#snippet paw(x, y, s = 1)}
	<g transform="translate({x} {y}) scale({s})">
		<ellipse cx="0" cy="0" rx="17" ry="13" fill={C.furDark} stroke={es} stroke-width="3" />
		<path d="M-5 -6v9M5 -6v9" stroke="#2f3250" stroke-width="2.6" stroke-linecap="round" />
	</g>
{/snippet}

<svg
	viewBox="0 0 240 240"
	width={size}
	height={size}
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
>
	{#if pose === 'moon'}
		<!-- 달 위에서 잠든 고양이 (대표 · 앱 아이콘 · 브랜드 소개) -->
		<path d={crescent(108, 128, 92, 150, 98, 74)} fill={C.ivory} stroke={C.lav} stroke-width="5" stroke-linejoin="round" />
		{@render head(150, 140, 0.88)}
		<path d={star(196, 54, 13)} fill={C.lav} />
		<circle cx="62" cy="42" r="3" fill={C.lav} />
	{:else if pose === 'mask'}
		<!-- 안대 쓴 고양이 · 입체 안대 (감은 눈 + 달 자수) -->
		{@render head(120, 132, 1.25, false)}
		<path d="M56 130C56 114 84 110 120 118C156 110 184 114 184 130C184 148 158 152 120 142C82 152 56 148 56 130Z" fill={C.midnight} stroke={es} stroke-width="3" />
		<g fill="none" stroke={C.ivory} stroke-width="3" stroke-linecap="round">
			<path d="M74 130Q85 139 96 130M78 135l-3 5M85 137v5M92 135l3 5" />
			<path d="M144 130Q155 139 166 130M148 135l-3 5M155 137v5M162 135l3 5" />
		</g>
		<path d={crescent(120, 126, 7, 123.5, 123.5, 5.2)} fill={C.lav} />
		{@render paw(98, 196)}{@render paw(142, 196)}
	{:else if pose === 'cloud'}
		<!-- 구름·이불 덮은 고양이 -->
		{@render head(118, 98, 0.85)}
		<path d="M36 178C24 150 52 128 76 138C82 112 116 104 132 124C150 104 188 116 186 144C214 144 220 182 196 192H52C40 192 36 186 36 178Z" fill={C.ivory} stroke={C.lav} stroke-width="5" stroke-linejoin="round" />
		<path d="M58 170C84 158 108 160 130 170S178 182 198 170" fill="none" stroke={C.lav} stroke-width="5" stroke-linecap="round" />
		<g fill="none" stroke={C.lav} stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
			<path d="M178 52h16l-16 18h16M200 28h11l-11 12h11" />
		</g>
	{:else if pose === 'case'}
		<!-- 캐리어 속 고양이 · 트래블 프리미엄 (남색 하드 파우치) -->
		<rect x="44" y="58" width="152" height="70" rx="22" fill={C.midnight} />
		<rect x="54" y="68" width="132" height="54" rx="14" fill={C.mist} />
		{@render head(120, 112, 0.8)}
		<rect x="36" y="140" width="168" height="72" rx="24" fill={C.deep} stroke={es} stroke-width="3" />
		<path d="M48 150H192" stroke={C.lav} stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9" />
		{@render paw(100, 144, 0.72)}{@render paw(140, 144, 0.72)}
		<path d={crescent(170, 182, 12, 176, 177, 9)} fill={C.lav} />
		<path d="M64 140v-8M64 132q0-10 10-10" fill="none" stroke={C.lav} stroke-width="4" stroke-linecap="round" />
		<rect x="58" y="164" width="30" height="22" rx="6" fill={C.ivory} />
	{:else if pose === 'gift'}
		<!-- 기본·선물 라인: 리본 박스 + 소프트 파우치 -->
		<rect x="52" y="116" width="136" height="96" rx="12" fill={C.ivory} stroke={C.midnight} stroke-width="5" />
		<rect x="44" y="98" width="152" height="28" rx="10" fill={C.midnight} />
		<rect x="110" y="98" width="20" height="114" fill={C.lav} />
		<path d="M120 98C96 70 76 84 92 98M120 98C144 70 164 84 148 98" fill="none" stroke={C.lav} stroke-width="8" stroke-linecap="round" />
		{@render head(150, 82, 0.5)}
		{@render paw(132, 100, 0.7)}{@render paw(166, 100, 0.7)}
		<path d={star(70, 66, 10)} fill={C.lav} />
		<path d={crescent(150, 168, 13, 156, 163, 10)} fill={C.lav} />
	{:else if pose === 'ear'}
		<!-- 귀마개 + 고양이 귀 케이스 -->
		<g transform="translate(120 140) scale(1.15)">
			<path d="M-50 -14C-53-38-46-54-35-60C-23-53-12-45-6-39Z" fill={C.midnight} />
			<path d="M50 -14C53-38 46-54 35-60C23-53 12-45 6-39Z" fill={C.midnight} />
			<path d="M-42 -26C-43-39-39-47-34-50C-27-46-20-42-17-38Z" fill={C.lav} />
			<path d="M42 -26C43-39 39-47 34-50C27-46 20-42 17-38Z" fill={C.lav} />
			<ellipse cx="0" cy="0" rx="57" ry="45" fill={C.midnight} />
			<path d="M-57 -2H57" stroke={C.deep} stroke-width="3" />
			<path d="M-30 -20Q-21 -13-12 -20M12 -20Q21 -13 30 -20" fill="none" stroke={C.ivory} stroke-width="3" stroke-linecap="round" />
		</g>
		<rect x="86" y="148" width="26" height="46" rx="13" fill={C.lav} transform="rotate(-16 99 171)" />
		<rect x="128" y="148" width="26" height="46" rx="13" fill={C.mist} stroke={C.lav} stroke-width="3" transform="rotate(14 141 171)" />
	{:else if pose === 'clip'}
		<!-- 커튼 클립: 고양이 얼굴 클립 -->
		<path d="M24 30H110C106 90 100 150 108 214H34C30 150 34 90 24 30Z" fill={C.mist} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		<path d="M216 30H130C134 90 140 150 132 214H206C210 150 206 90 216 30Z" fill={C.mist} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		<path d="M56 40C54 100 60 160 58 206M80 40C80 100 84 160 82 206M160 40C160 100 156 160 158 206M184 40C186 100 180 160 182 206" stroke={C.lav} stroke-width="3" fill="none" stroke-linecap="round" />
		<path d="M14 30H226" stroke={C.midnight} stroke-width="6" stroke-linecap="round" />
		{@render head(120, 116, 0.62)}
	{:else if pose === 'sticker'}
		<!-- 불빛 차단 스티커: 고양이 모양 시트 -->
		<path d="M40 40H186L204 58V204H40Z" fill={C.ivory} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		<path d="M186 40V58H204" fill={C.mist} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		{#each [[82, 92], [158, 92], [82, 160], [158, 160]] as [x, y], i}
			<g transform="translate({x} {y}) scale(0.42)">
				<path d="M-50 -14C-53-38-46-54-35-60C-23-53-12-45-6-39Z" fill={i === 3 ? C.lav : C.deep} />
				<path d="M50 -14C53-38 46-54 35-60C23-53 12-45 6-39Z" fill={i === 3 ? C.lav : C.deep} />
				<ellipse cx="0" cy="0" rx="57" ry="45" fill={i === 3 ? C.lav : C.deep} />
			</g>
		{/each}
	{:else if pose === 'pillow'}
		<!-- 면 베개 커버: Cloud & Cat 패턴 -->
		<path d="M34 78C34 58 50 52 70 56C102 62 138 62 170 56C190 52 206 58 206 78C210 110 210 140 206 166C206 186 190 192 170 188C138 182 102 182 70 188C50 192 34 186 34 166C30 140 30 110 34 78Z" fill={C.ivory} stroke={C.lav} stroke-width="5" />
		<g fill={C.mist}>
			<path d="M60 108a12 12 0 0 1 20-10a14 14 0 0 1 26 6a10 10 0 0 1 0 18H66a10 10 0 0 1-6-14Z" />
			<path d="M140 150a12 12 0 0 1 20-10a14 14 0 0 1 26 6a10 10 0 0 1 0 18H146a10 10 0 0 1-6-14Z" />
		</g>
		{@render head(150, 104, 0.32)}
		{@render head(84, 150, 0.32)}
		<path d={star(176, 82, 6)} fill={C.lav} /><path d={star(62, 172, 6)} fill={C.lav} />
	{:else if pose === 'mist'}
		<!-- 필로우 미스트: 고양이 라벨 -->
		<rect x="98" y="58" width="44" height="30" rx="8" fill={C.midnight} />
		<path d="M120 58V44H146" fill="none" stroke={C.midnight} stroke-width="6" stroke-linecap="round" />
		<rect x="84" y="86" width="72" height="124" rx="18" fill={C.mist} stroke={C.midnight} stroke-width="4" />
		<circle cx="120" cy="148" r="28" fill={C.ivory} />
		{@render head(120, 152, 0.34)}
		<g fill={C.lav}><circle cx="164" cy="38" r="5" /><circle cx="178" cy="54" r="4" /><circle cx="176" cy="26" r="3.5" /></g>
	{:else if pose === 'patch'}
		<!-- 향기 패치: 달·별 모양 -->
		<path d={crescent(96, 128, 62, 130, 104, 50)} fill={C.lav} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		<g fill="none" stroke={C.deep} stroke-width="3" stroke-linecap="round"><path d="M62 132Q72 140 82 132M66 137l-2 4M72 139v5M78 137l2 4" /></g>
		<path d={star(170, 150, 36)} fill={C.ivory} stroke={C.midnight} stroke-width="4" stroke-linejoin="round" />
		<path d={star(180, 64, 10)} fill={C.lav} />
	{:else if pose === 'pouch'}
		<!-- 파우치: 달 지퍼 고리 -->
		<rect x="34" y="82" width="172" height="120" rx="34" fill={C.midnight} stroke={es} stroke-width="3" />
		<path d="M56 98H184" stroke={C.ivory} stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8" />
		<path d="M184 98v22" stroke={C.lav} stroke-width="4" stroke-linecap="round" />
		<path d={crescent(186, 132, 12, 192, 127, 9)} fill={C.lav} />
		<path d="M66 168C86 156 104 156 120 166S154 178 174 166" fill="none" stroke={C.lav} stroke-width="5" stroke-linecap="round" />
		{@render head(110, 150, 0.4)}
		<path d={star(156, 140, 8)} fill={C.ivory} />
	{:else if pose === 'home'}
		<!-- 집에가고싶다: 불 켜진 집 앞에서 조는 잠잠 -->
		<path d="M118 66L176 116H60Z" fill={C.midnight} stroke={C.midnight} stroke-width="10" stroke-linejoin="round" />
		<rect x="72" y="112" width="92" height="92" rx="10" fill={C.ivory} stroke={C.midnight} stroke-width="5" />
		<rect x="140" y="62" width="14" height="30" rx="4" fill={C.midnight} />
		<rect x="132" y="128" width="22" height="22" rx="5" fill="#fff1d2" stroke={C.midnight} stroke-width="4" />
		<rect x="88" y="146" width="34" height="58" rx="17" fill="#fff1d2" stroke={C.midnight} stroke-width="4" />
		<path d={crescent(196, 52, 14, 203, 46, 11)} fill={C.lav} />
		<path d={star(42, 70, 9)} fill={C.lav} />
		<path d="M24 214C60 200 100 202 130 212S190 222 222 210" fill="none" stroke={C.lav} stroke-width="5" stroke-linecap="round" />
		{@render head(176, 186, 0.52)}
		<rect x="196" y="196" width="26" height="20" rx="5" fill={C.lav} stroke={C.midnight} stroke-width="3" />
		<path d="M203 196v-5h12v5" fill="none" stroke={C.midnight} stroke-width="3" stroke-linecap="round" />
	{:else}
		<!-- 잠든 고양이 얼굴 -->
		{@render head(120, 136, 1.35)}
	{/if}
</svg>
