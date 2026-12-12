import { MORE } from "./mimicaMore";
import { REFS } from "./mimicaRefs";
export type MimicaWord = { w: string; d: string; ref?: string | undefined };
export type MimicaTheme = { id: string; emoji: string; title: string; words: MimicaWord[] };

const BASE: MimicaTheme[] = [
  {
    id: "milagres", emoji: "✨", title: "Milagres de Jesus",
    words: [
      { w: "A multiplicação dos pães", d: "Jesus multiplicou cinco pães e dois peixes e alimentou uma multidão." },
      { w: "A cura do cego com barro", d: "Jesus passou barro nos olhos de um cego e ele voltou a enxergar." },
      { w: "Jesus anda sobre as águas", d: "Jesus caminhou sobre o mar em direção aos discípulos no barco." },
      { w: "A tempestade acalmada", d: "Jesus mandou o vento e o mar se acalmarem." },
      { w: "A água virando vinho", d: "Em uma festa de casamento, Jesus transformou a água em vinho." },
      { w: "A ressurreição de Lázaro", d: "Jesus chamou Lázaro, que estava morto no túmulo, e ele saiu vivo." },
      { w: "A cura do paralítico", d: "Quatro amigos desceram um homem pelo telhado até Jesus, que o curou." },
      { w: "A pesca maravilhosa", d: "Jesus mandou lançar as redes e elas ficaram cheias de peixes." },
      { w: "A cura da mulher do fluxo de sangue", d: "Uma mulher tocou na roupa de Jesus e foi curada." },
      { w: "A cura dos dez leprosos", d: "Jesus curou dez leprosos e só um voltou para agradecer." },
      { w: "A filha de Jairo ressuscitada", d: "Jesus pegou a menina pela mão e disse: levanta-te." },
      { w: "A cura do homem da mão ressequida", d: "Jesus mandou o homem esticar a mão e ela ficou sã." },
    ],
  },
  {
    id: "passagens", emoji: "📖", title: "Passagens bíblicas",
    words: [
      { w: "Davi e Golias", d: "O menino pastor derrubou o gigante com uma pedra e uma funda." },
      { w: "O bom samaritano", d: "Um viajante ferido foi socorrido por um homem de Samaria." },
      { w: "O filho pródigo", d: "O filho gastou tudo, voltou arrependido e o pai fez uma festa." },
      { w: "Zaqueu na árvore", d: "Um homem baixinho subiu num sicômoro para ver Jesus passar." },
      { w: "A travessia do Mar Vermelho", d: "O povo atravessou o mar a pé, com as águas abertas dos dois lados." },
      { w: "Moisés e a sarça ardente", d: "Moisés viu um arbusto pegando fogo que não se consumia." },
      { w: "A última ceia", d: "Jesus e os doze apóstolos à mesa, partindo o pão." },
      { w: "Sansão derrubando as colunas", d: "O homem forte empurrou as colunas do templo." },
      { w: "A torre de Babel", d: "O povo construiu uma torre altíssima para chegar ao céu." },
      { w: "O Sermão do Monte", d: "Jesus ensinou a multidão sentado numa montanha." },
      { w: "Pedro negando Jesus", d: "O galo cantou depois que Pedro disse três vezes que não conhecia Jesus." },
      { w: "Jesus lavando os pés", d: "Jesus se abaixou e lavou os pés dos discípulos." },
    ],
  },
  {
    id: "acontecimentos", emoji: "🌍", title: "Acontecimentos",
    words: [
      { w: "O dilúvio", d: "Choveu quarenta dias e quarenta noites sobre a terra." },
      { w: "O nascimento de Jesus", d: "Maria e José em Belém, o bebê na manjedoura." },
      { w: "A crucificação", d: "Jesus carregando a cruz até o Calvário." },
      { w: "A ressurreição de Jesus", d: "A pedra do túmulo foi removida e Jesus estava vivo." },
      { w: "O batismo de Jesus", d: "Jesus foi batizado no rio Jordão e uma pomba desceu." },
      { w: "A queda das muralhas de Jericó", d: "O povo deu voltas na cidade, tocou as trombetas e o muro caiu." },
      { w: "Daniel na cova dos leões", d: "Daniel orou e passou a noite entre os leões sem se ferir." },
      { w: "Os magos seguindo a estrela", d: "Sábios do Oriente viajaram guiados por uma estrela para adorar Jesus." },
      { w: "A criação do mundo", d: "Deus criou o céu, a terra, os animais e o homem." },
      { w: "A ascensão de Jesus", d: "Jesus subiu ao céu diante dos discípulos." },
      { w: "Pentecostes", d: "Línguas de fogo desceram sobre os discípulos." },
      { w: "A fornalha ardente", d: "Três jovens foram jogados no fogo e não se queimaram." },
    ],
  },
  {
    id: "animais", emoji: "🐑", title: "Animais da Bíblia",
    words: [
      { w: "A ovelha perdida", d: "O pastor deixou as noventa e nove para buscar a que se perdeu." },
      { w: "O leão de Daniel", d: "O grande felino da cova que não machucou Daniel." },
      { w: "A baleia de Jonas", d: "O grande peixe que engoliu Jonas." },
      { w: "A pomba de Noé", d: "A ave que voltou com um ramo de oliveira no bico." },
      { w: "O galo de Pedro", d: "A ave que cantou depois da terceira negação." },
      { w: "A serpente do Éden", d: "O animal que enganou Eva no jardim." },
      { w: "A jumenta de Balaão", d: "O animal que falou com seu dono." },
      { w: "O jumentinho de Jesus", d: "O animal em que Jesus entrou em Jerusalém." },
      { w: "Os corvos de Elias", d: "As aves que levavam pão e carne ao profeta." },
      { w: "O camelo e o fundo da agulha", d: "É mais fácil esse animal passar pelo fundo de uma agulha." },
      { w: "O carneiro de Abraão", d: "O animal preso pelos chifres num arbusto, no lugar de Isaque." },
      { w: "Os gafanhotos de João Batista", d: "O que João Batista comia no deserto, com mel silvestre." },
    ],
  },
];

// junta as palavras base com as extras, põe a leitura de cada uma e tira repetidas
let refIdx = 0;
export const MIMICA_THEMES: MimicaTheme[] = BASE.map((t) => {
  const seen = new Set<string>();
  const all = [...t.words, ...(MORE[t.id] ?? []).map(([w, d]) => ({ w, d }))]
    .map((x) => ({ ...x, ref: REFS[refIdx++] }))
    .filter((x) => {
      const k = x.w.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  return { ...t, words: all };
});
