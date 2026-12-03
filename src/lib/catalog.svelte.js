// 상품 목록 저장소
// - Claude 아티팩트 안: 공유 데이터베이스(claude.use("db"))
// - 그 밖(Vercel 등): Supabase
// - 둘 다 안 되면 products.js의 기본 목록
import { seedProducts, POSES } from './products.js';
import { supaDb, supaAssets, supaImage, startAuth } from './supa.svelte.js';

// 최근 등록순: order(등록 시각)가 큰 것부터. 수정해도 order는 그대로라 순서가 바뀌지 않아요.
const byRecent = (a, b) => (b.order ?? 0) - (a.order ?? 0);

export const catalog = $state({
	items: [...seedProducts].sort(byRecent),
	source: 'local', // 'local' | 'db'
	status: 'idle', // idle | loading | ready | slow | error
	canWrite: false,
	note: '',
	backend: 'none' // 'claude' | 'supabase' | 'none'
});

const inClaude = () => typeof window !== 'undefined' && typeof window.claude?.use === 'function';

let db = null;
let started = false;

// 사진 id: Claude 저장소 id, 또는 Supabase 파일 이름(abc.jpg)
const okId = (v) => (typeof v === 'string' && /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,127}$/.test(v) && !v.includes('..') ? v : null);
const okHex = (v) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : '#626788');
export const MAX_COLORS = 12;
export const MAX_PARTS = 20;

// 구성품: [{ productId, name, qty }] — 등록된 상품을 고르면 productId, 직접 적으면 productId=null
const okPid = (v) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(v) ? v : null);
function normParts(v, selfId = null) {
	if (!Array.isArray(v)) return [];
	return v
		.slice(0, MAX_PARTS)
		.map((c) => {
			const qty = Math.round(Number(c?.qty));
			const productId = okPid(c?.productId);
			return {
				productId,
				name: str(c?.name, 40),
				qty: Number.isFinite(qty) && qty >= 1 ? Math.min(qty, 99) : 1
			};
		})
		.filter((c) => (c.productId || c.name) && (!selfId || c.productId !== selfId));
}

// 색 옵션: [{ name, hex, image }] — 이름 필수, 사진은 null 허용
function normColors(v) {
	if (!Array.isArray(v)) return [];
	return v
		.slice(0, MAX_COLORS)
		.map((c) => ({ name: str(c?.name, 20), hex: okHex(c?.hex), image: okId(c?.image) }))
		.filter((c) => c.name);
}

const str = (v, max = 120) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

// DB에서 온 값은 믿지 않고 모양을 맞춰요
function normalize(id, d = {}) {
	return {
		id,
		category: str(d.category, 30) ?? '기타',
		name: str(d.name, 60) ?? '이름 없는 상품',
		blocks: str(d.blocks),
		point: str(d.point),
		pose: typeof d.pose === 'string' && POSES[d.pose] ? d.pose : null,
		line: d.line === 'gift' || d.line === 'premium' ? d.line : null,
		price: typeof d.price === 'number' && Number.isFinite(d.price) && d.price >= 0 ? Math.round(d.price) : null,
		image: okId(d.image),
		colors: normColors(d.colors),
		components: normParts(d.components, id),
		// 단품 숨기기: 메인 목록에 안 보이고 세트로만 팔아요
		hidden: d.hidden === true,
		order: typeof d.order === 'number' ? d.order : 0
	};
}

// 업로드한 사진은 id만 저장하고 /_blob/<id> 로 보여줘요
export const blobSrc = (id) => (!id ? null : catalog.backend === 'supabase' ? supaImage(id) : '/_blob/' + id);
export const imageSrc = (p) => blobSrc(p?.image);

let assetsP = null;
export function getAssets() {
	if (catalog.backend === 'supabase') return Promise.resolve(catalog.canWrite ? supaAssets : null);
	const use = window.claude?.use;
	if (typeof use !== 'function') return Promise.resolve(null);
	assetsP ??= use('assets').catch(() => null);
	return assetsP;
}

// 큰 사진은 긴 변 1600px로 줄여서 올려요
async function shrink(file) {
	if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
	try {
		const bmp = await createImageBitmap(file);
		const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
		if (k === 1 && file.size < 1.5e6) return file;
		const c = document.createElement('canvas');
		c.width = Math.round(bmp.width * k);
		c.height = Math.round(bmp.height * k);
		c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
		const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
		return blob && blob.size < file.size ? blob : file;
	} catch {
		return file;
	}
}

export async function uploadImage(file) {
	if (!file || !file.type.startsWith('image/')) throw new SaveError('이미지 파일만 올릴 수 있어요.');
	if (file.size > 20 * 1024 * 1024) throw new SaveError('사진은 20MB까지 올릴 수 있어요.');
	const assets = await getAssets();
	if (!assets) throw new SaveError('사진 올리기 권한이 없어요. 공유 권한이 참여자 이상인지 확인해 주세요.');
	try {
		const res = await assets.upload(await shrink(file));
		return { id: res.id, url: res.url };
	} catch (e) {
		if (e?.code === 'quota_exceeded') throw new SaveError('사진 저장 공간이 가득 찼어요.');
		throw new SaveError('사진을 올리지 못했어요. 잠시 뒤에 다시 시도해 주세요.');
	}
}

export async function startCatalog() {
	if (started) return;
	started = true;
	if (!inClaude()) return startSupabase();
	const use = window.claude.use;
	catalog.backend = 'claude';

	let d = null,
		u = null;
	try {
		[d, u] = await Promise.all([use('db'), use('user')]);
	} catch {
		return;
	}
	if (!d) return;
	db = d;
	catalog.status = 'loading';

	let w = null;
	try {
		w = await u?.can?.('data.write');
	} catch {
		w = null;
	}
	// null = 플랫폼이 알려주지 않음 → 버튼은 보여주고, 저장이 거절되면 그때 막아요
	catalog.canWrite = w !== false;
	listen();
}

function startSupabase() {
	db = supaDb;
	catalog.backend = 'supabase';
	catalog.status = 'loading';
	catalog.canWrite = false; // 관리자로 로그인하면 열려요
	startAuth((isAdmin) => (catalog.canWrite = isAdmin));
	listen();
}

function listen() {
	const timer = setTimeout(() => {
		if (catalog.status === 'loading') {
			catalog.status = 'slow';
			catalog.note = '공유 상품 데이터를 아직 불러오지 못했어요. 기본 목록을 보여드리고 있어요.';
		}
	}, 10000);
	watchShared();
	db.collection('products')
		.orderBy('order', 'desc')
		.onSnapshot(
			(snap) => {
				if (!snap.metadata.fromCache) {
					clearTimeout(timer);
					catalog.status = 'ready';
					catalog.note = '';
				}
				// 캐시로 온 빈 목록에는 바꾸지 않아요 (깜빡임 방지)
				if (snap.metadata.fromCache && snap.empty) return;
				catalog.items = snap.docs.map((doc) => normalize(doc.id, doc.data())).sort(byRecent);
				catalog.source = 'db';
			},
			() => {
				clearTimeout(timer);
				catalog.status = 'error';
				catalog.note = '공유 상품 데이터를 불러오지 못했어요. 기본 목록을 보여드리고 있어요.';
			}
		);
}

// 공유용 인증번호 4자리: shared/code 문서 하나. 없으면 0000
export const shared = $state({ code: '0000', ready: false });
const okCode = (v) => (typeof v === 'string' && /^\d{4}$/.test(v) ? v : null);

function watchShared() {
	db.collection('shared').onSnapshot(
		(snap) => {
			const doc = snap.docs.find((x) => x.id === 'code');
			shared.code = okCode(doc?.data()?.value) ?? '0000';
			shared.ready = true;
		},
		() => {}
	);
}

export async function saveCode(value) {
	if (!/^\d{4}$/.test(value)) throw new SaveError('숫자 4자리로 적어 주세요.');
	if (!db) throw new SaveError('지금은 저장할 수 없어요. 관리자로 로그인해 주세요.');
	try {
		await db.collection('shared').doc('code').set({ value, updatedAt: new Date().toISOString() });
		shared.code = value;
	} catch (e) {
		throw writeError(e);
	}
}

export class SaveError extends Error {}

// 상품 저장 (id가 없으면 새로 추가). 필수: category, name
export async function saveProduct(id, fields) {
	if (!db) throw new SaveError('지금은 저장할 수 없어요. 관리자로 로그인해 주세요.');
	const category = str(fields.category, 30);
	const name = str(fields.name, 60);
	if (!category || !name) throw new SaveError('카테고리와 상품 이름은 꼭 적어 주세요.');

	const current = id ? catalog.items.find((p) => p.id === id) : null;
	const body = {
		category,
		name,
		blocks: str(fields.blocks),
		point: str(fields.point),
		pose: fields.pose && POSES[fields.pose] ? fields.pose : null,
		line: fields.line === 'gift' || fields.line === 'premium' ? fields.line : null,
		image: okId(fields.image),
		colors: normColors(fields.colors),
		components: normParts(fields.components, id),
		hidden: fields.hidden === true,
		price: fields.price === '' || fields.price == null ? null : Math.max(0, Math.round(Number(fields.price))),
		order: current?.order ?? Date.now(),
		updatedAt: new Date().toISOString()
	};
	if (body.price != null && !Number.isFinite(body.price)) body.price = null;

	const ref = id ? db.collection('products').doc(id) : db.collection('products').doc();
	try {
		await ref.set(body);
	} catch (e) {
		throw writeError(e);
	}
	return ref.id;
}

function writeError(e) {
	{
		const code = e?.code;
		if (code === 'invalid_argument') {
			catalog.canWrite = false;
			return new SaveError(
				catalog.backend === 'supabase'
					? '권한이 없어요. 관리자 계정으로 로그인해 주세요.'
					: '권한이 없어요. 링크 공유 권한이 "보기"라면 저장하거나 지울 수 없어요.'
			);
		}
		if (code === 'quota_exceeded') return new SaveError('저장 공간이 가득 찼어요. 상품을 정리한 뒤 다시 시도해 주세요.');
		if (code === 'resource_exhausted') return new SaveError('잠깐 너무 많이 저장했어요. 조금 뒤에 다시 시도해 주세요.');
		return new SaveError('저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.');
	}
}

// 상품 삭제 (올린 사진 파일은 저장소에 남아요)
export async function deleteProduct(id) {
	if (!db) throw new SaveError('지금은 지울 수 없어요. 관리자로 로그인해 주세요.');
	try {
		await db.collection('products').doc(id).delete();
	} catch (e) {
		throw writeError(e);
	}
}
