// Dica única da Mímica: o tipo da palavra secreta (milagre, personagem, batalha, objeto...)
// e se é do Antigo ou do Novo Testamento. É a única coisa que quem faz a mímica pode falar.
import type { MimicaWord } from "./mimicaData";

const NOVO = /^(Mateus|Marcos|Lucas|João|Atos|Romanos|\d? ?Coríntios|Gálatas|Efésios|Filipenses|Colossenses|\d? ?Tessalonicenses|\d? ?Timóteo|Tito|Filemom|Hebreus|Tiago|\d? ?Pedro|\d? ?João|Judas|Apocalipse)\b/;

const PARABOLAS = /bom samaritano|filho pródigo|semeador|ovelha perdida|moeda perdida|rico e Lázaro|fariseu e o publicano|casa na rocha|dez virgens|talentos|grão de mostarda/i;
const BATALHAS = /Davi e Golias|Gideão e os 300|guerra de Gideão|conquista de Jericó|muralhas de Jericó/i;
const OBJETOS = /túnica colorida|armadura de Deus|bezerro de ouro|arca da aliança|^A arca de Noé$|tabernáculo|coroa de espinhos|arco-íris|fruto proibido|escada de Jacó|dez mandamentos/i;
const CONSTRUCOES = /torre de Babel|construção do templo|Neemias reconstruindo o muro/i;
const LUGARES = /jardim do Éden|nova Jerusalém/i;
// histórias que são, antes de tudo, nomes de pessoas (duplas e grupos de personagens)
const PERSONAGENS = /^(Rute e Noemi|Davi e Jônatas|Davi e Bate-Seba|Marta e Maria|Ananias e Safira|Caim e Abel|Adão e Eva no jardim|Jó e seus amigos|Josué e Calebe espiando a terra|Raabe e os espias|Sansão e Dalila|Ananias e Paulo|Pedro e Cornélio|Filipe e o eunuco etíope|Jesus e Nicodemos|Os magos seguindo a estrela|Os discípulos de Emaús|Simão de Cirene carregando a cruz|Zaqueu na árvore|O jovem rico|A rainha de Sabá visitando Salomão)$/;

export function dicaMimica(temaId: string, p: MimicaWord): string {
  const testamento = p.ref ? (NOVO.test(p.ref) ? "do Novo Testamento" : "do Antigo Testamento") : "";
  const t = (s: string) => (testamento ? `${s} ${testamento}` : s);
  if (temaId === "milagres") return t("É um milagre");
  if (temaId === "animais") return "É um animal";
  const w = p.w;
  if (PARABOLAS.test(w)) return "É uma parábola que Jesus contou";
  if (BATALHAS.test(w)) return t("É uma batalha");
  if (CONSTRUCOES.test(w)) return t("É uma construção");
  if (OBJETOS.test(w)) return t("É um objeto");
  if (LUGARES.test(w)) return "É um lugar";
  if (PERSONAGENS.test(w)) return t("São personagens");
  if (temaId === "acontecimentos") return t("É um acontecimento");
  return t("É uma história");
}
