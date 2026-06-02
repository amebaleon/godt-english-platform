alter table public.blog_posts
add column if not exists visibility text not null default 'public'
check (visibility in ('public', 'members'));

drop policy if exists "published blog posts are public" on public.blog_posts;
create policy "published blog posts are public" on public.blog_posts
for select using (
  public.is_staff()
  or (status = 'published' and visibility = 'public')
  or (status = 'published' and visibility = 'members' and auth.uid() is not null)
);

alter table public.assignments
add constraint assignments_listening_only
check (coalesce(settings->>'mode', 'listening') = 'listening')
not valid;

alter table public.assignments validate constraint assignments_listening_only;
