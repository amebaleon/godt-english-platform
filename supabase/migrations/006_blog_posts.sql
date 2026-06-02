create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  body text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  author_id uuid references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

create index if not exists idx_blog_posts_status_published_at on public.blog_posts(status, published_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_blog_posts_updated_at on public.blog_posts;
create trigger trg_blog_posts_updated_at
before update on public.blog_posts
for each row execute function public.touch_updated_at();

drop policy if exists "published blog posts are public" on public.blog_posts;
create policy "published blog posts are public" on public.blog_posts
for select using (status = 'published' or public.is_staff());

drop policy if exists "staff manage blog posts" on public.blog_posts;
create policy "staff manage blog posts" on public.blog_posts
for all using (public.is_staff()) with check (public.is_staff());

grant execute on function public.touch_updated_at() to postgres;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on table public.blog_posts from anon, authenticated;
