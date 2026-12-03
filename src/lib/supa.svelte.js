// Supabase 연결 (Vercel 등 Claude 밖에서 열 때 사용)
// 상품·인증번호 DB, 사진 저장소, 관리자 로그인.
// publishable(anon) 키는 공개돼도 괜찮아요. 쓰기 권한은 DB 보안 규칙(RLS)이 관리자만 허용해요.
import { createClient } from '@supabase/supabase-js';

export const SUPA_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ckolaiemwawyagblddag.supabase.co';
const SUPA_KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_dEPU8KzJN73eG1oHscEYpA_0t26876P';
export const BUCKET = 'product-images';

let client = null;
export function supa() {
	client ??= createClient(SUPA_URL, SUPA_KEY, {
		auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
	});
	return client;
}

export const supaImage = (id) => `${SUPA_URL}/storage/v1/object/public/${BUCKET}/${id}`;

// 로그인 상태
export const auth = $state({ ready: false, email: null, isAdmin: false });

async function refreshAdmin() {
	const { data } = await supa().auth.getSession();
	auth.email = data.session?.user?.email ?? null;
	if (!auth.email) {
		auth.isAdmin = false;
	} else {
		const { data: ok } = await supa().rpc('is_admin');
		auth.isAdmin = ok === true;
	}
	auth.ready = true;
}

export function startAuth(onChange) {
	refreshAdmin().then(() => onChange?.(auth.isAdmin));
	const { data } = supa().auth.onAuthStateChange(() => {
		// 콜백 안에서 바로 Supabase를 부르면 막힐 수 있어서 한 박자 뒤에
		setTimeout(() => refreshAdmin().then(() => onChange?.(auth.isAdmin)), 0);
	});
	return () => data.subscription.unsubscribe();
}

const KO = {
	'Invalid login credentials': '이메일 또는 비밀번호가 맞지 않아요.',
	'Email not confirmed': '메일함에서 가입 확인 링크를 먼저 눌러 주세요.',
	'User already registered': '이미 가입한 이메일이에요. 로그인해 주세요.'
};
const koMsg = (e) => KO[e?.message] ?? (/password/i.test(e?.message ?? '') ? '비밀번호는 6자 이상으로 적어 주세요.' : '잠시 뒤에 다시 시도해 주세요.');

export async function signIn(email, password) {
	const { error } = await supa().auth.signInWithPassword({ email, password });
	if (error) throw new Error(koMsg(error));
}
export async function signUp(email, password) {
	const { data, error } = await supa().auth.signUp({
		email,
		password,
		options: { emailRedirectTo: location.origin + location.pathname }
	});
	if (error) throw new Error(koMsg(error));
	return { needsConfirm: !data.session };
}
export async function signOut() {
	await supa().auth.signOut();
}

// --- claude.use('db') 와 같은 모양으로 감싸요 (catalog.svelte.js 코드를 그대로 쓰려고) ---
const newId = () => {
	const a = crypto.getRandomValues(new Uint8Array(15));
	return Array.from(a, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
};
const deny = (error) =>
	error?.code === '42501' || /row-level security|permission/i.test(error?.message ?? '')
		? { code: 'invalid_argument' }
		: { code: 'unknown', message: error?.message };

function table(name) {
	const coll = {
		orderBy: () => coll,
		onSnapshot(next, onErr) {
			let alive = true;
			const load = async () => {
				const { data, error } = await supa().from(name).select('id,data,order').order('order', { ascending: false });
				if (!alive) return;
				if (error) return onErr?.(error);
				const docs = data.map((r) => ({ id: r.id, exists: true, data: () => ({ ...r.data, order: r.order }) }));
				next({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } });
			};
			load();
			const ch = supa()
				.channel('rt-' + name)
				.on('postgres_changes', { event: '*', schema: 'public', table: name }, load)
				.subscribe();
			// 실시간이 막혀 있어도 30초마다 새로 읽어요
			const t = setInterval(load, 30000);
			return () => {
				alive = false;
				clearInterval(t);
				supa().removeChannel(ch);
			};
		},
		doc(id) {
			const docId = id || newId();
			return {
				id: docId,
				async set(body) {
					const { order, ...rest } = body;
					const { error } = await supa()
						.from(name)
						.upsert({ id: docId, data: rest, order: order ?? Date.now(), updated_at: new Date().toISOString() });
					if (error) throw deny(error);
				},
				async delete() {
					const { error } = await supa().from(name).delete().eq('id', docId);
					if (error) throw deny(error);
				}
			};
		}
	};
	return coll;
}

export const supaDb = { collection: (name) => table(name) };

export const supaAssets = {
	async upload(blob) {
		const id = 'img' + newId();
		const { error } = await supa().storage.from(BUCKET).upload(id, blob, { contentType: blob.type, upsert: false });
		if (error) throw deny(error);
		return { id, url: supaImage(id) };
	}
};
