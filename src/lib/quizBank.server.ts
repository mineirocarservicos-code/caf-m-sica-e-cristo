// Banco de perguntas dos quizzes livres (só no servidor, com o gabarito).
export type BankQ = { q: string; o: string[]; a: number; e: string };
export const BANK: Record<string, BankQ[]> = {
 "personagens": [
  {
   "q": "Quem construiu a arca para escapar do dilúvio?",
   "o": [
    "Moisés",
    "Abraão",
    "Davi",
    "Noé"
   ],
   "a": 3,
   "e": "Deus mandou Noé construir a arca e ele obedeceu."
  },
  {
   "q": "Quem enfrentou o gigante Golias com uma funda e pedras?",
   "o": [
    "Saul",
    "Sansão",
    "Davi",
    "Josué"
   ],
   "a": 2,
   "e": "O jovem pastor Davi venceu Golias confiando em Deus."
  },
  {
   "q": "Quem foi engolido por um grande peixe?",
   "o": [
    "Elias",
    "Jonas",
    "Pedro",
    "Daniel"
   ],
   "a": 1,
   "e": "Jonas ficou três dias dentro do peixe e depois obedeceu a Deus."
  },
  {
   "q": "Quem recebeu os Dez Mandamentos no monte Sinai?",
   "o": [
    "Moisés",
    "Aarão",
    "Josué",
    "Elias"
   ],
   "a": 0,
   "e": "Deus entregou a Lei a Moisés no monte Sinai."
  },
  {
   "q": "Quem foi vendido pelos irmãos e depois governou o Egito?",
   "o": [
    "Benjamim",
    "Judá",
    "Rúben",
    "José"
   ],
   "a": 3,
   "e": "José foi vendido, mas Deus o levantou e salvou sua família."
  },
  {
   "q": "Quem é chamado de pai da fé?",
   "o": [
    "Isaque",
    "Jacó",
    "Abraão",
    "Noé"
   ],
   "a": 2,
   "e": "Abraão creu em Deus e isso lhe foi atribuído como justiça."
  },
  {
   "q": "Quem foi lançado na cova dos leões por orar a Deus?",
   "o": [
    "Jeremias",
    "Daniel",
    "Ezequiel",
    "Neemias"
   ],
   "a": 1,
   "e": "Deus fechou a boca dos leões e livrou Daniel."
  },
  {
   "q": "Qual guerreiro perdeu a força quando cortaram o seu cabelo?",
   "o": [
    "Sansão",
    "Gideão",
    "Davi",
    "Calebe"
   ],
   "a": 0,
   "e": "O voto de nazireu de Sansão estava ligado ao cabelo."
  },
  {
   "q": "Qual apóstolo negou Jesus três vezes antes do galo cantar?",
   "o": [
    "João",
    "Tiago",
    "André",
    "Pedro"
   ],
   "a": 3,
   "e": "Pedro chorou amargamente e depois foi restaurado por Jesus."
  },
  {
   "q": "Quem foi a mãe de Samuel, que orou pedindo um filho?",
   "o": [
    "Sara",
    "Rebeca",
    "Ana",
    "Raquel"
   ],
   "a": 2,
   "e": "Ana orou no templo e Deus lhe deu Samuel."
  },
  {
   "q": "Quem foi o primeiro rei de Israel?",
   "o": [
    "Davi",
    "Saul",
    "Salomão",
    "Samuel"
   ],
   "a": 1,
   "e": "Samuel ungiu Saul como o primeiro rei de Israel."
  },
  {
   "q": "Qual rei ficou famoso pela sabedoria e construiu o templo?",
   "o": [
    "Salomão",
    "Davi",
    "Ezequias",
    "Josias"
   ],
   "a": 0,
   "e": "Salomão pediu sabedoria a Deus e construiu o templo em Jerusalém."
  },
  {
   "q": "Quem foi a moabita que disse à sogra: o teu povo será o meu povo?",
   "o": [
    "Ester",
    "Débora",
    "Raabe",
    "Rute"
   ],
   "a": 3,
   "e": "Rute seguiu Noemi e entrou na genealogia de Davi e de Jesus."
  },
  {
   "q": "Qual rainha arriscou a vida para salvar o seu povo, os judeus?",
   "o": [
    "Rute",
    "Jezabel",
    "Ester",
    "Sara"
   ],
   "a": 2,
   "e": "Ester se apresentou ao rei e livrou o povo do plano de Hamã."
  },
  {
   "q": "Quem foi o profeta levado ao céu num redemoinho, num carro de fogo?",
   "o": [
    "Eliseu",
    "Elias",
    "Isaías",
    "Jeremias"
   ],
   "a": 1,
   "e": "Elias foi arrebatado e Eliseu recebeu o seu manto."
  },
  {
   "q": "Quem foi a juíza e profetisa que liderou Israel com Baraque?",
   "o": [
    "Débora",
    "Miriã",
    "Ana",
    "Rebeca"
   ],
   "a": 0,
   "e": "Débora julgava Israel debaixo de uma palmeira."
  },
  {
   "q": "Qual homem foi chamado de amigo de Deus e pai de muitas nações?",
   "o": [
    "Moisés",
    "Isaque",
    "Ló",
    "Abraão"
   ],
   "a": 3,
   "e": "Deus mudou o nome de Abrão para Abraão, pai de muitas nações."
  },
  {
   "q": "Quem sucedeu Moisés e levou o povo à terra prometida?",
   "o": [
    "Calebe",
    "Arão",
    "Josué",
    "Gideão"
   ],
   "a": 2,
   "e": "Josué conduziu Israel na travessia do Jordão e na conquista de Canaã."
  },
  {
   "q": "Qual homem sofreu muito, perdeu tudo e continuou confiando em Deus?",
   "o": [
    "Jeremias",
    "Jó",
    "Jonas",
    "Jacó"
   ],
   "a": 1,
   "e": "Jó permaneceu fiel e Deus o restaurou."
  },
  {
   "q": "Quem era o irmão gêmeo de Jacó, que vendeu a primogenitura por um prato de lentilhas?",
   "o": [
    "Esaú",
    "Labão",
    "Ismael",
    "Judá"
   ],
   "a": 0,
   "e": "Esaú desprezou o direito de primogênito por um prato de comida."
  },
  {
   "q": "Qual jovem rei achou o livro da Lei no templo e reformou o país?",
   "o": [
    "Acaz",
    "Roboão",
    "Manassés",
    "Josias"
   ],
   "a": 3,
   "e": "Josias começou a reinar ainda menino e buscou a Deus."
  },
  {
   "q": "Quem foi o corajoso que derrubou o altar de Baal e venceu com 300 homens?",
   "o": [
    "Sansão",
    "Baraque",
    "Gideão",
    "Jefté"
   ],
   "a": 2,
   "e": "Deus reduziu o exército de Gideão para mostrar que a vitória vem dele."
  },
  {
   "q": "Quem foi o amigo leal de Davi, filho do rei Saul?",
   "o": [
    "Abner",
    "Jônatas",
    "Joabe",
    "Absalão"
   ],
   "a": 1,
   "e": "Jônatas fez aliança de amizade com Davi."
  },
  {
   "q": "Quem foi o coletor de impostos que subiu num sicômoro para ver Jesus?",
   "o": [
    "Zaqueu",
    "Mateus",
    "Levi",
    "Nicodemos"
   ],
   "a": 0,
   "e": "Jesus foi à casa de Zaqueu e a salvação entrou ali."
  },
  {
   "q": "Qual fariseu procurou Jesus de noite e ouviu: é necessário nascer de novo?",
   "o": [
    "Gamaliel",
    "Zaqueu",
    "José de Arimateia",
    "Nicodemos"
   ],
   "a": 3,
   "e": "A conversa com Nicodemos está em João 3."
  },
  {
   "q": "Quem foi o primeiro mártir da igreja, apedrejado por pregar Jesus?",
   "o": [
    "Tiago",
    "Filipe",
    "Estêvão",
    "Barnabé"
   ],
   "a": 2,
   "e": "Estêvão viu os céus abertos antes de morrer."
  },
  {
   "q": "Quem era Saulo de Tarso depois de ser transformado por Jesus?",
   "o": [
    "O apóstolo Pedro",
    "O apóstolo Paulo",
    "Barnabé",
    "Silas"
   ],
   "a": 1,
   "e": "Na estrada de Damasco, Saulo encontrou Jesus e virou Paulo."
  },
  {
   "q": "Quem foi o jovem que serviu a Deus no templo desde menino e ouviu a voz do Senhor à noite?",
   "o": [
    "Samuel",
    "Eli",
    "Elcana",
    "Natã"
   ],
   "a": 0,
   "e": "Samuel respondeu: fala, Senhor, que o teu servo ouve."
  }
 ],
 "parabolas": [
  {
   "q": "Na parábola do filho pródigo, o pai fez o quê quando o filho voltou?",
   "o": [
    "Mandou o filho embora",
    "Correu ao seu encontro e fez uma festa",
    "Deu uma bronca e o ignorou",
    "Pediu que trabalhasse como empregado"
   ],
   "a": 1,
   "e": "O pai o abraçou e celebrou, mostrando o amor de Deus."
  },
  {
   "q": "Na parábola do bom samaritano, quem ajudou o homem ferido?",
   "o": [
    "Um samaritano",
    "Um sacerdote",
    "Um levita",
    "Um soldado romano"
   ],
   "a": 0,
   "e": "O samaritano parou, cuidou e pagou a hospedagem."
  },
  {
   "q": "Na parábola da ovelha perdida, quantas ovelhas o pastor deixou para buscar a que se perdeu?",
   "o": [
    "Dez",
    "Cinquenta",
    "Cem",
    "Noventa e nove"
   ],
   "a": 3,
   "e": "Para Deus cada pessoa importa, e Ele vai buscar quem se perdeu."
  },
  {
   "q": "Na parábola das dez virgens, o que faltou às cinco insensatas?",
   "o": [
    "Roupas limpas",
    "Pão",
    "Azeite para as lâmpadas",
    "Convite para a festa"
   ],
   "a": 2,
   "e": "Jesus pede que estejamos preparados e vigiando."
  },
  {
   "q": "Sobre o que o homem prudente construiu a sua casa?",
   "o": [
    "Sobre a areia",
    "Sobre a rocha",
    "Sobre um monte de pedras",
    "Sobre a água"
   ],
   "a": 1,
   "e": "Quem ouve e pratica a Palavra tem a vida firme na Rocha."
  },
  {
   "q": "Com o que Jesus compara o Reino de Deus na parábola do grão?",
   "o": [
    "Com uma semente de mostarda",
    "Com uma pedra",
    "Com uma árvore enorme desde o início",
    "Com uma lâmpada"
   ],
   "a": 0,
   "e": "Pequena no começo, ela cresce e se torna uma grande árvore."
  },
  {
   "q": "Na parábola do fariseu e do publicano, quem voltou justificado para casa?",
   "o": [
    "O fariseu que se achava justo",
    "Os dois",
    "Nenhum deles",
    "O publicano que pediu misericórdia"
   ],
   "a": 3,
   "e": "Deus acolhe o coração humilde."
  },
  {
   "q": "Na parábola do semeador, o que acontece com a semente que cai em boa terra?",
   "o": [
    "Seca no sol",
    "É comida pelas aves",
    "Dá fruto, a trinta, sessenta e cem por um",
    "É sufocada pelos espinhos"
   ],
   "a": 2,
   "e": "A boa terra representa o coração que ouve e guarda a Palavra."
  },
  {
   "q": "Na parábola dos talentos, o que o senhor esperava dos servos?",
   "o": [
    "Que escondessem o dinheiro",
    "Que fizessem render o que receberam",
    "Que gastassem tudo",
    "Que devolvessem sem mexer"
   ],
   "a": 1,
   "e": "Deus quer que usemos bem o que Ele nos confiou."
  },
  {
   "q": "Na parábola da moeda perdida, o que a mulher fez ao encontrá-la?",
   "o": [
    "Chamou as amigas para se alegrarem",
    "Guardou em segredo",
    "Gastou na mesma hora",
    "Deu aos pobres"
   ],
   "a": 0,
   "e": "Há alegria no céu por um pecador que se arrepende."
  },
  {
   "q": "Na parábola do rico insensato, o que o homem planejou fazer com a colheita?",
   "o": [
    "Dar aos pobres",
    "Vender tudo",
    "Plantar mais terras",
    "Construir celeiros maiores"
   ],
   "a": 3,
   "e": "Deus lhe disse: insensato, esta noite pedirão a tua alma."
  },
  {
   "q": "Na parábola dos trabalhadores da vinha, o que todos receberam no fim do dia?",
   "o": [
    "Pagamento proporcional",
    "Nada",
    "O mesmo pagamento",
    "Uma parte da colheita"
   ],
   "a": 2,
   "e": "O dono foi generoso e pagou a todos o combinado."
  },
  {
   "q": "Na parábola do credor incompassivo, o que o servo perdoado fez com o colega?",
   "o": [
    "Perdoou também",
    "Mandou prendê-lo",
    "Deu mais prazo",
    "Pagou a dívida dele"
   ],
   "a": 1,
   "e": "Quem recebeu perdão deve perdoar."
  },
  {
   "q": "Na parábola da festa de casamento, o que os convidados fizeram?",
   "o": [
    "Deram desculpas para não ir",
    "Vieram todos",
    "Trouxeram presentes",
    "Chegaram tarde"
   ],
   "a": 0,
   "e": "O rei então chamou pobres e necessitados."
  },
  {
   "q": "Na parábola do fermento, o que ele faz com a massa?",
   "o": [
    "Deixa amarga",
    "Estraga",
    "Endurece",
    "Leveda toda a massa"
   ],
   "a": 3,
   "e": "O Reino cresce e transforma por dentro."
  },
  {
   "q": "Na parábola da semente de mostarda, ela é a menor das sementes e vira...",
   "o": [
    "Uma videira",
    "Um campo de trigo",
    "Uma árvore onde as aves fazem ninho",
    "Uma palmeira"
   ],
   "a": 2,
   "e": "O Reino começa pequeno e cresce muito."
  },
  {
   "q": "Na parábola do tesouro escondido, o que o homem fez ao achá-lo?",
   "o": [
    "Contou aos vizinhos",
    "Vendeu tudo para comprar o campo",
    "Deixou lá",
    "Guardou em casa"
   ],
   "a": 1,
   "e": "O Reino vale mais que tudo."
  },
  {
   "q": "Na parábola do joio e do trigo, quando os dois são separados?",
   "o": [
    "Na colheita",
    "Na semeadura",
    "Imediatamente",
    "Na primavera"
   ],
   "a": 0,
   "e": "Jesus explica que a colheita é o fim dos tempos."
  },
  {
   "q": "Na parábola do administrador infiel, o que o patrão fez ao saber da sua esperteza?",
   "o": [
    "Prendeu-o",
    "Deu-lhe mais bens",
    "Perdoou a dívida",
    "Elogiou a prudência dele"
   ],
   "a": 3,
   "e": "Jesus ensina a usar bem os bens."
  },
  {
   "q": "Na parábola do amigo importuno, o que o amigo pediu à meia-noite?",
   "o": [
    "Dinheiro",
    "Óleo",
    "Três pães",
    "Uma ovelha"
   ],
   "a": 2,
   "e": "Jesus ensina a perseverar na oração."
  },
  {
   "q": "Na parábola da viúva persistente, o que ela pedia ao juiz?",
   "o": [
    "Dinheiro",
    "Justiça contra o adversário",
    "Uma casa",
    "Comida"
   ],
   "a": 1,
   "e": "Jesus ensina a orar sempre e nunca desanimar."
  },
  {
   "q": "Na parábola do filho pródigo, qual irmão ficou com raiva da festa?",
   "o": [
    "O filho mais velho",
    "O filho mais novo",
    "Os dois",
    "Nenhum"
   ],
   "a": 0,
   "e": "O pai o convidou a participar da alegria."
  },
  {
   "q": "Na parábola das minas e talentos, o que fez o servo que enterrou o talento?",
   "o": [
    "Investiu",
    "Gastou",
    "Doou",
    "Guardou por medo"
   ],
   "a": 3,
   "e": "O senhor o chamou de servo mau e negligente."
  },
  {
   "q": "Na parábola das ovelhas e dos cabritos, quem ganha a vida eterna?",
   "o": [
    "Os que oraram muito",
    "Os mais ricos",
    "Os que serviram aos pequeninos",
    "Os que jejuaram"
   ],
   "a": 2,
   "e": "O que fizestes a um destes pequeninos, a mim o fizestes."
  },
  {
   "q": "Na parábola do semeador, o que representa a semente?",
   "o": [
    "O dinheiro",
    "A Palavra de Deus",
    "Os discípulos",
    "As obras"
   ],
   "a": 1,
   "e": "Jesus explicou que a semente é a Palavra."
  },
  {
   "q": "Na parábola da figueira estéril, o que o vinhateiro pediu ao dono?",
   "o": [
    "Mais um ano de cuidado",
    "Cortá-la logo",
    "Plantar outra",
    "Arrancar a raiz"
   ],
   "a": 0,
   "e": "Misericórdia e tempo para dar fruto."
  },
  {
   "q": "Na parábola das duas casas, o que fez a casa sobre a areia cair?",
   "o": [
    "Um terremoto",
    "Um incêndio",
    "Ladrões",
    "A chuva, os rios e o vento"
   ],
   "a": 3,
   "e": "Quem ouve e não pratica é como quem constrói na areia."
  },
  {
   "q": "Na parábola do bom pastor, o que o bom pastor faz pelas ovelhas?",
   "o": [
    "Vende-as",
    "Abandona-as",
    "Dá a vida por elas",
    "Cobra por elas"
   ],
   "a": 2,
   "e": "Jesus disse: eu sou o bom pastor."
  }
 ],
 "milagres": [
  {
   "q": "Qual foi o primeiro milagre de Jesus, em Caná da Galileia?",
   "o": [
    "Transformou água em vinho",
    "Curou um cego",
    "Multiplicou pães",
    "Acalmou o mar"
   ],
   "a": 0,
   "e": "Em uma festa de casamento, Jesus manifestou a sua glória."
  },
  {
   "q": "Quantos pães e peixes Jesus usou para alimentar cinco mil pessoas?",
   "o": [
    "Sete pães e poucos peixes",
    "Doze pães",
    "Dez peixes",
    "Cinco pães e dois peixes"
   ],
   "a": 3,
   "e": "Jesus agradeceu, partiu e sobraram doze cestos."
  },
  {
   "q": "Quem Jesus ressuscitou depois de quatro dias no túmulo?",
   "o": [
    "Jairo",
    "Tiago",
    "Lázaro",
    "Estêvão"
   ],
   "a": 2,
   "e": "Jesus disse: Lázaro, vem para fora!"
  },
  {
   "q": "Sobre o que Jesus andou?",
   "o": [
    "Sobre o rio Jordão",
    "Sobre o mar",
    "Sobre o deserto",
    "Sobre as nuvens"
   ],
   "a": 1,
   "e": "Pedro também andou sobre as águas enquanto olhava para Jesus."
  },
  {
   "q": "O que Jesus fez diante da tempestade que assustou os discípulos?",
   "o": [
    "Repreendeu o vento e o mar e fez calmaria",
    "Mandou remar mais rápido",
    "Voltou à praia nadando",
    "Foi dormir sem fazer nada"
   ],
   "a": 0,
   "e": "Até o vento e o mar obedecem à voz de Jesus."
  },
  {
   "q": "Como se chamava o cego que gritava por Jesus em Jericó?",
   "o": [
    "Zaqueu",
    "Nicodemos",
    "Barrabás",
    "Bartimeu"
   ],
   "a": 3,
   "e": "Bartimeu clamou, foi curado e seguiu Jesus."
  },
  {
   "q": "Jesus ressuscitou a filha de qual homem, chefe da sinagoga?",
   "o": [
    "Pilatos",
    "Caifás",
    "Jairo",
    "Zaqueu"
   ],
   "a": 2,
   "e": "Jesus disse: menina, levanta-te!"
  },
  {
   "q": "Há quantos anos a mulher que tocou no manto de Jesus sofria de hemorragia?",
   "o": [
    "Três anos",
    "Doze anos",
    "Sete anos",
    "Quarenta anos"
   ],
   "a": 1,
   "e": "Ela tocou com fé e foi curada."
  },
  {
   "q": "Dos dez leprosos curados, quantos voltaram para agradecer?",
   "o": [
    "Um",
    "Todos",
    "Cinco",
    "Nenhum"
   ],
   "a": 0,
   "e": "Só um voltou, e era samaritano. Gratidão agrada a Deus."
  },
  {
   "q": "Qual pescador disse: na tua palavra lançarei as redes?",
   "o": [
    "Tomé",
    "Filipe",
    "Mateus",
    "Simão Pedro"
   ],
   "a": 3,
   "e": "A rede encheu tanto que quase se rompia."
  },
  {
   "q": "Quantos jarros de água Jesus transformou em vinho em Caná?",
   "o": [
    "Três",
    "Doze",
    "Seis",
    "Quatro"
   ],
   "a": 2,
   "e": "Eram seis talhas de pedra."
  },
  {
   "q": "Quantas pessoas, sem contar mulheres e crianças, Jesus alimentou com cinco pães e dois peixes?",
   "o": [
    "Quatro mil",
    "Cinco mil homens",
    "Doze mil",
    "Mil"
   ],
   "a": 1,
   "e": "Sobraram doze cestos de pedaços."
  },
  {
   "q": "Quantos cestos sobraram na multiplicação dos pães para cinco mil?",
   "o": [
    "Doze",
    "Sete",
    "Cinco",
    "Dez"
   ],
   "a": 0,
   "e": "Nada foi desperdiçado."
  },
  {
   "q": "Qual pescador começou a afundar quando andou sobre as águas até Jesus?",
   "o": [
    "João",
    "André",
    "Tiago",
    "Pedro"
   ],
   "a": 3,
   "e": "Pedro olhou para o vento e teve medo; Jesus o segurou."
  },
  {
   "q": "Quem Jesus curou da cegueira passando lama nos olhos e mandando lavar no tanque de Siloé?",
   "o": [
    "Bartimeu",
    "Um leproso",
    "Um cego de nascença",
    "Um paralítico"
   ],
   "a": 2,
   "e": "Está em João 9."
  },
  {
   "q": "Qual homem estava há 38 anos doente junto ao tanque de Betesda?",
   "o": [
    "Um cego",
    "Um paralítico",
    "Um leproso",
    "Um surdo"
   ],
   "a": 1,
   "e": "Jesus disse: levanta-te, toma o teu leito e anda."
  },
  {
   "q": "Quem Jesus ressuscitou no meio do caminho do enterro, em Naim?",
   "o": [
    "O filho único de uma viúva",
    "Lázaro",
    "A filha de Jairo",
    "Dorcas"
   ],
   "a": 0,
   "e": "Jesus teve compaixão da mãe."
  },
  {
   "q": "Quando Jesus acalmou a tempestade, onde dormia?",
   "o": [
    "Na praia",
    "Na proa",
    "Em terra",
    "Na popa do barco, sobre um travesseiro"
   ],
   "a": 3,
   "e": "Os discípulos o acordaram com medo."
  },
  {
   "q": "Em qual cidade Jesus curou o servo do centurião só com a palavra?",
   "o": [
    "Nazaré",
    "Jericó",
    "Cafarnaum",
    "Betânia"
   ],
   "a": 2,
   "e": "O centurião disse: dize apenas uma palavra."
  },
  {
   "q": "Em qual lugar Jesus curou a sogra de Pedro de uma febre?",
   "o": [
    "No templo",
    "Em casa de Pedro, em Cafarnaum",
    "Num barco",
    "Em Jericó"
   ],
   "a": 1,
   "e": "Ela se levantou e passou a servi-los."
  },
  {
   "q": "O que Jesus disse a Lázaro à porta do túmulo?",
   "o": [
    "Lázaro, vem para fora!",
    "Levanta-te e anda",
    "Sê limpo",
    "Efatá"
   ],
   "a": 0,
   "e": "Lázaro saiu ainda enfaixado."
  },
  {
   "q": "Qual era a palavra de Jesus que significa abre-te, ao curar um surdo?",
   "o": [
    "Talita cumi",
    "Maranata",
    "Aleluia",
    "Efatá"
   ],
   "a": 3,
   "e": "Está em Marcos 7."
  },
  {
   "q": "Quem Jesus curou ao dizer talita cumi, que quer dizer menina, levanta-te?",
   "o": [
    "A sogra de Pedro",
    "A samaritana",
    "A filha de Jairo",
    "Maria Madalena"
   ],
   "a": 2,
   "e": "Ela tinha doze anos."
  },
  {
   "q": "O que aconteceu na pesca milagrosa quando Pedro lançou a rede de novo?",
   "o": [
    "Não pegaram nada",
    "Pegaram tantos peixes que a rede rompia",
    "Pegaram só um peixe",
    "A rede afundou"
   ],
   "a": 1,
   "e": "Pedro disse: afasta-te de mim, sou pecador."
  },
  {
   "q": "De onde veio a moeda para pagar o imposto do templo, segundo Jesus?",
   "o": [
    "Da boca de um peixe",
    "Do bolso de Judas",
    "Do cofre do templo",
    "De uma viúva"
   ],
   "a": 0,
   "e": "Jesus mandou Pedro lançar o anzol."
  },
  {
   "q": "Quantos cegos de Jericó clamaram a Jesus em Mateus 20?",
   "o": [
    "Um",
    "Três",
    "Quatro",
    "Dois"
   ],
   "a": 3,
   "e": "Eles gritaram: Senhor, Filho de Davi, tem compaixão de nós."
  },
  {
   "q": "Qual o nome do homem cuja orelha Jesus curou no Getsêmani?",
   "o": [
    "Caifás",
    "Anás",
    "Malco",
    "Barrabás"
   ],
   "a": 2,
   "e": "Pedro havia cortado a orelha do servo do sumo sacerdote."
  },
  {
   "q": "Quem foi curado da lepra ao mergulhar sete vezes no rio Jordão, no Antigo Testamento?",
   "o": [
    "Geazi",
    "Naamã",
    "Eliseu",
    "Ezequias"
   ],
   "a": 1,
   "e": "Naamã obedeceu ao profeta Eliseu e ficou limpo."
  }
 ],
 "biblia": [
  {
   "q": "Qual é o primeiro livro da Bíblia?",
   "o": [
    "Êxodo",
    "Mateus",
    "Gênesis",
    "Salmos"
   ],
   "a": 2,
   "e": "Gênesis significa princípio e conta a criação."
  },
  {
   "q": "Quantos livros tem a Bíblia protestante?",
   "o": [
    "72",
    "66",
    "39",
    "27"
   ],
   "a": 1,
   "e": "São 39 no Antigo Testamento e 27 no Novo."
  },
  {
   "q": "Qual é o último livro da Bíblia?",
   "o": [
    "Apocalipse",
    "Judas",
    "Malaquias",
    "Atos"
   ],
   "a": 0,
   "e": "Apocalipse revela a vitória final de Jesus."
  },
  {
   "q": "Qual salmo começa com: O Senhor é o meu pastor, nada me faltará?",
   "o": [
    "Salmo 1",
    "Salmo 91",
    "Salmo 150",
    "Salmo 23"
   ],
   "a": 3,
   "e": "Um dos salmos mais amados, escrito por Davi."
  },
  {
   "q": "Quem escreveu a maior parte dos Salmos?",
   "o": [
    "Salomão",
    "Moisés",
    "Davi",
    "Asafe"
   ],
   "a": 2,
   "e": "Davi, o rei e poeta, escreveu muitos salmos."
  },
  {
   "q": "Qual é o primeiro livro do Novo Testamento?",
   "o": [
    "Marcos",
    "Mateus",
    "João",
    "Romanos"
   ],
   "a": 1,
   "e": "Mateus abre o Novo Testamento com a genealogia de Jesus."
  },
  {
   "q": "Quantos evangelhos há no Novo Testamento?",
   "o": [
    "Quatro",
    "Três",
    "Cinco",
    "Doze"
   ],
   "a": 0,
   "e": "Mateus, Marcos, Lucas e João."
  },
  {
   "q": "Em qual livro está o famoso capítulo sobre o amor: o amor é paciente, é bondoso?",
   "o": [
    "Romanos",
    "Gálatas",
    "Tiago",
    "1 Coríntios"
   ],
   "a": 3,
   "e": "É o capítulo 13 de 1 Coríntios."
  },
  {
   "q": "Quem escreveu o livro de Atos dos Apóstolos?",
   "o": [
    "Paulo",
    "Pedro",
    "Lucas",
    "João"
   ],
   "a": 2,
   "e": "Lucas escreveu o Evangelho e também Atos."
  },
  {
   "q": "A quem é atribuída a maior parte do livro de Provérbios?",
   "o": [
    "Davi",
    "Salomão",
    "Moisés",
    "Isaías"
   ],
   "a": 1,
   "e": "Salomão pediu sabedoria a Deus e a recebeu."
  },
  {
   "q": "Quantos livros tem o Novo Testamento?",
   "o": [
    "27",
    "39",
    "66",
    "24"
   ],
   "a": 0,
   "e": "O Antigo tem 39 e o Novo tem 27."
  },
  {
   "q": "Quantos livros tem o Antigo Testamento na Bíblia protestante?",
   "o": [
    "27",
    "46",
    "66",
    "39"
   ],
   "a": 3,
   "e": "Somados aos 27 do Novo, formam 66 livros."
  },
  {
   "q": "Quais são os cinco primeiros livros da Bíblia chamados?",
   "o": [
    "Profetas",
    "Evangelhos",
    "Pentateuco",
    "Epístolas"
   ],
   "a": 2,
   "e": "Atribuídos a Moisés."
  },
  {
   "q": "Qual é o maior livro da Bíblia em número de capítulos?",
   "o": [
    "Isaías",
    "Salmos",
    "Gênesis",
    "Jeremias"
   ],
   "a": 1,
   "e": "Salmos tem 150 capítulos."
  },
  {
   "q": "Qual é o menor capítulo da Bíblia, com apenas dois versículos?",
   "o": [
    "Salmo 117",
    "Salmo 23",
    "Salmo 1",
    "Salmo 100"
   ],
   "a": 0,
   "e": "É um chamado ao louvor a todas as nações."
  },
  {
   "q": "Em qual idioma foi escrita a maior parte do Novo Testamento?",
   "o": [
    "Hebraico",
    "Latim",
    "Aramaico",
    "Grego"
   ],
   "a": 3,
   "e": "O grego comum, chamado koiné."
  },
  {
   "q": "Em qual idioma foi escrita a maior parte do Antigo Testamento?",
   "o": [
    "Grego",
    "Latim",
    "Hebraico",
    "Árabe"
   ],
   "a": 2,
   "e": "Com pequenas partes em aramaico."
  },
  {
   "q": "Quem escreveu a maioria das cartas do Novo Testamento?",
   "o": [
    "Pedro",
    "Paulo",
    "João",
    "Tiago"
   ],
   "a": 1,
   "e": "Paulo escreveu treze cartas."
  },
  {
   "q": "Qual livro é o último dos evangelhos na ordem da Bíblia?",
   "o": [
    "João",
    "Lucas",
    "Marcos",
    "Mateus"
   ],
   "a": 0,
   "e": "A ordem é Mateus, Marcos, Lucas e João."
  },
  {
   "q": "Quem escreveu o Apocalipse?",
   "o": [
    "Paulo",
    "Pedro",
    "Judas",
    "João"
   ],
   "a": 3,
   "e": "João recebeu a revelação na ilha de Patmos."
  },
  {
   "q": "Qual livro conta a história da igreja nascente após a ascensão de Jesus?",
   "o": [
    "Romanos",
    "Gálatas",
    "Atos",
    "Hebreus"
   ],
   "a": 2,
   "e": "Escrito por Lucas."
  },
  {
   "q": "Qual livro do Antigo Testamento tem o menor número de capítulos, só um?",
   "o": [
    "Jonas",
    "Obadias",
    "Naum",
    "Ageu"
   ],
   "a": 1,
   "e": "Obadias tem um único capítulo."
  },
  {
   "q": "Como se chamam os livros de Gênesis a Deuteronômio em conjunto?",
   "o": [
    "A Lei",
    "Os Profetas",
    "Os Escritos",
    "A Sabedoria"
   ],
   "a": 0,
   "e": "Também chamados de Torá."
  },
  {
   "q": "Qual é o livro poético sobre o amor entre noivo e noiva?",
   "o": [
    "Provérbios",
    "Eclesiastes",
    "Lamentações",
    "Cantares de Salomão"
   ],
   "a": 3,
   "e": "Também chamado Cântico dos Cânticos."
  },
  {
   "q": "Qual livro registra as lamentações pela destruição de Jerusalém?",
   "o": [
    "Jeremias",
    "Ezequiel",
    "Lamentações",
    "Daniel"
   ],
   "a": 2,
   "e": "Tradicionalmente atribuído a Jeremias."
  },
  {
   "q": "Qual carta termina com a armadura de Deus?",
   "o": [
    "Gálatas",
    "Efésios",
    "Filipenses",
    "Colossenses"
   ],
   "a": 1,
   "e": "Efésios 6 fala do escudo da fé e da espada do Espírito."
  },
  {
   "q": "Qual livro fala da justificação pela fé e foi escrito aos cristãos de Roma?",
   "o": [
    "Romanos",
    "Hebreus",
    "Tiago",
    "Gálatas"
   ],
   "a": 0,
   "e": "A carta aos Romanos explica o evangelho."
  },
  {
   "q": "Qual é o capítulo mais citado do amor cristão?",
   "o": [
    "Romanos 12",
    "João 3",
    "Mateus 5",
    "1 Coríntios 13"
   ],
   "a": 3,
   "e": "O amor é paciente, é bondoso."
  }
 ],
 "criacao": [
  {
   "q": "Em quantos dias Deus criou os céus e a terra, antes de descansar?",
   "o": [
    "Três dias",
    "Sete dias de trabalho",
    "Doze dias",
    "Seis dias"
   ],
   "a": 3,
   "e": "No sétimo dia Deus descansou."
  },
  {
   "q": "Quem foram o primeiro casal criado por Deus?",
   "o": [
    "Abraão e Sara",
    "Isaque e Rebeca",
    "Adão e Eva",
    "Noé e Naamá"
   ],
   "a": 2,
   "e": "Deus formou o homem do pó e deu-lhe Eva como companheira."
  },
  {
   "q": "Quais eram os dois filhos de Adão e Eva citados primeiro?",
   "o": [
    "Esaú e Jacó",
    "Caim e Abel",
    "Moisés e Aarão",
    "Sem e Cam"
   ],
   "a": 1,
   "e": "Caim e Abel, os primeiros filhos."
  },
  {
   "q": "Quantos dias e noites choveu no dilúvio?",
   "o": [
    "Quarenta",
    "Sete",
    "Cem",
    "Doze"
   ],
   "a": 0,
   "e": "Choveu quarenta dias e quarenta noites."
  },
  {
   "q": "Qual foi o sinal da aliança de Deus com Noé?",
   "o": [
    "Uma estrela",
    "Uma nuvem de fogo",
    "Uma pomba de ouro",
    "O arco-íris"
   ],
   "a": 3,
   "e": "O arco-íris lembra a promessa de que não haverá outro dilúvio."
  },
  {
   "q": "Como se chamou o filho da promessa de Abraão e Sara?",
   "o": [
    "Ismael",
    "Jacó",
    "Isaque",
    "José"
   ],
   "a": 2,
   "e": "Isaque nasceu quando Abraão e Sara já eram idosos."
  },
  {
   "q": "Quantos filhos teve Jacó, que formaram as tribos de Israel?",
   "o": [
    "Sete",
    "Doze",
    "Dez",
    "Quatro"
   ],
   "a": 1,
   "e": "Os doze filhos de Jacó deram nome às doze tribos."
  },
  {
   "q": "Qual mar Deus abriu para o povo de Israel passar a pé enxuto?",
   "o": [
    "O Mar Vermelho",
    "O Mar Morto",
    "O Mar da Galileia",
    "O Mar Mediterrâneo"
   ],
   "a": 0,
   "e": "Deus livrou o povo das mãos de Faraó."
  },
  {
   "q": "Qual foi a última praga enviada ao Egito?",
   "o": [
    "As rãs",
    "A escuridão",
    "Os gafanhotos",
    "A morte dos primogênitos"
   ],
   "a": 3,
   "e": "A Páscoa lembra o livramento do povo."
  },
  {
   "q": "Quantos anos o povo de Israel andou no deserto?",
   "o": [
    "Dez anos",
    "Setenta anos",
    "Quarenta anos",
    "Cem anos"
   ],
   "a": 2,
   "e": "Foram quarenta anos até entrarem na terra prometida."
  },
  {
   "q": "O que Deus criou no primeiro dia?",
   "o": [
    "O sol",
    "A luz",
    "Os animais",
    "O homem"
   ],
   "a": 1,
   "e": "Haja luz, e houve luz."
  },
  {
   "q": "O que Deus criou no sexto dia?",
   "o": [
    "Os animais da terra e o homem",
    "As aves",
    "As plantas",
    "O firmamento"
   ],
   "a": 0,
   "e": "No sexto dia Deus criou o ser humano."
  },
  {
   "q": "O que Deus fez no sétimo dia?",
   "o": [
    "Criou o homem",
    "Criou a mulher",
    "Separou as águas",
    "Descansou"
   ],
   "a": 3,
   "e": "Deus abençoou e santificou o sétimo dia."
  },
  {
   "q": "De que Deus formou o homem?",
   "o": [
    "Da água",
    "Da pedra",
    "Do pó da terra",
    "Do fogo"
   ],
   "a": 2,
   "e": "Deus soprou nele o fôlego de vida."
  },
  {
   "q": "De onde Deus formou Eva?",
   "o": [
    "Do pó",
    "De uma costela de Adão",
    "Da água",
    "De uma pedra"
   ],
   "a": 1,
   "e": "Deus fez a mulher da costela de Adão."
  },
  {
   "q": "Qual era o nome do jardim onde Adão e Eva viveram?",
   "o": [
    "Éden",
    "Getsêmani",
    "Canaã",
    "Sião"
   ],
   "a": 0,
   "e": "O jardim ficava no Éden."
  },
  {
   "q": "Qual animal enganou Eva no jardim?",
   "o": [
    "O leão",
    "O corvo",
    "A raposa",
    "A serpente"
   ],
   "a": 3,
   "e": "A serpente a levou a duvidar da ordem de Deus."
  },
  {
   "q": "Qual filho de Adão matou o irmão?",
   "o": [
    "Sete",
    "Abel",
    "Caim",
    "Enoque"
   ],
   "a": 2,
   "e": "Caim matou Abel por inveja."
  },
  {
   "q": "Qual homem andou com Deus e foi levado sem ver a morte?",
   "o": [
    "Matusalém",
    "Enoque",
    "Noé",
    "Lameque"
   ],
   "a": 1,
   "e": "Enoque andou com Deus e já não era visto."
  },
  {
   "q": "Qual homem da Bíblia viveu mais, 969 anos?",
   "o": [
    "Matusalém",
    "Adão",
    "Noé",
    "Enoque"
   ],
   "a": 0,
   "e": "Matusalém foi o avô de Noé."
  },
  {
   "q": "O que aconteceu na torre de Babel?",
   "o": [
    "Houve um dilúvio",
    "Houve um terremoto",
    "Surgiu uma praga",
    "Deus confundiu as línguas"
   ],
   "a": 3,
   "e": "O povo foi espalhado pela terra."
  },
  {
   "q": "Qual pássaro Noé soltou e voltou com um ramo de oliveira?",
   "o": [
    "O corvo",
    "A águia",
    "A pomba",
    "O pardal"
   ],
   "a": 2,
   "e": "O ramo mostrou que as águas baixavam."
  },
  {
   "q": "Qual era a terra onde Abraão foi chamado a morar?",
   "o": [
    "Egito",
    "Canaã",
    "Babilônia",
    "Assíria"
   ],
   "a": 1,
   "e": "Deus prometeu a terra à sua descendência."
  },
  {
   "q": "De qual cidade Abraão saiu ao ser chamado por Deus?",
   "o": [
    "Ur dos caldeus",
    "Nínive",
    "Jericó",
    "Betel"
   ],
   "a": 0,
   "e": "Abraão saiu de Ur e foi para Harã e depois Canaã."
  },
  {
   "q": "O que Jacó viu em sonho em Betel?",
   "o": [
    "Uma sarça",
    "Uma pomba",
    "Um rio",
    "Uma escada que chegava ao céu"
   ],
   "a": 3,
   "e": "Anjos subiam e desciam por ela."
  },
  {
   "q": "Com quem Jacó lutou até o amanhecer?",
   "o": [
    "Com Esaú",
    "Com Labão",
    "Com um homem de Deus",
    "Com um leão"
   ],
   "a": 2,
   "e": "Ali seu nome mudou para Israel."
  },
  {
   "q": "Qual era a esposa de Isaque?",
   "o": [
    "Raquel",
    "Rebeca",
    "Lia",
    "Sara"
   ],
   "a": 1,
   "e": "Rebeca veio de Harã."
  },
  {
   "q": "Qual presente especial Jacó deu a José?",
   "o": [
    "Uma túnica de várias cores",
    "Um anel",
    "Uma coroa",
    "Um cajado"
   ],
   "a": 0,
   "e": "Os irmãos tiveram inveja de José."
  }
 ],
 "jesus": [
  {
   "q": "Em qual cidade Jesus nasceu?",
   "o": [
    "Nazaré",
    "Belém",
    "Jerusalém",
    "Cafarnaum"
   ],
   "a": 1,
   "e": "Jesus nasceu em Belém, como o profeta anunciou."
  },
  {
   "q": "Quem batizou Jesus no rio Jordão?",
   "o": [
    "João Batista",
    "Pedro",
    "Tiago",
    "Zacarias"
   ],
   "a": 0,
   "e": "João preparou o caminho para o Senhor."
  },
  {
   "q": "Quantos discípulos Jesus escolheu?",
   "o": [
    "Sete",
    "Setenta",
    "Três",
    "Doze"
   ],
   "a": 3,
   "e": "Os doze apóstolos andaram com Jesus."
  },
  {
   "q": "Quantos dias Jesus jejuou no deserto?",
   "o": [
    "Sete dias",
    "Três dias",
    "Quarenta dias",
    "Dez dias"
   ],
   "a": 2,
   "e": "Jesus venceu as tentações com a Palavra."
  },
  {
   "q": "Qual discípulo traiu Jesus?",
   "o": [
    "Tomé",
    "Judas Iscariotes",
    "Bartolomeu",
    "Mateus"
   ],
   "a": 1,
   "e": "Judas entregou Jesus por trinta moedas de prata."
  },
  {
   "q": "Em que dia Jesus ressuscitou?",
   "o": [
    "No terceiro dia",
    "No sétimo dia",
    "No mesmo dia da morte",
    "No quadragésimo dia"
   ],
   "a": 0,
   "e": "A pedra foi removida e o túmulo estava vazio."
  },
  {
   "q": "Como termina a frase: Bem-aventurados os pobres de espírito, porque deles é...",
   "o": [
    "A terra",
    "A paz",
    "A vida na terra",
    "O reino dos céus"
   ],
   "a": 3,
   "e": "Faz parte do Sermão do Monte."
  },
  {
   "q": "Em qual jardim Jesus orou antes de ser preso?",
   "o": [
    "Éden",
    "Betânia",
    "Getsêmani",
    "Siloé"
   ],
   "a": 2,
   "e": "Ali Jesus orou: seja feita a tua vontade."
  },
  {
   "q": "Que festa judaica Jesus celebrou na última ceia com os discípulos?",
   "o": [
    "Pentecostes",
    "A Páscoa",
    "A Festa dos Tabernáculos",
    "O Purim"
   ],
   "a": 1,
   "e": "Na ceia, Jesus partiu o pão e deu o cálice."
  },
  {
   "q": "O que Jesus disse a Pedro depois da ressurreição, perguntando três vezes?",
   "o": [
    "Tu me amas? Apascenta as minhas ovelhas",
    "Tu me negaste, vai embora",
    "Constrói um templo",
    "Volta a pescar"
   ],
   "a": 0,
   "e": "Jesus restaurou Pedro e o confirmou no cuidado do rebanho."
  },
  {
   "q": "Quem foi a mãe de Jesus?",
   "o": [
    "Isabel",
    "Marta",
    "Ana",
    "Maria"
   ],
   "a": 3,
   "e": "Maria recebeu o anúncio do anjo Gabriel."
  },
  {
   "q": "Quem foi o pai terreno de Jesus?",
   "o": [
    "Zacarias",
    "Joaquim",
    "José",
    "Tiago"
   ],
   "a": 2,
   "e": "José era carpinteiro."
  },
  {
   "q": "Em qual cidade Jesus cresceu?",
   "o": [
    "Belém",
    "Nazaré",
    "Jerusalém",
    "Cafarnaum"
   ],
   "a": 1,
   "e": "Jesus era chamado de nazareno."
  },
  {
   "q": "Quais foram os presentes dos magos ao menino Jesus?",
   "o": [
    "Ouro, incenso e mirra",
    "Pão, vinho e azeite",
    "Prata e jóias",
    "Sandálias e manto"
   ],
   "a": 0,
   "e": "Os magos vieram do Oriente adorar o Rei."
  },
  {
   "q": "O que Jesus era quando começou o ministério, aproximadamente?",
   "o": [
    "Doze anos",
    "Vinte anos",
    "Quarenta anos",
    "Trinta anos"
   ],
   "a": 3,
   "e": "Lucas diz que começou com cerca de trinta anos."
  },
  {
   "q": "O que o anjo disse aos pastores na noite do nascimento de Jesus?",
   "o": [
    "Preparai o caminho",
    "Vigiai",
    "Hoje vos nasceu o Salvador",
    "Não temais a morte"
   ],
   "a": 2,
   "e": "As boas novas foram dadas a pastores."
  },
  {
   "q": "Qual foi a primeira tentação de Jesus no deserto?",
   "o": [
    "Pular do templo",
    "Transformar pedras em pão",
    "Adorar o diabo",
    "Governar reinos"
   ],
   "a": 1,
   "e": "Jesus respondeu: nem só de pão viverá o homem."
  },
  {
   "q": "Em que monte Jesus pregou o famoso sermão das bem-aventuranças?",
   "o": [
    "No monte das bem-aventuranças, na Galileia",
    "No Sinai",
    "No Calvário",
    "No Carmelo"
   ],
   "a": 0,
   "e": "É o Sermão do Monte, em Mateus 5 a 7."
  },
  {
   "q": "Qual oração Jesus ensinou aos discípulos?",
   "o": [
    "Os Salmos",
    "O Shemá",
    "A bênção de Arão",
    "O Pai Nosso"
   ],
   "a": 3,
   "e": "Pai nosso, que estás nos céus."
  },
  {
   "q": "Quem foi o discípulo amado, que se reclinou no peito de Jesus na ceia?",
   "o": [
    "Pedro",
    "André",
    "João",
    "Filipe"
   ],
   "a": 2,
   "e": "João escreveu o quarto evangelho."
  },
  {
   "q": "O que Jesus lavou dos discípulos na última ceia?",
   "o": [
    "As mãos",
    "Os pés",
    "Os rostos",
    "As roupas"
   ],
   "a": 1,
   "e": "Ele deu exemplo de humildade e serviço."
  },
  {
   "q": "Como Jesus entrou em Jerusalém uma semana antes da cruz?",
   "o": [
    "Montado num jumentinho",
    "Num cavalo branco",
    "Numa carruagem",
    "A pé"
   ],
   "a": 0,
   "e": "A multidão gritou: hosana!"
  },
  {
   "q": "Qual era a inscrição na cruz de Jesus?",
   "o": [
    "O Messias",
    "O Filho de Deus",
    "O Salvador",
    "Jesus nazareno, o rei dos judeus"
   ],
   "a": 3,
   "e": "Escrita em hebraico, latim e grego."
  },
  {
   "q": "Quem emprestou o túmulo novo para sepultar Jesus?",
   "o": [
    "Nicodemos",
    "Pilatos",
    "José de Arimateia",
    "Lázaro"
   ],
   "a": 2,
   "e": "O túmulo era novo e aberto na rocha."
  },
  {
   "q": "A quem Jesus apareceu primeiro depois de ressuscitar?",
   "o": [
    "Pedro",
    "Maria Madalena",
    "Tomé",
    "João"
   ],
   "a": 1,
   "e": "Ela o encontrou junto ao túmulo."
  },
  {
   "q": "Qual discípulo duvidou até ver as marcas das mãos de Jesus?",
   "o": [
    "Tomé",
    "Filipe",
    "Natanael",
    "Mateus"
   ],
   "a": 0,
   "e": "Tomé disse depois: Senhor meu e Deus meu."
  },
  {
   "q": "O que Jesus disse antes de subir ao céu, sobre ir e fazer discípulos?",
   "o": [
    "O Sermão do Monte",
    "O Pai Nosso",
    "A Ceia",
    "A Grande Comissão"
   ],
   "a": 3,
   "e": "Ide, fazei discípulos de todas as nações."
  },
  {
   "q": "Onde Jesus subiu ao céu, segundo Atos?",
   "o": [
    "No Sinai",
    "No Hermom",
    "No monte das Oliveiras",
    "No Carmelo"
   ],
   "a": 2,
   "e": "Dois anjos disseram que ele voltaria."
  }
 ],
 "profetas": [
  {
   "q": "Qual profeta ungiu Davi como rei ainda jovem?",
   "o": [
    "Samuel",
    "Natã",
    "Elias",
    "Gade"
   ],
   "a": 0,
   "e": "Samuel foi à casa de Jessé em Belém."
  },
  {
   "q": "Qual profeta repreendeu Davi pelo pecado com Bate-Seba?",
   "o": [
    "Samuel",
    "Elias",
    "Ageu",
    "Natã"
   ],
   "a": 3,
   "e": "Natã contou a parábola da ovelhinha."
  },
  {
   "q": "Qual profeta desafiou os profetas de Baal no monte Carmelo?",
   "o": [
    "Eliseu",
    "Isaías",
    "Elias",
    "Amós"
   ],
   "a": 2,
   "e": "Deus respondeu com fogo do céu."
  },
  {
   "q": "Quem foi o sucessor de Elias?",
   "o": [
    "Jeremias",
    "Eliseu",
    "Samuel",
    "Jonas"
   ],
   "a": 1,
   "e": "Eliseu pediu porção dobrada do espírito de Elias."
  },
  {
   "q": "Qual profeta viu o Senhor assentado num trono alto e elevado e disse: eis-me aqui, envia-me?",
   "o": [
    "Isaías",
    "Jeremias",
    "Ezequiel",
    "Daniel"
   ],
   "a": 0,
   "e": "A visão de Isaías está em Isaías 6."
  },
  {
   "q": "Qual profeta é chamado de profeta chorão?",
   "o": [
    "Isaías",
    "Oseias",
    "Amós",
    "Jeremias"
   ],
   "a": 3,
   "e": "Jeremias chorava pela condição do povo."
  },
  {
   "q": "Qual profeta viu um vale de ossos secos que reviveram?",
   "o": [
    "Daniel",
    "Isaías",
    "Ezequiel",
    "Joel"
   ],
   "a": 2,
   "e": "Os ossos receberam fôlego e se levantaram."
  },
  {
   "q": "Qual profeta interpretou o sonho da estátua do rei Nabucodonosor?",
   "o": [
    "José",
    "Daniel",
    "Ezequiel",
    "Esdras"
   ],
   "a": 1,
   "e": "Daniel explicou a sucessão dos reinos."
  },
  {
   "q": "Quais três amigos de Daniel foram lançados na fornalha de fogo?",
   "o": [
    "Sadraque, Mesaque e Abede-Nego",
    "Pedro, Tiago e João",
    "Ananias, Safira e Barnabé",
    "Josué, Calebe e Arão"
   ],
   "a": 0,
   "e": "Um quarto homem andava com eles no fogo."
  },
  {
   "q": "Qual rei construiu o templo de Jerusalém?",
   "o": [
    "Davi",
    "Saul",
    "Ezequias",
    "Salomão"
   ],
   "a": 3,
   "e": "Davi planejou, mas Salomão construiu."
  },
  {
   "q": "Qual profeta foi enviado a Nínive?",
   "o": [
    "Naum",
    "Amós",
    "Jonas",
    "Miqueias"
   ],
   "a": 2,
   "e": "Nínive se arrependeu ao ouvir a mensagem."
  },
  {
   "q": "Qual rei de Judá orou e Deus lhe acrescentou quinze anos de vida?",
   "o": [
    "Josias",
    "Ezequias",
    "Acaz",
    "Uzias"
   ],
   "a": 1,
   "e": "Isaías anunciou a cura e a sombra do relógio recuou."
  },
  {
   "q": "Qual profeta anunciou que o Messias nasceria em Belém?",
   "o": [
    "Miqueias",
    "Oseias",
    "Joel",
    "Habacuque"
   ],
   "a": 0,
   "e": "E tu, Belém Efrata, de ti sairá o Governador de Israel."
  },
  {
   "q": "Quem foi a rainha má casada com o rei Acabe?",
   "o": [
    "Atalia",
    "Vasti",
    "Dalila",
    "Jezabel"
   ],
   "a": 3,
   "e": "Jezabel perseguiu os profetas de Deus."
  },
  {
   "q": "Qual era o último livro do Antigo Testamento?",
   "o": [
    "Zacarias",
    "Ageu",
    "Malaquias",
    "Oseias"
   ],
   "a": 2,
   "e": "Ele anuncia a vinda do mensageiro que prepararia o caminho."
  },
  {
   "q": "Qual profeta casou com uma mulher infiel como imagem do amor fiel de Deus?",
   "o": [
    "Joel",
    "Oseias",
    "Amós",
    "Naum"
   ],
   "a": 1,
   "e": "Oseias ilustra a misericórdia de Deus por Israel."
  },
  {
   "q": "Qual rei ficou sete anos como animal por causa do orgulho?",
   "o": [
    "Nabucodonosor",
    "Belsazar",
    "Dario",
    "Ciro"
   ],
   "a": 0,
   "e": "Depois, ele reconheceu que Deus governa."
  },
  {
   "q": "Quem reconstruiu os muros de Jerusalém em 52 dias?",
   "o": [
    "Esdras",
    "Zorobabel",
    "Ageu",
    "Neemias"
   ],
   "a": 3,
   "e": "Neemias liderou a obra apesar da oposição."
  },
  {
   "q": "Onde o povo de Judá se sentou e chorou no exílio?",
   "o": [
    "No deserto do Sinai",
    "Nas margens do Nilo",
    "Junto aos rios da Babilônia",
    "No vale de Hinom"
   ],
   "a": 2,
   "e": "Junto aos rios da Babilônia nos assentamos e choramos."
  },
  {
   "q": "Qual profeta viu uma rede de rodas e criaturas viventes junto ao rio Quebar?",
   "o": [
    "Isaías",
    "Ezequiel",
    "Daniel",
    "Habacuque"
   ],
   "a": 1,
   "e": "Foi a visão da glória do Senhor."
  }
 ],
 "igreja": [
  {
   "q": "Em que festa o Espírito Santo foi derramado sobre os discípulos?",
   "o": [
    "Páscoa",
    "Tabernáculos",
    "Pentecostes",
    "Purim"
   ],
   "a": 2,
   "e": "Falaram em outras línguas e três mil se converteram."
  },
  {
   "q": "Quantas pessoas se converteram no dia de Pentecostes depois da pregação de Pedro?",
   "o": [
    "Cem",
    "Cerca de três mil",
    "Quinhentas",
    "Doze"
   ],
   "a": 1,
   "e": "Atos 2 registra o início da igreja."
  },
  {
   "q": "Qual apóstolo foi escolhido para substituir Judas Iscariotes?",
   "o": [
    "Matias",
    "Barnabé",
    "Silas",
    "Estêvão"
   ],
   "a": 0,
   "e": "A sorte caiu sobre Matias."
  },
  {
   "q": "Quem foi a mulher que vendeu a terra e mentiu aos apóstolos com o marido Ananias?",
   "o": [
    "Dorcas",
    "Lídia",
    "Priscila",
    "Safira"
   ],
   "a": 3,
   "e": "Eles mentiram ao Espírito Santo."
  },
  {
   "q": "Quem foi o eunuco etíope batizado por Filipe?",
   "o": [
    "Um soldado romano",
    "Um fariseu",
    "O tesoureiro da rainha Candace",
    "Um pescador"
   ],
   "a": 2,
   "e": "Ele lia o profeta Isaías."
  },
  {
   "q": "Em qual estrada Saulo encontrou Jesus?",
   "o": [
    "De Jericó a Jerusalém",
    "A caminho de Damasco",
    "De Emaús",
    "De Belém"
   ],
   "a": 1,
   "e": "Uma luz do céu o cegou."
  },
  {
   "q": "Quem acolheu Paulo e o apresentou aos apóstolos, o filho da consolação?",
   "o": [
    "Barnabé",
    "Silas",
    "Timóteo",
    "Tito"
   ],
   "a": 0,
   "e": "Barnabé acompanhou Paulo na primeira viagem."
  },
  {
   "q": "Em qual cidade os discípulos foram chamados cristãos pela primeira vez?",
   "o": [
    "Jerusalém",
    "Roma",
    "Éfeso",
    "Antioquia"
   ],
   "a": 3,
   "e": "Atos 11.26."
  },
  {
   "q": "Que mulher costurava roupas para os pobres e foi ressuscitada por Pedro?",
   "o": [
    "Lídia",
    "Priscila",
    "Dorcas, também chamada Tabita",
    "Febe"
   ],
   "a": 2,
   "e": "Pedro orou e disse: Tabita, levanta-te."
  },
  {
   "q": "O que Paulo e Silas responderam ao carcereiro de Filipos que perguntou como ser salvo?",
   "o": [
    "Arrepende-te e oferece sacrifício",
    "Crê no Senhor Jesus e serás salvo",
    "Guarda a Lei de Moisés",
    "Foge da cidade"
   ],
   "a": 1,
   "e": "Creia no Senhor Jesus e será salvo tu e a tua casa."
  },
  {
   "q": "Qual jovem foi companheiro de Paulo e recebeu duas cartas dele?",
   "o": [
    "Timóteo",
    "Tito",
    "Marcos",
    "Lucas"
   ],
   "a": 0,
   "e": "Paulo o chamou de verdadeiro filho na fé."
  },
  {
   "q": "Quem foi a vendedora de púrpura que abriu a casa para Paulo em Filipos?",
   "o": [
    "Priscila",
    "Febe",
    "Dorcas",
    "Lídia"
   ],
   "a": 3,
   "e": "O Senhor abriu o coração de Lídia."
  },
  {
   "q": "Em qual ilha o apóstolo João recebeu o Apocalipse?",
   "o": [
    "Chipre",
    "Creta",
    "Patmos",
    "Malta"
   ],
   "a": 2,
   "e": "Ele estava exilado por causa da Palavra."
  },
  {
   "q": "Qual era a profissão de Paulo, Priscila e Áquila?",
   "o": [
    "Pescadores",
    "Fazedores de tendas",
    "Carpinteiros",
    "Pastores"
   ],
   "a": 1,
   "e": "Trabalhavam juntos em Corinto."
  },
  {
   "q": "Em qual ilha Paulo foi picado por uma víbora e nada sofreu?",
   "o": [
    "Malta",
    "Creta",
    "Chipre",
    "Patmos"
   ],
   "a": 0,
   "e": "Os moradores acharam que ele era um deus."
  },
  {
   "q": "Em qual cidade os cristãos de Éfeso queimaram livros de magia?",
   "o": [
    "Corinto",
    "Atenas",
    "Filipos",
    "Éfeso"
   ],
   "a": 3,
   "e": "Atos 19 conta o valor desses livros."
  },
  {
   "q": "O que Paulo disse aos atenienses sobre o altar ao Deus desconhecido?",
   "o": [
    "Esse deus é falso",
    "Destruí o altar",
    "Esse Deus vos anuncio",
    "Ele é um espírito mau"
   ],
   "a": 2,
   "e": "Paulo falou no Areópago."
  },
  {
   "q": "Quem foi libertado da prisão por um anjo enquanto a igreja orava?",
   "o": [
    "Paulo",
    "Pedro",
    "João",
    "Tiago"
   ],
   "a": 1,
   "e": "Rode abriu a porta e não acreditou."
  },
  {
   "q": "Qual carta de Paulo é muito curta e trata de um escravo fugitivo?",
   "o": [
    "Filemom",
    "Tito",
    "Judas",
    "2 João"
   ],
   "a": 0,
   "e": "Onésimo voltou como irmão amado."
  }
 ],
 "lugares": [
  {
   "q": "Em qual rio Jesus foi batizado?",
   "o": [
    "Nilo",
    "Eufrates",
    "Tigre",
    "Jordão"
   ],
   "a": 3,
   "e": "João Batista batizava no Jordão."
  },
  {
   "q": "Qual mar é também chamado de lago de Genesaré ou de Tiberíades?",
   "o": [
    "Mar Morto",
    "Mar Vermelho",
    "Mar da Galileia",
    "Mar Mediterrâneo"
   ],
   "a": 2,
   "e": "Jesus caminhou e pescou ali."
  },
  {
   "q": "Qual cidade teve os muros derrubados depois de sete voltas com trombetas?",
   "o": [
    "Ai",
    "Jericó",
    "Betel",
    "Hebrom"
   ],
   "a": 1,
   "e": "Josué obedeceu a Deus e os muros caíram."
  },
  {
   "q": "Em qual monte Elias enfrentou os profetas de Baal?",
   "o": [
    "Carmelo",
    "Sinai",
    "Hermom",
    "Moriá"
   ],
   "a": 0,
   "e": "O fogo do Senhor caiu sobre o sacrifício."
  },
  {
   "q": "Qual monte Abraão subiu para oferecer Isaque?",
   "o": [
    "Sinai",
    "Carmelo",
    "Tabor",
    "Moriá"
   ],
   "a": 3,
   "e": "Deus providenciou um cordeiro."
  },
  {
   "q": "Qual monte é chamado também de Horebe, onde Moisés recebeu a Lei?",
   "o": [
    "Carmelo",
    "Hermom",
    "Sinai",
    "Nebo"
   ],
   "a": 2,
   "e": "A lei foi dada no meio de trovões."
  },
  {
   "q": "Qual foi a capital do reino de Davi?",
   "o": [
    "Hebrom",
    "Jerusalém",
    "Belém",
    "Samaria"
   ],
   "a": 1,
   "e": "Davi trouxe a arca para lá."
  },
  {
   "q": "De qual terra veio Rute com Noemi para Belém?",
   "o": [
    "Moabe",
    "Egito",
    "Assíria",
    "Edom"
   ],
   "a": 0,
   "e": "Elas voltaram de Moabe."
  },
  {
   "q": "Em qual cidade os discípulos viram Jesus ao partir o pão depois da ressurreição?",
   "o": [
    "Betânia",
    "Nain",
    "Efraim",
    "Emaús"
   ],
   "a": 3,
   "e": "Os dois discípulos o reconheceram ao partir do pão."
  },
  {
   "q": "Qual era a cidade de Zaqueu?",
   "o": [
    "Jerusalém",
    "Cafarnaum",
    "Jericó",
    "Samaria"
   ],
   "a": 2,
   "e": "Jesus passou por Jericó e viu Zaqueu."
  },
  {
   "q": "Quantas pragas Deus enviou ao Egito?",
   "o": [
    "Sete",
    "Dez",
    "Doze",
    "Cinco"
   ],
   "a": 1,
   "e": "Da água em sangue à morte dos primogênitos."
  },
  {
   "q": "Quantos eram os apóstolos de Jesus?",
   "o": [
    "Doze",
    "Sete",
    "Dez",
    "Setenta"
   ],
   "a": 0,
   "e": "Doze como as tribos de Israel."
  },
  {
   "q": "Quantas tribos de Israel havia?",
   "o": [
    "Dez",
    "Sete",
    "Catorze",
    "Doze"
   ],
   "a": 3,
   "e": "Os doze filhos de Jacó."
  },
  {
   "q": "Quantos dias Jesus ficou no túmulo, segundo a Bíblia?",
   "o": [
    "Um",
    "Sete",
    "Três",
    "Quarenta"
   ],
   "a": 2,
   "e": "Ressuscitou ao terceiro dia."
  },
  {
   "q": "Por quantos dias Jesus apareceu aos discípulos antes de subir ao céu?",
   "o": [
    "Sete",
    "Quarenta",
    "Três",
    "Cinquenta"
   ],
   "a": 1,
   "e": "Atos 1.3."
  },
  {
   "q": "Quantas vezes Jesus disse que se deve perdoar, segundo a resposta a Pedro?",
   "o": [
    "Setenta vezes sete",
    "Sete",
    "Dez",
    "Cem"
   ],
   "a": 0,
   "e": "É perdoar sempre."
  },
  {
   "q": "Quantos eram os homens de Gideão no final?",
   "o": [
    "Cem",
    "Mil",
    "Trinta",
    "Trezentos"
   ],
   "a": 3,
   "e": "Deus reduziu o exército."
  },
  {
   "q": "Quantas igrejas recebem cartas no livro de Apocalipse?",
   "o": [
    "Doze",
    "Cinco",
    "Sete",
    "Três"
   ],
   "a": 2,
   "e": "As sete igrejas da Ásia."
  },
  {
   "q": "Qual é o monte em que Jesus foi transfigurado, tradicionalmente?",
   "o": [
    "Sinai",
    "Tabor",
    "Carmelo",
    "Gerizim"
   ],
   "a": 1,
   "e": "Moisés e Elias apareceram com ele."
  },
  {
   "q": "Qual era a cidade de Pedro e André?",
   "o": [
    "Betsaida",
    "Nazaré",
    "Caná",
    "Tiro"
   ],
   "a": 0,
   "e": "Betsaida ficava à beira do lago."
  }
 ],
 "versiculos": [
  {
   "q": "Complete: Porque Deus amou o mundo de tal maneira que deu o seu...",
   "o": [
    "Povo escolhido",
    "Profeta",
    "Filho unigênito",
    "Anjo"
   ],
   "a": 2,
   "e": "João 3.16."
  },
  {
   "q": "Complete: O Senhor é o meu pastor, nada me...",
   "o": [
    "Atemorizará",
    "Faltará",
    "Cansará",
    "Esconderá"
   ],
   "a": 1,
   "e": "Salmo 23.1."
  },
  {
   "q": "Complete: Tudo posso naquele que me...",
   "o": [
    "Fortalece",
    "Ama",
    "Chama",
    "Protege"
   ],
   "a": 0,
   "e": "Filipenses 4.13."
  },
  {
   "q": "Complete: Confia no Senhor de todo o teu...",
   "o": [
    "Dia",
    "Ser",
    "Caminho",
    "Coração"
   ],
   "a": 3,
   "e": "Provérbios 3.5."
  },
  {
   "q": "Complete: Entrega o teu caminho ao Senhor, confia nele, e ele...",
   "o": [
    "Te levará",
    "Te ouvirá",
    "Tudo fará",
    "Te seguirá"
   ],
   "a": 2,
   "e": "Salmo 37.5."
  },
  {
   "q": "Complete: Eu sou o caminho, e a verdade, e a...",
   "o": [
    "Luz",
    "Vida",
    "Porta",
    "Paz"
   ],
   "a": 1,
   "e": "João 14.6."
  },
  {
   "q": "Complete: Bem-aventurados os limpos de coração, porque eles verão a...",
   "o": [
    "Deus",
    "Luz",
    "Terra",
    "Paz"
   ],
   "a": 0,
   "e": "Mateus 5.8."
  },
  {
   "q": "Complete: Sede fortes e corajosos, não temais, porque o Senhor teu Deus é contigo por...",
   "o": [
    "Todos os dias",
    "Sempre",
    "Todo o tempo",
    "Onde quer que andares"
   ],
   "a": 3,
   "e": "Josué 1.9."
  },
  {
   "q": "Complete: Buscai primeiro o reino de Deus e a sua...",
   "o": [
    "Paz",
    "Palavra",
    "Justiça",
    "Casa"
   ],
   "a": 2,
   "e": "Mateus 6.33."
  },
  {
   "q": "Complete: Lâmpada para os meus pés é a tua palavra e luz para o meu...",
   "o": [
    "Passo",
    "Caminho",
    "Dia",
    "Coração"
   ],
   "a": 1,
   "e": "Salmo 119.105."
  },
  {
   "q": "Complete: Vinde a mim, todos os que estais cansados e oprimidos, e eu vos...",
   "o": [
    "Aliviarei",
    "Salvarei",
    "Curarei",
    "Guiarei"
   ],
   "a": 0,
   "e": "Mateus 11.28."
  },
  {
   "q": "Complete: Porque eu bem sei os pensamentos que penso de vós, diz o Senhor, pensamentos de paz e não de...",
   "o": [
    "Guerra",
    "Dor",
    "Medo",
    "Mal"
   ],
   "a": 3,
   "e": "Jeremias 29.11."
  },
  {
   "q": "Complete: O amor é paciente, o amor é...",
   "o": [
    "Forte",
    "Eterno",
    "Bondoso",
    "Grande"
   ],
   "a": 2,
   "e": "1 Coríntios 13.4."
  },
  {
   "q": "Complete: A fé é a certeza de coisas que se esperam, a convicção de fatos que se...",
   "o": [
    "Veem",
    "Não veem",
    "Tocam",
    "Sentem"
   ],
   "a": 1,
   "e": "Hebreus 11.1."
  },
  {
   "q": "Complete: Se Deus é por nós, quem será...",
   "o": [
    "Contra nós",
    "Conosco",
    "Por nós",
    "Fiel"
   ],
   "a": 0,
   "e": "Romanos 8.31."
  },
  {
   "q": "Complete: Pedi, e dar-se-vos-á; buscai, e...",
   "o": [
    "Vereis",
    "Tereis",
    "Sabereis",
    "Achareis"
   ],
   "a": 3,
   "e": "Mateus 7.7."
  },
  {
   "q": "Complete: O Senhor é a minha luz e a minha...",
   "o": [
    "Esperança",
    "Força",
    "Salvação",
    "Rocha"
   ],
   "a": 2,
   "e": "Salmo 27.1."
  },
  {
   "q": "Complete: Em tudo dai graças, porque esta é a vontade de Deus em Cristo...",
   "o": [
    "Rei",
    "Jesus",
    "Senhor",
    "Salvador"
   ],
   "a": 1,
   "e": "1 Tessalonicenses 5.18."
  },
  {
   "q": "Complete: Pois nele vivemos, e nos movemos, e...",
   "o": [
    "Existimos",
    "Cremos",
    "Amamos",
    "Louvamos"
   ],
   "a": 0,
   "e": "Atos 17.28."
  },
  {
   "q": "Complete: Ainda que eu ande pelo vale da sombra da morte, não temerei mal algum, porque tu estás...",
   "o": [
    "Perto",
    "No céu",
    "Em mim",
    "Comigo"
   ],
   "a": 3,
   "e": "Salmo 23.4."
  }
 ]
};
