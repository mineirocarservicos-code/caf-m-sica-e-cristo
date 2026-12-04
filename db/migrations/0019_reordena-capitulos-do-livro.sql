-- Livro: "Já é meu" passa para o capítulo 11 (depois da 10ª música) e os capítulos 11 a 30 sobem uma posição.
-- Título do capítulo 28 passa a ser "Ele é o meu pastor" (o link /m/o-meu-pastor-na-escuridao continua igual).
-- Só altera números e título; não mexe nos links nem nas letras.
update public.songs s
set chapter_number = v.n
from (values
  ('ja-e-meu', 11),
  ('ele-me-encontrou', 12),
  ('sua-graca-me-basta', 13),
  ('o-farol', 14),
  ('abba', 15),
  ('nada-se-compara', 16),
  ('como-crianca', 17),
  ('4-estacoes', 18),
  ('com-jesus-no-coracao', 19),
  ('nas-asas-do-seu-amor', 20),
  ('me-olha-me-ama', 21),
  ('ele-esta-aqui', 22),
  ('ele-e-a-resposta', 23),
  ('o-amor-que-ficou', 24),
  ('ida-sem-volta', 25),
  ('tirou-do-poco', 26),
  ('meu-refugio-meu-abrigo', 27),
  ('nao-temas', 28),
  ('o-meu-pastor-na-escuridao', 29),
  ('a-estrada-e-longa', 30),
  ('e-natal', 31)
) as v(slug, n)
where s.slug = v.slug;

update public.songs
set title = 'Ele é o meu pastor'
where slug = 'o-meu-pastor-na-escuridao';
