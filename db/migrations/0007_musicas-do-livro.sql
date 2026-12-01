-- Cadastro das músicas do livro "Café, Música e Cristo" (título, capítulo, letra e capa).
-- Entram como rascunho (não publicadas): o MP3 é enviado depois pelo painel, e aí é só publicar.
-- Se a música já existir (mesmo link ou mesmo título), não duplica: só completa o que estiver vazio.
-- O link do livro (/m/<slug>) é o que vai no QR Code; se a música já tinha outro link,
-- o link do livro passa a redirecionar para ela.

create temporary table _livro (slug text, title text, chapter_number integer, lyrics text) on commit drop;

insert into _livro (slug, title, chapter_number, lyrics) values
  ('me-entregou-a-ti', 'Me entregou a ti', 1, $letra$Se o mundo não quer te ouvir
Se a tua voz não quer sair,
escuta o que vem do coração.
Seus olhos não te deixam ver,
Vendados estão pra tudo aquilo
que foi feito pra você

Não quero chorar, eu não vou me render
Quero a paz que me foi prometida
Pra que sentir medo, vou seguir e vencer
Minha vida entrego a ti, pra sempre

Não importa o que os outros dizem
eu não vou deixar morrer,
A unção do senhor que está em mim
é o que me faz viver$letra$),
  ('escuto-a-voz', 'Escuto a voz', 2, $letra$Estou sentindo, algo vai mudar
Estou ouvindo, uma voz me chamar

Oh, meu filho, levanta essa cabeça
que o seu destino é viver em mim,
vê se não esquece,
eu não quero ouro, eu não quero prata
não quero tesouro, não me compra nada.

Só amor, só amor, só amor

E tanto faz como sou
Ele me ama assim,
escuta só, me chamou
Ele quer cuidar de mim.$letra$),
  ('simao', 'Simão', 3, $letra$Virei a noite inteira sem ver o sinal
joguei a minha rede e tá tudo igual
Mas eu não jogo fora o que eu construí
Lavo a minha rede pra tentar de novo sim

Tudo que eu tenho lanço em suas mãos
Tua voz acalma toda a direção
Você entrou bem onde o plano falhou
E fez da minha luta um lugar de amor
Mesmo sem resposta, eu continuo aqui
Me diz, Senhor, aonde eu devo ir

Me diz, Senhor, aonde lançar a minha rede
Eu já tentei sozinho e não deu pé
Eu lavo a minha rede pra esperar um novo dia
E sigo a Tua voz com toda fé
Como Simão, eu largo tudo e me entrego a Ti
O que eu achava que era tudo já ficou pra trás
O Teu caminho é bem maior do que eu pedi
E hoje eu sigo em paz$letra$),
  ('descansar-em-ti', 'Descansar em ti', 4, $letra$Te entrego o meu amor,
te entrego o meu viver,
pois Tu és rei,
pois Tu és Senhor.

Posso o mar atravessar
e no deserto descansar,
pois Tu és rei,
pois Tu és Senhor.

Mesmo que eu ande pelo vale, não temerei,
e no balanço do barco, navegarei;
vou descansar em Ti,
vou descansar em Ti.

Tô aprendendo a viver esse amor,
eu tô aprendendo a confiar,
pois Tu és rei,
pois Tu és Senhor.
Jesus la la la la la,
quero descansar em ti.$letra$),
  ('esse-e-o-meu-senhor', 'Esse é o meu Senhor', 5, $letra$Eu posso até tentar seguir
Eu posso até tentar ser mais forte
Mas sei que não vou conseguir
Se eu tentar sentir

E se eu ficar olhando para trás
Tentando entender o que passou
Eu nunca vou entender
Eu nunca vou entender

Pois todo o seu amor é bom
Pois tudo o que me faz é bom
E eu te entrego o meu amor
E eu te sigo onde for
Pois só a sua glória faz
Ser bem mais forte do que eu sou
Esse é o meu Senhor
Esse é o meu Senhor

Que me faz ser forte
Que me leva além
Esse é o meu Senhor
Esse é o meu Senhor
Que cuida do meu caminho
Nunca estou sozinho
Esse é o meu Senhor
Esse é o meu Senhor$letra$),
  ('hoje-eu-sou-livre', 'Hoje eu sou livre', 6, $letra$Te entrego, Senhor, todos os meus caminhos
Me dá direção para seguir
Quanto tempo eu andei sem saber que lá fora é só ilusão
Quanto tempo esperei pra sentir esse amor tão puro no meu coração
Arrepia a pele, faz o corpo tremer
Me ama como sou
Me ama como sou

Hoje eu sou livre, livre, livre
Em mim ele vive, vive, vive, vive
E não me importa como sou
E não me importa como sou

Esse é Jesus
Santo do santo
Santo do santo$letra$),
  ('cuida-de-mim', 'Cuida de mim', 7, $letra$A mão que segura
O cheiro que acalma
A sua destra sustenta
E não me deixa cair

Eu elevo os meus olhos
Te entrego minha alma
Em suas veredas
Eu vejo justiça

Eu ando com um pai
Não desviarei
As coisas do mundo
Não vão me seduzir

Mesmo que eu cresça
Mesmo que eu esqueça
Cuida de mim
Cuida de mim

Te entrego a minha vida
Entra na minha vida
Cuida de mim
Cuida de mim$letra$),
  ('nao-temerei', 'Não temerei', 8, $letra$Eu ando pelas águas
Caminho pelo vale
Subo nos montes
Subo mais alto

Eu vejo Sua face
Eu descanso em Suas asas
Derrubo muralhas
Venço batalhas

Porque só o Senhor é Rei, não temerei!
Porque só o Senhor é Rei, não temerei!

Preciso confiar mais em Ti
Preciso respirar o Seu amor
Preciso descansar nas promessas
Preciso Te seguir onde for

Pois tudo o que me faz é bom
Sua voz acalma o meu coração
Eu Te seguirei onde for
E não temerei!

Preciso confiar mais em Ti.$letra$),
  ('voltar-pra-casa', 'Voltar pra casa', 9, $letra$Pai, eu quero voltar pra casa
Pai, eu me perdi pelo caminho
O mundo parecia bom
Eu enganei meu coração
E me afastei do seu amor
Fiquei perdido na ilusão

Eu quero voltar pra casa
Eu quero te pedir perdão
Eu quero te ter de novo
Limpar o meu coração

Muitos caminhos andei, em todos eu me perdi
Muitas noites eu chorei, sempre só me senti
Procurei respostas, bati em muitas portas

Deixa ele entrar
Ele é resposta$letra$),
  ('folego-de-vida', 'Fôlego de vida', 10, $letra$Não se importa como estou
Não se importa onde vou
Ele vai curar feridas e dor

Não se importa com o passado
A chuva forte já passou
Novo fôlego de vida
Novo fôlego de vida

Esse é Jesus
Fôlego de vida
Esse é Jesus
Caminho e a vida

E não importa como estou
E não importa as minhas feridas
Ele já curou
Ele já curou

Esse é Jesus$letra$),
  ('ele-me-encontrou', 'Ele me encontrou', 11, $letra$Tudo que eu tinha, perdi
Pouca coisa restou
Continuei de pé
Continuei de pé

Tudo que eu tinha, perdi
Não adiantou chorar nem olhar pra trás

Achei que tinha perdido tudo
Me perdi com as coisas do mundo
Mas te encontrei

Mesmo se a porta não abrir
Mesmo se o sol não sair
E no caminho eu me perder
Ele segura a minha mão
Ele não me deixa cair no chão
Ele me encontrou

Se no caminho eu cair
Ele é a meu favor
A meu favor

Ele me encontrou
Ele me amou$letra$),
  ('sua-graca-me-basta', 'Sua graça me basta', 12, $letra$Posso ver
Tu és real
Posso ver
Sua presença em mim

Abro os olhos do meu coração
Só Sua graça me basta
Pois só Sua graça me basta

Ainda que eu não consiga entender
Ainda que eu não consiga enxergar
Eu vou confiar
Pois só Sua graça me basta

E só Sua graça me basta$letra$),
  ('o-farol', 'O farol', 13, $letra$Oh oh oh
Jesus é o ponto forte que me dá um norte
Pra seguir
Ponto de luz que me conduz
Me faz sorrir

Seu amor é bom
Sua voz é o som
Seu caminho um dom
Um farol

Jesus
É o caminho, a verdade e a luz
Jesus

Jesus é um farol$letra$),
  ('abba', 'Abba', 14, $letra$Abba, Abba

Filho
Eu preciso te falar
Filho
E você precisa me ouvir
Tô te dizendo seja forte
Eu já te livrei da morte
Já escrevi o seu caminho
E não vou te deixar sozinho

Tô te dizendo seja forte
Não tenha medo
O que passou esqueça
Deixa que eu cresça
Esse amor em você

Idas e vindas, eu sempre estive aqui
Te vi chorar e chorei com você
Promessas perdidas, todos os planos
Em tudo eu estou, seja forte, filho

Tô te dizendo seja forte
E não tenha medo
Vou te mostrar pro mundo
Mostrar que eu mudo tudo
Estou com você

Abba, Abba
Estou com você$letra$),
  ('nada-se-compara', 'Nada se compara', 15, $letra$Eu sei que tudo o que me faz é bom,
Eu sei, o Seu amor é meu pra sempre.
Eu sei que nada se compara,
Nada é tão grande.

Mesmo se eu cair e não resistir,
Seu amor me faz ser forte.
E não consigo imaginar
Sem você aqui comigo, amigo.

Meu amor,
Jesus, Jesus, Jesus,
Meu, meu amigo,
Meu amor.

Seu amor me faz ser forte,
E não consigo imaginar
Sem você aqui comigo, amigo.

Jesus, Jesus, meu amor, meu amor.

Mesmo se eu cair, se eu não resistir,
Seu amor me faz forte, seu amor me faz forte.

Tudo o que me faz é bom, Senhor,
Eu sei, o Seu amor é pra sempre.
Nada se compara ao Seu amor,
Jesus,
Seu amor me faz forte.$letra$),
  ('como-crianca', 'Como criança', 16, $letra$Eu quero te dizer
que Deus gosta de você,
e não importa a situação,
e não importa de onde veio, não, não.
Ele vai te fazer novo,
Ele vai te encher de paixão.

Abra o coração como criança,
aprende a perdoar.
Como criança, aprende a sorrir,
como criança, vem recomeçar.
Chegou a hora de ser feliz.

Deus é amor,
Deus é a luz do sol,
Deus é o calor
que aquece e me faz sorrir.
Jesus é o amor,
Jesus é a luz do sol,
Jesus é o calor
que me aquece e me faz sorrir.

Como criança (eu quero ser),
como criança (eu quero ser),
como criança, me aquece e me faz sorrir.
Como criança (vem, Jesus),
como criança (vem, Jesus),
como criança, me aquece e me faz sorrir,
como criança eu quero ser.$letra$),
  ('4-estacoes', '4 Estações', 17, $letra$Todos os povos,
todas as nações,
todos os cantos
e as quatro estações
vão se render ao amor de Jesus,
vão se render ao amor de Jesus.

Mesmo que eu entregue tudo
e mesmo que eu esqueça o mundo,
Ele me amou, amou, amou,
Ele me amou, amou, amou.

Santo, santo, santo, santo,
santo, santo, santo, santo.

Todos os povos
vão se render ao amor de Jesus.$letra$),
  ('com-jesus-no-coracao', 'Com Jesus no coração', 18, $letra$Hoje é dia de celebrar,
vem cantar cantos de amor.
Hoje é dia de celebrar
e agradecer, meu Senhor.

Deixe a tristeza pra lá,
o dia da vitória chegou.
Deixa o cansaço lá fora,
manda a preguiça embora.

Pula, sai do chão, com Jesus no coração,
pula, sai do chão, com Jesus no coração.
Ô, ô, com Jesus no coração,
ô, ô, Meu Deus é um Deus de amor.

1, 2, 3!
Vou atravessar o mar, e Jesus vai me guiar,
vou atravessar o mar, e Jesus vai me guiar.

1, 2, 3!
Com Jesus eu vou marchar, pras muralhas derrubar,
com Jesus eu vou marchar, pras muralhas derrubar.

Ô, ô, ô, Jesus é meu Senhor,
ô, ô, ô, Meu Deus é um Deus de amor.$letra$),
  ('nas-asas-do-seu-amor', 'Nas asas do seu amor', 19, $letra$Na, na, na, na.

Nas asas do seu amor,
quero voar, o mais alto que puder.
Há muito tempo eu percebi
que faltava algo em mim,
faltava algo em mim.

Noites vazias,
manhãs vazias,
pouca graça em tudo.
As coisas lá fora são boas, parecem boas,
mas estamos sempre correndo
pra direção nenhuma
e nem percebemos o valor das coisas simples,
o valor do verdadeiro amor de Jesus.

Nas asas do seu amor eu quero voar,
nas asas do seu amor eu quero seguir.
Ouvir a voz que acalma o vento,
ouvir a voz que me chama de amor,
ouvir a voz que descansa a alma,
ouvir a voz que me chama.

Na, na, na, na, na, na, na, na,
a voz que me chama.

A voz que me ama (é Jesus),
na, na, na, na, na, na, na, na.$letra$),
  ('me-olha-me-ama', 'Me olha, me ama', 20, $letra$Preciso dizer, Senhor:
cansado estou,
me sinto sozinho,
ando muito sozinho,
longe do Seu amor.

Preciso dizer, Senhor:
eu quero voltar,
andar contigo, ser Seu amigo
e te abraçar.

Como criança quero ser,
vem acalmar meu coração.
Eu te seguirei por onde for
e descansarei no Seu amor.
Me olha, me ama.
(Huum, huum, humm.)

Me faz ser forte, Senhor,
acalma meu coração,
me enche de amor,
meu primeiro amor.

Me olha... me ama...
Me olha, Senhor, me ama, Senhor.

Huum, huum, huum.$letra$),
  ('ele-esta-aqui', 'Ele está aqui', 21, $letra$Por tanto tempo eu andei, andei só,
por tanto tempo eu me perdi, me perdi.
Nunca encontrei um alguém,
nunca encontrei lugar assim.

Sempre procurei encher meu coração,
só tinha vazio, e mesmo na multidão,
como um buraco, como um buraco,
como um poço sem fim.

Mas de repente eu ouço a Sua voz
que me chama pelo nome.
Posso ouvir, posso sentir
o Seu abraço.

Eu posso sentir, Ele está aqui,
eu posso sentir, Ele está aqui,
pra cumprir as promessas, pra reconstruir,
já posso sentir, já posso sentir.

Posso sentir, Ele está aqui,
pra curar toda dor, me tirar da chuva forte,
me encher de amor.
Ele está aqui, Ele está aqui, Ele está aqui.$letra$),
  ('ele-e-a-resposta', 'Ele é a resposta', 22, $letra$Então me diz como é que faz
pra poder chegar sem olhar para trás.
O mundo anda muito mal,
e tem muita gente achando que é normal.
Estamos só vivendo a vida,
procurando outra saída.

Mas existe um amor
que não pede nada em troca.
Pra quem tá procurando, Ele é a resposta.
Ele tem o remédio, Ele traz a cura, traz a força,
Ele mostra o caminho, Ele dá direção.
Ele me amou primeiro, nunca me abandonou.

Esquece o que passou, pois tudo agora vai mudar,
vai chegar o novo, é só deixar Ele entrar.
Ó, Senhor...

Deixar Ele entrar...
Ó, Senhor... Ó, Jesus...
Deixa Ele entrar,
deixa Ele entrar.$letra$),
  ('o-amor-que-ficou', 'O amor que ficou', 23, $letra$O peito pesado no meio do cais
e a gente acha que não aguenta mais.
Aí vem o abraço que não cobra nada,
o amor que não falha na longa estrada.

Ele me amou quando eu nem sabia,
Ele cuidou mesmo na noite fria.
Não foi promessa vazia no vento,
foi o resgate no exato momento.

Jesus ama a gente de um jeito real,
Ele cuida, Ele salva no ponto final.
Ele me amou, sem eu perceber,
me tirou do abismo, me fez renascer.

Não é só palavra, é o amor que ficou,
foi Ele quem veio, foi Ele quem salvou.

O que parecia perdido voltou,
a mão que me amou nunca me soltou.
Salvou a nossa história do fim,
fez morada nova dentro de mim.

Ele me amou...
Ele cuida...
Nos salvou.$letra$),
  ('ida-sem-volta', 'Ida sem volta', 24, $letra$O relógio não pede licença,
o tempo cobra a consciência.
Tudo aqui é só passagem,
a gente é só bagagem.

A estrada tem um ponto final,
nada do que se vê é imortal.
Quando a cortina se fechar,
onde você vai parar?

É uma ida sem volta no final,
onde o mundo não tem mais sinal.
Pra onde você vai quando acabar?
Quem vai estar com você pra acompanhar?

Só a salvação é o meu caminho real,
me agarro em ti no meu ponto final.

A gente corre atrás de ilusão,
achando que é dono do chão.
Mas tudo o que brilha se esvai,
e a ficha no fim sempre cai.

A hora chega sem avisar,
não tem como negociar.
Quando o fôlego se calar,
quem é que vai te buscar?$letra$),
  ('tirou-do-poco', 'Tirou do poço', 25, $letra$O fundo do poço era o meu lugar,
sem ar, sem rumo, sem saber voltar.
Um toque de paz mudou a direção,
o amor me alcançou, virou salvação.

Não tem abismo que prenda quem chama,
não tem ferida que feche e se cure.
Do barro frio Ele me puxou,
e um novo começo Ele me entregou.

Ele é o amor que abraça o mundo,
o resgate real no fundo.
É a salvação que quebra a dor,
me tira do poço com Seu amor.
Me dá um começo onde havia fim,
renova a estrada dentro de mim.

A noite cai, mas não manda mais,
a Sua graça me traz a paz.
Tirou a pedra do meu caminho,
já não caminho mais sozinho.

O mundo promete, mas deixa vazio,
só Ele esquenta o meu peito frio.
Tirou meu orgulho, me estendeu a mão,
fez casa nova no meu coração.

Tirou do poço, novo começo, é salvação,
tirou do poço, novo começo,
me tirou do poço.$letra$),
  ('meu-refugio-meu-abrigo', 'Meu refúgio, meu abrigo', 26, $letra$O peito aperta sem avisar,
mas a tua mão vem me alcançar.
Eu já não ando mais sozinho,
tu marcas firme o meu caminho.

Quando o chão parece ceder,
tua mão me faz resistir.
Não há força pra me derrubar
se é você quem vai me guiar.

A tua mão me sustenta na dor,
me protege com teu amor.
Não vou temer, tu estás comigo,
meu refúgio, meu abrigo.
Tua mão direita me faz vencer,
eu vivo pra te obedecer.

Já me perdi na direção,
mas senti o teu perdão.
A tua mão me levantou
e o meu passado transformou.

Cada passo é um recomeço
quando sinto o teu apreço.
A tua mão não vai falhar,
é nela que eu vou confiar.

Tua mão...
Me sustenta...
Não vou temer.$letra$),
  ('nao-temas', 'Não temas', 27, $letra$Não temas, eu te chamei,
pelo nome eu te marquei.
Você é meu, não vai cair,
eu tô contigo pra seguir.

As águas sobem ao redor,
mas não te afogam, afogam não.
Não há fogo pra te queimar,
eu tô aqui pra te guardar.

Quando passares pelas águas, eu vou estar!
Nem os rios vão te arrastar!
Se andares no fogo, não vai queimar!
A chama não vai te alcançar!
Porque eu sou o teu Deus, o teu Salvador,
te resgatei com sangue e amor!

Você vale muito aos meus olhos,
tirei o medo, quebrei os ferrolhos.
Olho pra frente, esqueço o passado,
te faço novo onde tava estragado.

Abro caminho no meio do mar,
faço rio onde só tem lugar,
seco e sem vida... eu vou regar.

Você é meu...
Eu te chamei...
Não temas mais.$letra$),
  ('o-meu-pastor-na-escuridao', 'O meu Pastor na escuridão', 28, $letra$Foram anos na estrada, achando que eu mandava,
seguindo cada brilho que o mundo me mostrava.
Caminhos perigosos, sedutores ao olhar,
parecia que valia... até o fundo chegar,
até o fundo chegar.

O mundo me chama com promessa de prazer, de prazer,
mas esconde a armadilha que me faz perder,
me faz perder.
Mesmo longe de casa, mesmo sem direção,
Alguém nunca soltou o meu coração.

Ele é o meu Pastor e nada faltará!
Mesmo quando eu errei, Ele não quis deixar!
Atravesso o vale escuro sem temer o mal,
tua vara e teu cajado são o meu sinal!

Mesmo nos anos que gastei na ilusão,
Ele sempre esteve ali, estendendo a mão!
Estendendo a mão...
Me encontrou no meio do próprio caos,
com Ele eu tô seguro, longe dos meus erros maus!
Longe dos meus erros maus!

Ainda que eu ande pelo vale da sombra da morte,
eu não vou temer, o Senhor é o meu suporte,
com Ele eu tô forte.
Preparas uma mesa diante de mim,
mesmo quando o mundo inteiro diz que chegou ao fim.

Ele me achou, me curou, me trouxe de volta à luz,
a minha segurança tem um nome: é Jesus!

O mundo seduz... mas passa...
Ele me encontrou... na graça...
Meu Pastor... meu Pastor.

Ele é o meu Pastor e nada faltará,
ele é o meu Pastor e nada faltará!$letra$),
  ('a-estrada-e-longa', 'A estrada é longa', 29, $letra$A estrada é longa, o asfalto tá frio,
eu tinha o mapa, mas perdi o fio.
Entre luzes falsas e tanto barulho,
eu troquei a paz pelo meu orgulho...

Cada curva tenta me enganar,
promete tudo pra me escravizar,
e eu vou... cego no escuro...

Mas a noite acaba e a solidão invade!
É um vazio maior que a cidade!
Eu corro atrás do que não tem valor
numa farra fria que não traz amor!

Tem algo faltando que o mundo não dá,
um buraco fundo que não vai fechar...
E eu grito no caos sem saber quem sou,
buscando a estrada que eu abandonei e deixou...

Eu tento preencher com mais velocidade,
mas o peito aperta nessa tempestade,
e eu tô... preso no muro...

Existe um caminho... estreito, real...
Não é feito de ilusão ou banal...
É a voz que me chama no meio da dor,
é Jesus... o único Salvador...
Eu larguei a cruz pra andar na escuridão,
mas só Ele acalma esse meu coração!

A estrada é longa... mas o fim é luz...
De volta ao caminho... de volta a Jesus.$letra$),
  ('e-natal', 'É Natal', 30, $letra$É Natal, vamos celebrar!
Ele está de olho para nos salvar!

Seu aniversário já chegou,
Jesus nasceu!
(Fala)
Você sabe por que Jesus nasceu?
Jesus é um cordeiro de Deus que foi enviado para te salvar!
Isso mesmo, para te salvar!

Lá na cidade de Belém,
Veio uma estrela no céu também!
O anjo veio anunciar,
Todo mundo foi celebrar!

Os bichinhos também sorriram assim:
A vaquinha fez: “Mu, mu, mu!”
O cavalinho fez: “Hi-hi-hi!”
Todo mundo se alegrou,
Pois nasceu Jesus, o nosso Salvador!
(Hey, hey, hey!)
Pois nasceu Jesus,
Nosso Salvador!
(Hey, hey, hey!)
Ele nos salvou e nos libertou!$letra$),
  ('ja-e-meu', 'Já é meu', 31, $letra$Achei que ninguém me via, que a minha voz se perdia,
Chamava de madrugada e só o silêncio respondia.
Mas o que me prometeu não muda com o que eu sinto,
Já tava pronto pra mim, já escolheu o meu destino.

Eu fiquei parado esperando o céu abrir,
Pedindo um sinal, uma placa pra seguir.
Mas já havia me falado, eu é que não quis ouvir,
Sua promessa lançada, falta o meu pé sair.

Mesmo com medo eu vou, Tu andas comigo, eu vou.
Já é meu, já foi dado, eu dou o passo e sigo.

Já é meu, Tu me deste, falta só seguir e caminhar.
Onde o meu pé pisar, a Sua mão vai estar.

Ninguém me viu, mas Você viu, ninguém ouviu, Você ouviu.
O que saiu da Tua boca não volta, o Seu amor não desiste, não tem troca.

Já é meu, falta só eu caminhar.
Já é meu, já é meu,
Agora é só andar.$letra$),
  ('daniel', 'Daniel', 0, $letra$Eu tentei vencer sozinho,
Eu tentei chegar primeiro.
Caí,
E tropeçei nos meus pés.
Eu tentei ser o primeiro,
Escutei o mundo inteiro.
Caí,
E tropeçei nos meus pés.

Mas o Senhor me estendeu a mão,
O Seu amor bateu no coração.
Me chamou, me chamou.

Daniel,
Vou adormecer o seu leão.
Daniel,
Eu tô segurando a sua mão.
Vai amanhecer um novo dia,
Tô te entregando a saída.

No meio da noite me libertou, ou, ou,
E das cadeias me libertou, ou, ou,
E dos leões me libertou,
Ou, ou, ou.

Me chamou, oh, oh, oh,
Daniel, oh, oh, oh,
Ele me chamou,
Ele salvou.$letra$);

-- 1) Completa as músicas que já existem
update public.songs s
set chapter_number = coalesce(s.chapter_number, l.chapter_number),
    lyrics = case when coalesce(btrim(s.lyrics), '') = '' then l.lyrics else s.lyrics end,
    cover_path = coalesce(s.cover_path, '/capas/capa-cafe-musica-e-cristo.jpg')
from _livro l
where s.slug = l.slug or lower(btrim(s.title)) = lower(l.title);

-- 2) Link do livro aponta para a música existente, se ela tiver outro link
insert into public.slug_redirects (old_slug, song_id)
select l.slug, s.id
from _livro l
join public.songs s on lower(btrim(s.title)) = lower(l.title) and s.slug <> l.slug
where not exists (select 1 from public.songs x where x.slug = l.slug)
on conflict (old_slug) do nothing;

-- 3) Cria as que ainda não existem
insert into public.songs (slug, title, chapter_number, lyrics, cover_path, is_published)
select l.slug, l.title, l.chapter_number, l.lyrics, '/capas/capa-cafe-musica-e-cristo.jpg', false
from _livro l
where not exists (
  select 1 from public.songs s
  where s.slug = l.slug or lower(btrim(s.title)) = lower(l.title)
)
and not exists (select 1 from public.slug_redirects r where r.old_slug = l.slug);
