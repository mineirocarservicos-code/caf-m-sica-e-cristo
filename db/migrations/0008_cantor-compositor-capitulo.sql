-- Músicas do livro: cantor e compositor "Dani" e número do capítulo correspondente.
update public.songs s
set artist = 'Dani',
    composer = 'Dani',
    chapter_number = l.chapter_number
from (values
  ('me-entregou-a-ti', 'Me entregou a ti', 1),
  ('escuto-a-voz', 'Escuto a voz', 2),
  ('simao', 'Simão', 3),
  ('descansar-em-ti', 'Descansar em ti', 4),
  ('esse-e-o-meu-senhor', 'Esse é o meu Senhor', 5),
  ('hoje-eu-sou-livre', 'Hoje eu sou livre', 6),
  ('cuida-de-mim', 'Cuida de mim', 7),
  ('nao-temerei', 'Não temerei', 8),
  ('voltar-pra-casa', 'Voltar pra casa', 9),
  ('folego-de-vida', 'Fôlego de vida', 10),
  ('ele-me-encontrou', 'Ele me encontrou', 11),
  ('sua-graca-me-basta', 'Sua graça me basta', 12),
  ('o-farol', 'O farol', 13),
  ('abba', 'Abba', 14),
  ('nada-se-compara', 'Nada se compara', 15),
  ('como-crianca', 'Como criança', 16),
  ('4-estacoes', '4 Estações', 17),
  ('com-jesus-no-coracao', 'Com Jesus no coração', 18),
  ('nas-asas-do-seu-amor', 'Nas asas do seu amor', 19),
  ('me-olha-me-ama', 'Me olha, me ama', 20),
  ('ele-esta-aqui', 'Ele está aqui', 21),
  ('ele-e-a-resposta', 'Ele é a resposta', 22),
  ('o-amor-que-ficou', 'O amor que ficou', 23),
  ('ida-sem-volta', 'Ida sem volta', 24),
  ('tirou-do-poco', 'Tirou do poço', 25),
  ('meu-refugio-meu-abrigo', 'Meu refúgio, meu abrigo', 26),
  ('nao-temas', 'Não temas', 27),
  ('o-meu-pastor-na-escuridao', 'O meu Pastor na escuridão', 28),
  ('a-estrada-e-longa', 'A estrada é longa', 29),
  ('e-natal', 'É Natal', 30),
  ('ja-e-meu', 'Já é meu', 31),
  ('daniel', 'Daniel', 0)
) as l(slug, title, chapter_number)
where s.slug = l.slug
   or lower(btrim(s.title)) = lower(l.title)
   or s.id = (select r.song_id from public.slug_redirects r where r.old_slug = l.slug);
