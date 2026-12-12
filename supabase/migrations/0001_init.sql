-- Aapnu Aanganu core schema
create extension if not exists pgcrypto;

create table admin_profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','staff'))
);

create table site_settings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb
);

create table content_blocks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  slug text not null unique,
  title_en text, title_gu text,
  body_en text, body_gu text,
  updated_at timestamptz not null default now()
);

create table gallery_images (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cloudinary_public_id text not null unique,
  url text not null,
  width int, height int,
  alt_en text, alt_gu text,
  category text not null check (category in ('food','space','farm','events','hero')),
  sort_order int not null default 0,
  is_published boolean not null default true,
  is_featured boolean not null default false
);
create index gallery_images_category_sort on gallery_images(category, sort_order);

create table menu_categories (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name_en text not null, name_gu text,
  sort_order int not null default 0
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category_id uuid references menu_categories(id) on delete set null,
  name_en text not null, name_gu text,
  description_en text, description_gu text,
  price numeric,
  image_public_id text,
  is_veg boolean not null default true,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  sort_order int not null default 0
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null, text text not null,
  rating int check (rating between 1 and 5),
  is_published boolean not null default false
);

create table visitors (
  id uuid primary key default gen_random_uuid(),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  first_referrer text,
  first_utm_source text, first_utm_medium text, first_utm_campaign text,
  country text, region text, city text,
  device_type text, os text, browser text, language text,
  total_sessions int not null default 0,
  total_pageviews int not null default 0,
  is_returning boolean not null default false,
  ip_hash text
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid references visitors(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds int not null default 0,
  landing_page text, exit_page text, referrer text,
  utm_source text, utm_medium text, utm_campaign text,
  pageviews int not null default 0,
  events_count int not null default 0,
  converted boolean not null default false
);
create index sessions_visitor on sessions(visitor_id);

create table analytics_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id uuid references sessions(id) on delete cascade,
  visitor_id uuid references visitors(id) on delete cascade,
  event_type text not null,
  page_path text,
  section_id text,
  element_id text,
  metadata jsonb not null default '{}'::jsonb
);
create index analytics_events_created on analytics_events(created_at);
create index analytics_events_type on analytics_events(event_type);
create index analytics_events_session on analytics_events(session_id);
create index analytics_events_path on analytics_events(page_path);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null unique,
  name text not null,
  phone text not null,
  email text,
  event_date date not null,
  time_slot text not null check (time_slot in ('lunch','evening','dinner')),
  guests int not null check (guests >= 1),
  occasion text not null check (occasion in ('family','corporate','birthday','friends','other')),
  seating_pref text not null check (seating_pref in ('open-air','indoor','no-preference')),
  menu_pref text,
  notes text,
  status text not null default 'new' check (status in ('new','contacted','confirmed','cancelled','completed')),
  admin_notes text,
  source text,
  visitor_id uuid references visitors(id) on delete set null,
  session_id uuid references sessions(id) on delete set null,
  whatsapp_opened boolean not null default false
);
create index bookings_status_date on bookings(status, event_date);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null, phone text not null, message text not null,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  visitor_id uuid references visitors(id) on delete set null
);

-- RLS
alter table admin_profiles enable row level security;
alter table site_settings enable row level security;
alter table content_blocks enable row level security;
alter table gallery_images enable row level security;
alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table testimonials enable row level security;
alter table visitors enable row level security;
alter table sessions enable row level security;
alter table analytics_events enable row level security;
alter table bookings enable row level security;
alter table enquiries enable row level security;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where user_id = auth.uid());
$$;

-- Public read: only published/available content
create policy "public read published gallery" on gallery_images for select using (is_published);
create policy "public read categories" on menu_categories for select using (true);
create policy "public read available items" on menu_items for select using (is_available);
create policy "public read published testimonials" on testimonials for select using (is_published);
create policy "public read content" on content_blocks for select using (true);
create policy "public read site settings" on site_settings for select using (key in ('phones','address','timings','social','whatsapp','map_embed','hero','seo'));

-- Admin: full access for admin_profiles members
create policy "admin manage profiles" on admin_profiles for all using (is_admin()) with check (is_admin());
create policy "admin manage settings" on site_settings for all using (is_admin()) with check (is_admin());
create policy "admin manage content" on content_blocks for all using (is_admin()) with check (is_admin());
create policy "admin manage gallery" on gallery_images for all using (is_admin()) with check (is_admin());
create policy "admin manage categories" on menu_categories for all using (is_admin()) with check (is_admin());
create policy "admin manage items" on menu_items for all using (is_admin()) with check (is_admin());
create policy "admin manage testimonials" on testimonials for all using (is_admin()) with check (is_admin());
create policy "admin read visitors" on visitors for select using (is_admin());
create policy "admin read sessions" on sessions for select using (is_admin());
create policy "admin read events" on analytics_events for select using (is_admin());
create policy "admin manage bookings" on bookings for all using (is_admin()) with check (is_admin());
create policy "admin manage enquiries" on enquiries for all using (is_admin()) with check (is_admin());
-- No anon insert policies: writes go through server routes using the service role.

-- Dashboard aggregation views (admin-only via security_invoker)
create or replace view daily_visitors with (security_invoker = true) as
  select date_trunc('day', started_at)::date as day,
         count(distinct visitor_id) as visitors,
         count(*) as sessions
  from sessions group by 1;

create or replace view traffic_sources with (security_invoker = true) as
  select coalesce(utm_source, referrer, 'direct') as source, count(*) as sessions
  from sessions group by 1;

create or replace view top_pages with (security_invoker = true) as
  select page_path, count(*) as views
  from analytics_events where event_type = 'page_view' group by page_path;

create or replace view booking_funnel with (security_invoker = true) as
  select
    count(*) filter (where event_type = 'cta_click') as cta_clicks,
    count(*) filter (where event_type = 'booking_started') as form_started,
    count(*) filter (where event_type = 'booking_submitted') as submitted,
    count(*) filter (where event_type = 'whatsapp_redirect') as whatsapp_opened
  from analytics_events;

create or replace view realtime_active_visitors with (security_invoker = true) as
  select count(distinct visitor_id) as active_visitors
  from analytics_events where created_at > now() - interval '5 minutes';
