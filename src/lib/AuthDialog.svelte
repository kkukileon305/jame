<script>
	// 로그인 (Supabase). 관리자 명단(admins)에 있는 이메일만 상품을 고칠 수 있어요.
	// 회원가입은 아직 막아 뒀어요 (SIGNUP_OPEN = true 로 열 수 있어요)
	import { signIn, signUp } from '$lib/supa.svelte.js';
	const SIGNUP_OPEN = false;

	let dlg;
	let mode = $state('login'); // 'login' | 'signup'
	let email = $state('');
	let password = $state('');
	let err = $state('');
	let done = $state('');
	let busy = $state(false);

	export function open(m = 'login') {
		mode = m;
		err = '';
		done = '';
		password = '';
		dlg.showModal();
	}
	const close = () => dlg.close();

	async function submit(e) {
		e.preventDefault();
		err = '';
		if (!/^\S+@\S+\.\S+$/.test(email)) return (err = '이메일을 확인해 주세요.');
		if (password.length < 6) return (err = '비밀번호는 6자 이상으로 적어 주세요.');
		if (mode === 'signup' && !SIGNUP_OPEN) return;
		busy = true;
		try {
			if (mode === 'login') {
				await signIn(email.trim(), password);
				close();
			} else {
				const r = await signUp(email.trim(), password);
				if (r.needsConfirm) done = `${email.trim()}로 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.`;
				else close();
			}
		} catch (x) {
			err = x.message;
		} finally {
			busy = false;
		}
	}
</script>

<dialog bind:this={dlg} class="auth" aria-labelledby="auth-title" onclick={(e) => e.target === dlg && close()}>
	<form onsubmit={submit} novalidate>
		<h2 id="auth-title">{mode === 'login' ? '로그인' : '회원가입'}</h2>

		{#if mode === 'signup' && !SIGNUP_OPEN}
			<p class="done" role="status">회원가입은 아직 준비 중이에요. 오픈하면 바로 알려드릴게요.</p>
			<button type="button" class="btn solid" onclick={close}>확인</button>
		{:else if done}
			<p class="done" role="status">{done}</p>
			<button type="button" class="btn solid" onclick={() => ((mode = 'login'), (done = ''))}>로그인하러 가기</button>
		{:else}
			<label>
				<span>이메일</span>
				<input type="email" bind:value={email} autocomplete="email" required oninput={() => (err = '')} />
			</label>
			<label>
				<span>비밀번호</span>
				<input
					type="password"
					bind:value={password}
					autocomplete={mode === 'login' ? 'current-password' : 'new-password'}
					minlength="6"
					required
					oninput={() => (err = '')}
				/>
			</label>
			{#if err}<p class="err" role="alert">{err}</p>{/if}
			<button type="submit" class="btn solid" disabled={busy}>
				{busy ? '잠시만요…' : mode === 'login' ? '로그인' : '가입하기'}
			</button>
			<p class="swap" hidden={!SIGNUP_OPEN}>
				{#if mode === 'login'}
					처음이신가요? <button type="button" onclick={() => ((mode = 'signup'), (err = ''))}>회원가입</button>
				{:else}
					이미 계정이 있나요? <button type="button" onclick={() => ((mode = 'login'), (err = ''))}>로그인</button>
				{/if}
			</p>
		{/if}
		<button type="button" class="x" onclick={close} aria-label="닫기">×</button>
	</form>
</dialog>

<style>
	.auth {
		width: min(400px, calc(100vw - 32px));
		padding: 0;
		border: 0;
		border-radius: 24px;
		background: var(--card);
		color: var(--ink);
		box-shadow: 0 20px 60px rgba(30, 32, 48, 0.3);
	}
	.auth::backdrop {
		background: rgba(30, 32, 48, 0.45);
	}
	form {
		position: relative;
		display: grid;
		gap: 14px;
		padding: 28px 24px 24px;
	}
	h2 {
		margin: 0 0 4px;
		font-family: var(--display);
		font-weight: 400;
		font-size: 26px;
		color: var(--title);
	}
	label {
		display: grid;
		gap: 6px;
		font-size: 14px;
		color: var(--ink-soft);
	}
	input {
		font: 16px var(--sans);
		min-height: 48px;
		padding: 0 14px;
		border-radius: 14px;
		border: 1.5px solid var(--line);
		background: var(--bg);
		color: var(--ink);
	}
	.btn {
		min-height: 50px;
		font-size: 16px;
	}
	.err {
		margin: 0;
		color: #b4566e;
		font-size: 14px;
	}
	.done {
		margin: 0;
		padding: 12px 14px;
		border-radius: 14px;
		background: var(--lav-soft);
		font-size: 15px;
	}
	.swap {
		margin: 0;
		text-align: center;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.swap button {
		border: 0;
		background: none;
		color: var(--brand);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
		padding: 4px;
	}
	.x {
		position: absolute;
		top: 12px;
		right: 12px;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--ink-soft);
		font-size: 24px;
		cursor: pointer;
	}
</style>
