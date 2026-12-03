// GA4 이벤트를 GTM dataLayer로 보내요.
// GTM에서 "맞춤 이벤트" 트리거(이벤트 이름) + GA4 이벤트 태그로 받아요.
// 전자상거래 이벤트는 ecommerce 객체를 함께 보내요 (GA4 태그에서 "전자상거래 데이터 전송" 켜기).
import { isSet } from './products.js';

export function track(event, params = {}) {
	if (typeof window === 'undefined') return;
	try {
		window.dataLayer = window.dataLayer || [];
		// 이전 이벤트의 ecommerce 값이 섞이지 않게 비워요 (GA4 권장)
		if (params.ecommerce) window.dataLayer.push({ ecommerce: null });
		window.dataLayer.push({ event, ...params });
	} catch {}
}

// 상품 → GA4 item
export function gaItem(p, extra = {}) {
	if (!p) return null;
	const it = {
		item_id: p.id,
		item_name: p.name,
		item_category: p.category,
		item_category2: isSet(p) ? '세트' : '단품',
		...extra
	};
	if (p.price != null) it.price = p.price;
	return it;
}

export const ecommerce = (items, value) => {
	const list = items.filter(Boolean);
	const v = value ?? list.reduce((s, it) => s + (it.price ?? 0) * (it.quantity ?? 1), 0);
	return { currency: 'KRW', value: v, items: list };
};
