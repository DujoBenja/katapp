-- katapp database schema for Supabase (PostgreSQL).
--
-- Run once on a fresh project: Supabase dashboard -> SQL Editor -> New query,
-- paste this file, Run.

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
-- One level of nesting: a subcategory points at its parent through parent_id.
-- "on delete restrict" means a category that still has subcategories cannot be
-- deleted; the admin UI turns that error (23503) into a readable message.
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_id uuid references categories(id) on delete restrict,
  image_url text,
  created_at timestamptz default now()
);

-- A name must be unique among its siblings, not across the whole table.
-- A plain unique index treats NULLs as distinct, which would allow two
-- top-level categories with the same name, so "no parent" is mapped to a
-- fixed uuid first.
create unique index categories_parent_name_uniq
  on categories (coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), name);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
-- Deleting a category keeps its products and leaves them uncategorised.
-- featured_at records when a product was starred: featured products are listed
-- first, most recently starred first.
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  category_id uuid references categories(id) on delete set null,
  image_url text,
  is_featured boolean not null default false,
  featured_at timestamptz,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security: anyone can read, only signed-in users can write
-- ---------------------------------------------------------------------------
-- These policies trust every signed-in user, so public sign-ups must be turned
-- off in the Supabase dashboard (see README, "Create the admin user").
alter table categories enable row level security;
alter table products  enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "auth write categories" on categories for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "public read products" on products for select using (true);
create policy "auth write products" on products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------------
-- Storage bucket for product and category images (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);

create policy "public read images" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "auth upload images" on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');
create policy "auth update images" on storage.objects for update
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
create policy "auth delete images" on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
