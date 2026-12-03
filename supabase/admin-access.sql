create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

grant select on table public.admin_users to authenticated;

drop policy if exists "Admins can view own access" on public.admin_users;

create policy "Admins can view own access"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());

-- После создания пользователей в Supabase Auth добавьте их сюда:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email in ('parent@example.com', 'another@example.com')
-- on conflict (user_id) do nothing;
