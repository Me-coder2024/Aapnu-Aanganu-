-- Firebase handles identity; only authorized server code can read/write this access list.
create table public.admin_access (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 email text not null unique check(email=lower(trim(email)) and position('@' in email)>1),
 role text not null check(role in ('owner','admin')),
 granted_by text
);
create unique index admin_access_one_owner on public.admin_access(role) where role='owner';
alter table public.admin_access enable row level security;
revoke all on public.admin_access from public,anon,authenticated;
grant select,insert,update,delete on public.admin_access to service_role;
insert into public.admin_access(email,role,granted_by) values('me.coder.in@gmail.com','owner','initial owner requested by user');
