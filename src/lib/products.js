// JAME 상품 데이터 — 브랜드 전략 자료(2조) 06 패키지 · 구성품 기준
// 공유 데이터베이스(상품 추가/수정)가 켜진 곳에서는 DB의 products 컬렉션이 우선이고,
// 이 목록은 DB를 쓸 수 없을 때(다른 곳에 배포 등)와 처음 DB를 채울 때 쓰여요.
// 필수: category, name / 나머지는 null 허용
// 라벨 원칙: "숙면 효과" 같은 효능 표현은 근거·규제 확인 전엔 쓰지 않기

// 카테고리는 글자 그대로 저장해요. 아래는 기본 순서와 이름표 규칙이에요.
export const KNOWN_CATEGORIES = ['키트', '빛 막기', '소리 막기', '낯섦 줄이기', '짐 정리', '기타'];

export const lines = {
	gift: { name: '기본·선물', pkg: '리본 박스 + 소프트 파우치', target: '선물, 첫 구매' },
	premium: { name: '트래블 프리미엄', pkg: '남색 하드 파우치', target: '잦은 여행·출장' }
};

export const POSES = {
	moon: '달 위 잠잠',
	mask: '안대',
	cloud: '이불 덮은 잠잠',
	case: '캐리어 속 잠잠',
	gift: '선물 박스',
	ear: '귀마개 케이스',
	clip: '커튼 클립',
	sticker: '스티커 시트',
	pillow: '베개 커버',
	mist: '미스트',
	patch: '향기 패치',
	pouch: '파우치',
	home: '집 앞 잠잠',
	face: '잠든 얼굴'
};

const DEFAULT_POSE = { 키트: 'case', '빛 막기': 'mask', '소리 막기': 'ear', '낯섦 줄이기': 'cloud', '짐 정리': 'pouch', 기타: 'moon' };

// 기본 목록 (2026-12-03 공유 DB 기준, 사진 제외). DB가 없는 곳(Vercel 등)에서 보여요.
export const seedProducts = [
	{"id": "3ewklssqaajmt1ata2r7", "category": "낯섦 줄이기", "name": "달잠향 한 잔 더", "blocks": "익숙한 향을 한 잔 더", "point": null, "pose": null, "line": null, "price": null, "image": null, "colors": [{"name": "다마스크 로즈", "hex": "#b762a7", "image": null}, {"name": "라벤더", "hex": "#aa94e6", "image": null}], "components": [], "hidden": false, "order": 1796191869028},
	{"id": "clip", "category": "빛 막기", "name": "JAME 커튼 클립", "blocks": "커튼 틈새 빛을 막아요", "point": "고양이 얼굴 클립", "pose": "clip", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false, "order": 5},
	{"id": "ear", "category": "소리 막기", "name": "JAME 귀마개 + 케이스", "blocks": "고양이 귀 케이스에 쏙", "point": "고양이 귀 케이스", "pose": "ear", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false, "order": 4},
	{"id": "kit-gift", "category": "키트", "name": "JAME 선물 박스 키트", "blocks": "선물, 첫 구매에 딱", "point": "리본 박스 + 소프트 파우치", "pose": "gift", "line": "gift", "price": 47900, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [{"productId": "mask", "name": "JAME 입체 안대", "qty": 1}, {"productId": "ear", "name": "JAME 귀마개 + 케이스", "qty": 1}, {"productId": "clip", "name": "JAME 커튼 클립", "qty": 1}, {"productId": "sticker", "name": "JAME 불빛 차단 스티커", "qty": 1}, {"productId": "pillow", "name": "JAME 면 베개 커버", "qty": 1}, {"productId": "mist", "name": "JAME 필로우 미스트", "qty": 1}, {"productId": "patch", "name": "JAME 달잠 향낭", "qty": 1}, {"productId": "pouch", "name": "JAME 파우치", "qty": 1}], "hidden": false, "order": 1},
	{"id": "kit-premium", "category": "키트", "name": "JAME 트래블 프리미엄 키트", "blocks": "여행·출장이 잦다면", "point": "남색 하드 파우치", "pose": "case", "line": "premium", "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [{"productId": "mask", "name": "JAME 입체 안대", "qty": 1}, {"productId": "ear", "name": "JAME 귀마개 + 케이스", "qty": 1}, {"productId": "clip", "name": "JAME 커튼 클립", "qty": 1}, {"productId": "sticker", "name": "JAME 불빛 차단 스티커", "qty": 1}, {"productId": "pillow", "name": "JAME 면 베개 커버", "qty": 1}, {"productId": "mist", "name": "JAME 필로우 미스트", "qty": 1}, {"productId": "patch", "name": "JAME 달잠 향낭", "qty": 1}, {"productId": "pouch", "name": "JAME 파우치", "qty": 1}, {"productId": "sneqc7fi2az4tmauknkj", "name": "JAME 잠빛 무드등", "qty": 1}], "hidden": false, "order": 2},
	{"id": "mask", "category": "빛 막기", "name": "JAME 입체 안대", "blocks": "눈에 드는 빛을 가려요", "point": "감은 눈 + 달 자수", "pose": "mask", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false, "order": 3},
	{"id": "mist", "category": "낯섦 줄이기", "name": "JAME 필로우 미스트", "blocks": "베개에 익숙한 향을", "point": "구름", "pose": "mist", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false, "order": 8},
	{"id": "patch", "category": "낯섦 줄이기", "name": "JAME 달잠 향낭", "blocks": "머리맡에 두는 달·별 향낭", "point": "달·별 모양", "pose": "patch", "line": null, "price": 14900, "image": null, "colors": [], "components": [{"productId": "patch-lavender", "name": "JAME 달잠 향낭 라벤더", "qty": 1}, {"productId": "patch-rose", "name": "JAME 달잠 향낭 로즈", "qty": 1}], "hidden": false, "order": 9},
	{"id": "patch-lavender", "category": "낯섦 줄이기", "name": "JAME 달잠 향낭 라벤더", "blocks": "라벤더 향 낱개", "point": "달·별 모양", "pose": "patch", "line": null, "price": null, "image": null, "colors": [], "components": [], "hidden": true, "order": 1796190900000},
	{"id": "patch-rose", "category": "낯섦 줄이기", "name": "JAME 달잠 향낭 로즈", "blocks": "로즈 향 낱개", "point": "달·별 모양", "pose": "patch", "line": null, "price": null, "image": null, "colors": [], "components": [], "hidden": true, "order": 1796190900001},
	{"id": "pillow", "category": "낯섦 줄이기", "name": "JAME 면 베개 커버", "blocks": "낯선 베개도 내 베개처럼", "point": "Cloud & Cat 패턴", "pose": "pillow", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false, "order": 7},
	{"id": "pouch", "category": "짐 정리", "name": "JAME 파우치", "blocks": "잠자리 물건을 한데 쏙", "point": "달 지퍼 고리", "pose": "pouch", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false, "order": 10},
	{"id": "sneqc7fi2az4tmauknkj", "category": "낯섦 줄이기", "name": "JAME 잠빛 무드등", "blocks": "낯선 방을 은은하게", "point": null, "pose": null, "line": null, "price": 49000, "image": null, "colors": [], "components": [], "hidden": false, "order": 1795768013247},
	{"id": "sticker", "category": "빛 막기", "name": "JAME 불빛 차단 스티커", "blocks": "기기 불빛을 가려요", "point": "고양이 모양 시트", "pose": "sticker", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false, "order": 6},
];

// 사용 루틴: 빛 막기 → 베개 커버 + 미스트 → 귀마개·안대
export const routine = [
	{ step: '빛 막기', text: '커튼 틈은 클립으로, 기기 불빛은 스티커로 가려요.', poses: ['clip', 'sticker'] },
	{ step: '내 베개처럼', text: '면 베개 커버를 씌우고 미스트를 칙칙 뿌려요.', poses: ['pillow', 'mist'] },
	{ step: '잠잠 모드', text: '귀마개를 끼고 안대를 쓰면 준비 끝이에요.', poses: ['ear', 'mask'] }
];

export const faqs = [
	{ q: '언제 출시되나요?', a: '지금 열심히 준비하고 있어요. 출시 소식은 이곳에서 가장 먼저 알려드릴게요.' },
	{ q: '선물 포장이 되나요?', a: '기본·선물 라인은 리본 박스에 소프트 파우치를 담아 보내드려요.' },
	{ q: '구성품만 따로 살 수 있나요?', a: '안대, 귀마개, 미스트처럼 구성품도 하나씩 준비하고 있어요.' },
	{ q: '두 라인은 뭐가 달라요?', a: '선물이나 첫 구매라면 기본·선물 라인, 여행과 출장이 잦다면 단단한 하드 파우치의 트래블 프리미엄 라인을 추천해요.' }
];

export const isKit = (p) => p.category === '키트';
// 세트(키트 포함): 구성품이 있거나 카테고리가 키트
export const isSet = (p) => p.category === '키트' || (p.components?.length ?? 0) > 0;

// 세트 상품의 구성품을 화면용으로 풀어요 (연결된 상품이 지워졌으면 저장된 이름으로)
// 구성품 색은 세트에서 고른 색으로 통일해요: 같은 이름의 색이 단품에 있으면 그 색 사진, 없으면 기본
export const partsOf = (p, items, colorName = null) =>
	(p.components ?? []).map((c) => {
		const linked = c.productId ? items.find((x) => x.id === c.productId) : null;
		const colorObj = linked && colorName ? (linked.colors ?? []).find((k) => k.name === colorName) ?? null : null;
		return { ...c, linked, colorObj, label: linked?.name ?? c.name ?? '이름 없는 구성품' };
	});
export const kitItems = (items) => items.filter((p) => p.category !== '키트' && p.category !== '기타' && !p.hidden);
// 이 상품을 구성품으로 가진 세트들
export const setsContaining = (p, items) => items.filter((x) => x.components?.some((c) => c.productId === p.id));
export const poseOf = (p) => (p.pose && POSES[p.pose] ? p.pose : DEFAULT_POSE[p.category] ?? 'face');
// 카드·상세에 붙는 이름표
export const blocksLabel = () => '소개';
export const formatPrice = (p) => (p == null ? '가격 미정' : `${p.toLocaleString('ko-KR')}원`);

// 화면에 보일 카테고리 순서: 기본 순서 + 새로 생긴 카테고리
export const categoriesOf = (items) => {
	const seen = [...new Set(items.map((p) => p.category))];
	return [...KNOWN_CATEGORIES.filter((c) => seen.includes(c)), ...seen.filter((c) => !KNOWN_CATEGORIES.includes(c))];
};
