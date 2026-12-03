<script>
	// 오늘 17:50(한국 시간)까지 남은 시간. 지나면 "지났어요", 다음 날 0시부터 다시 세요.
	import { onMount } from 'svelte';

	let { hour = 17, minute = 50, children } = $props();
	let left = $state(null); // 남은 초, null = 아직 계산 전

	const fmt = new Intl.DateTimeFormat('en-GB', {
		timeZone: 'Asia/Seoul',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hourCycle: 'h23'
	});

	function tick() {
		const [h, m, s] = fmt.format(new Date()).split(':').map(Number);
		left = hour * 3600 + minute * 60 - (h * 3600 + m * 60 + s);
	}

	onMount(() => {
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	});

	const pad = (n) => String(n).padStart(2, '0');
	let label = $derived(`${pad(hour)}:${pad(minute)}`);
	let text = $derived(
		left == null || left <= 0
			? ''
			: `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`
	);
</script>

<div class="cd" class:done={left != null && left <= 0} class:soon={left != null && left > 0 && left <= 600} role="timer" aria-live="off">
	<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
		<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2" />
		<path d="M12 9v4l2.5 2M9 2.5h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
	</svg>
	{#if left != null && left <= 0}
		<span>{label} 지났어요</span>
	{:else}
		<span class="lab">{label}까지</span>
		<strong>{text || '--:--:--'}</strong>
	{/if}
	{@render children?.()}
</div>

<style>
	.cd {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 40px;
		padding: 0 16px;
		border-radius: 999px;
		background: var(--lav-soft);
		color: var(--ink);
		font-size: 14px;
		white-space: nowrap;
	}
	.lab {
		color: var(--ink-soft);
	}
	strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: 18px;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.02em;
		color: var(--title);
		min-width: 5.2em;
		text-align: center;
	}
	/* 10분 이내: 기본 버튼 색으로 강조 */
	.soon {
		background: var(--brand);
		color: var(--on-brand);
	}
	.soon .lab,
	.soon strong {
		color: var(--on-brand);
	}
	.done {
		color: var(--ink-soft);
	}
</style>
