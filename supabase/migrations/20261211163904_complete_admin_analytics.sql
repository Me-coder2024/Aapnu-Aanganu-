-- Owner authorization, atomic request protection and private aggregation.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create or replace function private.is_owner() returns boolean language sql stable security definer set search_path='' as $$ select auth.uid() is not null and exists(select 1 from public.admin_profiles where user_id=auth.uid() and role='owner') $$;
revoke all on function private.is_owner() from public;
grant execute on function private.is_owner() to authenticated;
drop policy if exists "admin manage profiles" on public.admin_profiles;
create policy "admin read own profile" on public.admin_profiles for select to authenticated using(user_id=(select auth.uid()) or private.is_owner());
create policy "owner manage profiles" on public.admin_profiles for all to authenticated using(private.is_owner()) with check(private.is_owner());
-- Existing helper reveals only membership and requires a valid user identity.
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select auth.uid() is not null and exists(select 1 from public.admin_profiles where user_id=auth.uid()) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon,authenticated,service_role;
create table if not exists public.request_limits(key text primary key, window_start timestamptz not null, count int not null);
alter table public.request_limits enable row level security;
revoke all on public.request_limits from anon,authenticated;
grant all on public.request_limits to service_role;
create or replace function public.consume_rate_limit(p_key text,p_limit int,p_seconds int) returns boolean language plpgsql security invoker set search_path='' as $$
declare n int;begin
 insert into public.request_limits(key,window_start,count) values(p_key,now(),1)
 on conflict(key) do update set count=case when public.request_limits.window_start<now()-make_interval(secs=>p_seconds) then 1 else public.request_limits.count+1 end,window_start=case when public.request_limits.window_start<now()-make_interval(secs=>p_seconds) then now() else public.request_limits.window_start end returning count into n;
 return n<=p_limit;end $$;
revoke all on function public.consume_rate_limit(text,int,int) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,int,int) to service_role;
alter table public.bookings add column if not exists ip_hash text;
create index if not exists bookings_ip_created on public.bookings(ip_hash,created_at);
create index if not exists events_visitor_created on public.analytics_events(visitor_id,created_at);
create index if not exists sessions_started on public.sessions(started_at);
create or replace function public.ingest_analytics(p_visitor uuid,p_session uuid,p_events jsonb,p_info jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare e jsonb; new_session boolean; page_count int;begin
 select count(*) into page_count from jsonb_array_elements(p_events) x where x->>'event_type'='page_view';
 insert into public.visitors(id,first_referrer,first_utm_source,first_utm_medium,first_utm_campaign,country,region,city,device_type,os,browser,language,ip_hash,total_pageviews)
 values(p_visitor,nullif(p_info->>'referrer',''),p_info#>>'{utm,source}',p_info#>>'{utm,medium}',p_info#>>'{utm,campaign}',p_info->>'country',p_info->>'region',p_info->>'city',p_info->>'device_type',p_info->>'os',p_info->>'browser',p_info->>'language',p_info->>'ip_hash',page_count)
 on conflict(id) do update set last_seen=now(),total_pageviews=public.visitors.total_pageviews+page_count;
 -- Reject a session cookie belonging to another visitor.
 if exists(select 1 from public.sessions where id=p_session and visitor_id<>p_visitor) then raise exception 'Invalid session';end if;
 insert into public.sessions(id,visitor_id,landing_page,exit_page,referrer,utm_source,utm_medium,utm_campaign,pageviews,events_count,ended_at)
 values(p_session,p_visitor,p_events->0->>'page_path',p_events->-1->>'page_path',nullif(p_info->>'referrer',''),p_info#>>'{utm,source}',p_info#>>'{utm,medium}',p_info#>>'{utm,campaign}',page_count,jsonb_array_length(p_events),now()) on conflict(id) do nothing;
 new_session=found;
 if new_session then update public.visitors set total_sessions=total_sessions+1,is_returning=(total_sessions>=1) where id=p_visitor;
 else update public.sessions set pageviews=pageviews+page_count,events_count=events_count+jsonb_array_length(p_events),ended_at=now(),duration_seconds=greatest(0,extract(epoch from now()-started_at)::int),exit_page=p_events->-1->>'page_path' where id=p_session;end if;
 for e in select * from jsonb_array_elements(p_events) loop
 insert into public.analytics_events(session_id,visitor_id,event_type,page_path,section_id,element_id,metadata) values(p_session,p_visitor,e->>'event_type',e->>'page_path',e#>>'{metadata,section_id}',e#>>'{metadata,element_id}',coalesce(e->'metadata','{}'));
 if e->>'event_type' in ('booking_submitted','enquiry_submitted') then update public.sessions set converted=true where id=p_session;end if;
 end loop;
end $$;
revoke all on function public.ingest_analytics(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.ingest_analytics(uuid,uuid,jsonb,jsonb) to service_role;
create or replace function public.analytics_report(p_from timestamptz,p_to timestamptz) returns jsonb language sql stable security invoker set search_path='' as $$
with s as(select * from public.sessions where started_at>=p_from and started_at<p_to),e as(select * from public.analytics_events where created_at>=p_from and created_at<p_to),v as(select distinct v.* from public.visitors v join s on s.visitor_id=v.id),prev as(select * from public.sessions where started_at>=p_from-(p_to-p_from) and started_at<p_from)
select jsonb_build_object(
'overview',(select jsonb_build_object('visitors',count(distinct visitor_id),'sessions',count(*),'pageviews',coalesce(sum(pageviews),0),'avg_duration',coalesce(round(avg(duration_seconds)),0),'bounce_rate',coalesce(round(100.0*count(*) filter(where pageviews<=1)/nullif(count(*),0),1),0),'conversion_rate',coalesce(round(100.0*count(*) filter(where converted)/nullif(count(*),0),1),0)) from s),
'previous',(select jsonb_build_object('visitors',count(distinct visitor_id),'sessions',count(*),'pageviews',coalesce(sum(pageviews),0)) from prev),
'returning',(select count(*) from v where is_returning),
'daily',coalesce((select jsonb_agg(t order by "day") from(select (started_at at time zone 'Asia/Kolkata')::date as "day",count(distinct visitor_id) visitors,count(*) sessions from s group by 1)t),'[]'),
'pages',coalesce((select jsonb_agg(t) from(select page_path,count(*) filter(where event_type='page_view') views,round(avg((metadata->>'time_on_page')::numeric) filter(where event_type='page_exit'),1) avg_time,count(*) filter(where event_type='page_exit') exits from e group by 1 order by views desc limit 30)t),'[]'),
'entries',coalesce((select jsonb_agg(t) from(select landing_page,count(*) sessions from s group by 1 order by 2 desc limit 20)t),'[]'),
'sections',coalesce((select jsonb_agg(t) from(select section_id,count(*) views,round(avg((metadata->>'dwell_seconds')::numeric),1) avg_dwell from e where event_type='section_view' group by 1 order by 2 desc)t),'[]'),
'scroll',coalesce((select jsonb_agg(t) from(select metadata->>'depth' depth,count(distinct session_id) sessions from e where event_type='scroll_depth' group by 1 order by 1)t),'[]'),
'funnel',jsonb_build_object('cta', (select count(distinct session_id) from e where event_type='cta_click'),'started',(select count(distinct session_id) from e where event_type='booking_started'),'submitted',(select count(distinct session_id) from e where event_type='booking_submitted'),'whatsapp',(select count(distinct session_id) from e where event_type='whatsapp_redirect')),
'contact',coalesce((select jsonb_agg(t) from(select event_type,count(*) events from e where event_type in('click_call','click_whatsapp','click_directions','enquiry_submitted','booking_submitted') group by 1)t),'[]'),
'sources',coalesce((select jsonb_agg(t) from(select coalesce(utm_source,referrer,'direct') source,utm_medium medium,utm_campaign campaign,count(*) sessions from s group by 1,2,3 order by 4 desc limit 30)t),'[]'),
'audience',coalesce((select jsonb_agg(t) from(select device_type,os,browser,language,country,city,count(*) visitors from v group by 1,2,3,4,5,6 order by 7 desc limit 50)t),'[]'),
'heatmap',coalesce((select jsonb_agg(t) from(select extract(dow from started_at at time zone 'Asia/Kolkata') as "day",extract(hour from started_at at time zone 'Asia/Kolkata') as "hour",count(*) sessions from s group by 1,2)t),'[]'),
'contacts',coalesce((select jsonb_agg(t) from(select s.id session_id,s.visitor_id,s.landing_page,s.pageviews,coalesce(s.utm_source,s.referrer,'direct') source,min(e.created_at) contacted_at,round(extract(epoch from min(e.created_at)-s.started_at)) time_to_convert from s join e on e.session_id=s.id where e.event_type in('click_call','click_whatsapp','booking_submitted','enquiry_submitted') group by s.id,s.visitor_id,s.landing_page,s.pageviews,s.utm_source,s.referrer,s.started_at order by contacted_at desc limit 50)t),'[]'),
'active',(select count(distinct visitor_id) from public.analytics_events where created_at>now()-interval '5 minutes'),
'live',coalesce((select jsonb_agg(t) from(select event_type,page_path,created_at,session_id from public.analytics_events where created_at>now()-interval '5 minutes' order by created_at desc limit 20)t),'[]')
) $$;
revoke all on function public.analytics_report(timestamptz,timestamptz) from public,anon;
grant execute on function public.analytics_report(timestamptz,timestamptz) to authenticated,service_role;
create or replace view public.section_engagement with(security_invoker=true) as select section_id,count(*) views from public.analytics_events where event_type='section_view' group by section_id;
create or replace view public.device_breakdown with(security_invoker=true) as select device_type,count(*) visitors from public.visitors group by device_type;
create or replace view public.geo_breakdown with(security_invoker=true) as select country,city,count(*) visitors from public.visitors group by country,city;
create or replace view public.hourly_heatmap with(security_invoker=true) as select extract(dow from started_at at time zone 'Asia/Kolkata') as "day",extract(hour from started_at at time zone 'Asia/Kolkata') as "hour",count(*) sessions from public.sessions group by 1,2;
grant select on public.admin_profiles,public.bookings,public.enquiries,public.gallery_images,public.menu_categories,public.menu_items,public.content_blocks,public.site_settings,public.testimonials,public.visitors,public.sessions,public.analytics_events to authenticated;
grant select on public.gallery_images,public.menu_categories,public.menu_items,public.content_blocks,public.site_settings,public.testimonials to anon;
grant insert,update,delete on public.bookings,public.enquiries,public.gallery_images,public.menu_categories,public.menu_items,public.content_blocks,public.site_settings,public.testimonials,public.admin_profiles to authenticated;
grant select,insert,update,delete on public.admin_profiles,public.bookings,public.enquiries,public.gallery_images,public.menu_categories,public.menu_items,public.content_blocks,public.site_settings,public.testimonials,public.visitors,public.sessions,public.analytics_events to service_role;
revoke all on public.request_limits from authenticated;
-- Realtime is authorized by the same table RLS.
do $$ begin if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='bookings') then alter publication supabase_realtime add table public.bookings;end if;end $$;
