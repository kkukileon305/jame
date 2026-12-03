-- JAME 쇼핑몰 Supabase 설정
-- Supabase 대시보드 → SQL Editor → New query 에 전체를 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 괜찮아요 (이미 있는 건 건너뛰어요).

-- ① 관리자 이메일: 아래 'you@example.com'을 내 이메일로 바꿔 주세요 (여러 명이면 줄 추가)
create table if not exists public.admins (email text primary key);
insert into public.admins (email) values
  ('you@example.com')
on conflict do nothing;

-- ② 테이블: 상품, 공유 값(인증번호). 내용은 data(jsonb)에 통째로 담아요
create table if not exists public.products (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  "order" bigint not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.shared (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  "order" bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- ③ 관리자 확인 함수 (로그인한 이메일이 admins에 있으면 true)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $fn$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$fn$;
grant execute on function public.is_admin() to anon, authenticated;

-- ④ 보안 규칙(RLS): 누구나 읽기, 관리자만 쓰기
alter table public.admins enable row level security;   -- 정책 없음 = API로 못 읽고 못 씀
alter table public.products enable row level security;
alter table public.shared enable row level security;

drop policy if exists "products read" on public.products;
drop policy if exists "products admin write" on public.products;
create policy "products read" on public.products for select using (true);
create policy "products admin write" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "shared read" on public.shared;
drop policy if exists "shared admin write" on public.shared;
create policy "shared read" on public.shared for select using (true);
create policy "shared admin write" on public.shared for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ⑤ 실시간 반영 (다른 사람이 고치면 바로 보이게)
do $rt$ begin
  begin alter publication supabase_realtime add table public.products; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.shared; exception when duplicate_object then null; end;
end $rt$;

-- ⑥ 사진 저장소(버킷): 공개 읽기, 관리자만 올리기·지우기. 장당 5MB, 이미지 파일만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images read" on storage.objects;
drop policy if exists "product images admin insert" on storage.objects;
drop policy if exists "product images admin update" on storage.objects;
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "product images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ⑦ 지금 상품 데이터 (2026-12-03 Claude 버전 기준, 사진은 관리자 화면에서 다시 올려 주세요)
insert into public.products (id, data, "order") values
  ('3ewklssqaajmt1ata2r7', '{"category": "낯섦 줄이기", "name": "달잠향 한 잔 더", "blocks": "익숙한 향을 한 잔 더", "point": null, "pose": null, "line": null, "price": null, "image": null, "colors": [{"name": "다마스크 로즈", "hex": "#b762a7", "image": null}, {"name": "라벤더", "hex": "#aa94e6", "image": null}], "components": [], "hidden": false}'::jsonb, 1796191869028),
  ('clip', '{"category": "빛 막기", "name": "JAME 커튼 클립", "blocks": "커튼 틈새 빛을 막아요", "point": "고양이 얼굴 클립", "pose": "clip", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false}'::jsonb, 5),
  ('ear', '{"category": "소리 막기", "name": "JAME 귀마개 + 케이스", "blocks": "고양이 귀 케이스에 쏙", "point": "고양이 귀 케이스", "pose": "ear", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false}'::jsonb, 4),
  ('kit-gift', '{"category": "키트", "name": "JAME 선물 박스 키트", "blocks": "선물, 첫 구매에 딱", "point": "리본 박스 + 소프트 파우치", "pose": "gift", "line": "gift", "price": 47900, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [{"productId": "mask", "name": "JAME 입체 안대", "qty": 1}, {"productId": "ear", "name": "JAME 귀마개 + 케이스", "qty": 1}, {"productId": "clip", "name": "JAME 커튼 클립", "qty": 1}, {"productId": "sticker", "name": "JAME 불빛 차단 스티커", "qty": 1}, {"productId": "pillow", "name": "JAME 면 베개 커버", "qty": 1}, {"productId": "mist", "name": "JAME 필로우 미스트", "qty": 1}, {"productId": "patch", "name": "JAME 달잠 향낭", "qty": 1}, {"productId": "pouch", "name": "JAME 파우치", "qty": 1}], "hidden": false}'::jsonb, 1),
  ('kit-premium', '{"category": "키트", "name": "JAME 트래블 프리미엄 키트", "blocks": "여행·출장이 잦다면", "point": "남색 하드 파우치", "pose": "case", "line": "premium", "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [{"productId": "mask", "name": "JAME 입체 안대", "qty": 1}, {"productId": "ear", "name": "JAME 귀마개 + 케이스", "qty": 1}, {"productId": "clip", "name": "JAME 커튼 클립", "qty": 1}, {"productId": "sticker", "name": "JAME 불빛 차단 스티커", "qty": 1}, {"productId": "pillow", "name": "JAME 면 베개 커버", "qty": 1}, {"productId": "mist", "name": "JAME 필로우 미스트", "qty": 1}, {"productId": "patch", "name": "JAME 달잠 향낭", "qty": 1}, {"productId": "pouch", "name": "JAME 파우치", "qty": 1}, {"productId": "sneqc7fi2az4tmauknkj", "name": "JAME 잠빛 무드등", "qty": 1}], "hidden": false}'::jsonb, 2),
  ('mask', '{"category": "빛 막기", "name": "JAME 입체 안대", "blocks": "눈에 드는 빛을 가려요", "point": "감은 눈 + 달 자수", "pose": "mask", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false}'::jsonb, 3),
  ('mist', '{"category": "낯섦 줄이기", "name": "JAME 필로우 미스트", "blocks": "베개에 익숙한 향을", "point": "구름", "pose": "mist", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false}'::jsonb, 8),
  ('patch', '{"category": "낯섦 줄이기", "name": "JAME 달잠 향낭", "blocks": "머리맡에 두는 달·별 향낭", "point": "달·별 모양", "pose": "patch", "line": null, "price": 14900, "image": null, "colors": [], "components": [{"productId": "patch-lavender", "name": "JAME 달잠 향낭 라벤더", "qty": 1}, {"productId": "patch-rose", "name": "JAME 달잠 향낭 로즈", "qty": 1}], "hidden": false}'::jsonb, 9),
  ('patch-lavender', '{"category": "낯섦 줄이기", "name": "JAME 달잠 향낭 라벤더", "blocks": "라벤더 향 낱개", "point": "달·별 모양", "pose": "patch", "line": null, "price": null, "image": null, "colors": [], "components": [], "hidden": true}'::jsonb, 1796190900000),
  ('patch-rose', '{"category": "낯섦 줄이기", "name": "JAME 달잠 향낭 로즈", "blocks": "로즈 향 낱개", "point": "달·별 모양", "pose": "patch", "line": null, "price": null, "image": null, "colors": [], "components": [], "hidden": true}'::jsonb, 1796190900001),
  ('pillow', '{"category": "낯섦 줄이기", "name": "JAME 면 베개 커버", "blocks": "낯선 베개도 내 베개처럼", "point": "Cloud & Cat 패턴", "pose": "pillow", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false}'::jsonb, 7),
  ('pouch', '{"category": "짐 정리", "name": "JAME 파우치", "blocks": "잠자리 물건을 한데 쏙", "point": "달 지퍼 고리", "pose": "pouch", "line": null, "price": null, "image": null, "colors": [{"name": "네이비", "hex": "#2336b3", "image": null}, {"name": "라벤더", "hex": "#c69ddd", "image": null}], "components": [], "hidden": false}'::jsonb, 10),
  ('sneqc7fi2az4tmauknkj', '{"category": "낯섦 줄이기", "name": "JAME 잠빛 무드등", "blocks": "낯선 방을 은은하게", "point": null, "pose": null, "line": null, "price": 49000, "image": null, "colors": [], "components": [], "hidden": false}'::jsonb, 1795768013247),
  ('sticker', '{"category": "빛 막기", "name": "JAME 불빛 차단 스티커", "blocks": "기기 불빛을 가려요", "point": "고양이 모양 시트", "pose": "sticker", "line": null, "price": null, "image": null, "colors": [{"name": "라벤더", "hex": "#c69ddd", "image": null}, {"name": "네이비", "hex": "#2336b3", "image": null}], "components": [], "hidden": false}'::jsonb, 6)
on conflict (id) do nothing;

insert into public.shared (id, data, "order") values ('code', '{"value":"3514"}'::jsonb, 0)
on conflict (id) do nothing;
