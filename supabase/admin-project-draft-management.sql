begin;

grant update (title, description, category_id, subcategory_id)
on public.projects to authenticated;

grant delete on public.projects to authenticated;

drop policy if exists "Admins can update project drafts" on public.projects;

create policy "Admins can update project drafts"
on public.projects
for update
to authenticated
using (
  is_published is false
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  is_published is false
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Admins can delete project drafts" on public.projects;

create policy "Admins can delete project drafts"
on public.projects
for delete
to authenticated
using (
  is_published is false
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

commit;
