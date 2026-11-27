drop trigger if exists on_auth_user_created_first_admin on auth.users;
revoke execute on function public.handle_first_admin() from public, anon, authenticated;

create or replace function public.is_public_media(p_bucket text, p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select case p_bucket
    when 'audio' then
      exists (select 1 from songs where is_published and audio_path = p_name)
      or exists (select 1 from podcast_episodes where is_published and audio_path = p_name)
    when 'covers' then
      exists (select 1 from songs where is_published and cover_path = p_name)
      or exists (select 1 from podcast_episodes where is_published and cover_path = p_name)
      or exists (select 1 from playlists where is_published and cover_path = p_name)
      or exists (select 1 from devotionals where is_published and cover_path = p_name)
      or exists (select 1 from posts where is_published and cover_path = p_name)
      or exists (select 1 from products where is_published and p_name = any(image_paths))
      or exists (select 1 from banners where is_active and image_path = p_name)
      or exists (select 1 from categories where cover_path = p_name)
    else false end;
$$;
grant execute on function public.is_public_media(text, text) to anon, authenticated;

drop policy if exists "publico le audio e capas" on storage.objects;
create policy "publico le audio e capas" on storage.objects for select
using (bucket_id in ('audio','covers') and (public.is_admin() or public.is_public_media(bucket_id, name)));