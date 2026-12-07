grant select on table public.projects to authenticated;
grant select on table public.categories to authenticated;
grant select on table public.subcategories to authenticated;
grant insert on table public.projects to authenticated;

alter table public.projects enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;

drop policy if exists "Admins can insert project drafts" on public.projects;

create policy "Admins can insert project drafts"
on public.projects
for insert
to authenticated
with check (
  is_published is false
  and exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Admins can view projects" on public.projects;

create policy "Admins can view projects"
on public.projects
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Admins can view categories" on public.categories;

create policy "Admins can view categories"
on public.categories
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Admins can view subcategories" on public.subcategories;

create policy "Admins can view subcategories"
on public.subcategories
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);
