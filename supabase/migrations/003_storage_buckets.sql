insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-assets', 'public-assets', true, 10485760, array['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('test-originals', 'test-originals', false, 52428800, array['application/pdf','application/octet-stream']),
  ('test-audio', 'test-audio', false, 104857600, array['audio/mpeg','audio/mp4','audio/wav','audio/x-m4a','audio/aac']),
  ('question-images', 'question-images', false, 52428800, array['image/png','image/jpeg','image/webp']),
  ('temp-processing', 'temp-processing', false, 104857600, null)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "staff can manage protected storage" on storage.objects
for all using (
  bucket_id in ('test-originals', 'test-audio', 'question-images', 'temp-processing')
  and public.is_staff()
) with check (
  bucket_id in ('test-originals', 'test-audio', 'question-images', 'temp-processing')
  and public.is_staff()
);

create policy "staff can manage public assets" on storage.objects
for all using (bucket_id = 'public-assets' and public.is_staff())
with check (bucket_id = 'public-assets' and public.is_staff());
