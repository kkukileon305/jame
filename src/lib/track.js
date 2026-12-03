// GA4 이벤트를 gtag로 바로 보내요 (측정 ID는 src/app.html의 gtag.js 설정).
// 전자상거래 값(items, value, currency)은 GA4 형식 그대로 함께 보내요.
import { isSet } from './products.js';

export const GA_ID = 'G-M2SQLWTZLT';

export function track(event, params = {}) {
	if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
	try {
		const { ecommerce: ec, ...rest } = params;
		window.gtag('event', event, { ...rest, ...(ec ?? {}) });
	} catch {}
}

// 해시 주소(#/funding)를 페이지 경로(/funding)로 바꿔 페이지뷰를 보내요
export function trackPage(path, title) {
	if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
	try {
		window.gtag('event', 'page_view', {
			page_location: location.origin + path,
			page_path: path,
			page_title: title || document.title
		});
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
