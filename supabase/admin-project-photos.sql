begin;

alter table public.projects
  add column if not exists photo_paths text[] not null default '{}',
  add column if not exists media_revision integer not null default 0;

grant update (photo_paths, media_revision, is_published)
on public.projects to authenticated;

drop policy if exists "Admins can manage project publication" on public.projects;
create policy "Admins can manage project publication"
on public.projects for update to authenticated
using (
  exists (select 1 from public.admin_users where user_id = auth.uid())
)
with check (
  exists (select 1 from public.admin_users where user_id = auth.uid())
  and (is_published is false or cardinality(photo_paths) > 0)
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-photos', 'project-photos', true, 4194304,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can upload project photos" on storage.objects;
create policy "Admins can upload project photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-photos'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can read project photo objects" on storage.objects;
create policy "Admins can read project photo objects"
on storage.objects for select to authenticated
using (
  bucket_id = 'project-photos'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can delete project photos" on storage.objects;
create policy "Admins can delete project photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'project-photos'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

commit;
