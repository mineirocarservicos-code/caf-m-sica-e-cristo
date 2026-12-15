/** Frases curtas de efeito (fé, esperança, recomeço, constância), no estilo que mais circula nas redes. *palavra* = destaque. */
export const FRASES_EFEITO: string[] = [
  "Deus não errou o seu endereço. *Confie* no processo.",
  "O que Deus começou em você, Ele *termina*.",
  "Respira. Deus já está *no amanhã*.",
  "Novo ciclo, mesmo Deus. *Recomece* com fé.",
  "Quem confia no Senhor não anda *sozinho*.",
  "Sua história ainda não acabou. Deus *escreve* o próximo capítulo.",
  "Calma. O que é seu *chega na hora de Deus*.",
  "Fé não é ver o caminho. É *confiar em quem* o conhece.",
  "Hoje tem um *milagre* esperando por você.",
  "Deus não demora. Ele *prepara*.",
  "Dias difíceis passam. O amor de Deus *fica*.",
  "Tenha *constância*. Deus honra quem não desiste.",
  "Pequenos passos com Deus levam *muito longe*.",
  "Você é amado por Deus antes de *qualquer conquista*.",
  "Entregue o peso. Jesus *carrega melhor*.",
  "Onde falta força, Deus *sustenta*.",
  "A paz de Deus não depende do *cenário*.",
  "Comece o dia com Deus e termine *em paz*.",
  "Não é sorte. É *graça*.",
  "Quem planta com fé, *colhe* no tempo certo.",
  "Deus transforma *deserto* em caminho.",
  "Ore mais do que se preocupa. Isso *muda tudo*.",
  "Jesus ama você do jeito que você *é*.",
  "O choro pode durar uma noite, mas a *alegria* vem pela manhã.",
  "Um café, uma oração e *fé* para seguir.",
  "Agradeça hoje. Deus já fez *muito* por você.",
  "Quando Deus fecha uma porta, Ele *já preparou* outra.",
  "O Senhor é o seu *refúgio* em todo tempo.",
  "Descanse. Deus está *no controle*.",
  "Com Deus, nenhum começo é *tarde demais*.",
  "A sua fé *move* o que o medo trava.",
  "Deus enxerga o que você *faz escondido*.",
  "Você não está atrasado. Está *no tempo de Deus*.",
  "Fale com Deus como quem fala com um *amigo*.",
  "Gratidão abre portas que a *reclamação* fecha.",
  "A graça de Deus é *suficiente* para hoje.",
  "Mesmo no silêncio, Deus *trabalha*.",
  "Sorria. Jesus *venceu*.",
  "Seu melhor ainda está *por vir*.",
  "Fé é dar o passo *antes* de ver a escada.",
  "O amor de Cristo *cura* o que o tempo não curou.",
  "Seja luz no *dia de alguém* hoje.",
  "Deus usa o que você *tem*, não o que falta.",
  "A vitória começa de *joelhos*.",
  "Menos pressa, mais *Deus*.",
  "Quem espera em Deus *renova* as forças.",
  "O Pai cuida de você *nos detalhes*.",
  "Termine o dia sem culpa: Jesus *já pagou*.",
  "Sua dor tem *prazo*. O amor de Deus não.",
  "Não desista agora. Deus está *trabalhando* nos bastidores.",
  "Que a sua fé seja *maior* que o seu medo.",
  "Deus abre caminho onde *ninguém* vê saída.",
  "Aprenda a *agradecer* antes de receber.",
  "Jesus é a *resposta*, mesmo quando você ainda não entendeu a pergunta.",
  "O que é de Deus *ninguém* tira de você.",
  "Hoje, escolha a *paz*.",
  "Fortaleça-se no Senhor e *siga em frente*.",
  "A oração é o *café* da alma.",
  "Deus cuida *de quem* cuida dos outros.",
  "Recomeçar com Deus é *sempre* possível.",
  "Quando você descansa em Deus, o peso *diminui*.",
  "Sua fé *inspira* mais gente do que você imagina.",
  "O tempo de Deus é *perfeito*, mesmo quando é lento.",
  "Louve antes da *vitória*.",
  "Jesus transforma *cansaço* em esperança.",
  "Confie: Deus tem *planos* de paz para você.",
  "Seja forte e corajoso. Deus vai *com você*.",
  "Gratidão é a *melhor* oração da manhã.",
  "Ele sara o *coração* e restaura a alma.",
  "Há *esperança* para o amanhã.",
  "Quem tem Jesus tem *tudo*.",
  "Que o seu dia comece com *Deus* e termine com paz.",
  "Segura na mão de Deus e *vai*.",
  "Nada é pequeno para *Deus*.",
  "Fé, café e *Jesus*. O dia vai ser bom.",
  "Deus responde *no tempo* e do jeito certo.",
  "A porta certa abre *sem você forçar*.",
  "Orar é *respirar* com Deus.",
  "Mais um dia de *misericórdia* nova.",
  "Se Deus é por você, *quem será contra*?",
  "Há paz para quem *descansa* em Cristo.",
  "O Senhor *cumpre* o que promete.",
  "Persistir com Deus *é* vencer.",
  "O amor de Jesus *basta*.",
  "Entre a dor e a vitória, existe *fé*.",
  "Hoje é dia de *recomeçar* com esperança.",
  "Disciplina e fé *constroem* milagres.",
  "Ele nunca *solta* a sua mão.",
  "Quem anda com Deus *não anda perdido*.",
  "Seja *gentil*: todo mundo carrega uma batalha.",
  "Sonhe grande. Deus é *maior*.",
  "Sua vida tem *propósito* em Cristo.",
  "O melhor lugar do mundo é *nos braços* do Pai.",
  "Cada manhã é um *convite* para confiar.",
  "Jesus chama você pelo *nome*.",
  "Dê o primeiro passo. Deus cuida do *resto*.",
  "Alegre-se: o Senhor está *perto*.",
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
