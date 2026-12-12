-- Keep privileged membership lookup out of the public RPC API.
create or replace function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select auth.uid() is not null and exists(select 1 from public.admin_profiles where user_id=auth.uid()) $$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;
do $$ declare p record;begin
 for p in select policyname,tablename,cmd from pg_policies where schemaname='public' and policyname in ('admin manage settings','admin manage content','admin manage gallery','admin manage categories','admin manage items','admin manage testimonials','admin read visitors','admin read sessions','admin read events','admin manage bookings','admin manage enquiries') loop
 execute format('alter policy %I on public.%I to authenticated using ((select private.is_admin()))',p.policyname,p.tablename);
 if p.cmd='ALL' then execute format('alter policy %I on public.%I with check ((select private.is_admin()))',p.policyname,p.tablename);end if;
 end loop;
end $$;
revoke execute on function public.is_admin() from public,anon,authenticated;
-- Platform-created event-trigger helper is not a public API.
do $$ begin if to_regprocedure('public.rls_auto_enable()') is not null then revoke execute on function public.rls_auto_enable() from public,anon,authenticated;end if;end $$;
