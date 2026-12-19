-- Neamet Women's Boutique - Supabase setup
-- Run this in Supabase SQL Editor (Project > SQL Editor > New query)

-- 1) Extensions (for gen_random_uuid)
create extension if not exists pgcrypto;

-- 2) Tables
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_fa text not null default '',
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_fa text not null default '',
  slug text not null unique,
  description_en text not null default '',
  description_fa text not null default '',
  price numeric(12,2) not null default 0,
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  stock int not null default 0,
  featured boolean not null default false,
  is_new boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id text primary key default 'main',
  shop_name_en text not null default 'Neamet',
  shop_name_fa text not null default 'نعمت',
  tagline_en text not null default 'Elegant fashion for every woman',
  tagline_fa text not null default 'مد شیک برای هر بانوی',
  description_en text not null default '',
  description_fa text not null default '',
  whatsapp_number text not null default '+93700000000',
  phone text not null default '',
  email text not null default '',
  address_en text not null default '',
  address_fa text not null default '',
  instagram text not null default '',
  currency text not null default 'AFN',
  hero_image text not null default '',
  logo_url text not null default ''
);

-- Admin users table: any user_id listed here is treated as an admin by the app/policies
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3) Enable Row Level Security
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;
alter table public.admin_users enable row level security;

-- 4) Helper: check if current user is admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users au where au.user_id = auth.uid()
  );
$$;

-- 5) Policies

-- Categories: public read, admin write
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories
  for select using (true);

drop policy if exists "Admin insert categories" on public.categories;
create policy "Admin insert categories" on public.categories
  for insert with check (public.is_admin());

drop policy if exists "Admin update categories" on public.categories;
create policy "Admin update categories" on public.categories
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete categories" on public.categories;
create policy "Admin delete categories" on public.categories
  for delete using (public.is_admin());

-- Products: public can read published products, admins can read all and write
drop policy if exists "Public read published products" on public.products;
create policy "Public read published products" on public.products
  for select using (published = true or public.is_admin());

drop policy if exists "Admin insert products" on public.products;
create policy "Admin insert products" on public.products
  for insert with check (public.is_admin());

drop policy if exists "Admin update products" on public.products;
create policy "Admin update products" on public.products
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete products" on public.products;
create policy "Admin delete products" on public.products
  for delete using (public.is_admin());

-- Settings: public read, admin write
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings" on public.settings
  for select using (true);

drop policy if exists "Admin insert settings" on public.settings;
create policy "Admin insert settings" on public.settings
  for insert with check (public.is_admin());

drop policy if exists "Admin update settings" on public.settings;
create policy "Admin update settings" on public.settings
  for update using (public.is_admin()) with check (public.is_admin());

-- Admin users: a logged-in user can read their own admin row (used by the app to confirm admin)
drop policy if exists "Read own admin row" on public.admin_users;
create policy "Read own admin row" on public.admin_users
  for select using (auth.uid() = user_id);

-- 6) Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Storage policies
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "Admin upload product images" on storage.objects;
create policy "Admin upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admin update product images" on storage.objects;
create policy "Admin update product images" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admin delete product images" on storage.objects;
create policy "Admin delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());

-- 7) Seed default settings row
insert into public.settings (id, shop_name_en, shop_name_fa, tagline_en, tagline_fa, description_en, description_fa, whatsapp_number, phone, email, address_en, address_fa, instagram, currency, hero_image)
values (
  'main',
  'Neamet',
  'نعمت',
  'Elegant fashion for every woman',
  'مد شیک برای هر بانوی',
  'A women''s clothing boutique offering elegant, modest, and modern pieces.',
  'بوتیک لباس زنانه با لباس‌های شیک، باحیا و مدرن.',
  '+93700000000',
  '+93 70 000 0000',
  'hello@neametboutique.com',
  'Kabul, Afghanistan',
  'کابل، افغانستان',
  'https://instagram.com/',
  'AFN',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1600&auto=format&fit=crop'
)
on conflict (id) do nothing;

-- 8) Seed default categories
insert into public.categories (name_en, name_fa, slug, sort_order) values
  ('Dresses', 'لباس‌ها', 'dresses', 1),
  ('Shirts', 'پیراهن‌ها', 'shirts', 2),
  ('Trousers', 'شلوارها', 'trousers', 3),
  ('Skirts', 'دامن‌ها', 'skirts', 4),
  ('Hijabs', 'حجاب‌ها', 'hijabs', 5),
  ('Jackets', 'ژاکت‌ها', 'jackets', 6),
  ('Accessories', 'لوازم جانبی', 'accessories', 7),
  ('New Arrivals', 'تازه رسیده‌ها', 'new-arrivals', 0)
on conflict (slug) do nothing;

-- 9) IMPORTANT: After creating your admin user in Authentication > Users,
-- run this (replace the UUID with the real user id from Authentication > Users):
-- insert into public.admin_users (user_id) values ('YOUR-USER-UUID-HERE');
