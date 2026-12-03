-- Música do livro: "No Seu Lugar" (capítulo 32), cadastrada como rascunho com a letra.
-- O MP3 é enviado depois pelo painel, e aí é só publicar. Link do QR Code: /m/no-seu-lugar.
-- Não duplica se a música já existir.
insert into public.songs (slug, title, chapter_number, lyrics, cover_path, artist, composer, is_published)
select 'no-seu-lugar', 'No Seu Lugar', 32, $letra$La, la, la,
La, la, la, la, la,
La, la, la, la, la, la, la.

Eu nem vi Você chegar,
Só senti Se aproximar,
E foi tão bom, hum, hum,
O coração fez tum, tum.
Eu não sei pra onde me levou,
Mas descansei no Seu amor,
E foi tão bom, hum, hum,
O coração fez tum, tum.

O Espírito Santo me tocou,
No lugar secreto me levou,
Só eu e Ele, falamos de amor,
Ele curou e me perdoou.

Enche todo meu ser,
Pois não quero seguir mais só,
Faz morada em mim
E me leva pro Seu lugar.

O Espírito Santo me tocou,
No lugar secreto me levou,
E foi tão bom, hum, hum,
O coração fez tum, tum.

La, la, la,
La, la, la, la, la,
La, la, la, la, la, la, la.$letra$, '/capas/capa-cafe-musica-e-cristo.jpg', 'Dani', 'Dani', false
where not exists (
  select 1 from public.songs s
  where s.slug = 'no-seu-lugar' or lower(btrim(s.title)) = 'no seu lugar'
);
