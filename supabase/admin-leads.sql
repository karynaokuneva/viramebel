alter table public.leads
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists status text not null default 'new';

alter table public.leads enable row level security;

grant select on table public.leads to authenticated;
grant update on table public.leads to authenticated;

drop policy if exists "Admins can view leads" on public.leads;

create policy "Admins can view leads"
on public.leads
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Admins can update leads" on public.leads;

create policy "Admins can update leads"
on public.leads
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

grant select on table storage.objects to authenticated;

drop policy if exists "Admins can view lead attachments" on storage.objects;

create policy "Admins can view lead attachments"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'lead-attachments'
  and exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);
