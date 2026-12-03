<script>
	// 사진 내보내기 (Claude 버전 전용): 상품에 쓰인 사진을 zip 하나로 받아요.
	// zip 안: 사진 파일들 + images.sql (Supabase 상품과 사진을 다시 연결하는 SQL)
	import { catalog, blobSrc } from '$lib/catalog.svelte.js';

	let busy = $state(false);
	let msg = $state('');
	let progress = $state('');

	// 상품별로 쓰인 사진 모으기
	let refs = $derived.by(() => {
		const out = [];
		for (const p of catalog.items) {
			if (p.image) out.push({ pid: p.id, kind: 'main', id: p.image, label: p.name });
			for (const c of p.colors ?? []) if (c.image) out.push({ pid: p.id, kind: 'color', color: c.name, id: c.image, label: `${p.name} · ${c.name}` });
		}
		return out;
	});
	let uniq = $derived([...new Set(refs.map((r) => r.id))]);

	// --- 아주 작은 zip 만들기 (압축 없이 담기) ---
	const CRC = (() => {
		const t = new Uint32Array(256);
		for (let n = 0; n < 256; n++) {
			let c = n;
			for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
			t[n] = c >>> 0;
		}
		return t;
	})();
	const crc32 = (u8) => {
		let c = 0xffffffff;
		for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
		return (c ^ 0xffffffff) >>> 0;
	};
	function zip(files) {
		const enc = new TextEncoder();
		const parts = [];
		const central = [];
		let offset = 0;
		for (const f of files) {
			const name = enc.encode(f.name);
			const crc = crc32(f.data);
			const h = new DataView(new ArrayBuffer(30));
			h.setUint32(0, 0x04034b50, true);
			h.setUint16(4, 20, true);
			h.setUint16(6, 0x0800, true); // UTF-8 이름
			h.setUint32(14, crc, true);
			h.setUint32(18, f.data.length, true);
			h.setUint32(22, f.data.length, true);
			h.setUint16(26, name.length, true);
			parts.push(new Uint8Array(h.buffer), name, f.data);
			const c = new DataView(new ArrayBuffer(46));
			c.setUint32(0, 0x02014b50, true);
			c.setUint16(4, 20, true);
			c.setUint16(6, 20, true);
			c.setUint16(8, 0x0800, true);
			c.setUint32(16, crc, true);
			c.setUint32(20, f.data.length, true);
			c.setUint32(24, f.data.length, true);
			c.setUint16(28, name.length, true);
			c.setUint32(42, offset, true);
			central.push(new Uint8Array(c.buffer), name);
			offset += 30 + name.length + f.data.length;
		}
		const size = central.reduce((s, x) => s + x.length, 0);
		const e = new DataView(new ArrayBuffer(22));
		e.setUint32(0, 0x06054b50, true);
		e.setUint16(8, files.length, true);
		e.setUint16(10, files.length, true);
		e.setUint32(12, size, true);
		e.setUint32(16, offset, true);
		return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
	}

	const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
	const q = (s) => "'" + String(s).replaceAll("'", "''") + "'";

	function buildSql(names) {
		// names: 원래 id → 파일 이름
		const lines = [
			'-- JAME 사진 다시 연결 (Supabase SQL Editor에서 실행)',
			'-- 먼저 Storage > product-images 버킷에 zip 안의 사진 파일을 모두 올려 주세요.',
			''
		];
		const byProduct = new Map();
		for (const r of refs) {
			if (!byProduct.has(r.pid)) byProduct.set(r.pid, { main: null, colors: [] });
			const e = byProduct.get(r.pid);
			if (r.kind === 'main') e.main = names[r.id];
			else e.colors.push([r.color, names[r.id]]);
		}
		for (const [pid, e] of byProduct) {
			if (e.main) lines.push(`update public.products set data = jsonb_set(data, '{image}', to_jsonb(${q(e.main)}::text)) where id = ${q(pid)};`);
			if (e.colors.length) {
				const cases = e.colors.map(([n, f]) => `when ${q(n)} then jsonb_set(c, '{image}', to_jsonb(${q(f)}::text))`).join(' ');
				lines.push(
					`update public.products set data = jsonb_set(data, '{colors}', (select coalesce(jsonb_agg(case c->>'name' ${cases} else c end order by o), '[]'::jsonb) from jsonb_array_elements(data->'colors') with ordinality as t(c, o))) where id = ${q(pid)} and jsonb_typeof(data->'colors') = 'array';`
				);
			}
		}
		return lines.join('\n') + '\n';
	}

	async function run() {
		msg = '';
		busy = true;
		try {
			const downloads = await window.claude?.use?.('downloads');
			if (!downloads) throw new Error('이 화면에서는 파일을 내려받을 수 없어요.');
			const files = [];
			const names = {};
			let i = 0;
			for (const id of uniq) {
				progress = `사진 가져오는 중 ${++i} / ${uniq.length}`;
				const res = await fetch(blobSrc(id));
				if (!res.ok) continue;
				const type = (res.headers.get('content-type') || '').split(';')[0];
				const name = `${id}.${EXT[type] ?? 'jpg'}`;
				names[id] = name;
				files.push({ name, data: new Uint8Array(await res.arrayBuffer()) });
			}
			files.push({ name: 'images.sql', data: new TextEncoder().encode(buildSql(names)) });
			progress = 'zip 만드는 중…';
			await downloads.save({ filename: 'jame-images.zip', data: zip(files) });
			msg = `사진 ${files.length - 1}장과 images.sql을 받았어요.`;
		} catch (e) {
			msg = e?.code === 'declined' ? '내려받기를 취소했어요.' : e?.message || '내려받지 못했어요.';
		} finally {
			busy = false;
			progress = '';
		}
	}
</script>

<svelte:head><title>사진 내보내기 · JAME</title></svelte:head>

<section class="wrap ex">
	<h1>사진 내보내기</h1>
	<p>상품에 쓰인 사진을 zip 하나로 받아요. Supabase(Vercel 버전)로 옮길 때 써요.</p>

	{#if catalog.backend !== 'claude'}
		<p class="note">이 기능은 Claude 링크 버전에서만 동작해요.</p>
	{:else if catalog.status !== 'ready'}
		<p class="note">상품을 불러오는 중이에요…</p>
	{:else}
		<p class="count"><strong>{uniq.length}</strong>장 (상품 대표 사진 + 색별 사진, 중복 연결 {refs.length}곳)</p>
		<button type="button" class="btn solid" onclick={run} disabled={busy || !uniq.length}>
			{busy ? progress || '준비 중…' : 'zip으로 받기'}
		</button>
		{#if msg}<p class="msg" role="status">{msg}</p>{/if}

		<ol class="how">
			<li>zip을 풀어요.</li>
			<li>Supabase → Storage → <b>product-images</b> 버킷에 사진 파일을 모두 끌어다 올려요 (images.sql은 빼고).</li>
			<li>SQL Editor에서 <b>images.sql</b> 내용을 붙여 넣고 Run.</li>
		</ol>

		<ul class="list">
			{#each refs as r}
				<li><img src={blobSrc(r.id)} alt="" loading="lazy" /><span>{r.label}{r.kind === 'main' ? ' · 대표' : ''}</span></li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.ex {
		padding-top: 40px;
		padding-bottom: 60px;
		max-width: 760px;
	}
	h1 {
		font-size: 36px;
		margin: 0 0 8px;
	}
	.count strong {
		font-family: var(--display);
		font-size: 24px;
		color: var(--title);
	}
	.btn {
		min-height: 52px;
		padding: 0 28px;
		font-size: 17px;
	}
	.msg,
	.note {
		padding: 12px 14px;
		border-radius: 14px;
		background: var(--lav-soft);
	}
	.how {
		margin: 24px 0;
		padding-left: 1.3em;
		display: grid;
		gap: 6px;
	}
	.list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 10px;
	}
	.list li {
		display: grid;
		gap: 4px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.list img {
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: 12px;
		background: var(--lav-soft);
	}
</style>
