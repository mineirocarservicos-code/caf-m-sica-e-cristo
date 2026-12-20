/** Cria uma frase de efeito curta (com Jesus no centro) a partir do tema do versículo. *palavra* = destaque. */
type Tema = { chaves: string[]; frases: string[] };

const TEMAS: Tema[] = [
  {
    chaves: ["pastor", "ovelha", "guia", "conduz", "caminho", "vereda", "rumo"],
    frases: [
      "Entregue os seus caminhos a *Jesus*. Ele guia e nunca se perde.",
      "*Jesus* é o Bom Pastor: com Ele, o caminho tem direção.",
      "Confie. *Jesus* vai à sua frente em cada passo.",
      "Quem segue *Jesus* não anda perdido.",
    ],
  },
  {
    chaves: ["falt", "provid", "provê", "prove", "pao", "pão", "sustent", "necessidade", "suprir", "supre", "abund"],
    frases: [
      "Com *Jesus*, nada vai te faltar.",
      "*Jesus* cuida de cada detalhe da sua vida.",
      "O que você precisa, *Jesus* já conhece.",
      "Tem provisão de *Jesus* para o seu dia de hoje.",
    ],
  },
  {
    chaves: ["paz", "descans", "tranquil", "repous", "quiet", "sossego", "calma"],
    frases: [
      "A *paz* de Jesus não depende do cenário.",
      "Descanse em *Jesus*. Ele cuida do resto.",
      "Onde *Jesus* está, o coração se acalma.",
      "Entregue o peso a *Jesus* e respire.",
    ],
  },
  {
    chaves: ["medo", "temor", "tem as", "temas", "coragem", "ânimo", "animo", "esforça", "esforca", "forte", "assust", "ansied", "angusti", "preocup"],
    frases: [
      "Não tenha medo. *Jesus* está com você.",
      "Coragem! *Jesus* já venceu o que você teme.",
      "Com *Jesus*, o medo perde a força.",
      "Você não enfrenta isso sozinho: *Jesus* vai com você.",
    ],
  },
  {
    chaves: ["amor", "amou", "amad", "ama ", "ama,", "ama.", "amai", "amar", "caridade"],
    frases: [
      "O amor de *Jesus* alcança você onde você está.",
      "Você é amado por *Jesus*. Isso basta para hoje.",
      "O amor de *Jesus* cura o que o tempo não curou.",
      "Receba o amor de *Jesus* e leve para alguém.",
    ],
  },
  {
    chaves: ["perdao", "perdão", "perdoa", "pecado", "graça", "graca", "miseric", "salv", "eterna", "redim", "resgat"],
    frases: [
      "Em *Jesus*, todo recomeço é possível.",
      "A graça de *Jesus* alcança você hoje.",
      "*Jesus* perdoa, restaura e faz de novo.",
      "Quem encontra *Jesus* ganha um novo começo.",
    ],
  },
  {
    chaves: ["esperan", "futuro", "plano", "pensamentos", "proposito", "propósito", "amanha", "amanhã", "aguard", "espera"],
    frases: [
      "O seu melhor ainda está por vir com *Jesus*.",
      "*Jesus* tem planos de paz para você.",
      "Espere em *Jesus*. O tempo Dele é perfeito.",
      "Há esperança no amanhã porque *Jesus* já está lá.",
    ],
  },
  {
    chaves: ["confia", "confie", "fé", "fe ", "crer", "cre ", "creia", "acredit", "entrega"],
    frases: [
      "Confie em *Jesus* de todo o coração.",
      "Fé é dar o passo sabendo que *Jesus* segura a sua mão.",
      "Entregue a *Jesus* e descanse.",
      "Quem confia em *Jesus* não fica envergonhado.",
    ],
  },
  {
    chaves: ["orar", "oração", "oracao", "ora ", "clam", "invoc", "pedir", "pedi", "buscai", "buscar", "bate"],
    frases: [
      "Fale com *Jesus*. Ele escuta cada palavra.",
      "Orar é *respirar* com Jesus.",
      "Quando você ora, *Jesus* age.",
      "Comece o dia conversando com *Jesus*.",
    ],
  },
  {
    chaves: ["alegr", "louv", "cant", "grac", "agradec", "gratid", "festa", "regozij"],
    frases: [
      "Agradeça a *Jesus* hoje. Ele fez muito por você.",
      "Louve a *Jesus* antes da vitória.",
      "A alegria de *Jesus* é a nossa força.",
      "Gratidão é o melhor jeito de começar o dia com *Jesus*.",
    ],
  },
  {
    chaves: ["forca", "força", "fortale", "poder", "vence", "vitória", "vitoria", "sustenta", "cansad", "fadiga"],
    frases: [
      "Quando falta força, *Jesus* sustenta.",
      "Em *Jesus*, você pode tudo o que Ele te chamou para fazer.",
      "Cansado? Venha a *Jesus* e renove as forças.",
      "A vitória começa de joelhos diante de *Jesus*.",
    ],
  },
  {
    chaves: ["cura", "sara", "sarar", "ferid", "quebrantad", "consol", "enferm", "dor ", "choro", "lágrim", "lagrim"],
    frases: [
      "*Jesus* sara o coração e restaura a alma.",
      "Entregue a sua dor a *Jesus*. Ele cuida de você.",
      "O toque de *Jesus* cura o que parecia sem jeito.",
      "Depois do choro, *Jesus* traz a alegria.",
    ],
  },
  {
    chaves: ["luz", "trevas", "escur", "brilh", "clarid"],
    frases: [
      "*Jesus* é a luz que ilumina o seu caminho.",
      "Na escuridão, *Jesus* acende a esperança.",
      "Quem segue *Jesus* anda na luz.",
    ],
  },
  {
    chaves: ["sabedoria", "palavra", "lei ", "mandament", "ensin", "entendiment", "instru", "verdade"],
    frases: [
      "A Palavra de *Jesus* é lâmpada para os seus pés.",
      "Quem ouve *Jesus* e pratica constrói sobre a rocha.",
      "Peça sabedoria a *Jesus*. Ele dá com generosidade.",
      "A verdade de *Jesus* liberta.",
    ],
  },
  {
    chaves: ["senhor", "deus", "pai ", "rei", "refúgio", "refugio", "fortaleza", "rocha", "escudo", "abrigo"],
    frases: [
      "*Jesus* é o seu refúgio em todo tempo.",
      "Em *Jesus* o seu coração encontra abrigo.",
      "*Jesus* é a rocha firme da sua vida.",
      "Corra para *Jesus*: Ele é lugar seguro.",
    ],
  },
];

const GERAIS = [
  "*Jesus* é o centro. O resto se ajeita.",
  "Com *Jesus*, todo dia tem esperança.",
  "Comece o dia com *Jesus* e termine em paz.",
  "*Jesus* ama você. Nunca esqueça disso.",
  "Um café, uma oração e *Jesus*. O dia vai ser bom.",
];

const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** `n` muda a cada clique para sair uma frase diferente. */
export function fraseDoVersiculo(versiculo: string, n: number): string {
  const t = ` ${sem(versiculo.replace(/\*/g, ""))} `;
  const pontos = TEMAS.map((tema) => ({ tema, p: tema.chaves.filter((c) => t.includes(sem(c))).length })).filter((x) => x.p > 0);
  pontos.sort((a, b) => b.p - a.p);
  // junta as frases dos dois temas mais fortes, para ter mais variedade
  const lista = pontos.slice(0, 2).flatMap((x) => x.tema.frases);
  const base = lista.length ? lista : GERAIS;
  return base[n % base.length]!;
}
