/** Frases curtas de efeito (fé, esperança, recomeço, constância), no estilo que mais circula nas redes. *palavra* = destaque. */
export const FRASES_EFEITO: string[] = [
  "Jesus não errou o seu endereço. *Confie* no processo.",
  "O que Jesus começou em você, Ele *termina*.",
  "Respira. Jesus já está *no amanhã*.",
  "Novo ciclo, mesmo Jesus. *Recomece* com fé.",
  "Quem confia em Jesus não anda *sozinho*.",
  "Sua história ainda não acabou. Jesus *escreve* o próximo capítulo.",
  "Calma. O que é seu *chega na hora de Jesus*.",
  "Fé não é ver o caminho. É *confiar em quem* o conhece.",
  "Hoje tem um *milagre* esperando por você.",
  "Jesus não demora. Ele *prepara*.",
  "Dias difíceis passam. O amor de Jesus *fica*.",
  "Tenha *constância*. Jesus honra quem não desiste.",
  "Pequenos passos com Jesus levam *muito longe*.",
  "Você é amado por Jesus antes de *qualquer conquista*.",
  "Entregue o peso. Jesus *carrega melhor*.",
  "Onde falta força, Jesus *sustenta*.",
  "A paz de Jesus não depende do *cenário*.",
  "Comece o dia com Jesus e termine *em paz*.",
  "Não é sorte. É *graça*.",
  "Quem planta com fé, *colhe* no tempo certo.",
  "Jesus transforma *deserto* em caminho.",
  "Ore mais do que se preocupa. Isso *muda tudo*.",
  "Jesus ama você do jeito que você *é*.",
  "O choro pode durar uma noite, mas a *alegria* vem pela manhã.",
  "Um café, uma oração e *fé* para seguir.",
  "Agradeça hoje. Jesus já fez *muito* por você.",
  "Quando Jesus fecha uma porta, Ele *já preparou* outra.",
  "Jesus é o seu *refúgio* em todo tempo.",
  "Descanse. Jesus está *no controle*.",
  "Com Jesus, nenhum começo é *tarde demais*.",
  "A sua fé *move* o que o medo trava.",
  "Jesus enxerga o que você *faz escondido*.",
  "Você não está atrasado. Está *no tempo de Jesus*.",
  "Fale com Jesus como quem fala com um *amigo*.",
  "Gratidão abre portas que a *reclamação* fecha.",
  "A graça de Jesus é *suficiente* para hoje.",
  "Mesmo no silêncio, Jesus *trabalha*.",
  "Sorria. Jesus *venceu*.",
  "Seu melhor ainda está *por vir*.",
  "Fé é dar o passo *antes* de ver a escada.",
  "O amor de Cristo *cura* o que o tempo não curou.",
  "Seja luz no *dia de alguém* hoje.",
  "Jesus usa o que você *tem*, não o que falta.",
  "A vitória começa de *joelhos*.",
  "Menos pressa, mais *Jesus*.",
  "Quem espera em Jesus *renova* as forças.",
  "Jesus cuida de você *nos detalhes*.",
  "Termine o dia sem culpa: Jesus *já pagou*.",
  "Sua dor tem *prazo*. O amor de Jesus não.",
  "Não desista agora. Jesus está *trabalhando* nos bastidores.",
  "Que a sua fé seja *maior* que o seu medo.",
  "Jesus abre caminho onde *ninguém* vê saída.",
  "Aprenda a *agradecer* antes de receber.",
  "Jesus é a *resposta*, mesmo quando você ainda não entendeu a pergunta.",
  "O que é de Jesus *ninguém* tira de você.",
  "Hoje, escolha a *paz*.",
  "Fortaleça-se em Jesus e *siga em frente*.",
  "A oração é o *café* da alma.",
  "Jesus cuida *de quem* cuida dos outros.",
  "Recomeçar com Jesus é *sempre* possível.",
  "Quando você descansa em Jesus, o peso *diminui*.",
  "Sua fé *inspira* mais gente do que você imagina.",
  "O tempo de Jesus é *perfeito*, mesmo quando é lento.",
  "Louve antes da *vitória*.",
  "Jesus transforma *cansaço* em esperança.",
  "Confie: Jesus tem *planos* de paz para você.",
  "Seja forte e corajoso. Jesus vai *com você*.",
  "Gratidão é a *melhor* oração da manhã.",
  "Ele sara o *coração* e restaura a alma.",
  "Há *esperança* para o amanhã.",
  "Quem tem Jesus tem *tudo*.",
  "Que o seu dia comece com *Jesus* e termine com paz.",
  "Segura na mão de Jesus e *vai*.",
  "Nada é pequeno para *Jesus*.",
  "Fé, café e *Jesus*. O dia vai ser bom.",
  "Jesus responde *no tempo* e do jeito certo.",
  "A porta certa abre *sem você forçar*.",
  "Orar é *respirar* com Jesus.",
  "Mais um dia de *misericórdia* nova.",
  "Se Jesus é por você, *quem será contra*?",
  "Há paz para quem *descansa* em Cristo.",
  "Jesus *cumpre* o que promete.",
  "Persistir com Jesus *é* vencer.",
  "O amor de Jesus *basta*.",
  "Entre a dor e a vitória, existe *fé*.",
  "Hoje é dia de *recomeçar* com esperança.",
  "Disciplina e fé *constroem* milagres.",
  "Ele nunca *solta* a sua mão.",
  "Quem anda com Jesus *não anda perdido*.",
  "Seja *gentil*: todo mundo carrega uma batalha.",
  "Sonhe grande. Jesus é *maior*.",
  "Sua vida tem *propósito* em Cristo.",
  "O melhor lugar do mundo é *nos braços* de Jesus.",
  "Cada manhã é um *convite* para confiar.",
  "Jesus chama você pelo *nome*.",
  "Dê o primeiro passo. Jesus cuida do *resto*.",
  "Alegre-se: Jesus está *perto*.",
];

const KEY = "cmc-frases-vistas";

/** Sorteia uma frase que ainda não saiu neste aparelho (reinicia quando acabam). */
export function proximaFrase(): string {
  let vistas: number[] = [];
  try {
    vistas = JSON.parse(localStorage.getItem(KEY) ?? "[]") as number[];
  } catch {
    vistas = [];
  }
  let livres = FRASES_EFEITO.map((_, i) => i).filter((i) => !vistas.includes(i));
  if (!livres.length) {
    vistas = [];
    livres = FRASES_EFEITO.map((_, i) => i);
  }
  const i = livres[Math.floor(Math.random() * livres.length)]!;
  try {
    localStorage.setItem(KEY, JSON.stringify([...vistas, i]));
  } catch {
    /* sem armazenamento */
  }
  return FRASES_EFEITO[i]!;
}
