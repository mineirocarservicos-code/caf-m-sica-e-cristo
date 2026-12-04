-- Músicas do livro: "Meu Norte" (capítulo 34) e "Pote de Ouro" (capítulo 35), cadastradas como rascunho com a letra.
-- O MP3 é enviado depois pelo painel, e aí é só publicar. Links do QR Code: /m/meu-norte e /m/pote-de-ouro.
-- Não duplica se a música já existir.
insert into public.songs (slug, title, chapter_number, lyrics, cover_path, artist, composer, is_published)
select 'meu-norte', 'Meu Norte', 34, $letra$Tua mão me puxa do fundo
Onde o silêncio cala o mundo
Quando tudo ameaça quebrar
É em ti que eu vou me firmar
Na tua presença eu respiro
Meu norte, meu respiro

O ruído aperta o peito
Mas algo me chama direito
O chão parecia ceder
Mas eu não deixei de viver

Cada curva quer me puxar
Mas tem um pulso a me guiar
Não é sorte, não é acaso
É quem segura o meu passo

Já andei sem saber voltar
Troquei o rumo sem pensar
A voz que não falha chamou
E o que partiu se refez no amor

A sombra tenta se impor
Mas não apaga o teu amor
Eu não caio quando tu vens
É o teu braço que me sustenta além

Tua mão...
Me segura...
Eu sigo em frente$letra$, '/capas/capa-cafe-musica-e-cristo.jpg', 'Dani', 'Dani', false
where not exists (select 1 from public.songs s where s.slug = 'meu-norte' or lower(btrim(s.title)) = 'meu norte');

insert into public.songs (slug, title, chapter_number, lyrics, cover_path, artist, composer, is_published)
select 'pote-de-ouro', 'Pote de Ouro', 35, $letra$Não adianta você tentar
Não adianta você lutar
Se for só
Não adianta tentar chegar
E o mundo inteiro conquistar
Se for só

Mesmo se eu juntar tesouro
Nem mesmo um pote de ouro
Nada é igual
Seu amor não tem igual

Enche o meu coração de amor
Me aceita do jeito que sou
Pois nada é igual
Seu amor não tem igual
Jesus
Jesus
Jesus

Pois só o seu amor pode encher
Qualquer vazio que está.
E a minha maior riqueza é a sua presença
E é nela que eu quero estar.

Mesmo se eu juntar tesouro
Nem mesmo um pote de ouro
Nada é igual
Seu amor não tem igual

Enche o meu coração de amor
Me aceita do jeito que sou
Pois nada é igual
Seu amor não tem igual

Jesus
Jesus
Vale mais que tesouros
Jesus
Jesus
Nem mesmo um pote de ouro
Jesus
Jesus
Seu amor não tem igual$letra$, '/capas/capa-cafe-musica-e-cristo.jpg', 'Dani', 'Dani', false
where not exists (select 1 from public.songs s where s.slug = 'pote-de-ouro' or lower(btrim(s.title)) = 'pote de ouro');
