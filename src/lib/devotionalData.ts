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
   },
   {
    "q": "No estudo, o amor de Deus aparece antes de quê?",
    "o": [
     "Do dilúvio",
     "De qualquer melhora da nossa parte",
     "Da Lei de Moisés",
     "Do templo"
    ]
   },
   {
    "q": "O que o verbo \"deu\" nos ensina sobre o amor, segundo a reflexão?",
    "o": [
     "Que amor é só sentimento",
     "Que amor precisa ser merecido",
     "Que amor é uma troca",
     "Que amor de verdade se mostra em entrega"
    ]
   },
   {
    "q": "O que significa crer em Jesus, segundo o estudo?",
    "o": [
     "Cumprir uma lista de regras",
     "Aceitar o presente e descansar",
     "Pagar uma dívida a Deus",
     "Fazer penitência"
    ]
   },
   {
    "q": "O que o estudo manda dizer quando nos sentimos pouco merecedores?",
    "o": [
     "Eu preciso melhorar primeiro",
     "Eu não mereço nada",
     "Eu vou tentar de novo",
     "Eu sou amado antes de tudo"
    ]
   },
   {
    "q": "Quanto custou o amor de Deus por nós, segundo a reflexão?",
    "o": [
     "Um sacrifício de animais",
     "O próprio Filho Dele",
     "Anos de espera",
     "Um templo"
    ]
   },
   {
    "q": "Em João 3, a vida eterna está ligada a qual ação?",
    "o": [
     "Guardar o sábado",
     "Ser batizado cedo",
     "Doar dinheiro",
     "Crer no Filho"
    ]
   },
   {
    "q": "Qual é a atitude da oração do dia diante do amor de Deus?",
    "o": [
     "Pedir riquezas",
     "Agradecer por ser amado primeiro",
     "Prometer mudar sozinho",
     "Pedir um sinal"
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
   },
   {
    "q": "O versículo promete que o vale não vem?",
    "o": [
     "Não, promete que não atravessamos sozinhos",
     "Sim, o vale nunca vem",
     "Sim, só para os justos",
     "Não, mas o vale é curto"
    ]
   },
   {
    "q": "O que a frase \"tu estás comigo\" muda na conversa, segundo o estudo?",
    "o": [
     "Passa a falar do vale",
     "Passa a falar dos inimigos",
     "Antes se falava de Deus, agora se fala com Deus",
     "Deixa de falar de medo"
    ]
   },
   {
    "q": "Para que o pastor usava a vara e o cajado?",
    "o": [
     "Defender e guiar as ovelhas",
     "Cortar a lã",
     "Contar o rebanho",
     "Construir o abrigo"
    ]
   },
   {
    "q": "Que situações o estudo cita como \"vale\" na vida de todos?",
    "o": [
     "Festa, viagem e descanso",
     "Estudo, trabalho e dinheiro",
     "Doença, perda e medo",
     "Chuva, frio e fome"
    ]
   },
   {
    "q": "O que o Para viver hoje sugere fazer em vez de reclamar do vale?",
    "o": [
     "Conversar com o Pastor e dizer: tu estás comigo",
     "Esperar o vale passar",
     "Pedir conselho a todos",
     "Ficar em silêncio"
    ]
   },
   {
    "q": "Deus usa o que tem na mão para fazer o quê?",
    "o": [
     "Provar você",
     "Corrigir você",
     "Proteger você",
     "Esconder você"
    ]
   },
   {
    "q": "Qual imagem de Deus aparece no Salmo 23?",
    "o": [
     "O Pastor",
     "O Rei guerreiro",
     "O Juiz",
     "O Mestre"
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
   },
   {
    "q": "Como Jesus quer que cheguemos até Ele, segundo a reflexão?",
    "o": [
     "Fortes e resolvidos",
     "Arrumados e perfeitos",
     "Depois de orar muito",
     "Do jeito que estamos, cansados"
    ]
   },
   {
    "q": "Com que palavra começa o convite de Jesus?",
    "o": [
     "Ide",
     "Vinde",
     "Esperai",
     "Guardai"
    ]
   },
   {
    "q": "O jugo unia dois bois. O que isso mostra sobre Jesus?",
    "o": [
     "Que Ele manda e nós obedecemos",
     "Que Ele nos deixa sozinhos",
     "Que Ele nos cobra",
     "Que Ele caminha junto, carregando o lado mais pesado"
    ]
   },
   {
    "q": "Descansar em Jesus significa deixar de caminhar?",
    "o": [
     "Sim, é parar tudo",
     "Não, é caminhar com Ele",
     "Sim, é fugir dos problemas",
     "Não, é caminhar mais rápido"
    ]
   },
   {
    "q": "O que o estudo propõe escrever num papel?",
    "o": [
     "Uma lista de pecados",
     "Metas do ano",
     "Nomes de amigos",
     "O peso que você carrega hoje"
    ]
   },
   {
    "q": "Quem Jesus chama, exatamente?",
    "o": [
     "Os mais fortes",
     "Os cansados e sobrecarregados",
     "Os mais estudiosos",
     "Os mais ricos"
    ]
   },
   {
    "q": "Em qual evangelho está esse convite?",
    "o": [
     "Marcos",
     "Lucas",
     "João",
     "Mateus"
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
   },
   {
    "q": "Quais razões Deus dá para não termos medo, segundo o estudo?",
    "o": [
     "Eu sou rico, forte e justo",
     "Eu sou o Rei, o Juiz e o Pastor",
     "Eu estou contigo, sou o teu Deus, te fortaleço, te ajudo, te sustento",
     "Eu vou te punir"
    ]
   },
   {
    "q": "As razões para não temer são esforço de quem?",
    "o": [
     "De Deus, não nosso",
     "Do povo",
     "Do profeta",
     "De cada um"
    ]
   },
   {
    "q": "Para quem Isaías escreveu?",
    "o": [
     "Reis poderosos",
     "Estrangeiros",
     "Um povo que se sentia pequeno e esquecido",
     "Soldados"
    ]
   },
   {
    "q": "Como Deus responde a quem se sente pequeno?",
    "o": [
     "Segurando pela mão",
     "Mandando esperar",
     "Mandando um anjo",
     "Dando uma lista de tarefas"
    ]
   },
   {
    "q": "O que o estudo diz que fala mais alto que o medo?",
    "o": [
     "A razão",
     "A experiência",
     "A promessa de Deus",
     "A multidão"
    ]
   },
   {
    "q": "O que fazer quando o medo vier hoje?",
    "o": [
     "Responder com a promessa: Deus está comigo e me segura",
     "Fugir",
     "Ignorar",
     "Esperar passar"
    ]
   },
   {
    "q": "Quem é segurado pela mão de Deus o que não faz?",
    "o": [
     "Anda",
     "Ora",
     "Cai de vez",
     "Espera"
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
   },
   {
    "q": "Como o estudo define ansiedade?",
    "o": [
     "Falta de fé",
     "Carregar hoje o peso de coisas que ainda nem aconteceram",
     "Um castigo",
     "Um pecado grave"
    ]
   },
   {
    "q": "Paulo manda fingir que está tudo bem?",
    "o": [
     "Sim",
     "Sim, só em público",
     "Não, manda ignorar",
     "Não, manda levar tudo a Deus"
    ]
   },
   {
    "q": "Por que agradecer no meio do problema ajuda?",
    "o": [
     "Faz o problema sumir",
     "Tira o foco da falta e coloca no cuidado de Deus",
     "Convence os outros",
     "Impressiona a Deus"
    ]
   },
   {
    "q": "A paz de Deus \"excede\" o quê?",
    "o": [
     "Toda dor",
     "Toda a pressa",
     "Toda a distância",
     "Todo entendimento"
    ]
   },
   {
    "q": "A palavra guardar lembra qual imagem?",
    "o": [
     "Um pastor com a vara",
     "Um soldado vigiando a porta do coração e da mente",
     "Um rei na muralha",
     "Um barco no porto"
    ]
   },
   {
    "q": "O que o Para viver hoje pede para anotar?",
    "o": [
     "Três preocupações",
     "Três pecados",
     "Três planos",
     "Três motivos de gratidão"
    ]
   },
   {
    "q": "A carta de Paulo em que está este texto foi escrita aos cristãos de onde?",
    "o": [
     "Roma",
     "Filipos",
     "Éfeso",
     "Corinto"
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
   },
   {
    "q": "Romanos 8.28 diz que tudo o que acontece é bom?",
    "o": [
     "Não, diz que Deus trabalha em tudo para o bem",
     "Sim, tudo é bom",
     "Sim, para quem merece",
     "Não, diz que o mal vence"
    ]
   },
   {
    "q": "O que significa o verbo no presente, \"coopera\"?",
    "o": [
     "Deus trabalhou no passado",
     "Deus vai trabalhar um dia",
     "Deus está trabalhando agora",
     "Deus só observa"
    ]
   },
   {
    "q": "O bem de que fala o versículo é só conforto?",
    "o": [
     "Não, é formar em nós o caráter de Jesus",
     "Sim, é só conforto",
     "Sim, é só dinheiro",
     "Não, é só ficar longe de problemas"
    ]
   },
   {
    "q": "O que fica fora das mãos de Deus, segundo o estudo?",
    "o": [
     "O passado",
     "As dores",
     "Nada",
     "Os inimigos"
    ]
   },
   {
    "q": "Que frase o estudo sugere dizer sobre uma situação perdida?",
    "o": [
     "Senhor, eu confio que o Senhor está trabalhando nisto",
     "Isso não tem jeito",
     "Eu vou resolver sozinho",
     "Deus me abandonou"
    ]
   },
   {
    "q": "A promessa é para quem?",
    "o": [
     "Todos sem exceção",
     "Os que nunca erram",
     "Os que amam a Deus",
     "Os mais velhos"
    ]
   },
   {
    "q": "Esse texto está em qual carta?",
    "o": [
     "Romanos",
     "Gálatas",
     "Tiago",
     "Hebreus"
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
   },
   {
    "q": "O estudo chama a cruz de qual \"troca\"?",
    "o": [
     "Uma troca de lugar entre anjos",
     "Uma troca de sacrifícios",
     "Uma troca de reinos",
     "Jesus carregou o que era nosso para recebermos o que era Dele"
    ]
   },
   {
    "q": "Por quais coisas Jesus foi ferido e esmagado?",
    "o": [
     "Os pecados dos soldados",
     "Nossas transgressões e iniquidades",
     "As dívidas do povo",
     "Os erros de Pilatos"
    ]
   },
   {
    "q": "A cura de Jesus alcança primeiro o quê?",
    "o": [
     "O corpo apenas",
     "As finanças",
     "A família",
     "A alma, o perdão e a paz com Deus"
    ]
   },
   {
    "q": "O que \"pisaduras\" lembra?",
    "o": [
     "As sandálias",
     "As feridas de Jesus",
     "As pedras",
     "Os espinhos do deserto"
    ]
   },
   {
    "q": "Quem tem esperança, segundo o estudo?",
    "o": [
     "Quem nunca sofreu",
     "Quem é forte",
     "Quem é rico",
     "Quem foi curado por Ele"
    ]
   },
   {
    "q": "O que o Para viver hoje propõe?",
    "o": [
     "Pedir um milagre",
     "Agradecer a Jesus por uma ferida que Ele já curou",
     "Fazer um jejum",
     "Ler Isaías todo"
    ]
   },
   {
    "q": "Esse trecho de Isaías fala de quem?",
    "o": [
     "Do rei Ezequias",
     "Do profeta Isaías",
     "De Moisés",
     "Do servo sofredor, que aponta para Jesus"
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
   },
   {
    "q": "Em que cenário nascem as Lamentações?",
    "o": [
     "Num deserto",
     "Numa festa",
     "Numa cidade destruída",
     "Num templo novo"
    ]
   },
   {
    "q": "Qual frase brilha no centro do livro, mesmo no escuro?",
    "o": [
     "As misericórdias do Senhor não têm fim",
     "Tudo está perdido",
     "O Senhor se esqueceu",
     "O exílio é eterno"
    ]
   },
   {
    "q": "Cada manhã é o quê, segundo o estudo?",
    "o": [
     "Uma cobrança",
     "Um castigo",
     "Um recomeço",
     "Um teste"
    ]
   },
   {
    "q": "A misericórdia de Deus é comparada a quê?",
    "o": [
     "Pão quente",
     "Um rio",
     "Um escudo",
     "Uma muralha"
    ]
   },
   {
    "q": "A fidelidade de Deus depende de quê?",
    "o": [
     "Da nossa oração",
     "Dos nossos acertos",
     "Não depende da nossa",
     "Do nosso jejum"
    ]
   },
   {
    "q": "O que dizer ao acordar amanhã?",
    "o": [
     "A misericórdia de Deus é nova para mim hoje",
     "Hoje vai dar errado",
     "Eu preciso melhorar",
     "Deus está longe"
    ]
   },
   {
    "q": "Tradicionalmente, quem escreveu Lamentações?",
    "o": [
     "Isaías",
     "Daniel",
     "Jeremias",
     "Ezequiel"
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
   },
   {
    "q": "Para quem Jeremias escreveu a carta?",
    "o": [
     "Reis de Judá",
     "Pessoas exiladas, longe de casa",
     "Sacerdotes do templo",
     "Estrangeiros"
    ]
   },
   {
    "q": "Os planos de Deus pausam por causa do exílio?",
    "o": [
     "Sim",
     "Sim, por um tempo",
     "Só no deserto",
     "Não"
    ]
   },
   {
    "q": "A esperança bíblica é o quê?",
    "o": [
     "Um palpite",
     "Confiança na pessoa de Deus",
     "Uma sorte",
     "Uma meta pessoal"
    ]
   },
   {
    "q": "Quais são os planos de Deus, segundo o texto?",
    "o": [
     "De guerra e disciplina",
     "De riqueza e fama",
     "De prova e silêncio",
     "De paz, esperança e futuro"
    ]
   },
   {
    "q": "O que fazer num tempo de espera?",
    "o": [
     "Desistir",
     "Saber que Ele conhece cada passo",
     "Apressar Deus",
     "Fugir"
    ]
   },
   {
    "q": "O que o Para viver hoje pede?",
    "o": [
     "Anotar os planos de outros",
     "Cancelar seus planos",
     "Pedir pressa",
     "Entregar a Deus um plano seu"
    ]
   },
   {
    "q": "Jeremias foi um profeta de qual povo?",
    "o": [
     "Egito",
     "Judá",
     "Assíria",
     "Moabe"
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
   },
   {
    "q": "O que o salmo descreve ao redor?",
    "o": [
     "Terremotos, mares bravos e guerras",
     "Festas e músicas",
     "Campos verdes",
     "Cidades em paz"
    ]
   },
   {
    "q": "Qual voz está no centro do salmo?",
    "o": [
     "A voz dos inimigos",
     "A voz do povo",
     "A voz tranquila de Deus",
     "A voz dos anjos"
    ]
   },
   {
    "q": "Aquietar-se significa ficar sem fazer nada?",
    "o": [
     "Não, é soltar o controle e lembrar quem governa",
     "Sim",
     "Sim, por sete dias",
     "Não, é correr mais"
    ]
   },
   {
    "q": "Quem sabe que Deus é Deus consegue o quê?",
    "o": [
     "Evitar problemas",
     "Vencer sem lutar",
     "Descansar até no meio da tempestade",
     "Sempre ter razão"
    ]
   },
   {
    "q": "O que o estudo sugere para hoje?",
    "o": [
     "Cinco minutos sem celular, em silêncio com Deus",
     "Um dia de jejum",
     "Ler um livro inteiro",
     "Cantar alto"
    ]
   },
   {
    "q": "Aquietai-vos é um convite a quê?",
    "o": [
     "Ao trabalho",
     "À guerra",
     "À pausa em meio ao barulho",
     "À fuga"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Salmos",
     "Provérbios",
     "Isaías",
     "Jó"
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
   },
   {
    "q": "Qual era a tarefa de Josué?",
    "o": [
     "Construir o templo",
     "Derrotar os egípcios",
     "Escrever a Lei",
     "Liderar o povo depois da morte de Moisés"
    ]
   },
   {
    "q": "Deus disse a Josué que ele era perfeito?",
    "o": [
     "Sim",
     "Não, disse: seja forte e corajoso",
     "Sim, e por isso o escolheu",
     "Não, disse que ele era fraco"
    ]
   },
   {
    "q": "Qual é o motivo dado para ter coragem?",
    "o": [
     "O povo é grande",
     "Os inimigos são fracos",
     "A terra é boa",
     "O Senhor é contigo por onde quer que andares"
    ]
   },
   {
    "q": "Coragem é ausência de medo?",
    "o": [
     "Sim",
     "Não, é andar com medo sabendo que Deus vai junto",
     "Sim, para os fortes",
     "Não, é lutar sozinho"
    ]
   },
   {
    "q": "O que o Para viver hoje sugere?",
    "o": [
     "Esperar mais",
     "Pedir a um amigo",
     "Fazer um jejum",
     "Dar um passo que você vem adiando"
    ]
   },
   {
    "q": "Josué foi sucessor de quem?",
    "o": [
     "Arão",
     "Moisés",
     "Calebe",
     "Samuel"
    ]
   },
   {
    "q": "Josué levou o povo a qual terra?",
    "o": [
     "Ao Egito",
     "À Babilônia",
     "Ao Sinai",
     "A terra prometida"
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
   },
   {
    "q": "Em que sermão Jesus diz isso?",
    "o": [
     "No sermão do templo",
     "Na ceia",
     "No Sermão do Monte",
     "No batismo"
    ]
   },
   {
    "q": "Sobre o que Jesus falava antes dessa frase?",
    "o": [
     "Preocupações com comida e roupa",
     "Impostos",
     "Guerras",
     "Festas"
    ]
   },
   {
    "q": "Buscar o Reino em primeiro lugar é ignorar as necessidades?",
    "o": [
     "Sim",
     "Sim, por um tempo",
     "Não, é colocar Deus na ordem certa",
     "Não, é pedir mais"
    ]
   },
   {
    "q": "O que será acrescentado, segundo a promessa?",
    "o": [
     "Todas estas coisas",
     "Apenas riquezas",
     "Apenas saúde",
     "Nada"
    ]
   },
   {
    "q": "Deus sabe do que precisamos quando?",
    "o": [
     "Só depois de orar",
     "Só aos domingos",
     "Antes mesmo de pedirmos",
     "Só no deserto"
    ]
   },
   {
    "q": "O que o Para viver hoje sugere antes de abrir as redes sociais?",
    "o": [
     "Dedicar um tempo a Deus",
     "Ler notícias",
     "Responder mensagens",
     "Fazer exercícios"
    ]
   },
   {
    "q": "O que significa buscar o Reino em primeiro lugar, segundo o estudo?",
    "o": [
     "Um lugar no mapa",
     "Uma festa",
     "Colocar Deus na ordem certa da vida",
     "Um prêmio"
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
   },
   {
    "q": "Em Provérbios 3, confiar em Deus significa o quê?",
    "o": [
     "Ir ao templo todos os dias",
     "Reconhecê-Lo em todos os caminhos",
     "Só pedir ajuda",
     "Pagar o dízimo"
    ]
   },
   {
    "q": "\"Não te estribes no teu próprio entendimento\" quer dizer deixar de pensar?",
    "o": [
     "Sim",
     "Sim, para sempre",
     "Não, é pensar mais",
     "Não, é não depender só do que você consegue ver"
    ]
   },
   {
    "q": "O que Deus faz quando O reconhecemos?",
    "o": [
     "Muda o clima",
     "Endireita as veredas",
     "Elimina o trabalho",
     "Dá riquezas"
    ]
   },
   {
    "q": "Mesmo quando o mapa está confuso, Deus faz o quê?",
    "o": [
     "Muda o destino",
     "Esconde o caminho",
     "Nos deixa esperar",
     "Aplana o caminho"
    ]
   },
   {
    "q": "O que orar antes de decidir algo hoje?",
    "o": [
     "Senhor, faça o que eu quero",
     "Senhor, o que o Senhor acha disso?",
     "Senhor, escolha por mim",
     "Senhor, espere"
    ]
   },
   {
    "q": "De quanto do coração devemos confiar?",
    "o": [
     "De metade",
     "Nas horas difíceis",
     "De vez em quando",
     "De todo o coração"
    ]
   },
   {
    "q": "A maior parte do livro de Provérbios é atribuída a quem?",
    "o": [
     "Davi",
     "Salomão",
     "Moisés",
     "Ezequias"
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
   },
   {
    "q": "O que Paulo pediu a Deus muitas vezes?",
    "o": [
     "Que tirasse um espinho da sua carne",
     "Que o libertasse da prisão",
     "Que lhe desse riquezas",
     "Que o levasse ao céu"
    ]
   },
   {
    "q": "Deus tirou o espinho?",
    "o": [
     "Sim, na hora",
     "Sim, depois de um ano",
     "Não, deu graça para suportar",
     "Não, e castigou Paulo"
    ]
   },
   {
    "q": "Onde o poder de Deus se aperfeiçoa?",
    "o": [
     "Na fraqueza",
     "Na riqueza",
     "Na sabedoria",
     "Na pressa"
    ]
   },
   {
    "q": "Ser fraco, segundo o estudo, é o quê?",
    "o": [
     "Falhar",
     "Desistir",
     "Abrir espaço para o poder de Cristo aparecer",
     "Perder a fé"
    ]
   },
   {
    "q": "O que pede o Para viver hoje?",
    "o": [
     "Admitir a Deus uma fraqueza e pedir que o poder Dele atue",
     "Esconder a fraqueza",
     "Fingir ser forte",
     "Esperar passar"
    ]
   },
   {
    "q": "Quem escreveu essa carta aos coríntios?",
    "o": [
     "Pedro",
     "Tiago",
     "Paulo",
     "João"
    ]
   },
   {
    "q": "A graça de Deus, segundo o texto, é o quê?",
    "o": [
     "Suficiente",
     "Pequena",
     "Passageira",
     "Condicional"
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
   },
   {
    "q": "Que tipo de dor o estudo cita como invisível?",
    "o": [
     "A dor de cabeça",
     "A fome",
     "O frio",
     "O coração partido"
    ]
   },
   {
    "q": "O que o verbo \"ligar\" lembra?",
    "o": [
     "Um soldado",
     "Alguém que faz curativo",
     "Um pastor",
     "Um carpinteiro"
    ]
   },
   {
    "q": "Como costuma ser a cura de Deus?",
    "o": [
     "Sempre imediata",
     "Nunca vem",
     "Só no céu",
     "Aos poucos, como a de qualquer ferida"
    ]
   },
   {
    "q": "O que é importante deixar Deus fazer?",
    "o": [
     "Esperar longe",
     "Chegar perto",
     "Ficar quieto",
     "Resolver sozinho"
    ]
   },
   {
    "q": "Deus se aproxima de quem?",
    "o": [
     "Dos orgulhosos",
     "Dos ricos",
     "Dos fortes",
     "Dos quebrantados de coração"
    ]
   },
   {
    "q": "O que Deus faz com as feridas?",
    "o": [
     "Esconde",
     "Liga",
     "Ignora",
     "Fecha sozinho"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Provérbios",
     "Jó",
     "Lamentações",
     "Salmos"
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
   },
   {
    "q": "Quando Jesus falou da paz?",
    "o": [
     "No batismo",
     "Na transfiguração",
     "Na noite antes da cruz",
     "Depois da ressurreição"
    ]
   },
   {
    "q": "A paz do mundo depende de quê?",
    "o": [
     "De que tudo esteja bem",
     "De Deus",
     "Da oração",
     "Da fé"
    ]
   },
   {
    "q": "A paz de Jesus é emprestada?",
    "o": [
     "Sim",
     "Sim, por um tempo",
     "Não, Ele a deixa conosco",
     "Não, ela é só para os apóstolos"
    ]
   },
   {
    "q": "Jesus ignora que o coração se agita?",
    "o": [
     "Não, convida a entregar o coração a Ele",
     "Sim",
     "Sim, e manda ignorar",
     "Não, manda fugir"
    ]
   },
   {
    "q": "O que \"turbar\" quer dizer, no contexto?",
    "o": [
     "Cantar",
     "Cobrir",
     "Agitar, perturbar",
     "Esperar"
    ]
   },
   {
    "q": "Em que Evangelho estão essas palavras?",
    "o": [
     "João",
     "Mateus",
     "Marcos",
     "Lucas"
    ]
   },
   {
    "q": "A paz que Jesus deixa permanece quando?",
    "o": [
     "Só quando tudo vai bem",
     "Só aos domingos",
     "Mesmo quando as circunstâncias não ajudam",
     "Só no templo"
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
   },
   {
    "q": "O que o pastor da época sabia de cada ovelha?",
    "o": [
     "O peso",
     "O nome",
     "A idade",
     "A cor"
    ]
   },
   {
    "q": "O que o empregado faz quando vem o lobo?",
    "o": [
     "Luta",
     "Fica",
     "Chama o dono",
     "Foge"
    ]
   },
   {
    "q": "O que prova que Jesus cuida?",
    "o": [
     "Ele nos deu riquezas",
     "Ele deu a vida pelas ovelhas",
     "Ele nos deu uma lei",
     "Ele nos deu um templo"
    ]
   },
   {
    "q": "Você é só mais uma na multidão?",
    "o": [
     "Sim",
     "Sim, para Ele",
     "Não, mas Ele não vê",
     "Não, Ele conhece você pelo nome"
    ]
   },
   {
    "q": "Como Jesus se apresenta nesse texto?",
    "o": [
     "O Rei",
     "O Bom Pastor",
     "O Mestre",
     "O Juiz"
    ]
   },
   {
    "q": "Em que evangelho está essa passagem?",
    "o": [
     "Mateus",
     "Marcos",
     "Lucas",
     "João"
    ]
   },
   {
    "q": "Qual é a diferença entre o pastor e o empregado?",
    "o": [
     "O pastor ganha mais",
     "O pastor arrisca a vida pelas ovelhas",
     "O pastor é mais velho",
     "O pastor tem mais ovelhas"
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
   },
   {
    "q": "O amor humano costuma ser resposta a quê?",
    "o": [
     "Beleza, bondade, retribuição",
     "À oração",
     "À idade",
     "À obediência"
    ]
   },
   {
    "q": "Amar a Deus é o quê?",
    "o": [
     "Um dever",
     "Uma troca",
     "Consequência de ter sido amado",
     "Uma prova"
    ]
   },
   {
    "q": "O que para de fazer quem entende isso?",
    "o": [
     "Tentar merecer o amor de Deus",
     "Orar",
     "Servir",
     "Ler a Bíblia"
    ]
   },
   {
    "q": "O que aprendemos ao ser amados primeiro?",
    "o": [
     "A cobrar",
     "A julgar",
     "A amar os outros",
     "A esperar"
    ]
   },
   {
    "q": "O amor de Deus começa quando?",
    "o": [
     "Antes de qualquer resposta nossa",
     "Quando oramos",
     "Quando melhoramos",
     "Quando servimos"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Tiago",
     "Judas",
     "1 João",
     "Romanos"
    ]
   },
   {
    "q": "Quem entende isso vive de qual forma?",
    "o": [
     "A partir do amor de Deus",
     "Para impressionar",
     "Com medo",
     "Sem esperança"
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
   },
   {
    "q": "Jesus fala a qual igreja nesse texto?",
    "o": [
     "Éfeso",
     "Sardes",
     "Filadélfia",
     "Laodiceia"
    ]
   },
   {
    "q": "Jesus derruba a porta?",
    "o": [
     "Sim",
     "Não, bate e espera que abram",
     "Sim, quando quer",
     "Não, manda um anjo"
    ]
   },
   {
    "q": "O que acontece com quem abre?",
    "o": [
     "Recebe riquezas",
     "Vira apóstolo",
     "Perde o medo de vez",
     "Jesus entra e janta com a pessoa"
    ]
   },
   {
    "q": "O texto é um convite a quê?",
    "o": [
     "À guerra",
     "À amizade",
     "À festa",
     "À viagem"
    ]
   },
   {
    "q": "Por que a igreja de Laodiceia não percebia a necessidade?",
    "o": [
     "Era pobre",
     "Estava perseguida",
     "Não tinha líderes",
     "Achava-se rica"
    ]
   },
   {
    "q": "Em que livro está o versículo?",
    "o": [
     "Atos",
     "Apocalipse",
     "Hebreus",
     "Efésios"
    ]
   },
   {
    "q": "Quem decide abrir a porta?",
    "o": [
     "Os anjos",
     "Os pastores",
     "Jesus",
     "Nós"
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
   },
   {
    "q": "Quais imagens de proteção o salmo acumula?",
    "o": [
     "Espada, escudo e lança",
     "Muro, torre e portão",
     "Esconderijo, sombra, refúgio, fortaleza",
     "Rio, monte e deserto"
    ]
   },
   {
    "q": "Habitar no esconderijo significa o quê?",
    "o": [
     "Morar perto de Deus",
     "Visitar o templo",
     "Orar uma vez",
     "Esconder-se"
    ]
   },
   {
    "q": "Quem descansa na sombra do Todo-Poderoso?",
    "o": [
     "Quem é mais forte",
     "Quem é mais velho",
     "Quem permanece Nele",
     "Quem vence"
    ]
   },
   {
    "q": "O perigo está onde, segundo o estudo?",
    "o": [
     "Lá fora, mas a segurança está em quem protege",
     "Dentro de casa",
     "No templo",
     "Em nenhum lugar"
    ]
   },
   {
    "q": "Como o salmista chama Deus?",
    "o": [
     "Meu juiz",
     "Meu mestre",
     "Meu refúgio e minha fortaleza",
     "Meu rei"
    ]
   },
   {
    "q": "Qual é o Salmo do estudo?",
    "o": [
     "Salmo 91",
     "Salmo 23",
     "Salmo 46",
     "Salmo 121"
    ]
   },
   {
    "q": "O que a pessoa faz no esconderijo?",
    "o": [
     "Foge",
     "Luta",
     "Descansa",
     "Espera sozinha"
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
   },
   {
    "q": "A quem Isaías fala?",
    "o": [
     "A reis",
     "A um povo exausto",
     "A soldados",
     "A estrangeiros"
    ]
   },
   {
    "q": "Esperar no Senhor significa ficar parado?",
    "o": [
     "Sim",
     "Sim, é descansar",
     "Não, é correr",
     "Não, é confiar enquanto caminha"
    ]
   },
   {
    "q": "Quais são as três promessas de quem espera?",
    "o": [
     "Ter riqueza, saúde e honra",
     "Subir com asas, correr sem cansar, andar sem desfalecer",
     "Ver o futuro, falar línguas, curar",
     "Vencer, reinar, descansar"
    ]
   },
   {
    "q": "O que acontece até com os jovens?",
    "o": [
     "Eles vencem",
     "Eles não esperam",
     "Eles esquecem",
     "Eles se cansam"
    ]
   },
   {
    "q": "Quando começa a força de Deus?",
    "o": [
     "Quando oramos muito",
     "Quando chegamos ao fim das nossas forças",
     "Quando jejuamos",
     "Quando estudamos"
    ]
   },
   {
    "q": "A águia é imagem de quê?",
    "o": [
     "De medo",
     "De solidão",
     "De velocidade",
     "De força renovada"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Jeremias",
     "Isaías",
     "Salmos",
     "Provérbios"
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
   },
   {
    "q": "Por que o pai viu o filho de longe?",
    "o": [
     "Porque estava esperando",
     "Por acaso",
     "Porque tinha um servo",
     "Porque era alto"
    ]
   },
   {
    "q": "O que o pai fez antes de ouvir o pedido de desculpas?",
    "o": [
     "Repreendeu",
     "Fez perguntas",
     "Correu, abraçou e beijou",
     "Chamou o irmão"
    ]
   },
   {
    "q": "O que o filho tinha preparado?",
    "o": [
     "Um discurso",
     "Um presente",
     "Uma dívida",
     "Uma carta"
    ]
   },
   {
    "q": "O que o pai fez ao interromper o discurso?",
    "o": [
     "Mandou embora",
     "Pediu provas",
     "Fez uma festa",
     "Fez um julgamento"
    ]
   },
   {
    "q": "Deus está de braços cruzados esperando você errar?",
    "o": [
     "Não, corre ao seu encontro",
     "Sim",
     "Sim, para ensinar",
     "Não, manda alguém"
    ]
   },
   {
    "q": "Quem é o pai da parábola como imagem?",
    "o": [
     "O sumo sacerdote",
     "O rei Davi",
     "O Pai do céu",
     "Abraão"
    ]
   },
   {
    "q": "Em qual evangelho está a parábola do filho pródigo?",
    "o": [
     "Lucas",
     "Mateus",
     "Marcos",
     "João"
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
   },
   {
    "q": "Há quanto tempo a mulher sofria?",
    "o": [
     "Três anos",
     "Sete anos",
     "Quarenta anos",
     "Doze anos"
    ]
   },
   {
    "q": "Como estava a mulher pela lei?",
    "o": [
     "Livre",
     "Impura",
     "Honrada",
     "Isenta"
    ]
   },
   {
    "q": "Como ela tocou em Jesus?",
    "o": [
     "De frente",
     "Pelo pé",
     "Pela mão",
     "Por trás, no manto"
    ]
   },
   {
    "q": "Como Jesus chamou a mulher?",
    "o": [
     "Mulher",
     "Filha",
     "Irmã",
     "Serva"
    ]
   },
   {
    "q": "O que Jesus quis, além de curar o corpo?",
    "o": [
     "Mostrar poder",
     "Cobrar uma oferta",
     "Ensinar a multidão",
     "Devolver a dignidade"
    ]
   },
   {
    "q": "O que a salvou, segundo Jesus?",
    "o": [
     "O dinheiro",
     "A fé",
     "O toque",
     "O médico"
    ]
   },
   {
    "q": "O que Jesus disse a ela no fim?",
    "o": [
     "Volta amanhã",
     "Conte a todos",
     "Siga-me",
     "Vai em paz"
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
   },
   {
    "q": "A quem o autor de Hebreus escreve?",
    "o": [
     "A reis",
     "A romanos",
     "A cristãos cansados e tentados a desistir",
     "A gregos"
    ]
   },
   {
    "q": "O que muda e o que não muda, segundo o estudo?",
    "o": [
     "Circunstâncias e pessoas mudam, Jesus continua igual",
     "Jesus muda, o mundo não",
     "Tudo muda",
     "Nada muda"
    ]
   },
   {
    "q": "O que Jesus fez ontem Ele faz hoje?",
    "o": [
     "Não",
     "Só no passado",
     "Sim, e fará amanhã",
     "Só no futuro"
    ]
   },
   {
    "q": "O que isso nos dá?",
    "o": [
     "Um chão firme num mundo que muda",
     "Pressa",
     "Riqueza",
     "Fama"
    ]
   },
   {
    "q": "Jesus Cristo é o mesmo em quais tempos?",
    "o": [
     "Só hoje",
     "Só ontem",
     "Ontem, hoje e para sempre",
     "Só no céu"
    ]
   },
   {
    "q": "Qual livro traz esse versículo?",
    "o": [
     "Hebreus",
     "Romanos",
     "Tiago",
     "Filipenses"
    ]
   },
   {
    "q": "Por que lembrar disso ajuda quem quer desistir?",
    "o": [
     "Porque tudo fica fácil",
     "Porque o mundo muda",
     "Porque Jesus continua o mesmo",
     "Porque somos fortes"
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
   },
   {
    "q": "Quem está em Cristo é o quê?",
    "o": [
     "Velho reformado",
     "Nova criatura",
     "Anjo",
     "Profeta"
    ]
   },
   {
    "q": "É um velho reformado?",
    "o": [
     "Sim",
     "Sim, melhorado",
     "Não, é um anjo",
     "Não, é uma criatura nova"
    ]
   },
   {
    "q": "O erro de ontem define quem você é hoje?",
    "o": [
     "Sim",
     "Não",
     "Sim, em parte",
     "Só se for grande"
    ]
   },
   {
    "q": "Quem faz o novo?",
    "o": [
     "Nós",
     "Os anjos",
     "Os pastores",
     "Deus"
    ]
   },
   {
    "q": "O que passou?",
    "o": [
     "As promessas",
     "As coisas velhas",
     "A Lei",
     "Os profetas"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Romanos",
     "Gálatas",
     "Efésios",
     "2 Coríntios"
    ]
   },
   {
    "q": "O que começa em Cristo?",
    "o": [
     "O velho",
     "O novo",
     "A espera",
     "O medo"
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
   },
   {
    "q": "Qual a diferença entre provar e ouvir falar?",
    "o": [
     "Provar é conhecer na prática",
     "Provar é duvidar",
     "Provar é ler",
     "Provar é esperar"
    ]
   },
   {
    "q": "O que o salmista convida a fazer?",
    "o": [
     "Ouvir e aprender",
     "Pagar e receber",
     "Provar e ver que o Senhor é bom",
     "Ler e decorar"
    ]
   },
   {
    "q": "Quem é feliz, segundo o versículo?",
    "o": [
     "O homem que nele confia",
     "O mais rico",
     "O mais forte",
     "O mais sábio"
    ]
   },
   {
    "q": "A vida com Deus tem o quê?",
    "o": [
     "Só regras",
     "Só dor",
     "Sabor, paz e alegria",
     "Só silêncio"
    ]
   },
   {
    "q": "O que acontece com quem prova?",
    "o": [
     "Quer voltar",
     "Desiste",
     "Esquece",
     "Duvida"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Provérbios",
     "Isaías",
     "Salmos",
     "Jó"
    ]
   },
   {
    "q": "Onde conhecemos a bondade de Deus?",
    "o": [
     "No dia a dia",
     "Só em teoria",
     "Só no templo",
     "Só no céu"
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
   },
   {
    "q": "A quem Jesus diz isso?",
    "o": [
     "A escravos",
     "A reis",
     "A pescadores",
     "A pessoas que se achavam livres"
    ]
   },
   {
    "q": "A liberdade que Jesus dá é só de situação?",
    "o": [
     "Sim",
     "Não, é de coração",
     "Sim, de prisões",
     "Não, é de dinheiro"
    ]
   },
   {
    "q": "Liberdade em Cristo é poder fazer tudo?",
    "o": [
     "Sim",
     "Sim, sem regras",
     "Não, é ficar quieto",
     "Não, é não ser mais escravo do que nos prendia"
    ]
   },
   {
    "q": "Quem é livre pelo Filho como caminha?",
    "o": [
     "Com medo",
     "Com a cabeça erguida",
     "Escondido",
     "Em silêncio"
    ]
   },
   {
    "q": "De quem é a liberdade verdadeira?",
    "o": [
     "Dos anjos",
     "Da lei",
     "Dos reis",
     "Do Filho"
    ]
   },
   {
    "q": "Em qual evangelho está esse versículo?",
    "o": [
     "Mateus",
     "João",
     "Marcos",
     "Lucas"
    ]
   },
   {
    "q": "Do que Jesus liberta, segundo o estudo?",
    "o": [
     "Do trabalho",
     "Dos vizinhos",
     "Das tarefas",
     "Do pecado"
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
   },
   {
    "q": "O amor de Deus esperou que ficássemos bons?",
    "o": [
     "Sim",
     "Sim, por um tempo",
     "Não, Cristo morreu quando ainda éramos pecadores",
     "Só alguns"
    ]
   },
   {
    "q": "O que prova o amor de Deus?",
    "o": [
     "A cruz",
     "Os milagres",
     "A Lei",
     "O templo"
    ]
   },
   {
    "q": "Ninguém aceita morrer por quem?",
    "o": [
     "Por um rei",
     "Por um amigo",
     "Por quem não presta",
     "Por um filho"
    ]
   },
   {
    "q": "Precisamos nos limpar para chegar a Deus?",
    "o": [
     "Não, é o amor que nos limpa",
     "Sim",
     "Sim, aos poucos",
     "Só uma vez"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Gálatas",
     "Tiago",
     "Romanos",
     "Hebreus"
    ]
   },
   {
    "q": "Quem escreveu Romanos?",
    "o": [
     "Paulo",
     "Pedro",
     "João",
     "Tiago"
    ]
   },
   {
    "q": "Quando Cristo morreu por nós?",
    "o": [
     "Quando nos arrependemos",
     "Quando oramos",
     "Quando ainda éramos pecadores",
     "Quando éramos justos"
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
   },
   {
    "q": "A salvação é o quê, segundo o estudo?",
    "o": [
     "Prêmio",
     "Presente, não prêmio",
     "Troca",
     "Dívida"
    ]
   },
   {
    "q": "Como somos salvos?",
    "o": [
     "Por obras",
     "Por sorte",
     "Por tradição",
     "Por graça, mediante a fé"
    ]
   },
   {
    "q": "Por que ninguém pode se gabar?",
    "o": [
     "Porque é secreta",
     "Porque ninguém comprou a salvação",
     "Porque é difícil",
     "Porque é rara"
    ]
   },
   {
    "q": "Se fosse por obras, o que aconteceria?",
    "o": [
     "Todos seriam salvos",
     "Ninguém precisaria de Deus",
     "Todos descansariam",
     "Uns se orgulhariam e outros desistiriam"
    ]
   },
   {
    "q": "De onde vem a salvação?",
    "o": [
     "Dos pastores",
     "De Deus, não de nós",
     "Da Lei",
     "Da família"
    ]
   },
   {
    "q": "Por ser graça, todos podem receber como?",
    "o": [
     "Com orgulho",
     "Com medo",
     "Com pressa",
     "Com gratidão"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Gálatas",
     "Efésios",
     "Filipenses",
     "Romanos"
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
   },
   {
    "q": "O que Jesus diz que somos?",
    "o": [
     "A luz do mundo",
     "O sal da terra apenas",
     "O pão da vida",
     "O caminho"
    ]
   },
   {
    "q": "O que a luz precisa para brilhar?",
    "o": [
     "Fazer esforço",
     "Ter poder",
     "Estar acesa e visível",
     "Ter aplauso"
    ]
   },
   {
    "q": "Qual cidade não pode se esconder?",
    "o": [
     "A que está no alto de um monte",
     "A de um vale",
     "A de um deserto",
     "A de um rio"
    ]
   },
   {
    "q": "Para quê serve a nossa luz?",
    "o": [
     "Para sermos admirados",
     "Para sermos ricos",
     "Para glorificarem o Pai",
     "Para sermos fortes"
    ]
   },
   {
    "q": "O que aponta para Deus?",
    "o": [
     "Amor, alegria e boas obras",
     "Palavras bonitas",
     "Dinheiro",
     "Poder"
    ]
   },
   {
    "q": "Jesus disse isso a quem?",
    "o": [
     "Aos fariseus",
     "Aos reis",
     "Aos discípulos",
     "Aos soldados"
    ]
   },
   {
    "q": "Em qual evangelho está esse versículo?",
    "o": [
     "Mateus",
     "Marcos",
     "Lucas",
     "João"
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
   },
   {
    "q": "Para onde o salmista levanta os olhos?",
    "o": [
     "Para o céu",
     "Para o templo",
     "Para o rio",
     "Para os montes"
    ]
   },
   {
    "q": "De onde vem o socorro?",
    "o": [
     "Dos montes",
     "Do Senhor, que fez os céus e a terra",
     "Dos amigos",
     "Dos reis"
    ]
   },
   {
    "q": "Quem nos socorre, segundo o estudo?",
    "o": [
     "A força dos montes",
     "A ajuda dos homens",
     "Os anjos",
     "O Criador"
    ]
   },
   {
    "q": "O que Deus não faz, segundo o salmo?",
    "o": [
     "Ouvir",
     "Dormir nem tosquenejar",
     "Ver",
     "Ajudar"
    ]
   },
   {
    "q": "Quem criou o universo também faz o quê?",
    "o": [
     "Esquece de você",
     "Só observa",
     "Só julga",
     "Cuida da sua vida"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Provérbios",
     "Salmos",
     "Isaías",
     "Jó"
    ]
   },
   {
    "q": "A pergunta do salmista é sobre o quê?",
    "o": [
     "Onde está Deus",
     "Quem é o rei",
     "Qual o caminho",
     "De onde vem o meu socorro"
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
   },
   {
    "q": "Deus promete que você nunca passará por águas?",
    "o": [
     "Sim",
     "Sim, para os justos",
     "Não, promete estar com você quando passar",
     "Não, promete que são curtas"
    ]
   },
   {
    "q": "Repare em qual palavra do texto?",
    "o": [
     "Quando, não se",
     "Sempre",
     "Nunca",
     "Talvez"
    ]
   },
   {
    "q": "O que o rio não fará?",
    "o": [
     "Secará",
     "Mudará",
     "Submergirá",
     "Subirá"
    ]
   },
   {
    "q": "O que o fogo não fará?",
    "o": [
     "Queimará",
     "Crescerá",
     "Apagará",
     "Avançará"
    ]
   },
   {
    "q": "A proteção de Deus é o quê?",
    "o": [
     "A distância",
     "A lei",
     "A presença Dele",
     "A força"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Isaías",
     "Salmos",
     "Jeremias",
     "Provérbios"
    ]
   },
   {
    "q": "Quem está com você nas águas mais fundas?",
    "o": [
     "Os anjos",
     "Os amigos",
     "Deus",
     "Ninguém"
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
   },
   {
    "q": "Que imagem Jesus usa?",
    "o": [
     "O pastor",
     "A videira e os ramos",
     "A porta",
     "O pão"
    ]
   },
   {
    "q": "O ramo faz força para dar fruto?",
    "o": [
     "Sim",
     "Sim, o tempo todo",
     "Não, ele troca de lugar",
     "Não, só permanece ligado"
    ]
   },
   {
    "q": "O que acontece com o ramo fora da videira?",
    "o": [
     "Cresce",
     "Seca e nada produz",
     "Dá fruto",
     "Vira árvore"
    ]
   },
   {
    "q": "O que podemos fazer sem Jesus?",
    "o": [
     "Quase tudo",
     "Poucas coisas",
     "Tudo",
     "Nada"
    ]
   },
   {
    "q": "O que é permanecer?",
    "o": [
     "Ir ao templo",
     "Estar perto Dele em oração e na Palavra",
     "Fazer jejum",
     "Cantar"
    ]
   },
   {
    "q": "Quem é a videira?",
    "o": [
     "O Pai",
     "O Espírito",
     "Os discípulos",
     "Jesus"
    ]
   },
   {
    "q": "Em qual evangelho está esse texto?",
    "o": [
     "Mateus",
     "João",
     "Marcos",
     "Lucas"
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
   },
   {
    "q": "Quem vive em Paulo?",
    "o": [
     "Cristo",
     "O Espírito",
     "A Lei",
     "Ele mesmo"
    ]
   },
   {
    "q": "O que significa estar crucificado com Cristo?",
    "o": [
     "Sofrer sem motivo",
     "Morrer fisicamente",
     "O meu eu cede espaço a Cristo",
     "Perder a fé"
    ]
   },
   {
    "q": "Como Paulo vive a vida na carne?",
    "o": [
     "Pela fé no Filho de Deus",
     "Pela Lei",
     "Pelos feitos",
     "Pela sorte"
    ]
   },
   {
    "q": "O que Cristo fez por Paulo?",
    "o": [
     "Ensinou-o",
     "Curou-o",
     "Amou-o e se entregou por ele",
     "Mandou-o"
    ]
   },
   {
    "q": "O motivo de tudo é o quê?",
    "o": [
     "Amor",
     "Obediência",
     "Medo",
     "Mérito"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Romanos",
     "Efésios",
     "Gálatas",
     "Filipenses"
    ]
   },
   {
    "q": "A vida de fé é uma troca de quê?",
    "o": [
     "De lugar: o eu cede a Cristo",
     "De ideias",
     "De bens",
     "De cidades"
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
   },
   {
    "q": "O que dura uma noite?",
    "o": [
     "A alegria",
     "A ira de Deus",
     "A fé",
     "O choro"
    ]
   },
   {
    "q": "O que vem pela manhã?",
    "o": [
     "O medo",
     "A alegria",
     "A dor",
     "A espera"
    ]
   },
   {
    "q": "O que dura a vida inteira?",
    "o": [
     "A ira",
     "O choro",
     "O medo",
     "O favor de Deus"
    ]
   },
   {
    "q": "Quanto dura a ira de Deus?",
    "o": [
     "A vida",
     "Um momento",
     "Um ano",
     "Sempre"
    ]
   },
   {
    "q": "Quem escreveu esse salmo?",
    "o": [
     "Moisés",
     "Asafe",
     "Salomão",
     "Davi"
    ]
   },
   {
    "q": "O que dizer a quem está no choro?",
    "o": [
     "Aguente",
     "A noite tem hora para acabar",
     "Não há saída",
     "Pare de chorar"
    ]
   },
   {
    "q": "Em qual livro está esse versículo?",
    "o": [
     "Provérbios",
     "Isaías",
     "Jó",
     "Salmos"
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
   },
   {
    "q": "A quem Pedro escreve?",
    "o": [
     "A reis",
     "A soldados",
     "A pessoas perseguidas e cansadas",
     "A estrangeiros"
    ]
   },
   {
    "q": "O que devemos lançar sobre Deus?",
    "o": [
     "Toda a ansiedade",
     "Todo o dinheiro",
     "Todos os planos",
     "Toda a culpa"
    ]
   },
   {
    "q": "Por que podemos lançar a ansiedade?",
    "o": [
     "Porque é leve",
     "Porque passa",
     "Porque Ele tem cuidado de nós",
     "Porque é pecado"
    ]
   },
   {
    "q": "Lançar é o quê?",
    "o": [
     "Um ato: pegar o peso e jogar nas mãos de Deus",
     "Um sentimento",
     "Uma ideia",
     "Uma espera"
    ]
   },
   {
    "q": "A preocupação é pesada demais para quem?",
    "o": [
     "Para Deus",
     "Para todos",
     "Para você, mas leve para quem criou o mundo",
     "Para ninguém"
    ]
   },
   {
    "q": "Quem escreveu essa carta?",
    "o": [
     "Pedro",
     "Paulo",
     "João",
     "Tiago"
    ]
   },
   {
    "q": "Em qual carta está esse versículo?",
    "o": [
     "Romanos",
     "Tiago",
     "1 Pedro",
     "Hebreus"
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
   },
   {
    "q": "Onde Jesus lê Isaías?",
    "o": [
     "No templo",
     "Na sinagoga de Nazaré",
     "No monte",
     "No rio"
    ]
   },
   {
    "q": "Jesus diz que a profecia se cumpre em quem?",
    "o": [
     "Em João Batista",
     "Nos fariseus",
     "Em Moisés",
     "Nele"
    ]
   },
   {
    "q": "Quais as boas notícias?",
    "o": [
     "Riqueza para todos",
     "Aos pobres, libertação aos presos, vista aos cegos",
     "Fim das guerras",
     "Reino terreno"
    ]
   },
   {
    "q": "O que é o ano aceitável do Senhor?",
    "o": [
     "Um ano de guerra",
     "Um ano de jejum",
     "Um ano de silêncio",
     "Um tempo de graça"
    ]
   },
   {
    "q": "Por que Jesus veio?",
    "o": [
     "Para condenar",
     "Para curar, libertar e anunciar graça",
     "Para governar",
     "Para fundar uma escola"
    ]
   },
   {
    "q": "Como começa o ministério de Jesus?",
    "o": [
     "Com juízo",
     "Com silêncio",
     "Com guerra",
     "Com boas notícias"
    ]
   },
   {
    "q": "Em qual evangelho está esse texto?",
    "o": [
     "Mateus",
     "Lucas",
     "Marcos",
     "João"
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
   },
   {
    "q": "O que Jesus deixou antes de subir ao céu?",
    "o": [
     "A grande comissão",
     "O Pai Nosso",
     "A Lei",
     "A ceia"
    ]
   },
   {
    "q": "Que promessa acompanha a comissão?",
    "o": [
     "Voltarei logo",
     "Enviarei anjos",
     "Estarei convosco todos os dias",
     "Farei milagres"
    ]
   },
   {
    "q": "Todos os dias inclui os ruins?",
    "o": [
     "Sim",
     "Não",
     "Só alguns",
     "Só os bons"
    ]
   },
   {
    "q": "Quem leva o Evangelho nunca vai como?",
    "o": [
     "Rápido",
     "Forte",
     "Sozinho",
     "Rico"
    ]
   },
   {
    "q": "Até quando Jesus está conosco?",
    "o": [
     "Até a consumação dos séculos",
     "Até a morte",
     "Até o ano que vem",
     "Até a volta de Elias"
    ]
   },
   {
    "q": "Em qual evangelho está a grande comissão?",
    "o": [
     "Marcos",
     "Lucas",
     "Mateus",
     "João"
    ]
   },
   {
    "q": "A promessa vale para quem?",
    "o": [
     "Quem leva o Evangelho e quem enfrenta o dia a dia",
     "Só os apóstolos",
     "Só os pastores",
     "Só os missionários"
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
   },
   {
    "q": "O que Davi manda a própria alma fazer?",
    "o": [
     "Esperar",
     "Calar",
     "Fugir",
     "Bendizer ao Senhor"
    ]
   },
   {
    "q": "O que Deus perdoa?",
    "o": [
     "Alguns pecados",
     "Todas as iniquidades",
     "Só os pequenos",
     "Só os antigos"
    ]
   },
   {
    "q": "O que Deus sara?",
    "o": [
     "Algumas",
     "Só as da alma",
     "Nenhuma",
     "Todas as enfermidades"
    ]
   },
   {
    "q": "Gratidão é o quê?",
    "o": [
     "Esquecer",
     "Lembrar",
     "Pedir",
     "Esperar"
    ]
   },
   {
    "q": "O que acontece quando contamos as bênçãos?",
    "o": [
     "O medo cresce",
     "A dívida cresce",
     "A pressa cresce",
     "A fé cresce"
    ]
   },
   {
    "q": "O que fazemos rápido demais, segundo o estudo?",
    "o": [
     "Reclamar de tudo",
     "Esquecer o que Deus já fez",
     "Pedir demais",
     "Desistir da oração"
    ]
   },
   {
    "q": "Quem escreveu esse salmo?",
    "o": [
     "Moisés",
     "Asafe",
     "Salomão",
     "Davi"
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
   },
   {
    "q": "Em que lugar Jesus disse isso?",
    "o": [
     "No templo",
     "No monte",
     "Diante do túmulo de Lázaro",
     "No barco"
    ]
   },
   {
    "q": "Em que Marta acreditava?",
    "o": [
     "Que Lázaro ressuscitaria no último dia",
     "Que ele não morreria",
     "Que era tarde",
     "Que Jesus não vinha"
    ]
   },
   {
    "q": "O que Jesus corrige no olhar dela?",
    "o": [
     "A ressurreição não existe",
     "A morte é fim",
     "A ressurreição não é só um evento, é uma pessoa",
     "O túmulo é lugar santo"
    ]
   },
   {
    "q": "O que acontece com quem crê Nele?",
    "o": [
     "Ainda que morra, viverá",
     "Não morre",
     "Nunca sofre",
     "Fica rico"
    ]
   },
   {
    "q": "Nenhuma situação é morta demais para quem?",
    "o": [
     "Para o mundo",
     "Para o médico",
     "Para Jesus",
     "Para o rei"
    ]
   },
   {
    "q": "Quem é Lázaro?",
    "o": [
     "O irmão de Marta",
     "O pai de Marta",
     "O amigo de Pedro",
     "O apóstolo"
    ]
   },
   {
    "q": "Em qual evangelho está esse texto?",
    "o": [
     "Mateus",
     "Marcos",
     "João",
     "Lucas"
    ]
   }
  ]
 }
];
