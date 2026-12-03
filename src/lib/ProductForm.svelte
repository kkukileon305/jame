<script>
	// 상품 추가/수정 폼
	// 필수: 카테고리, 상품 이름 / 색 옵션은 색 이름만 필수 / 나머지는 비워도 돼요
	import CatArt from './CatArt.svelte';
	import { onMount } from 'svelte';
	import {
		catalog,
		saveProduct,
		deleteProduct,
		SaveError,
		uploadImage,
		blobSrc,
		getAssets,
		MAX_COLORS,
		MAX_PARTS
	} from './catalog.svelte.js';
	import { KNOWN_CATEGORIES, POSES, lines, poseOf, categoriesOf } from './products.js';

	let { onsaved, ondeleted } = $props();

	let dlg;
	let product = $state(null);
	let f = $state(blank());
	let errors = $state({});
	let msg = $state('');
	let busy = $state(false);
	let confirmDel = $state(false);
	let blocked = $state(false); // 권한이 없어서 안내만 보여줄 때
	let blockedWhy = $derived(
		catalog.backend === 'supabase'
			? '관리자 계정으로 로그인해야 상품을 추가하거나 고칠 수 있어요.'
			: catalog.source !== 'db'
			? 'Claude에 로그인한 상태에서 이 링크를 열어야 상품을 추가하거나 고칠 수 있어요.'
			: '지금 공유 권한이 ‘보기’라서 상품을 추가하거나 고칠 수 없어요.'
	);
	let uploading = $state(null); // 'main' | 색 행 index
	let canUpload = $state(false);
	let fileEl;
	let target = null; // 업로드 대상

	const NEW = '__new__';
	const DIRECT = '__direct__';
	// 구성품으로 고를 수 있는 상품 (자기 자신 제외)
	let partOptions = $derived(catalog.items.filter((x) => x.id !== product?.id));

	function addPart() {
		if (f.parts.length >= MAX_PARTS) return;
		f.parts.push({ pick: '', name: '', qty: 1 });
	}
	function removePart(i) {
		f.parts.splice(i, 1);
		const next = {};
		for (const [k, v] of Object.entries(errors)) if (!k.startsWith('part')) next[k] = v;
		errors = next;
	}
	function onPartPick(i) {
		if (errors['part' + i]) delete errors['part' + i];
	}
	function movePart(i, d) {
		const j = i + d;
		if (j < 0 || j >= f.parts.length) return;
		[f.parts[i], f.parts[j]] = [f.parts[j], f.parts[i]];
	}
	let catSel = $state('');
	let catOptions = $derived([...new Set([...KNOWN_CATEGORIES, ...categoriesOf(catalog.items)])]);
	// 세트·키트: 세트 색을 고르면 구성품도 같은 색 사진으로 보여요
	let setMode = $derived(f.category.trim() === '키트' || f.parts.length > 0);
	let preview = $derived(poseOf({ category: f.category.trim(), pose: f.pose || null }));

	function blank() {
		return { category: '', name: '', blocks: '', point: '', price: '', line: '', pose: '', image: null, imgUrl: null, colors: [], parts: [], hidden: false };
	}

	onMount(async () => {
		canUpload = !!(await getAssets());
	});

	export function open(p = null) {
		product = p;
		blocked = !(catalog.source === 'db' && catalog.canWrite);
		if (blocked) {
			dlg?.showModal();
			return;
		}
		f = p
			? {
					category: p.category ?? '',
					name: p.name ?? '',
					blocks: p.blocks ?? '',
					point: p.point ?? '',
					price: p.price ?? '',
					line: p.line ?? '',
					pose: p.pose ?? '',
					image: p.image ?? null,
					hidden: p.hidden === true,
					imgUrl: blobSrc(p.image),
					colors: (p.colors ?? []).map((c) => ({ ...c, url: blobSrc(c.image) })),
					parts: (p.components ?? []).map((c) => {
						const linked = c.productId && catalog.items.some((x) => x.id === c.productId);
						return {
							pick: linked ? c.productId : DIRECT,
							name: linked ? '' : (c.name ?? ''),
							qty: c.qty ?? 1
						};
					})
				}
			: blank();
		catSel = !f.category ? '' : catOptions.includes(f.category) ? f.category : NEW;
		errors = {};
		msg = '';
		confirmDel = false;
		dlg?.showModal();
	}

	function close() {
		dlg?.close();
	}

	function onCatChange() {
		f.category = catSel === NEW ? '' : catSel;
		if (catSel !== NEW) delete errors.category;
	}
	const clear = (k) => () => {
		if (errors[k]) delete errors[k];
	};

	// 사진 올리기: target = 'main' 또는 색 index
	function choose(t) {
		target = t;
		fileEl.click();
	}
	async function pick(e) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file || target == null) return;
		const t = target;
		msg = '';
		uploading = t;
		try {
			const r = await uploadImage(file);
			if (t === 'main') {
				f.image = r.id;
				f.imgUrl = r.url;
			} else if (f.colors[t]) {
				f.colors[t].image = r.id;
				f.colors[t].url = r.url;
			}
		} catch (err) {
			msg = err instanceof SaveError ? err.message : '사진을 올리지 못했어요.';
		} finally {
			uploading = null;
		}
	}

	function addColor() {
		if (f.colors.length >= MAX_COLORS) return;
		f.colors.push({ name: '', hex: '#626788', image: null, url: null });
	}
	function removeColor(i) {
		f.colors.splice(i, 1);
		const next = {};
		for (const [k, v] of Object.entries(errors)) if (!k.startsWith('color')) next[k] = v;
		errors = next;
	}

	async function submit(e) {
		e.preventDefault();
		errors = {};
		msg = '';
		if (!f.category.trim()) errors.category = catSel === NEW ? '새 카테고리 이름을 적어 주세요.' : '카테고리를 골라 주세요.';
		if (!f.name.trim()) errors.name = '상품 이름을 적어 주세요.';
		if (f.price !== '' && f.price != null && (Number.isNaN(Number(f.price)) || Number(f.price) < 0))
			errors.price = '가격은 0 이상의 숫자로 적어 주세요.';
		f.colors.forEach((c, i) => {
			if (!c.name.trim()) errors['color' + i] = '색 이름을 적어 주세요.';
		});
		f.parts.forEach((c, i) => {
			if (!c.pick) errors['part' + i] = '구성품을 골라 주세요.';
			else if (c.pick === DIRECT && !c.name.trim()) errors['part' + i] = '구성품 이름을 적어 주세요.';
			else if (!(Number(c.qty) >= 1)) errors['part' + i] = '수량은 1 이상으로 적어 주세요.';
		});
		if (Object.keys(errors).length) return;

		busy = true;
		try {
			const id = await saveProduct(product?.id ?? null, {
				...f,
				colors: f.colors.map(({ name, hex, image }) => ({ name, hex, image })),
				hidden: f.hidden === true,
				components: f.parts.map((c) =>
					c.pick === DIRECT
						? { productId: null, name: c.name, qty: Number(c.qty) }
						: {
								productId: c.pick,
								name: catalog.items.find((x) => x.id === c.pick)?.name ?? null,
								qty: Number(c.qty)
							}
				)
			});
			dlg?.close();
			onsaved?.(id, !product);
		} catch (err) {
			msg = err instanceof SaveError ? err.message : '저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.';
		} finally {
			busy = false;
		}
	}

	async function remove() {
		if (!product) return;
		busy = true;
		msg = '';
		try {
			await deleteProduct(product.id);
			dlg?.close();
			ondeleted?.(product.id, product.name);
		} catch (err) {
			msg = err instanceof SaveError ? err.message : '지우지 못했어요. 잠시 뒤에 다시 시도해 주세요.';
			confirmDel = false;
		} finally {
			busy = false;
		}
	}
</script>

<dialog bind:this={dlg} class="sheet" aria-labelledby="pf-title">
	{#if blocked}
		<div class="blocked">
			<span class="b-art" aria-hidden="true"><CatArt pose="cloud" /></span>
			<h2 id="pf-title">{product ? '상품 정보 수정' : '상품 추가'}은 권한이 필요해요</h2>
			<p>{blockedWhy}</p>
			<p class="muted">링크를 공유한 사람에게 <strong>참여자(Contributor)</strong> 권한을 요청해 주세요. 권한을 받은 뒤 페이지를 새로 열면 바로 쓸 수 있어요.</p>
			<button type="button" class="btn solid" onclick={close}>알겠어요</button>
		</div>
	{:else}
	<form onsubmit={submit} novalidate>
		<header>
			<h2 id="pf-title">{product ? '상품 정보 수정' : '상품 추가'}</h2>
			<button type="button" class="x" onclick={close} aria-label="닫기">✕</button>
		</header>

		<input bind:this={fileEl} type="file" accept="image/*" onchange={pick} hidden />

		<div class="scroll-body">
			<div class="body">
				<div class="side">
					<div class="preview" class:photo={f.imgUrl}>
						{#if f.imgUrl}
							<img src={f.imgUrl} alt="기본 상품 사진" />
						{:else}
							<CatArt pose={preview} />
						{/if}
						{#if uploading === 'main'}<span class="busy">올리는 중…</span>{/if}
					</div>
					{#if canUpload}
						<button type="button" class="btn sub up" onclick={() => choose('main')} disabled={uploading != null}>
							{f.imgUrl ? '기본 사진 바꾸기' : '기본 사진 올리기'}
						</button>
						{#if f.imgUrl}
							<button type="button" class="link" onclick={() => ((f.image = null), (f.imgUrl = null))}>사진 빼기</button>
						{/if}
					{:else}
						<p class="hint">사진 올리기는 공유 권한이 참여자 이상일 때 쓸 수 있어요.</p>
					{/if}
				</div>

				<div class="fields">
					<label class:bad={errors.category}>
						<span>카테고리 <em>필수</em></span>
						<select bind:value={catSel} onchange={onCatChange}>
							<option value="" disabled>카테고리를 골라 주세요</option>
							{#each catOptions as c}<option value={c}>{c}</option>{/each}
							<option value={NEW}>+ 새 카테고리 직접 입력</option>
						</select>
						{#if catSel === NEW}
							<input bind:value={f.category} oninput={clear('category')} maxlength="30" placeholder="새 카테고리 이름 (예: 굿즈)" aria-label="새 카테고리 이름" />
						{/if}
						{#if errors.category}<small>{errors.category}</small>{/if}
					</label>

					<label class:bad={errors.name}>
						<span>상품 이름 <em>필수</em></span>
						<input bind:value={f.name} oninput={clear('name')} maxlength="60" placeholder="예: 입체 안대" />
						{#if errors.name}<small>{errors.name}</small>{/if}
					</label>

					<label>
						<span>소개</span>
						<input bind:value={f.blocks} maxlength="120" placeholder="비워도 돼요" />
					</label>

					<label>
						<span>디자인 포인트</span>
						<input bind:value={f.point} maxlength="120" placeholder="비워도 돼요" />
					</label>

					<div class="row">
						<label class:bad={errors.price}>
							<span>가격 (원)</span>
							<input type="number" inputmode="numeric" min="0" step="100" bind:value={f.price} oninput={clear('price')} placeholder="비우면 가격 미정" />
							{#if errors.price}<small>{errors.price}</small>{/if}
						</label>
						<label>
							<span>그림 (사진이 없을 때)</span>
							<select bind:value={f.pose}>
								<option value="">카테고리에 맞게 자동</option>
								{#each Object.entries(POSES) as [k, v]}<option value={k}>{v}</option>{/each}
							</select>
						</label>
					</div>

					<label class="hide-opt">
						<input type="checkbox" bind:checked={f.hidden} />
						<span class="h-txt">
							<b>단품 숨기기</b>
							<small class="h-sub">메인 목록에 안 보이고 세트로만 팔아요. 편집하는 사람은 ‘단품방지’ 버튼에서 볼 수 있어요.</small>
						</span>
					</label>

					{#if f.category.trim() === '키트'}
						<label>
							<span>키트 라인</span>
							<select bind:value={f.line}>
								<option value="">정하지 않음</option>
								{#each Object.entries(lines) as [k, l]}<option value={k}>{l.name}</option>{/each}
							</select>
						</label>
					{/if}
				</div>
			</div>

			<!-- 색 옵션: 색마다 이름 · 색상 · 대표 사진 (세트·키트는 숨김) -->
			<section class="colors">
				<div class="c-head">
					<h3>색 옵션</h3>
					<span class="muted">색마다 대표 사진을 따로 둘 수 있어요. 없으면 비워 두세요.</span>
				</div>
				{#each f.colors as c, i (c)}
					<div class="c-row" class:bad={errors['color' + i]}>
						<div class="c-thumb">
							{#if c.url}
								<img src={c.url} alt="{c.name || '색'} 사진" />
							{:else}
								<span class="sw-big" style:background={c.hex}></span>
							{/if}
							{#if uploading === i}<span class="busy">…</span>{/if}
						</div>
						<input type="color" bind:value={c.hex} aria-label="{c.name || '색'} 색상 고르기" />
						<div class="c-name">
							<input bind:value={c.name} oninput={clear('color' + i)} maxlength="20" placeholder="색 이름 (예: 라벤더)" aria-label="색 이름" />
							{#if errors['color' + i]}<small>{errors['color' + i]}</small>{/if}
						</div>
						<div class="c-act">
							{#if canUpload}
								<button type="button" class="mini" onclick={() => choose(i)} disabled={uploading != null}>
									{c.url ? '사진 바꾸기' : '사진 추가'}
								</button>
								{#if c.url}
									<button type="button" class="mini" onclick={() => ((c.image = null), (c.url = null))}>사진 제거</button>
								{/if}
							{/if}
							<button type="button" class="mini del" onclick={() => removeColor(i)} aria-label="{c.name || '이'} 색 옵션 지우기">색 빼기</button>
						</div>
					</div>
				{/each}
				{#if f.colors.length < MAX_COLORS}
					<button type="button" class="btn sub add-c" onclick={addColor}>+ 색 추가</button>
				{/if}
				{#if setMode}
					<p class="set-note">세트 색을 고르면 구성품도 같은 이름의 색 사진으로 보여요. 구성품 단품에 같은 이름(예: 라벤더)의 색이 있어야 해요.</p>
				{/if}
			</section>

			<!-- 구성품: 세트 상품일 때만. 등록된 상품에서 고르거나 이름을 직접 적어요 -->
			<section class="colors parts">
				<div class="c-head">
					<h3>구성품</h3>
					<span class="muted">세트 상품이면 들어가는 물건을 넣어 주세요. 상품 정보는 단품에서 고쳐요.</span>
				</div>
				{#each f.parts as c, i (c)}
					<div class="p-row" class:bad={errors['part' + i]}>
						<span class="p-no">{i + 1}</span>
						<div class="p-main">
							<select bind:value={c.pick} onchange={() => onPartPick(i)} aria-label="구성품 {i + 1} 고르기">
								<option value="" disabled>구성품 고르기</option>
								{#each partOptions as o (o.id)}<option value={o.id}>{o.name}</option>{/each}
								<option value={DIRECT}>+ 직접 입력 (따로 팔지 않는 물건)</option>
							</select>
							{#if c.pick === DIRECT}
								<input bind:value={c.name} oninput={clear('part' + i)} maxlength="40" placeholder="예: 보관 케이스" aria-label="구성품 {i + 1} 이름" />
							{/if}
							{#if errors['part' + i]}<small>{errors['part' + i]}</small>{/if}
						</div>
						<label class="qty">
							<span>수량</span>
							<input type="number" min="1" max="99" inputmode="numeric" bind:value={c.qty} oninput={clear('part' + i)} aria-label="구성품 {i + 1} 수량" />
						</label>
						<div class="p-act">
							<button type="button" class="mini" onclick={() => movePart(i, -1)} disabled={i === 0} aria-label="구성품 {i + 1} 위로">↑</button>
							<button type="button" class="mini" onclick={() => movePart(i, 1)} disabled={i === f.parts.length - 1} aria-label="구성품 {i + 1} 아래로">↓</button>
							<button type="button" class="mini del" onclick={() => removePart(i)}>빼기</button>
						</div>
					</div>
				{/each}
				{#if f.parts.length < MAX_PARTS}
					<button type="button" class="btn sub add-c" onclick={addPart}>+ 구성품 추가</button>
				{/if}
			</section>
		</div>

		{#if msg}<p class="msg" role="alert">{msg}</p>{/if}

		<footer>
			{#if product}
				{#if confirmDel}
					<div class="confirm" role="alert">
						<span>‘{product.name}’을(를) 지울까요? 되돌릴 수 없어요.</span>
						<button type="button" class="btn danger" onclick={remove} disabled={busy}>네, 지울게요</button>
						<button type="button" class="btn sub" onclick={() => (confirmDel = false)}>아니요</button>
					</div>
				{:else}
					<button type="button" class="del-btn" onclick={() => (confirmDel = true)} disabled={busy}>상품 삭제</button>
				{/if}
			{/if}
			{#if !confirmDel}
				<span class="grow"></span>
				<button type="button" class="btn sub" onclick={close}>취소</button>
				<button type="submit" class="btn solid" disabled={busy || uploading != null}>{busy ? '저장하는 중…' : '저장하기'}</button>
			{/if}
		</footer>
	</form>
	{/if}
</dialog>

<style>
	.sheet {
		width: min(720px, calc(100% - 24px));
		max-height: calc(100% - 24px);
		padding: 0;
		border: 0;
		border-radius: 24px;
		background: var(--bg);
		color: var(--ink);
		box-shadow: 0 24px 60px rgba(30, 32, 48, 0.3);
		overflow: hidden;
	}
	.sheet[open] {
		display: flex;
	}
	.blocked {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 10px;
		padding: 28px 28px 26px;
		width: 100%;
	}
	.b-art {
		width: 120px;
	}
	.blocked h2 {
		font-size: 24px;
	}
	.blocked p {
		margin: 0;
		max-width: 30em;
	}
	.blocked strong {
		font-weight: 400;
		color: var(--ink);
		text-decoration: underline;
	}
	.blocked .btn {
		margin-top: 8px;
	}
	.sheet::backdrop {
		background: rgba(47, 49, 66, 0.55);
	}
	form {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-height: calc(100vh - 24px);
	}
	.scroll-body {
		overflow-y: auto;
		flex: 1;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px 8px;
	}
	h2 {
		font-size: 26px;
	}
	.x {
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: 50%;
		background: var(--lav-soft);
		color: var(--ink);
		font-size: 16px;
		cursor: pointer;
	}
	.body {
		display: grid;
		grid-template-columns: 150px minmax(0, 1fr);
		gap: 20px;
		padding: 12px 24px;
	}
	.side {
		display: grid;
		gap: 8px;
		align-content: start;
		justify-items: center;
	}
	.preview {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		background: var(--card);
		border-radius: 18px;
		padding: 12px;
		box-shadow: var(--shadow);
		overflow: hidden;
	}
	.preview.photo {
		padding: 0;
	}
	.preview img,
	.c-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.busy {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: rgba(249, 243, 240, 0.8);
		color: var(--deep);
		font-size: 14px;
	}
	.up {
		width: 100%;
		min-height: 40px;
		font-size: 14px;
		padding: 0 10px;
	}
	.link {
		border: 0;
		background: none;
		color: var(--ink-soft);
		font: 14px var(--sans);
		text-decoration: underline;
		cursor: pointer;
		min-height: 32px;
	}
	.hint {
		margin: 0;
		font-size: 13px;
		color: var(--ink-soft);
		text-align: center;
	}
	.fields {
		display: grid;
		gap: 14px;
	}
	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}
	label {
		display: grid;
		gap: 6px;
	}
	label span {
		font-size: 14px;
		color: var(--ink-soft);
	}
	em {
		font-style: normal;
		font-size: 12px;
		margin-left: 4px;
		padding: 1px 7px;
		border-radius: 999px;
		background: var(--brand);
		color: var(--on-brand);
	}
	input,
	select {
		font: 16px var(--sans);
		min-height: 46px;
		padding: 0 14px;
		border-radius: 14px;
		border: 1.5px solid var(--line);
		background: var(--card);
		color: var(--ink);
	}
	input:focus,
	select:focus {
		outline: none;
		border-color: var(--brand);
	}
	.bad input,
	.bad select {
		border-color: #b4566e;
	}
	small,
	.msg {
		color: #b4566e;
		font-size: 13px;
	}
	:global(:root[data-mode='dark']) small,
	:global(:root[data-mode='dark']) .msg {
		color: #f0a8ba;
	}

	.colors {
		margin: 6px 24px 4px;
		padding: 16px 0 6px;
		border-top: 1px solid var(--line);
	}
	.c-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 12px;
		margin-bottom: 12px;
	}
	.c-head h3 {
		font-size: 20px;
	}
	.c-head .muted {
		font-size: 13px;
	}
	.c-row {
		display: grid;
		grid-template-columns: 56px 46px minmax(0, 1fr) auto;
		gap: 10px;
		align-items: center;
		padding: 8px;
		margin-bottom: 8px;
		border-radius: 16px;
		background: var(--card);
	}
	.c-thumb {
		position: relative;
		width: 56px;
		height: 56px;
		border-radius: 12px;
		overflow: hidden;
		background: var(--lav-soft);
		display: grid;
		place-items: center;
	}
	.sw-big {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.6);
	}
	input[type='color'] {
		width: 46px;
		height: 46px;
		padding: 4px;
		cursor: pointer;
	}
	.c-name {
		display: grid;
		gap: 4px;
	}
	.c-act {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		justify-content: flex-end;
	}
	.mini {
		min-height: 36px;
		padding: 0 12px;
		border-radius: 999px;
		border: 0;
		background: var(--lav-soft);
		color: var(--ink);
		font: 14px var(--sans);
		cursor: pointer;
		white-space: nowrap;
	}
	.mini.del {
		background: transparent;
		color: var(--ink-soft);
		text-decoration: underline;
	}
	.hide-opt {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 12px 14px;
		border-radius: 14px;
		background: var(--card);
		border: 1.5px solid var(--line);
		cursor: pointer;
	}
	.hide-opt input {
		width: 22px;
		height: 22px;
		min-height: 0;
		margin: 2px 0 0;
		padding: 0;
		accent-color: var(--midnight);
		flex: none;
	}
	.h-txt {
		display: grid;
		gap: 2px;
	}
	.h-txt b {
		font-weight: 400;
		color: var(--ink);
		font-size: 15px;
	}
	.h-sub {
		color: var(--ink-soft) !important;
		font-size: 13px;
	}
	.set-note {
		margin: 10px 0 0;
		padding: 12px 16px;
		border-radius: 14px;
		background: var(--lav-soft);
		font-size: 14px;
	}
	.p-row {
		display: grid;
		grid-template-columns: 28px minmax(0, 1fr) 84px auto;
		gap: 10px;
		align-items: center;
		padding: 8px 10px;
		margin-bottom: 8px;
		border-radius: 16px;
		background: var(--card);
	}
	.p-no {
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--lav-soft);
		font-size: 13px;
	}
	.p-main {
		display: grid;
		gap: 6px;
	}
	.p-color {
		display: grid;
		grid-template-columns: 22px minmax(0, 1fr);
		align-items: center;
		gap: 8px;
	}
	.p-sw {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px var(--line);
	}
	.p-color select {
		min-height: 40px;
		font-size: 15px;
	}
	.qty {
		gap: 2px;
	}
	.qty span {
		font-size: 12px;
	}
	.qty input {
		min-height: 40px;
		padding: 0 10px;
		width: 100%;
	}
	.p-act {
		display: flex;
		gap: 4px;
	}
	.p-act .mini {
		padding: 0 10px;
	}
	.mini:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.add-c {
		min-height: 40px;
		font-size: 15px;
	}

	.msg {
		margin: 8px 24px 0;
		font-size: 14px;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		padding: 14px 24px 20px;
		border-top: 1px solid var(--line);
	}
	.grow {
		flex: 1;
	}
	.del-btn {
		border: 0;
		background: none;
		color: #b4566e;
		font: 15px var(--sans);
		text-decoration: underline;
		cursor: pointer;
		min-height: 44px;
	}
	:global(:root[data-mode='dark']) .del-btn {
		color: #f0a8ba;
	}
	.confirm {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		width: 100%;
	}
	.confirm span {
		flex: 1 1 100%;
		font-size: 15px;
	}
	.btn.danger {
		background: #a8475f;
		color: #fff;
	}
	@media (max-width: 600px) {
		.body {
			grid-template-columns: 1fr;
		}
		.side {
			width: 160px;
			justify-self: center;
		}
		.row {
			grid-template-columns: 1fr;
		}
		.c-row {
			grid-template-columns: 56px 46px minmax(0, 1fr);
		}
		.c-act {
			grid-column: 1 / -1;
			justify-content: flex-start;
		}
		.hide-opt {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 12px 14px;
		border-radius: 14px;
		background: var(--card);
		border: 1.5px solid var(--line);
		cursor: pointer;
	}
	.hide-opt input {
		width: 22px;
		height: 22px;
		min-height: 0;
		margin: 2px 0 0;
		padding: 0;
		accent-color: var(--midnight);
		flex: none;
	}
	.h-txt {
		display: grid;
		gap: 2px;
	}
	.h-txt b {
		font-weight: 400;
		color: var(--ink);
		font-size: 15px;
	}
	.h-sub {
		color: var(--ink-soft) !important;
		font-size: 13px;
	}
	.set-note {
		margin: 10px 0 0;
		padding: 12px 16px;
		border-radius: 14px;
		background: var(--lav-soft);
		font-size: 14px;
	}
	.p-row {
			grid-template-columns: 28px minmax(0, 1fr) 72px;
		}
		.p-act {
			grid-column: 2 / -1;
		}
	}
</style>
