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
  }
 ]
};
