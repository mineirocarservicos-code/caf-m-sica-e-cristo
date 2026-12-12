-- Playlists pessoais passam a ser grátis para quem tem conta (o plano pago fica só na biblioteca).
drop policy if exists "playlist cria a propria" on public.user_playlists;
create policy "playlist cria a propria" on public.user_playlists
  for insert with check (user_id = auth.uid());

drop policy if exists "itens criam na propria" on public.user_playlist_songs;
create policy "itens criam na propria" on public.user_playlist_songs
  for insert with check (
    exists (select 1 from public.user_playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );
