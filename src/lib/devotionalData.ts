// Estudo devocional completo + perguntas do quiz de cada versículo do dia.
// A posição aqui é a mesma de DAILY em dailyVerse.ts. As respostas certas ficam só no servidor (devotionalKey.server.ts).
export type QuizQuestion = { q: string; o: string[] };
export type DevotionalExtra = {
  /** Reflexão (parágrafos separados por linha em branco). */
  r: string;
  /** Para viver hoje. */
  a: string;
  /** Oração. */
  p: string;
  qs: QuizQuestion[];
};

export const DEVOTIONALS: DevotionalExtra[] = [
 {
  "r": "Antes de você fazer qualquer coisa certa, Deus já tinha decidido amar. Esse amor não nasceu depois de você melhorar, ele veio primeiro, e foi tão grande que custou o Filho Dele.\n\nObserve o verbo: Deus \"deu\". Amor de verdade se mostra em entrega. Jesus não ficou só dizendo que nos amava, Ele foi até a cruz. Crer Nele é aceitar esse presente e descansar.",
  "a": "Hoje, quando você se sentir pouco merecedor, repita: eu sou amado antes de tudo.",
  "p": "Pai, obrigado por me amar primeiro. Ajude-me a descansar no que Jesus fez por mim. Em nome de Jesus, amém.",
  "qs": [
   {
    "q": "O que Deus fez porque amou o mundo?",
    "o": [
     "Enviou um anjo",
     "Deu o seu Filho unigênito",
     "Fez um milagre no céu",
     "Mandou um profeta"
    ]
   },
   {
    "q": "Quem recebe a vida eterna, segundo o versículo?",
    "o": [
     "Quem nasce em boa família",
     "Quem trabalha muito",
     "Quem faz tudo certo",
     "Quem crê Nele"
    ]
   },
   {
    "q": "Em que ordem vem o amor de Deus?",
    "o": [
     "Só para os fortes",
     "Só no domingo",
     "Antes de tudo",
     "Depois de nos esforçarmos"
    ]
   }
  ]
 },
 {
  "r": "O vale existe na vida de todo mundo: doença, perda, medo. O versículo não promete que o vale não vem, promete que você não atravessa sozinho. A frase \"tu estás comigo\" muda a conversa: antes falava de Deus, agora fala com Deus.\n\nA vara e o cajado eram as ferramentas do pastor para defender e guiar as ovelhas. Para o pastor, isso é cuidado. Para a ovelha, é segurança. Deus usa o que tem na mão para te proteger.",
  "a": "Hoje, em vez de reclamar do vale, converse com o Pastor: diga em voz alta \"tu estás comigo\".",
  "p": "Senhor, no meio do vale eu escolho confiar. Fica comigo e me guia até o outro lado. Em nome de Jesus, amém.",
  "qs": [
   {
    "q": "O que o salmista não teme, mesmo andando pelo vale?",
    "o": [
     "A chuva",
     "A fome",
     "Mal algum",
     "Os inimigos de perto"
    ]
   },
   {
    "q": "Quais objetos do pastor consolam o salmista?",
    "o": [
     "Vara e cajado",
     "Lança e arco",
     "Espada e escudo",
     "Rede e barco"
    ]
   },
   {
    "q": "Qual é o motivo de não ter medo?",
    "o": [
     "Deus está comigo",
     "A sorte",
     "A coragem própria",
     "O vale é curto"
    ]
   }
  ]
 },
 {
  "r": "Jesus não pede que você chegue forte, nem arrumado, nem resolvido. Ele chama exatamente os cansados e sobrecarregados. O convite começa com \"vinde\": é um movimento de aproximação.\n\nO jugo era a peça de madeira que unia dois bois para puxar a carga. Quando Jesus fala do jugo dele, diz que caminha junto, carregando o lado mais pesado. Descansar não é deixar de caminhar, é caminhar com Ele.",
  "a": "Escreva em um papel o peso que você carrega hoje e entregue em oração a Jesus.",
  "p": "Jesus, eu estou cansado e venho a Ti. Toma o meu peso e me ensina a caminhar contigo. Amém.",
  "qs": [
   {
    "q": "A quem Jesus chama neste versículo?",
    "o": [
     "Aos cansados e sobrecarregados",
     "Aos jovens",
     "Aos sábios",
     "Aos fortes"
    ]
   },
   {
    "q": "O que Jesus promete a quem vai até Ele?",
    "o": [
     "Descanso",
     "Fama",
     "Nenhum problema",
     "Riqueza"
    ]
   },
   {
    "q": "O que era o jugo?",
    "o": [
     "Uma peça de madeira que unia dois bois",
     "Um tipo de pão",
     "Uma espada",
     "Uma coroa"
    ]
   }
  ]
 },
 {
  "r": "O medo fala alto, mas a promessa de Deus fala mais alto. Repare nas razões que Ele dá para não temer: \"Eu estou contigo\", \"Eu sou o teu Deus\", \"Eu te fortaleço\", \"Eu te ajudo\", \"Eu te sustento\". Cada razão é uma ação de Deus, não um esforço seu.\n\nIsaías escreveu a um povo que se sentia pequeno e esquecido. Deus responde segurando pela mão, e quem é segurado pela mão de Deus não cai de vez.",
  "a": "Quando o medo vier hoje, responda com a promessa: Deus está comigo e me segura.",
  "p": "Pai, tira o medo do meu coração. Eu sei que Tu me seguras. Fortalece-me hoje. Em nome de Jesus, amém.",
  "qs": [
   {
    "q": "Qual é a ordem de Deus no versículo?",
    "o": [
     "Cale-se",
     "Corra",
     "Espere",
     "Não temas"
    ]
   },
   {
    "q": "Como Deus promete sustentar o seu povo?",
    "o": [
     "Com a mão direita da justiça",
     "Com um exército",
     "Com ouro",
     "Com uma muralha"
    ]
   },
   {
    "q": "Qual destas é uma promessa de Deus no versículo?",
    "o": [
     "Eu te faço rei",
     "Eu te dou fama",
     "Eu te fortaleço",
     "Eu tiro todos os problemas"
    ]
   }
  ]
 },
 {
  "r": "Ansiedade é carregar hoje o peso de coisas que ainda nem aconteceram. Paulo não manda fingir que está tudo bem, manda levar tudo a Deus: oração, súplica e gratidão. Agradecer no meio do problema tira o foco da falta e coloca no cuidado de Deus.\n\nA promessa é de uma paz que \"excede todo entendimento\". Não é uma paz que a gente entende, é uma paz que guarda. A palavra guardar lembra um soldado vigiando a porta do coração e da mente.",
  "a": "Anote três motivos de gratidão e depois faça uma oração contando a Deus a sua preocupação.",
  "p": "Senhor, eu te entrego as minhas preocupações. Obrigado por cuidar de mim. Guarda o meu coração com a tua paz. Amém.",
  "qs": [
   {
    "q": "O que Paulo manda fazer no lugar de ficar ansioso?",
    "o": [
     "Fugir",
     "Trabalhar mais",
     "Dormir",
     "Orar com gratidão"
    ]
   },
   {
    "q": "Como é a paz de Deus no versículo?",
    "o": [
     "Excede todo entendimento",
     "Só para quem entende",
     "Passageira",
     "Pequena"
    ]
   },
   {
    "q": "O que a paz de Deus faz pelo seu coração e mente?",
    "o": [
     "Confunde",
     "Esconde",
     "Guarda",
     "Cansa"
    ]
   }
  ]
 },
 {
  "r": "Romanos 8:28 não diz que tudo o que acontece é bom. Há dor, perda e injustiça. O que ele diz é que Deus é capaz de trabalhar em tudo, inclusive no que machuca, para o bem de quem o ama.\n\nO verbo está no presente: Deus coopera, ele está trabalhando agora. E esse bem não é só conforto, é formar em nós o caráter de Jesus. Nada fica fora das mãos Dele.",
  "a": "Pense numa situação que parece perdida e diga: Senhor, eu confio que o Senhor está trabalhando nisto.",
  "p": "Pai, mesmo sem entender, eu confio que Tu trabalhas em tudo para o meu bem. Amém.",
  "qs": [
   {
    "q": "Segundo o versículo, Deus age em todas as coisas para o bem de quem?",
    "o": [
     "Dos que o amam",
     "Dos ricos",
     "Dos fortes",
     "Dos que nunca erram"
    ]
   },
   {
    "q": "O versículo diz que tudo o que acontece é bom?",
    "o": [
     "Sim, sempre",
     "Não diz nada sobre isso",
     "Só as coisas boas contam",
     "Não: diz que Deus faz tudo cooperar para o bem"
    ]
   },
   {
    "q": "Esta promessa fala do quê?",
    "o": [
     "De sorte",
     "Só de coisas fáceis",
     "Da ação de Deus em todas as circunstâncias",
     "De um futuro distante apenas"
    ]
   }
  ]
 },
 {
  "r": "O versículo olha para a cruz e mostra o troca-troca de Deus: Jesus foi ferido por nossas transgressões e esmagado por nossas iniquidades. Ele carregou o que era nosso para que recebêssemos o que era Dele.\n\n\"Pelas suas pisaduras fomos sarados.\" A cura de Jesus alcança primeiro a alma, o perdão e a paz com Deus, e Ele também cuida do corpo e do coração. Quem foi curado por Ele tem esperança.",
  "a": "Agradeça a Jesus por uma ferida que Ele já curou na sua vida.",
  "p": "Jesus, obrigado por levares a minha dor e o meu pecado. Cura o que ainda está ferido em mim. Amém.",
  "qs": [
   {
    "q": "Por que Jesus foi ferido, segundo o versículo?",
    "o": [
     "Por vingança",
     "Por seus erros",
     "Pelas nossas transgressões",
     "Por acidente"
    ]
   },
   {
    "q": "O que recebemos pelas feridas de Jesus?",
    "o": [
     "Castigo",
     "Cura",
     "Riqueza",
     "Fama"
    ]
   },
   {
    "q": "Quem escreveu este livro, o profeta?",
    "o": [
     "Samuel",
     "Jonas",
     "Isaías",
     "Daniel"
    ]
   }
  ]
 },
 {
  "r": "As lamentações nascem no meio de uma cidade destruída. E ainda assim, no centro do livro, brilha esta frase: as misericórdias do Senhor não têm fim e se renovam a cada manhã. Mesmo no escuro, o profeta lembra de quem Deus é.\n\nCada manhã é um recomeço. O ontem pode ter sido pesado, mas hoje a misericórdia está nova, como pão quente. Grande é a fidelidade de Deus, que não depende da nossa.",
  "a": "Ao acordar amanhã, diga: a misericórdia de Deus é nova para mim hoje.",
  "p": "Senhor, obrigado porque as tuas misericórdias se renovam cada manhã. Dá-me um coração agradecido. Amém.",
  "qs": [
   {
    "q": "Quando as misericórdias do Senhor se renovam?",
    "o": [
     "Uma vez por ano",
     "Só no domingo",
     "Quando merecemos",
     "Cada manhã"
    ]
   },
   {
    "q": "O que o versículo diz sobre a fidelidade de Deus?",
    "o": [
     "É rara",
     "É pequena",
     "Acaba logo",
     "É grande"
    ]
   },
   {
    "q": "Em que livro da Bíblia está este versículo?",
    "o": [
     "Lamentações",
     "Atos",
     "Salmos",
     "Provérbios"
    ]
   }
  ]
 },
 {
  "r": "Jeremias escreveu a pessoas exiladas, longe de casa, sentindo que Deus tinha esquecido delas. E Deus diz que tem planos de paz, de esperança e de futuro. Os planos de Deus não pausam por causa do exílio.\n\nA esperança bíblica não é achismo, é confiança na pessoa de Deus. Se hoje você está num tempo de espera, saiba que Ele conhece cada passo, e o final que Ele prepara é bom.",
  "a": "Entregue a Deus um plano seu e peça que Ele conduza o resultado.",
  "p": "Pai, eu confio nos teus planos para mim. Ensina-me a esperar com paz. Em nome de Jesus, amém.",
  "qs": [
   {
    "q": "Que tipo de planos Deus tem para o seu povo?",
    "o": [
     "De paz",
     "De castigo",
     "De mal",
     "De segredo"
    ]
   },
   {
    "q": "Deus quer dar a nós um futuro e uma...?",
    "o": [
     "Surpresa ruim",
     "Pausa",
     "Esperança",
     "Dívida"
    ]
   },
   {
    "q": "Para quem Jeremias escreveu?",
    "o": [
     "Para soldados",
     "Para exilados na Babilônia",
     "Para crianças",
     "Para reis"
    ]
   }
  ]
 },
 {
  "r": "\"Aquietai-vos\" é um convite à pausa em meio ao barulho. O salmo fala de terremotos, mares bravos e guerras, e no centro está a voz tranquila de Deus: pare de lutar, reconheça que Eu sou Deus.\n\nAquietar não é ficar sem fazer nada. É soltar o controle e lembrar quem governa. Quem sabe que Deus é Deus consegue descansar até no meio da tempestade.",
  "a": "Separe cinco minutos hoje, sem celular, para ficar em silêncio com Deus.",
  "p": "Senhor, aquieta o meu coração. Eu reconheço que Tu és Deus e que estás no controle. Amém.",
  "qs": [
   {
    "q": "O que Deus manda fazer?",
    "o": [
     "Aquietar-se",
     "Correr",
     "Gritar",
     "Esconder-se"
    ]
   },
   {
    "q": "O que devemos saber?",
    "o": [
     "Que Deus é Deus",
     "Que tudo é fácil",
     "Que somos fortes",
     "Que o tempo é curto"
    ]
   },
   {
    "q": "Em que livro está o versículo?",
    "o": [
     "Mateus",
     "Atos",
     "Salmos",
     "Gênesis"
    ]
   }
  ]
 },
 {
  "r": "Josué recebeu uma tarefa enorme: liderar o povo depois da morte de Moisés. Deus não disse \"você é perfeito\", disse \"seja forte e corajoso\". E deu o motivo: \"o Senhor teu Deus é contigo por onde quer que andares\".\n\nCoragem não é ausência de medo, é andar com medo sabendo que Deus vai junto. Onde Ele manda ir, Ele vai também.",
  "a": "Dê hoje um passo que você vem adiando, lembrando que Deus vai com você.",
  "p": "Pai, dá-me coragem para obedecer. Eu sei que Tu vais comigo. Amém.",
  "qs": [
   {
    "q": "Qual é a ordem que Deus dá a Josué?",
    "o": [
     "Esconde-te",
     "Sê forte e corajoso",
     "Espera em silêncio",
     "Foge"
    ]
   },
   {
    "q": "Por que Josué não precisa ter medo?",
    "o": [
     "Porque o inimigo é fraco",
     "Porque o Senhor está com ele",
     "Porque ele é soldado",
     "Porque tem muitos amigos"
    ]
   },
   {
    "q": "Quem Josué substituiu na liderança?",
    "o": [
     "Moisés",
     "Pedro",
     "Abraão",
     "Davi"
    ]
   }
  ]
 },
 {
  "r": "Jesus fala isso no Sermão do Monte, depois de falar das preocupações com comida e roupa. Buscar o Reino em primeiro lugar não é ignorar as necessidades, é colocar Deus na ordem certa. Quando Ele está em primeiro, o resto encontra o seu lugar.\n\nA promessa é que \"todas estas coisas\" serão acrescentadas. Deus conhece o que você precisa, antes mesmo de você pedir.",
  "a": "Antes de abrir as redes sociais hoje, dedique um tempo a Deus.",
  "p": "Senhor, quero Te colocar em primeiro lugar. Cuida do resto, eu confio. Amém.",
  "qs": [
   {
    "q": "O que devemos buscar em primeiro lugar?",
    "o": [
     "O dinheiro",
     "O sucesso",
     "O descanso",
     "O Reino de Deus e a sua justiça"
    ]
   },
   {
    "q": "O que será acrescentado a quem faz isso?",
    "o": [
     "Nada",
     "Todas estas coisas",
     "Problemas",
     "Só o necessário"
    ]
   },
   {
    "q": "Em qual sermão Jesus diz isso?",
    "o": [
     "Sermão do Templo",
     "Sermão do Monte",
     "Sermão do Mar",
     "Sermão da Planície"
    ]
   }
  ]
 },
 {
  "r": "Provérbios 3 ensina a confiar de todo o coração. Confiar em Deus significa reconhecê-Lo em todos os caminhos, não só nos de domingo. \"Não te estribes no teu próprio entendimento\" não quer dizer deixar de pensar, mas não depender só do que você consegue ver.\n\nQuando a gente reconhece a Deus, Ele endireita as veredas. Ele aplana o caminho, mesmo quando o mapa está confuso.",
  "a": "Antes de decidir algo hoje, ore: Senhor, o que o Senhor acha disso?",
  "p": "Pai, eu confio em Ti de todo o coração. Endireita os meus caminhos. Amém.",
  "qs": [
   {
    "q": "Em quem devemos confiar de todo o coração?",
    "o": [
     "Na sorte",
     "No Senhor",
     "Nos amigos",
     "Em nós mesmos"
    ]
   },
   {
    "q": "O que o versículo manda não fazer?",
    "o": [
     "Orar",
     "Descansar",
     "Trabalhar",
     "Apoiar-se no próprio entendimento"
    ]
   },
   {
    "q": "O que Deus faz quando o reconhecemos?",
    "o": [
     "Pune",
     "Esconde o caminho",
     "Endireita as nossas veredas",
     "Silencia"
    ]
   }
  ]
 },
 {
  "r": "Paulo pediu muitas vezes que Deus tirasse um espinho da sua carne, e a resposta foi: \"a minha graça te basta\". Deus não tirou o espinho, deu graça para suportar. E disse que o seu poder se aperfeiçoa na fraqueza.\n\nIsso muda a nossa ideia de força. Ser fraco não é falhar, é abrir espaço para o poder de Cristo aparecer.",
  "a": "Admita a Deus uma fraqueza sua e peça que o poder Dele atue nela.",
  "p": "Senhor, a tua graça me basta. Mostra o teu poder na minha fraqueza. Amém.",
  "qs": [
   {
    "q": "O que Deus disse a Paulo?",
    "o": [
     "A minha graça te basta",
     "Espera mais",
     "Eu vou te tirar o espinho",
     "Sê mais forte"
    ]
   },
   {
    "q": "Onde o poder de Deus se aperfeiçoa?",
    "o": [
     "No silêncio",
     "Na riqueza",
     "Na fraqueza",
     "Na fama"
    ]
   },
   {
    "q": "Quem escreveu esta carta?",
    "o": [
     "Paulo",
     "Tiago",
     "João",
     "Pedro"
    ]
   }
  ]
 },
 {
  "r": "O coração partido é uma dor que as pessoas não veem. O salmo diz que Deus vê, se aproxima e cuida: Ele sara os quebrantados de coração e liga as suas feridas. O verbo \"ligar\" é de quem faz curativo, com cuidado e carinho.\n\nA cura de Deus muitas vezes vem aos poucos, como a de qualquer ferida. O importante é deixar que Ele chegue perto.",
  "a": "Mostre a Deus, sem pressa e sem máscara, o ponto da sua vida que ainda dói.",
  "p": "Jesus, cuida do meu coração. Liga as minhas feridas e me devolve a alegria. Amém.",
  "qs": [
   {
    "q": "Quem Deus sara, segundo o versículo?",
    "o": [
     "Os ricos",
     "Os quebrantados de coração",
     "Os fortes",
     "Os sábios"
    ]
   },
   {
    "q": "O que Deus faz com as feridas?",
    "o": [
     "Esconde",
     "Ignora",
     "Liga",
     "Aumenta"
    ]
   },
   {
    "q": "Em que livro está?",
    "o": [
     "Daniel",
     "Romanos",
     "Salmos",
     "Marcos"
    ]
   }
  ]
 },
 {
  "r": "Na noite antes da cruz, Jesus deu aos discípulos uma paz diferente. O mundo dá paz que depende de que tudo esteja bem. A paz de Jesus fica mesmo quando as circunstâncias não ajudam.\n\n\"Não se turbe o vosso coração.\" Jesus não ignora que o coração fica agitado, Ele convida a entregar a Ele esse coração. E a paz dele não é emprestada: Ele a deixa conosco.",
  "a": "Toda vez que sentir o coração agitado hoje, respire fundo e diga: Jesus, a tua paz.",
  "p": "Jesus, obrigado pela tua paz. Acalma o meu coração e tira o medo. Amém.",
  "qs": [
   {
    "q": "O que Jesus deixa aos seus?",
    "o": [
     "O ouro",
     "A paz",
     "A fama",
     "A lei"
    ]
   },
   {
    "q": "A paz de Jesus é igual à do mundo?",
    "o": [
     "Só às vezes",
     "Ninguém sabe",
     "Não, é diferente",
     "Sim"
    ]
   },
   {
    "q": "O que Jesus pede que não aconteça ao coração?",
    "o": [
     "Que descanse",
     "Que se turbe",
     "Que ame",
     "Que cante"
    ]
   }
  ]
 },
 {
  "r": "Na época, o pastor sabia o nome de cada ovelha e arriscava a vida por elas. Jesus se apresenta assim: o Bom Pastor, que dá a vida pelas ovelhas. Diferente do empregado que foge, Ele fica.\n\nIsso significa que você não é só mais uma na multidão. Ele conhece você pelo nome e já provou o quanto cuida.",
  "a": "Ouça hoje uma música de louvor lembrando: o Pastor conhece o meu nome.",
  "p": "Jesus, Bom Pastor, obrigado por dares a vida por mim. Guia-me hoje. Amém.",
  "qs": [
   {
    "q": "Como Jesus se descreve?",
    "o": [
     "O Profeta",
     "O Grande Mestre",
     "O Bom Pastor",
     "O Rei dos reis apenas"
    ]
   },
   {
    "q": "O que o bom pastor faz pelas ovelhas?",
    "o": [
     "Dá a vida",
     "Vende",
     "Foge",
     "Esquece"
    ]
   },
   {
    "q": "Quem foge quando vem o lobo?",
    "o": [
     "O dono",
     "O cordeiro",
     "O empregado",
     "O pastor"
    ]
   }
  ]
 },
 {
  "r": "Todo amor humano é uma resposta a algo: beleza, bondade, retribuição. O amor de Deus é diferente, Ele nos amou primeiro, antes de qualquer resposta nossa. Amar a Deus é consequência de ter sido amado.\n\nQuem entende isso para de tentar merecer o amor de Deus e passa a viver a partir dele. Ao ser amado primeiro, a gente aprende a amar os outros.",
  "a": "Demonstre hoje amor a alguém sem esperar nada em troca.",
  "p": "Pai, obrigado por me amares primeiro. Ensina-me a amar como Tu amas. Amém.",
  "qs": [
   {
    "q": "Por que nós amamos a Deus?",
    "o": [
     "Porque somos bons",
     "Porque ele nos amou primeiro",
     "Porque temos medo",
     "Porque é a lei"
    ]
   },
   {
    "q": "Quem escreveu 1 João?",
    "o": [
     "Pedro",
     "Paulo",
     "Tiago",
     "João"
    ]
   },
   {
    "q": "O amor de Deus depende de quê?",
    "o": [
     "Do nosso esforço",
     "De nada nosso, ele vem primeiro",
     "Da nossa conduta",
     "Da nossa idade"
    ]
   }
  ]
 },
 {
  "r": "Jesus fala isso à igreja de Laodiceia, que se achava rica e não percebia a necessidade. Ele não derruba a porta: bate, e espera que a pessoa abra. Nós decidimos abrir.\n\nQuem abre, recebe uma refeição, uma comunhão simples e íntima: Ele entra, janta com a pessoa, e a pessoa com Ele. É um convite à amizade.",
  "a": "Dedique hoje um momento de silêncio e diga: Jesus, entra no meu dia.",
  "p": "Jesus, eu abro a porta. Entra e fica comigo. Amém.",
  "qs": [
   {
    "q": "O que Jesus faz à porta?",
    "o": [
     "Dorme",
     "Bate",
     "Arromba",
     "Foge"
    ]
   },
   {
    "q": "O que acontece se alguém abrir?",
    "o": [
     "Nada",
     "Jesus castiga",
     "Jesus entra e janta com ele",
     "Jesus vai embora"
    ]
   },
   {
    "q": "Em que livro está o versículo?",
    "o": [
     "Salmos",
     "Gênesis",
     "Apocalipse",
     "Lucas"
    ]
   }
  ]
 },
 {
  "r": "Esconderijo, sombra, refúgio, fortaleza: o salmo acumula imagens de proteção. Habitar no esconderijo significa morar perto de Deus, e não só visitar de vez em quando.\n\nQuem permanece Nele descansa na sombra do Todo-Poderoso. O perigo pode estar lá fora, mas a segurança está em quem protege.",
  "a": "Faça de Deus o seu abrigo hoje: leia o Salmo 91 em voz alta.",
  "p": "Senhor, Tu és o meu refúgio e a minha fortaleza. Em Ti eu confio. Amém.",
  "qs": [
   {
    "q": "Como o salmista chama Deus?",
    "o": [
     "Meu refúgio e fortaleza",
     "Meu juiz",
     "Meu vizinho",
     "Meu amigo apenas"
    ]
   },
   {
    "q": "Onde habita quem está no esconderijo do Altíssimo?",
    "o": [
     "Numa casa de pedra",
     "À sombra do Todo-Poderoso",
     "No deserto",
     "Num barco"
    ]
   },
   {
    "q": "Qual salmo é este?",
    "o": [
     "Salmo 150",
     "Salmo 1",
     "Salmo 23",
     "Salmo 91"
    ]
   }
  ]
 },
 {
  "r": "Isaías fala a um povo exausto. Esperar no Senhor não é ficar parado, é confiar enquanto caminha. A promessa é de força renovada: subir com asas como águias, correr sem se cansar, andar sem desfalecer.\n\nAté os jovens se cansam, diz o texto, mas quem espera em Deus recebe uma força que não vem de si. Quando você chega ao fim das suas forças, começa a força de Deus.",
  "a": "Hoje, ao sentir cansaço, pare e diga: Senhor, renova as minhas forças.",
  "p": "Pai, estou cansado. Renova as minhas forças como as da águia. Amém.",
  "qs": [
   {
    "q": "O que quem espera no Senhor renova?",
    "o": [
     "As roupas",
     "As forças",
     "O tempo",
     "O dinheiro"
    ]
   },
   {
    "q": "Com que ave a promessa compara quem espera em Deus?",
    "o": [
     "Pardal",
     "Coruja",
     "Águia",
     "Pomba"
    ]
   },
   {
    "q": "O que acontece até com os jovens?",
    "o": [
     "Viram reis",
     "Se cansam e fatigam",
     "Nunca cansam",
     "Viram sábios"
    ]
   }
  ]
 },
 {
  "r": "Na parábola do filho pródigo, o pai viu o filho de longe, porque estava esperando. Correu, abraçou e beijou antes de ouvir qualquer pedido de desculpas. Esse é o retrato do Pai do céu.\n\nO filho preparou um discurso, mas o pai o interrompeu com festa. Deus não está de braços cruzados esperando você errar, Ele corre ao seu encontro assim que você dá o primeiro passo de volta.",
  "a": "Se você se afastou, volte hoje: dê o primeiro passo em oração. O Pai já está de braços abertos.",
  "p": "Pai, eu volto para casa. Obrigado por me receberes de braços abertos. Amém.",
  "qs": [
   {
    "q": "O que o pai fez ao ver o filho de longe?",
    "o": [
     "Fechou a porta",
     "Correu ao seu encontro",
     "Mandou embora",
     "Ficou com raiva"
    ]
   },
   {
    "q": "Quem é o pai da parábola, como imagem?",
    "o": [
     "Um juiz",
     "Um rei",
     "Um vizinho",
     "Deus Pai"
    ]
   },
   {
    "q": "Por que o pai o viu de longe?",
    "o": [
     "Por curiosidade",
     "Por acaso",
     "Por medo",
     "Porque o esperava"
    ]
   }
  ]
 },
 {
  "r": "A mulher do fluxo de sangue sofria há doze anos, tinha gasto tudo com médicos e estava impura pela lei. Mesmo assim, chegou por trás e tocou no manto de Jesus. Foi um toque pequeno, mas cheio de fé.\n\nJesus parou, olhou para ela e a chamou de filha. Ele quis mais do que curar o corpo, quis devolver a dignidade. \"A tua fé te salvou\": vai em paz.",
  "a": "Toque em Jesus hoje com um pedido simples, na sua fé do tamanho que ela for.",
  "p": "Jesus, eu creio. Toca na minha vida e me dá paz. Amém.",
  "qs": [
   {
    "q": "Como Jesus chama a mulher?",
    "o": [
     "Mulher pecadora",
     "Senhora",
     "Filha",
     "Irmã"
    ]
   },
   {
    "q": "O que salvou a mulher, segundo Jesus?",
    "o": [
     "O dinheiro",
     "A pressa",
     "A tua fé",
     "A sorte"
    ]
   },
   {
    "q": "Quanto tempo ela sofria?",
    "o": [
     "Três dias",
     "Um ano",
     "Quarenta anos",
     "Doze anos"
    ]
   }
  ]
 },
 {
  "r": "O autor de Hebreus fala a cristãos cansados e tentados a desistir. Ele os lembra de quem Jesus é: o mesmo, sem mudar. As circunstâncias mudam, as pessoas mudam, mas Jesus continua igual.\n\nO que Ele fez ontem, perdoar, curar, consolar, Ele continua fazendo hoje, e fará amanhã. Isso nos dá um chão firme no meio de um mundo que muda o tempo todo.",
  "a": "Lembre de uma vez em que Jesus te socorreu, e agradeça. Ele ainda é o mesmo.",
  "p": "Jesus, Tu és o mesmo ontem, hoje e para sempre. Eu me firmo em Ti. Amém.",
  "qs": [
   {
    "q": "Como Jesus é, segundo o versículo?",
    "o": [
     "O mesmo ontem, hoje e para sempre",
     "Só do futuro",
     "Só do passado",
     "Diferente a cada dia"
    ]
   },
   {
    "q": "Quem é o personagem do versículo?",
    "o": [
     "João Batista",
     "Davi",
     "Jesus Cristo",
     "Moisés"
    ]
   },
   {
    "q": "O que isso nos dá?",
    "o": [
     "Dúvida",
     "Um chão firme",
     "Medo",
     "Pressa"
    ]
   }
  ]
 },
 {
  "r": "Se alguém está em Cristo, é uma nova criatura. Não é um velho reformado, é uma criatura nova. As coisas velhas passaram. O erro de ontem não define quem você é hoje.\n\nIsso é obra de Deus, não esforço nosso. Em Cristo, o passado perdoado fica para trás e o novo começa.",
  "a": "Pense no que você precisa deixar para trás hoje, e entregue a Jesus.",
  "p": "Senhor, obrigado por me fazeres novo. Ajuda-me a viver como nova criatura. Amém.",
  "qs": [
   {
    "q": "O que é quem está em Cristo?",
    "o": [
     "Nova criatura",
     "Um rico",
     "Um bom homem",
     "Um sábio"
    ]
   },
   {
    "q": "O que passou?",
    "o": [
     "As coisas velhas",
     "As coisas novas",
     "Os dias",
     "Os amigos"
    ]
   },
   {
    "q": "Quem faz o novo?",
    "o": [
     "Deus",
     "Nós sozinhos",
     "O tempo",
     "A sorte"
    ]
   }
  ]
 },
 {
  "r": "Provar é diferente de ouvir falar. O salmista convida: prove e veja como o Senhor é bom. A bondade de Deus a gente conhece na prática, no dia a dia, e não só em teoria.\n\nFeliz é o homem que nele confia. A vida com Deus tem sabor, tem paz, tem alegria. Quem prova, quer voltar.",
  "a": "Hoje, agradeça por três bênçãos simples e perceba o quanto Deus é bom.",
  "p": "Senhor, quero provar da tua bondade todos os dias. Obrigado por seres bom. Amém.",
  "qs": [
   {
    "q": "O que o salmista convida a fazer?",
    "o": [
     "Fugir",
     "Calar",
     "Provar e ver que o Senhor é bom",
     "Esperar sentado"
    ]
   },
   {
    "q": "Quem é feliz, segundo o versículo?",
    "o": [
     "O que viaja",
     "O que tem muito",
     "O que nele confia",
     "O que ganha"
    ]
   },
   {
    "q": "Qual a ideia de provar?",
    "o": [
     "Evitar",
     "Duvidar",
     "Julgar",
     "Experimentar na prática"
    ]
   }
  ]
 },
 {
  "r": "Jesus diz isso a pessoas que se achavam livres, mas eram presas pelo pecado. A liberdade que Ele dá não é só de situação, é de coração: o Filho liberta, e liberta de verdade.\n\nLiberdade em Cristo não é poder fazer tudo, é não ser mais escravo do que nos prendia. Quem é livre pelo Filho caminha com a cabeça erguida.",
  "a": "Entregue a Jesus uma coisa que ainda te prende, e peça liberdade.",
  "p": "Jesus, liberta-me do que me prende. Quero ser livre em Ti. Amém.",
  "qs": [
   {
    "q": "Quem liberta de verdade?",
    "o": [
     "O tempo",
     "O Filho",
     "A lei",
     "O dinheiro"
    ]
   },
   {
    "q": "Como será a liberdade que Jesus dá?",
    "o": [
     "Pela metade",
     "Passageira",
     "Só em teoria",
     "Verdadeira"
    ]
   },
   {
    "q": "Do que Jesus liberta?",
    "o": [
     "Do sono",
     "Do pecado",
     "Da família",
     "Do trabalho"
    ]
   }
  ]
 },
 {
  "r": "Paulo lembra que o amor de Deus não esperou que ficássemos bons: Cristo morreu por nós quando ainda éramos pecadores. Ninguém aceita morrer por quem não presta, mas Deus aceitou.\n\nIsso derruba a ideia de que precisamos nos limpar para chegar a Ele. É o amor que nos limpa, e a cruz é a prova.",
  "a": "Em vez de se condenar hoje, agradeça: Cristo morreu por mim.",
  "p": "Jesus, obrigado por me amares como eu sou. Ajuda-me a viver à altura desse amor. Amém.",
  "qs": [
   {
    "q": "Quando Cristo morreu por nós?",
    "o": [
     "Quando éramos justos",
     "Em segredo",
     "Depois de melhorarmos",
     "Quando ainda éramos pecadores"
    ]
   },
   {
    "q": "O que prova o amor de Deus?",
    "o": [
     "Um anjo",
     "A morte de Cristo",
     "Um sonho",
     "Um milagre"
    ]
   },
   {
    "q": "Quem escreveu Romanos?",
    "o": [
     "Davi",
     "Paulo",
     "João",
     "Pedro"
    ]
   }
  ]
 },
 {
  "r": "A salvação é presente, não prêmio. Por graça somos salvos, mediante a fé, e isso não vem de nós, é dom de Deus. Ninguém pode se gabar, porque ninguém comprou a salvação.\n\nSe a salvação fosse por obras, uns se orgulhariam e outros desistiriam. Por ser graça, todos podem recebê-la com gratidão.",
  "a": "Agradeça hoje pelo dom da salvação, sem tentar pagar por ele.",
  "p": "Pai, obrigado pela salvação. Eu a recebo como presente. Amém.",
  "qs": [
   {
    "q": "Como somos salvos?",
    "o": [
     "Pelo esforço",
     "Pelas obras",
     "Pelo dinheiro",
     "Pela graça, por meio da fé"
    ]
   },
   {
    "q": "De onde vem a salvação?",
    "o": [
     "É dom de Deus",
     "Vem da lei",
     "Vem de nós",
     "Vem da sorte"
    ]
   },
   {
    "q": "Por que ninguém pode se gabar?",
    "o": [
     "Porque não vem de obras",
     "Porque é cara",
     "Porque é difícil",
     "Porque ninguém merece nada"
    ]
   }
  ]
 },
 {
  "r": "Jesus diz aos discípulos: vocês são a luz do mundo. Luz não precisa fazer esforço para brilhar, ela só precisa estar acesa e visível. Uma cidade no alto de um monte não pode se esconder.\n\nSua vida, com amor, alegria e boas obras, aponta para Deus. As pessoas à sua volta precisam ver essa luz, para glorificar o Pai.",
  "a": "Faça hoje uma boa ação discreta, só para mostrar o amor de Jesus.",
  "p": "Senhor, faz da minha vida uma luz. Que muitos vejam a Ti através de mim. Amém.",
  "qs": [
   {
    "q": "O que Jesus diz que somos?",
    "o": [
     "O sal da terra apenas",
     "A luz do mundo",
     "Os pastores",
     "As ovelhas"
    ]
   },
   {
    "q": "O que não se pode esconder?",
    "o": [
     "Um tesouro",
     "Uma cidade sobre um monte",
     "Um rio",
     "Uma lâmpada apagada"
    ]
   },
   {
    "q": "Para quê serve a nossa luz?",
    "o": [
     "Para assustar",
     "Para que glorifiquem o Pai",
     "Para aparecer",
     "Para brilhar sozinhos"
    ]
   }
  ]
 },
 {
  "r": "O salmista levanta os olhos para os montes e pergunta: de onde vem o meu socorro? A resposta vem na hora: do Senhor, que fez os céus e a terra. Quem criou o universo também cuida da sua vida.\n\nNão é a força dos montes, nem a ajuda dos homens, que nos socorre. O socorro vem do Criador, que não dorme nem tosqueneja.",
  "a": "Quando algo apertar hoje, olhe para cima e diga: meu socorro vem do Senhor.",
  "p": "Senhor, meu socorro vem de Ti. Obrigado por cuidares de mim. Amém.",
  "qs": [
   {
    "q": "De onde vem o socorro do salmista?",
    "o": [
     "Do rei",
     "Dos montes",
     "Dos amigos",
     "Do Senhor"
    ]
   },
   {
    "q": "Para onde o salmista levanta os olhos?",
    "o": [
     "Para casa",
     "Para os montes",
     "Para o mar",
     "Para o chão"
    ]
   },
   {
    "q": "O que Deus fez?",
    "o": [
     "Só o mar",
     "Apenas o céu",
     "Só a terra",
     "Os céus e a terra"
    ]
   }
  ]
 },
 {
  "r": "Deus não promete que você nunca passará por águas, rios e fogo. Ele promete estar com você quando passar. Repare no \"quando\": não é \"se\". Mas o rio não te submergirá e o fogo não te queimará, porque Ele está junto.\n\nA presença de Deus é a proteção. Nas águas mais fundas, você não está sozinho.",
  "a": "Lembre de uma prova que você já passou e como Deus esteve presente.",
  "p": "Pai, nas águas e no fogo, eu sei que Tu estás comigo. Obrigado. Amém.",
  "qs": [
   {
    "q": "O que Deus promete quando passamos pelas águas?",
    "o": [
     "Secar o rio",
     "Evitar as águas",
     "Nos dar um barco",
     "Estar conosco"
    ]
   },
   {
    "q": "O que o rio não fará?",
    "o": [
     "Molhar você",
     "Submergir você",
     "Passar",
     "Correr"
    ]
   },
   {
    "q": "Em qual livro está?",
    "o": [
     "Isaías",
     "Mateus",
     "Ester",
     "Rute"
    ]
   }
  ]
 },
 {
  "r": "Jesus usa a imagem da videira e dos ramos. O ramo não faz força para dar fruto, ele só permanece ligado. Fora da videira, o ramo seca e nada produz.\n\nIsso quer dizer: sem Jesus, nada podemos fazer. Com Ele, damos muito fruto. Permanecer é estar perto Dele em oração e na Palavra todos os dias.",
  "a": "Separe um tempo diário, mesmo curto, para permanecer em Jesus.",
  "p": "Jesus, quero permanecer em Ti. Dá fruto na minha vida. Amém.",
  "qs": [
   {
    "q": "Quem é a videira?",
    "o": [
     "O Espírito",
     "Pedro",
     "Jesus",
     "O Pai"
    ]
   },
   {
    "q": "O que os ramos precisam fazer?",
    "o": [
     "Cair",
     "Se esforçar",
     "Permanecer na videira",
     "Se afastar"
    ]
   },
   {
    "q": "O que podemos fazer sem Ele?",
    "o": [
     "Metade",
     "Muito",
     "Tudo",
     "Nada"
    ]
   }
  ]
 },
 {
  "r": "Paulo diz: já estou crucificado com Cristo, e já não sou eu quem vive, mas Cristo vive em mim. A vida de fé é troca de lugar: o meu eu cede espaço a Cristo.\n\nE a vida que levo agora na carne, vivo pela fé no Filho de Deus, que me amou e a si mesmo se entregou por mim. O motivo de tudo é amor.",
  "a": "Pergunte hoje: o que Cristo faria no meu lugar nessa situação?",
  "p": "Jesus, vive em mim. Que a minha vida mostre o teu amor. Amém.",
  "qs": [
   {
    "q": "Quem vive em Paulo?",
    "o": [
     "Cristo",
     "Um anjo",
     "Ele mesmo",
     "Moisés"
    ]
   },
   {
    "q": "Como Paulo vive a vida na carne?",
    "o": [
     "Pela fé no Filho de Deus",
     "Pela lei",
     "Pelo medo",
     "Pelas obras"
    ]
   },
   {
    "q": "O que Cristo fez por Paulo?",
    "o": [
     "Entregou-se por ele",
     "Ficou longe",
     "Esperou",
     "Ensinou apenas"
    ]
   }
  ]
 },
 {
  "r": "O choro pode durar uma noite, mas a alegria vem pela manhã. Davi fala de um tempo de dor que passa. A ira de Deus dura um momento, o seu favor dura a vida inteira.\n\nSe hoje você está no choro, saiba que a noite tem hora para acabar. A manhã está chegando.",
  "a": "Se estiver triste, diga: essa noite vai passar, a alegria vem.",
  "p": "Senhor, no meu choro eu espero na tua alegria. Amém.",
  "qs": [
   {
    "q": "O que vem pela manhã?",
    "o": [
     "A fome",
     "A alegria",
     "O choro",
     "O medo"
    ]
   },
   {
    "q": "Por quanto tempo pode durar o choro?",
    "o": [
     "Uma noite",
     "Um ano",
     "Para sempre",
     "Uma vida"
    ]
   },
   {
    "q": "Quem escreveu este salmo?",
    "o": [
     "Moisés",
     "Salomão",
     "Pedro",
     "Davi"
    ]
   }
  ]
 },
 {
  "r": "Pedro escreve a pessoas perseguidas e cansadas e diz: lancem sobre Ele toda a ansiedade, porque Ele tem cuidado de vocês. Lançar é um ato: pegar o peso e jogar nas mãos de Deus.\n\nA razão não é \"porque não é nada\", é porque Deus cuida. A preocupação é pesada demais para você, mas leve para quem criou o mundo.",
  "a": "Escreva suas preocupações e faça uma oração lançando-as, uma a uma, a Deus.",
  "p": "Pai, eu lanço sobre Ti toda a minha ansiedade. Obrigado por cuidares de mim. Amém.",
  "qs": [
   {
    "q": "O que devemos lançar sobre Deus?",
    "o": [
     "Nossas riquezas",
     "Toda a ansiedade",
     "Nossos erros apenas",
     "Nossas dúvidas só"
    ]
   },
   {
    "q": "Por que podemos lançar?",
    "o": [
     "Porque Ele cuida de nós",
     "Porque ninguém vê",
     "Porque é fácil",
     "Porque é costume"
    ]
   },
   {
    "q": "Quem escreveu?",
    "o": [
     "Paulo",
     "Judas",
     "Pedro",
     "Tiago"
    ]
   }
  ]
 },
 {
  "r": "Na sinagoga de Nazaré, Jesus lê Isaías e diz que a profecia se cumpre nele: boas notícias aos pobres, libertação aos presos, vista aos cegos, liberdade aos oprimidos, o ano aceitável do Senhor.\n\nEle veio por você: para curar, libertar e anunciar um tempo de graça. O ministério de Jesus começa com boas notícias.",
  "a": "Compartilhe hoje com alguém uma boa notícia do Evangelho.",
  "p": "Jesus, obrigado por teres vindo por mim. Usa-me para levar boas notícias. Amém.",
  "qs": [
   {
    "q": "O que Jesus veio anunciar aos pobres?",
    "o": [
     "Leis",
     "Boas novas",
     "Castigo",
     "Impostos"
    ]
   },
   {
    "q": "O que Jesus traz aos cativos?",
    "o": [
     "Silêncio",
     "Libertação",
     "Espera",
     "Mais peso"
    ]
   },
   {
    "q": "Onde Jesus leu esta profecia?",
    "o": [
     "No monte",
     "No templo de Jerusalém",
     "No mar",
     "Na sinagoga de Nazaré"
    ]
   }
  ]
 },
 {
  "r": "Antes de subir ao céu, Jesus deixou a grande comissão e uma promessa que a acompanha: estarei convosco todos os dias, até a consumação dos séculos. Todos os dias, inclusive os ruins.\n\nNão há dia em que Ele esteja ausente. Quem leva o Evangelho nunca vai sozinho, e quem enfrenta o dia a dia também não.",
  "a": "Comece o dia dizendo: Jesus, o Senhor está comigo hoje.",
  "p": "Jesus, obrigado por estares comigo todos os dias. Conduz o meu hoje. Amém.",
  "qs": [
   {
    "q": "O que Jesus promete?",
    "o": [
     "Voltar amanhã",
     "Estar conosco todos os dias",
     "Tirar os problemas",
     "Dar riquezas"
    ]
   },
   {
    "q": "Até quando Jesus estará conosco?",
    "o": [
     "Até domingo",
     "Até o fim do ano",
     "Por pouco tempo",
     "Até o fim dos tempos"
    ]
   },
   {
    "q": "Em que Evangelho está?",
    "o": [
     "João",
     "Mateus",
     "Marcos",
     "Lucas"
    ]
   }
  ]
 },
 {
  "r": "Davi fala à própria alma: bendize ao Senhor e não te esqueças de nenhum dos seus benefícios. Ele perdoa todas as tuas iniquidades e sara todas as tuas enfermidades. Gratidão é lembrar.\n\nNós esquecemos rápido o que Deus já fez. Quando a gente conta as bênçãos, a fé cresce e o coração se alegra.",
  "a": "Liste cinco coisas pelas quais você é grato a Deus e leia em voz alta.",
  "p": "Senhor, bendigo o teu nome. Não quero me esquecer de nenhum dos teus benefícios. Amém.",
  "qs": [
   {
    "q": "O que Davi manda a sua alma fazer?",
    "o": [
     "Bendizer ao Senhor",
     "Esquecer",
     "Reclamar",
     "Esperar"
    ]
   },
   {
    "q": "O que Deus perdoa?",
    "o": [
     "Só as pequenas",
     "Só algumas",
     "Nada",
     "Todas as iniquidades"
    ]
   },
   {
    "q": "O que não devemos esquecer?",
    "o": [
     "Os benefícios de Deus",
     "Os problemas",
     "Os nomes",
     "Os erros dos outros"
    ]
   }
  ]
 },
 {
  "r": "Jesus disse isso a Marta, diante do túmulo de seu irmão Lázaro. Ela acreditava que ele ressuscitaria no último dia. Jesus corrige o olhar: a ressurreição não é só um evento, é uma pessoa. Eu sou a ressurreição e a vida.\n\nQuem crê Nele, ainda que morra, viverá. Nenhuma situação é morta demais para Jesus.",
  "a": "Entregue a Jesus uma situação que parece sem saída e diga: o Senhor é a ressurreição.",
  "p": "Jesus, Tu és a ressurreição e a vida. Eu creio em Ti. Amém.",
  "qs": [
   {
    "q": "O que Jesus diz ser?",
    "o": [
     "A ressurreição e a vida",
     "Um rei",
     "Só um mestre",
     "Um profeta"
    ]
   },
   {
    "q": "A quem Jesus falou?",
    "o": [
     "Maria Madalena",
     "Marta",
     "Sara",
     "Rute"
    ]
   },
   {
    "q": "O que acontece com quem crê em Jesus?",
    "o": [
     "Fica rico",
     "Esquece tudo",
     "Viverá, ainda que morra",
     "Nunca sofre"
    ]
   }
  ]
 }
];
