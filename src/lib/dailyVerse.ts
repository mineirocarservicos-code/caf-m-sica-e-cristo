import {
  capitalizeFirst,
  formatRef,
  getVerses,
  loadBooks,
  parseReference,
  type Ref,
  type Verse,
} from "./bible";

/**
 * Versículo do dia.
 * Cada dia do ano mostra uma entrada desta lista (gira em ciclo).
 * Se no painel houver um Devocional publicado com a data de hoje, ele tem prioridade.
 */
export type DailyEntry = {
  /** Título da mensagem do dia. */
  title: string;
  /** Versículo em destaque no card. */
  verse: string;
  /** Passagem completa sugerida para leitura. */
  passage: string;
  /** Mensagem curta do dia. */
  message: string;
  /** Nota de rodapé (contexto da passagem). */
  note: string;
};

export const DAILY: DailyEntry[] = [
  {
    title: "Amado antes de tudo",
    verse: "Jo 3:16",
    passage: "Jo 3:14-21",
    message:
      "Antes de você fazer qualquer coisa certa, Deus já tinha decidido te amar. Hoje, descanse nesse amor que não depende de você.",
    note: "Jesus fala com Nicodemos, um mestre da lei que foi até Ele de noite, cheio de perguntas. A resposta foi a maior declaração de amor da Bíblia.",
  },
  {
    title: "Você não atravessa o vale sozinho",
    verse: "Sl 23:4",
    passage: "Sl 23:1-6",
    message:
      "O vale pode ser escuro, mas você não atravessa sozinho. O Pastor vai na frente, e a vara e o cajado Dele são cuidado, não castigo.",
    note: "Davi foi pastor de ovelhas antes de ser rei. Ele escreve sobre Deus a partir do que conhecia: um pastor que guia, protege e não abandona.",
  },
  {
    title: "Descanso para os cansados",
    verse: "Mt 11:28",
    passage: "Mt 11:25-30",
    message:
      "Jesus não pede que você chegue forte. Ele chama justamente quem está cansado. Leve o peso de hoje até Ele.",
    note: "O \"jugo\" era a peça de madeira que unia dois bois no trabalho. Jesus convida a caminhar junto com Ele, que carrega o lado mais pesado.",
  },
  {
    title: "Não temas, Eu estou contigo",
    verse: "Is 41:10",
    passage: "Is 41:8-13",
    message:
      "O medo fala alto, mas a promessa fala mais: Deus está contigo, te fortalece e te segura pela mão.",
    note: "Isaías escreve a um povo que se sentia pequeno e esquecido. Deus lembra que eles são escolhidos e que a mão Dele não solta.",
  },
  {
    title: "Troque a ansiedade por oração",
    verse: "Fp 4:6-7",
    passage: "Fp 4:4-9",
    message:
      "Troque a ansiedade por oração. Conte tudo a Deus, agradeça, e deixe a paz Dele guardar seu coração.",
    note: "Paulo escreveu esta carta preso, e mesmo assim fala de alegria e paz. A paz de Deus não depende das circunstâncias.",
  },
  {
    title: "Nada fica fora das mãos de Deus",
    verse: "Rm 8:28",
    passage: "Rm 8:28-39",
    message:
      "Nem tudo o que acontece é bom, mas Deus é capaz de usar tudo para o seu bem. Nada fica fora das mãos Dele.",
    note: "O capítulo termina dizendo que nada, nem a morte, nem a vida, nem o futuro, pode nos separar do amor de Deus em Cristo Jesus.",
  },
  {
    title: "Pelas feridas Dele fomos curados",
    verse: "Is 53:5",
    passage: "Is 53:3-6",
    message:
      "Cada ferida de Jesus tem o seu nome. Ele levou a dor que era sua para te dar paz e cura.",
    note: "Esta profecia foi escrita cerca de 700 anos antes da cruz e descreve com detalhes o sofrimento do Messias por nós.",
  },
  {
    title: "Misericórdias novas a cada manhã",
    verse: "Lm 3:22-23",
    passage: "Lm 3:19-26",
    message:
      "Ontem passou. As misericórdias de Deus amanheceram novas hoje, prontas para você.",
    note: "Jeremias escreve no meio das ruínas de Jerusalém. No pior cenário, ele se lembra de que a fidelidade de Deus continua grande.",
  },
  {
    title: "Um futuro com esperança",
    verse: "Jr 29:11",
    passage: "Jr 29:10-14",
    message:
      "Deus pensa em você com paz, não com mal. O seu futuro tem esperança, mesmo que hoje você ainda não veja.",
    note: "A promessa foi feita a um povo exilado na Babilônia. Deus pediu que plantassem, construíssem e esperassem: Ele cumpriria a palavra.",
  },
  {
    title: "Aquiete-se e saiba que Ele é Deus",
    verse: "Sl 46:10",
    passage: "Sl 46:1-11",
    message:
      "Pare um pouco. Respire. Antes de resolver tudo, lembre que Deus é Deus, e Ele está no controle.",
    note: "O salmo começa no meio de terremotos e mares agitados e termina em silêncio e confiança: o Senhor está conosco.",
  },
  {
    title: "Coragem para seguir em frente",
    verse: "Js 1:9",
    passage: "Js 1:5-9",
    message:
      "Coragem não é ausência de medo. É seguir em frente sabendo que Deus vai com você onde quer que você for.",
    note: "Josué recebia a missão de liderar o povo depois de Moisés. Deus repete três vezes: seja forte e corajoso.",
  },
  {
    title: "Deus em primeiro lugar",
    verse: "Mt 6:33",
    passage: "Mt 6:25-34",
    message:
      "Coloque Deus em primeiro lugar hoje: na agenda, nas escolhas e no coração. O resto, Ele acrescenta.",
    note: "Jesus aponta para as aves e os lírios: se Deus cuida deles com tanto carinho, quanto mais de você.",
  },
  {
    title: "Confiar sem entender tudo",
    verse: "Pv 3:5-6",
    passage: "Pv 3:1-8",
    message:
      "Você não precisa entender tudo para confiar. Entregue o caminho a Deus, e Ele endireita as veredas.",
    note: "Provérbios é um livro de conselhos de pai para filho. Este é um dos mais conhecidos: confiança de coração inteiro.",
  },
  {
    title: "A graça que basta",
    verse: "2Co 12:9",
    passage: "2Co 12:7-10",
    message:
      "A sua fraqueza não assusta Deus. É justamente ali que a graça Dele aparece com mais força.",
    note: "Paulo pediu três vezes para Deus tirar um sofrimento. A resposta não foi o fim da dor, mas uma graça que bastava.",
  },
  {
    title: "Jesus sara o coração partido",
    verse: "Sl 147:3",
    passage: "Sl 147:1-6",
    message:
      "Jesus sara o coração partido. Ele conhece cada pedaço e sabe como juntar de novo.",
    note: "O mesmo Deus que conta as estrelas e chama cada uma pelo nome se abaixa para cuidar das feridas do coração.",
  },
  {
    title: "A paz que fica",
    verse: "Jo 14:27",
    passage: "Jo 14:23-27",
    message:
      "A paz que o mundo oferece passa. A paz de Jesus fica, mesmo quando tudo ao redor balança.",
    note: "Jesus disse estas palavras na última ceia, horas antes da cruz. Ele deixou paz como herança para os discípulos.",
  },
  {
    title: "O Bom Pastor",
    verse: "Jo 10:11",
    passage: "Jo 10:11-18",
    message:
      "Você tem um Pastor que deu a vida por você. Não há lugar mais seguro do que perto Dele.",
    note: "Na época, o pastor dormia na porta do curral para proteger as ovelhas. Jesus foi além: deu a própria vida.",
  },
  {
    title: "Ele nos amou primeiro",
    verse: "1Jo 4:19",
    passage: "1Jo 4:7-19",
    message:
      "O amor começou do lado de Deus. Tudo o que você oferece a Ele é resposta a um amor que veio primeiro.",
    note: "João, o discípulo amado, escreve já idoso. A mensagem dele se resume em uma frase: Deus é amor.",
  },
  {
    title: "Jesus está à porta",
    verse: "Ap 3:20",
    passage: "Ap 3:19-22",
    message:
      "Jesus está batendo à porta. Não com força, mas com paciência. Abra hoje e deixe Ele sentar à mesa com você.",
    note: "Na cultura bíblica, comer junto era sinal de amizade e intimidade. Jesus quer um relacionamento, não só uma visita.",
  },
  {
    title: "Um esconderijo seguro",
    verse: "Sl 91:1-2",
    passage: "Sl 91:1-16",
    message:
      "Existe um esconderijo seguro para a sua alma: a presença de Deus. Corra para lá hoje.",
    note: "O Salmo 91 é chamado de salmo da proteção. Ele promete que Deus guarda, livra e responde a quem o busca.",
  },
  {
    title: "Forças renovadas",
    verse: "Is 40:31",
    passage: "Is 40:28-31",
    message:
      "Se as forças acabaram, ótimo lugar para começar. Quem espera no Senhor ganha forças novas.",
    note: "A águia, quando envelhece, passa por um tempo de renovação. A imagem fala de recomeço para quem se sente cansado.",
  },
  {
    title: "O Pai que corre ao seu encontro",
    verse: "Lc 15:20",
    passage: "Lc 15:11-24",
    message:
      "Não importa a distância. O Pai já está olhando para a estrada, pronto para correr até você.",
    note: "Na parábola do filho pródigo, o pai corre, algo que um homem respeitado não fazia na época. É o retrato do amor de Deus.",
  },
  {
    title: "Um toque de fé",
    verse: "Mc 5:34",
    passage: "Mc 5:25-34",
    message:
      "Um toque de fé no manto de Jesus mudou uma história de doze anos. Ele ainda cura e ainda chama de filha, de filho.",
    note: "A mulher estava doente havia 12 anos e era excluída da comunidade. Jesus não só a curou, mas a chamou de filha em público.",
  },
  {
    title: "O mesmo ontem, hoje e sempre",
    verse: "Hb 13:8",
    passage: "Hb 13:5-8",
    message:
      "Tudo muda: pessoas, planos, estações. Jesus não. O mesmo que curou ontem está com você hoje.",
    note: "O versículo 5 traz uma promessa que acompanha este: \"Nunca te deixarei, nem te desampararei\".",
  },
  {
    title: "Tudo se fez novo",
    verse: "2Co 5:17",
    passage: "2Co 5:14-21",
    message:
      "Em Cristo, o seu passado não define o seu futuro. Ele faz novas todas as coisas, inclusive você.",
    note: "Paulo, que antes perseguia cristãos, sabia bem o que significava ser transformado pelo amor de Jesus.",
  },
  {
    title: "Prove e veja",
    verse: "Sl 34:8",
    passage: "Sl 34:1-10",
    message:
      "Não fique só ouvindo falar de Deus. Prove, experimente, e veja como Ele é bom.",
    note: "Davi escreveu este salmo depois de escapar de um grande perigo. É um convite para viver a bondade de Deus na prática.",
  },
  {
    title: "Livre de verdade",
    verse: "Jo 8:36",
    passage: "Jo 8:31-36",
    message:
      "Liberdade de verdade não é fazer tudo o que se quer, é ser livre do que te prendia. Jesus liberta de verdade.",
    note: "Jesus falava a pessoas que diziam nunca ter sido escravas de ninguém, mas que viviam presas ao pecado.",
  },
  {
    title: "Amado quando ainda estava longe",
    verse: "Rm 5:8",
    passage: "Rm 5:1-8",
    message:
      "Deus não esperou você melhorar para te amar. Ele provou o amor Dele quando você ainda estava longe.",
    note: "Paulo mostra que o amor de Deus não é recompensa: é presente dado a quem não merecia.",
  },
  {
    title: "Salvos pela graça",
    verse: "Ef 2:8-9",
    passage: "Ef 2:4-10",
    message:
      "Salvação não se compra nem se conquista. É presente. Só resta receber com gratidão.",
    note: "A palavra \"graça\" significa favor que não se merece. É o coração de todo o evangelho.",
  },
  {
    title: "Você é luz",
    verse: "Mt 5:14",
    passage: "Mt 5:13-16",
    message:
      "Você é luz. Não para aparecer, mas para que as pessoas vejam Jesus através de você.",
    note: "Faz parte do Sermão do Monte. As cidades da Galileia eram construídas nos montes e podiam ser vistas de longe à noite.",
  },
  {
    title: "De onde vem o meu socorro",
    verse: "Sl 121:1-2",
    passage: "Sl 121:1-8",
    message:
      "Quando olhar para os problemas, levante um pouco mais os olhos. O seu socorro vem de quem fez o céu e a terra.",
    note: "Era cantado pelos peregrinos subindo a Jerusalém. Os montes eram perigosos, mas o Deus deles era maior.",
  },
  {
    title: "Dentro das águas, Ele está contigo",
    verse: "Is 43:2",
    passage: "Is 43:1-7",
    message:
      "Deus não prometeu que não haveria águas e fogo, prometeu que estaria com você dentro deles.",
    note: "O capítulo começa com Deus dizendo: \"Não temas, eu te chamei pelo teu nome; tu és meu\".",
  },
  {
    title: "Ligado à videira",
    verse: "Jo 15:5",
    passage: "Jo 15:1-11",
    message:
      "O ramo não precisa se esforçar para dar fruto, só precisa ficar ligado na videira. Fique perto de Jesus hoje.",
    note: "Jesus usa a imagem das videiras, muito comuns em Israel, para falar de uma vida ligada a Ele.",
  },
  {
    title: "Cristo vive em mim",
    verse: "Gl 2:20",
    passage: "Gl 2:16-21",
    message:
      "Jesus te amou e se entregou por você. Viva hoje como quem tem Cristo morando dentro.",
    note: "Paulo resume a vida cristã: não é esforço próprio, é Cristo vivendo em nós pela fé.",
  },
  {
    title: "A alegria vem pela manhã",
    verse: "Sl 30:5",
    passage: "Sl 30:1-12",
    message:
      "A noite de choro tem fim. A alegria vem pela manhã, e Deus é especialista em amanheceres.",
    note: "Davi escreveu este salmo para a dedicação da sua casa, lembrando como Deus o tirou de um tempo de dor.",
  },
  {
    title: "Lance sobre Ele toda ansiedade",
    verse: "1Pe 5:7",
    passage: "1Pe 5:6-11",
    message:
      "Lance sobre Deus toda a sua ansiedade. Não um pouco: toda. Ele cuida de você.",
    note: "Pedro, que já tinha afundado no mar por medo, sabia o que era ser segurado pela mão de Jesus.",
  },
  {
    title: "Ele veio por você",
    verse: "Lc 4:18-19",
    passage: "Lc 4:16-21",
    message:
      "Jesus veio para os quebrados, os presos, os cegos e os cansados. Se você se vê aí, Ele veio por você.",
    note: "Na sinagoga de Nazaré, Jesus leu esta profecia de Isaías e disse: \"Hoje se cumpriu esta Escritura\".",
  },
  {
    title: "Todos os dias, até o fim",
    verse: "Mt 28:20",
    passage: "Mt 28:16-20",
    message:
      "Todos os dias. Os bons e os difíceis. Jesus prometeu estar com você até o fim.",
    note: "São as últimas palavras de Jesus no evangelho de Mateus, logo antes de voltar para o Pai.",
  },
  {
    title: "Não se esqueça dos benefícios",
    verse: "Sl 103:2-3",
    passage: "Sl 103:1-12",
    message:
      "Não se esqueça de nenhum benefício. Ele perdoa, Ele sara, Ele renova. Louve com a alma hoje.",
    note: "Davi fala consigo mesmo, como quem lembra o próprio coração de tudo o que Deus já fez.",
  },
  {
    title: "Eu sou a ressurreição e a vida",
    verse: "Jo 11:25",
    passage: "Jo 11:17-27",
    message:
      "Onde parece fim, Jesus diz: eu sou a ressurreição. Nenhuma situação é morta demais para Ele.",
    note: "Jesus disse isso a Marta, diante do túmulo do irmão dela, Lázaro, que Ele ressuscitaria logo depois.",
  },
];

export type DailyVerse = {
  dateKey: string; // AAAA-MM-DD
  title: string;
  verseRef: string;
  passageRef: string | null;
  verses: Verse[];
  passage: Verse[];
  message: string;
  note: string;
  coverPath: string | null;
  songId: string | null;
  fromDevotional: boolean;
};

/** Data de hoje no horário de Brasília (AAAA-MM-DD). */
export function todayKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function dayIndex(key: string): number {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return ((days % DAILY.length) + DAILY.length) % DAILY.length;
}

function finishText(verses: Verse[]): Verse[] {
  return verses.map((v, i) => ({
    ...v,
    text:
      (i === 0 ? capitalizeFirst(v.text) : v.text).replace(/[;,:]$/, i === verses.length - 1 ? "." : "$&"),
  }));
}

export async function getDailyVerse(key = todayKey()): Promise<DailyVerse> {
  const books = await loadBooks();

  // O versículo e o devocional do dia são fixos (a mesma missão para todos): o painel não substitui.

  const entry = DAILY[dayIndex(key)]!;
  const vRef = parseReference(entry.verse, books)!;
  const pRef = parseReference(entry.passage, books);
  return {
    dateKey: key,
    verseRef: formatRef(vRef),
    passageRef: pRef ? formatRef(pRef) : null,
    verses: finishText(await getVerses(vRef)),
    passage: pRef ? await getVerses(pRef) : [],
    title: entry.title,
    message: entry.message,
    note: entry.note,
    coverPath: null,
    songId: null,
    fromDevotional: false,
  };
}

// Palavra forte do dia: só um versículo para ler e compartilhar (sem estudo). É outra lista, diferente do devocional.
const STRONG: [string, string][] = [
  ["Fp 4:13", "Força"],
  ["Sl 27:1", "Sem medo"],
  ["Sl 37:4", "Alegria no Senhor"],
  ["Sl 37:5", "Entregue"],
  ["Sl 118:24", "Este é o dia"],
  ["Sl 119:105", "Luz no caminho"],
  ["Sl 139:14", "Você tem valor"],
  ["Sl 18:2", "Rocha firme"],
  ["Sl 28:7", "Escudo"],
  ["Sl 56:3", "Confiança"],
  ["Sl 62:1", "Descanso"],
  ["Sl 55:22", "Lance o peso"],
  ["Sl 73:26", "Deus é a minha parte"],
  ["Sl 84:11", "Sol e escudo"],
  ["Sl 100:4", "Gratidão"],
  ["Sl 107:1", "Deus é bom"],
  ["Sl 111:10", "Sabedoria"],
  ["Sl 126:5", "Depois do choro"],
  ["Sl 138:8", "Propósito"],
  ["Sl 145:18", "Perto de você"],
  ["Sl 16:11", "Plenitude de alegria"],
  ["Sl 4:8", "Paz para dormir"],
  ["Sl 9:10", "Quem te conhece"],
  ["Sl 23:1", "O Senhor é o pastor"],
  ["Sl 25:4-5", "Ensina-me"],
  ["Sl 32:8", "Direção"],
  ["Sl 40:1-2", "Esperar no Senhor"],
  ["Sl 42:11", "Espere em Deus"],
  ["Sl 51:10", "Coração limpo"],
  ["Sl 90:12", "Ensina-nos a contar os dias"],
  ["Sl 94:19", "Consolo"],
  ["Sl 116:1", "Ele me ouve"],
  ["Pv 16:3", "Entregue os planos"],
  ["Pv 16:9", "Deus dirige os passos"],
  ["Pv 18:10", "Torre forte"],
  ["Pv 22:6", "Ensine a criança"],
  ["Pv 4:23", "Guarde o coração"],
  ["Pv 17:22", "Coração alegre"],
  ["Pv 15:1", "Palavra branda"],
  ["Pv 27:17", "Amizade"],
  ["Is 26:3", "Paz perfeita"],
  ["Is 54:17", "Nenhuma arma prosperará"],
  ["Is 55:8-9", "Os caminhos de Deus"],
  ["Is 12:2", "Salvação"],
  ["Is 30:15", "Quietude e confiança"],
  ["Is 40:29", "Força para o cansado"],
  ["Is 46:4", "Eu vos carregarei"],
  ["Is 61:3", "Beleza em lugar de cinzas"],
  ["Is 9:6", "Príncipe da Paz"],
  ["Is 49:15-16", "Gravado nas mãos"],
  ["Jr 33:3", "Clama a mim"],
  ["Jr 17:7-8", "Árvore plantada"],
  ["Jr 31:3", "Amor eterno"],
  ["Lm 3:25", "Bom para os que esperam"],
  ["Dt 31:6", "Seja forte e corajoso"],
  ["Dt 31:8", "Deus vai à sua frente"],
  ["Js 24:15", "Eu e a minha casa"],
  ["Ex 14:14", "O Senhor pelejará"],
  ["Nm 6:24-26", "Bênção"],
  ["1Sm 16:7", "Deus vê o coração"],
  ["Ne 8:10", "A alegria do Senhor"],
  ["Jó 19:25", "Eu sei que meu Redentor vive"],
  ["Ec 3:1", "Tempo para tudo"],
  ["Mq 6:8", "O que Deus pede"],
  ["Na 1:7", "O Senhor é bom"],
  ["Hc 3:17-18", "Mesmo assim"],
  ["Sf 3:17", "Ele canta sobre você"],
  ["Jl 2:25", "Eu restituirei"],
  ["Zc 4:6", "Pelo meu Espírito"],
  ["Ml 3:10", "Provai o Senhor"],
  ["Mt 5:16", "Brilhe a sua luz"],
  ["Mt 6:34", "Um dia de cada vez"],
  ["Mt 7:7", "Peça, busque, bata"],
  ["Mt 19:26", "Para Deus tudo é possível"],
  ["Mt 17:20", "Fé do tamanho de um grão"],
  ["Mt 18:20", "Onde dois ou três"],
  ["Mt 5:9", "Bem-aventurados os pacificadores"],
  ["Mt 6:21", "Onde está o tesouro"],
  ["Mc 9:23", "Tudo é possível ao que crê"],
  ["Mc 11:24", "Creia que receberá"],
  ["Lc 1:37", "Nada é impossível"],
  ["Lc 6:31", "Regra de ouro"],
  ["Lc 12:7", "Os cabelos contados"],
  ["Jo 1:12", "Filhos de Deus"],
  ["Jo 6:35", "Pão da vida"],
  ["Jo 8:12", "Luz do mundo"],
  ["Jo 10:10", "Vida em abundância"],
  ["Jo 13:34", "Amai-vos"],
  ["Jo 14:6", "O Caminho"],
  ["Jo 15:13", "O maior amor"],
  ["Jo 16:33", "Tenha bom ânimo"],
  ["At 1:8", "Poder do Espírito"],
  ["Rm 8:1", "Nenhuma condenação"],
  ["Rm 8:31", "Se Deus é por nós"],
  ["Rm 8:38-39", "Nada nos separa"],
  ["Rm 12:2", "Mente renovada"],
  ["Rm 12:12", "Alegres na esperança"],
  ["Rm 15:13", "Deus da esperança"],
  ["1Co 10:13", "Deus é fiel"],
  ["1Co 13:13", "O maior é o amor"],
  ["1Co 15:57", "Vitória"],
  ["2Co 4:17-18", "Aflição leve e momentânea"],
  ["2Co 5:7", "Andamos por fé"],
  ["Gl 5:22-23", "Fruto do Espírito"],
  ["Gl 6:9", "Não desanimemos"],
  ["Ef 3:20", "Muito mais"],
  ["Ef 4:32", "Sejam bondosos"],
  ["Ef 6:10", "Fortaleçam-se"],
  ["Fp 1:6", "Ele completará"],
  ["Fp 4:19", "Deus suprirá"],
  ["Cl 3:23", "De todo o coração"],
  ["1Ts 5:16-18", "Alegres, orando, agradecendo"],
  ["2Tm 1:7", "Espírito de poder"],
  ["Hb 4:16", "Trono da graça"],
  ["Hb 11:1", "O que é fé"],
  ["Hb 12:1-2", "Olhando para Jesus"],
  ["Tg 1:5", "Peça sabedoria"],
  ["Tg 4:8", "Chegue-se a Deus"],
  ["1Pe 2:9", "Escolhido por Deus"],
  ["1Jo 1:9", "Perdão"],
  ["1Jo 4:4", "Maior é aquele que está em você"],
  ["1Jo 5:14", "Confiança em oração"],
  ["Ap 21:4", "Enxugará toda lágrima"],
];

export async function getVerseOfDay(key = todayKey()): Promise<DailyVerse> {
  const books = await loadBooks();
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const pick = STRONG[((days % STRONG.length) + STRONG.length) % STRONG.length]!;
  const ref = parseReference(pick[0], books)!;
  const chapter: Ref = { book: ref.book, chapter: ref.chapter };
  return {
    dateKey: key,
    verseRef: formatRef(ref),
    passageRef: formatRef(chapter),
    verses: finishText(await getVerses(ref)),
    passage: await getVerses(chapter),
    title: pick[1],
    message: "",
    note: "",
    coverPath: null,
    songId: null,
    fromDevotional: false,
  };
}

/** Versículo da lista do site pela posição (para "trocar versículo") ou por uma referência digitada. */
export async function getVerseOption(opt: { index: number } | { ref: string }): Promise<{ verseRef: string; verses: Verse[] }> {
  const books = await loadBooks();
  const refText = "ref" in opt ? opt.ref : DAILY[((opt.index % DAILY.length) + DAILY.length) % DAILY.length]!.verse;
  const ref = parseReference(refText, books);
  if (!ref) throw new Error("Não achei essa referência. Tente assim: Sl 23:1 ou João 3:16");
  const verses = finishText(await getVerses(ref));
  if (!verses.length) throw new Error("Não achei esse versículo.");
  return { verseRef: formatRef(ref), verses };
}

/** Estudo de um versículo escolhido (link compartilhado): o próprio versículo, o capítulo e a mensagem. */
export async function getVerseStudy(refText: string): Promise<DailyVerse> {
  const books = await loadBooks();
  const ref = parseReference(refText, books);
  if (!ref) throw new Error("Versículo não encontrado");
  const verses = finishText(await getVerses(ref));
  if (!verses.length) throw new Error("Versículo não encontrado");
  const chapter: Ref = { book: ref.book, chapter: ref.chapter };
  // se for um dos versículos da lista do site, usa a mensagem que já existe para ele
  const known = DAILY.find((e) => {
    const r = parseReference(e.verse, books);
    return !!r && r.book.slug === ref.book.slug && r.chapter === ref.chapter && r.verseStart === ref.verseStart;
  });
  return {
    dateKey: todayKey(),
    verseRef: formatRef(ref),
    passageRef: formatRef(chapter),
    verses,
    passage: await getVerses(chapter),
    title: known?.title ?? `Estudo: ${formatRef(ref)}`,
    message:
      known?.message ??
      "Leia este versículo devagar, em voz alta, e peça a Deus que fale com você por ele. Depois leia o capítulo inteiro logo abaixo, para ver o que vem antes e depois e entender o versículo no lugar dele.",
    note: known?.note ?? "",
    coverPath: null,
    songId: null,
    fromDevotional: false,
  };
}

export function verseText(verses: Verse[]): string {
  return verses.map((v) => v.text).join(" ");
}
