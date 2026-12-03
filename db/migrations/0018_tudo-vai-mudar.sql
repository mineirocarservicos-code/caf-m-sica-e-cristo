-- Música do livro: "Tudo vai mudar" (capítulo 33), cadastrada como rascunho com a letra.
-- O MP3 é enviado depois pelo painel, e aí é só publicar. Link do QR Code: /m/tudo-vai-mudar.
-- Não duplica se a música já existir.
insert into public.songs (slug, title, chapter_number, lyrics, cover_path, artist, composer, is_published)
select 'tudo-vai-mudar', 'Tudo vai mudar', 33, $letra$Tentei correr sozinho,
Por muitos caminhos, me perdi.
Me perdi...
Por mais que eu olhe pra trás,
Por mais que eu não encontre explicação,
Nem direção.

O relógio não vai voltar, não, não,
E o passado já passou, ou, ou...
Mas existe um caminho bom
Que não vai me deixar sozinho nunca mais.

Abra o coração agora, deixa Ele entrar
E te mostrar a direção que você vai caminhar.
Ele é o Rei da terra, do céu, sol e mar,
A verdade e a vida, só precisa confiar.

Tudo, tudo vai mudar,
Tudo, tudo vai mudar,
Só precisa... ah, confiar.$letra$, '/capas/capa-cafe-musica-e-cristo.jpg', 'Dani', 'Dani', false
where not exists (select 1 from public.songs s where s.slug = 'tudo-vai-mudar' or lower(btrim(s.title)) = 'tudo vai mudar');
