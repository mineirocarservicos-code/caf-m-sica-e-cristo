-- O QR Code impresso no livro aponta para /m/cuida-de-mim e /m/como-crianca,
-- mas no site essas músicas estão com outro endereço. Estes redirecionamentos fazem
-- o QR do livro (e o leitor do e-book) abrirem a música certa. Se um dia uma música
-- for cadastrada com o endereço exato, ela tem prioridade.
insert into public.slug_redirects (old_slug, song_id)
select 'cuida-de-mim', id from public.songs where slug = 'ministracao-cuida-de-mim'
on conflict (old_slug) do nothing;

insert into public.slug_redirects (old_slug, song_id)
select 'como-crianca', id from public.songs where slug = 'ministracao-como-crianca'
on conflict (old_slug) do nothing;
