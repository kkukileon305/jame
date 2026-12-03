<script>
	// 공유용 인증번호 4자리 — 누르면 복사, 수정 버튼(쓰기 권한 있을 때)으로 바꿔요
	import { shared, saveCode, catalog, SaveError } from '$lib/catalog.svelte.js';

	let editing = $state(false);
	let draft = $state('');
	let err = $state('');
	let busy = $state(false);
	let copied = $state(false);
	let input = $state();
	let root;

	function open() {
		draft = shared.code;
		err = '';
		editing = true;
		queueMicrotask(() => input?.select());
	}
	function close() {
		editing = false;
		err = '';
	}
	async function save(e) {
		e.preventDefault();
		if (!/^\d{4}$/.test(draft)) {
			err = '숫자 4자리로 적어 주세요.';
			return;
		}
		busy = true;
		try {
			await saveCode(draft);
			close();
		} catch (x) {
			err = x instanceof SaveError ? x.message : '저장하지 못했어요.';
		} finally {
			busy = false;
		}
	}
	const canEdit = () => catalog.canWrite && catalog.source === 'db';
	// 좁은 화면에서는 수정 버튼을 숨기고, 숫자를 누르면 수정창이 열려요
	function onNum() {
		if (canEdit() && matchMedia('(max-width: 400px)').matches) open();
		else copy();
	}
	async function copy() {
		try {
			await navigator.clipboard.writeText(shared.code);
			copied = true;
			setTimeout(() => (copied = false), 1400);
		} catch {}
	}
	function onInput() {
		draft = draft.replace(/\D/g, '').slice(0, 4);
		err = '';
	}
	function outside(e) {
		if (editing && root && !root.contains(e.target)) close();
	}
</script>

<svelte:window onpointerdown={outside} onkeydown={(e) => editing && e.key === 'Escape' && close()} />

<span class="code" bind:this={root}>
	<button type="button" class="num" onclick={onNum} title="인증번호 복사" aria-label="인증번호 {shared.code.split('').join(' ')}, 눌러서 복사">
		{copied ? '복사됨' : shared.code}
	</button>
	{#if catalog.canWrite && catalog.source === 'db'}
		<button type="button" class="pen" onclick={() => (editing ? close() : open())} aria-label="인증번호 수정" aria-expanded={editing}>
			<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z M13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /></svg>
		</button>
	{/if}

	{#if editing}
		<form class="pop" onsubmit={save} novalidate>
			<label for="code-in">인증번호 4자리</label>
			<input
				id="code-in"
				bind:this={input}
				bind:value={draft}
				oninput={onInput}
				inputmode="numeric"
				autocomplete="off"
				maxlength="4"
				placeholder="0000"
				aria-invalid={!!err}
			/>
			{#if err}<small role="alert">{err}</small>{/if}
			<div class="acts">
				<button type="button" class="btn sub" onclick={close}>취소</button>
				<button type="submit" class="btn solid" disabled={busy}>{busy ? '저장 중…' : '저장'}</button>
			</div>
		</form>
	{/if}
</span>

<style>
	.code {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 2px;
		margin-left: 4px;
		padding-left: 10px;
		border-left: 1.5px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.num {
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--display);
		font-size: 18px;
		letter-spacing: 0.12em;
		font-variant-numeric: tabular-nums;
		padding: 4px 2px;
		cursor: pointer;
		min-width: 3.4em;
	}
	.pen {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		opacity: 0.7;
		cursor: pointer;
	}
	.pen:hover,
	.pen[aria-expanded='true'] {
		opacity: 1;
		background: color-mix(in srgb, currentColor 12%, transparent);
	}
	@media (max-width: 720px) {
		.code {
			margin-left: 0;
			padding-left: 7px;
		}
		.num {
			font-size: 16px;
			letter-spacing: 0.06em;
			min-width: 0;
		}
		.pen {
			width: 24px;
			height: 24px;
		}
	}
	@media (max-width: 400px) {
		.pen {
			display: none;
		}
	}
	.pop {
		position: absolute;
		top: calc(100% + 12px);
		right: -10px;
		z-index: 30;
		width: 220px;
		display: grid;
		gap: 8px;
		padding: 14px;
		border-radius: 16px;
		background: var(--card);
		color: var(--ink);
		box-shadow: 0 10px 30px rgba(40, 42, 60, 0.18);
		border: 1px solid var(--line);
		white-space: normal;
	}
	.pop label {
		font-size: 13px;
		color: var(--ink-soft);
	}
	.pop input {
		font: 26px var(--display);
		letter-spacing: 0.3em;
		text-align: center;
		min-height: 50px;
		border-radius: 12px;
		border: 1.5px solid var(--line);
		background: var(--bg);
		color: var(--ink);
	}
	.pop input[aria-invalid='true'] {
		border-color: #b4566e;
	}
	.pop small {
		color: #b4566e;
		font-size: 13px;
	}
	.acts {
		display: flex;
		gap: 6px;
	}
	.acts .btn {
		flex: 1;
		min-height: 40px;
		font-size: 14px;
	}
</style>
