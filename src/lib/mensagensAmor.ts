// Banco de mensagens dos jogos: um versículo (em linguagem simples) e uma atitude de amor para fazer agora.
// Usado quando o jogador pega a Bíblia (Estrada de Jericó) ou abre um baú.
export type MensagemAmor = { ref: string; verse: string; tip: string };

const M = (ref: string, verse: string, tip: string): MensagemAmor => ({ ref, verse, tip });

export const MENSAGENS_AMOR: MensagemAmor[] = [
  // abraço e carinho
  M("1 João 4:7", "Amados, vamos amar uns aos outros, porque o amor vem de Deus.", "Pare um minutinho e dê um abraço apertado em quem está perto de você agora."),
  M("Romanos 12:10", "Amem uns aos outros com carinho de irmãos.", "Vá até alguém da sua casa, dê um abraço e diga: “que bom que você existe”."),
  M("João 13:34", "Jesus disse: amem uns aos outros como eu amei vocês.", "Dê um abraço de urso em alguém que você ama. Pode ser agora mesmo!"),
  M("1 Coríntios 16:14", "Tudo o que vocês fizerem, façam com amor.", "Abrace a sua mãe, o seu pai ou quem cuida de você e agradeça por tudo."),
  M("Colossenses 3:14", "Acima de tudo, vistam-se de amor, que une tudo.", "Abrace o seu irmão, a sua irmã ou um amigo e diga que ele é importante."),
  M("Cântico dos Cânticos 8:7", "Nem muitas águas conseguem apagar o amor.", "Abrace alguém da família e fique uns segundos ali, sem pressa."),
  M("Rute 1:16", "Rute disse: aonde você for, eu irei com você.", "Dê um abraço em quem sempre está do seu lado e diga “obrigado por estar comigo”."),
  M("Lucas 15:20", "O pai viu o filho de longe, correu, abraçou e beijou.", "Corra (com cuidado!) e dê um abraço em alguém que você não abraça há tempo."),
  M("Gênesis 33:4", "Esaú correu ao encontro de Jacó e o abraçou.", "Tem alguém com quem você ficou chateado? Dê um abraço e façam as pazes."),
  M("Marcos 10:16", "Jesus pegava as crianças no colo, abraçava e abençoava.", "Abrace uma criança ou um adulto da sua casa e diga “Deus te abençoe”."),
  M("1 Pedro 4:8", "Tenham amor intenso uns pelos outros.", "Faça um carinho no cabelo de quem você ama ou dê um beijo na bochecha."),
  M("Romanos 16:16", "Cumprimentem uns aos outros com carinho.", "Hoje, quando alguém chegar em casa, receba com um abraço e um sorriso."),

  // mensagem para quem ama
  M("Filipenses 1:3", "Agradeço ao meu Deus toda vez que lembro de vocês.", "Mande agora uma mensagem para alguém: “Lembrei de você e agradeci a Deus pela sua vida”."),
  M("Provérbios 17:17", "O amigo ama em todos os momentos.", "Mande uma mensagem para um amigo dizendo o quanto ele é especial para você."),
  M("Provérbios 25:11", "Uma palavra dita na hora certa vale como ouro.", "Escreva para alguém da família: “Eu te amo muito, você faz meu dia melhor”."),
  M("1 Tessalonicenses 5:11", "Animem uns aos outros e ajudem uns aos outros a crescer.", "Mande um áudio carinhoso para alguém que está passando por um momento difícil."),
  M("Provérbios 16:24", "Palavras bondosas são como mel: doces para a alma.", "Mande uma mensagem carinhosa para a sua avó ou o seu avô. Eles vão amar!"),
  M("Filemom 1:7", "O seu amor me trouxe muita alegria e ânimo.", "Diga para alguém por mensagem: “Você me deixa feliz, obrigado por existir”."),
  M("2 João 1:12", "Espero ver vocês e conversar pessoalmente, para que a alegria seja completa.", "Ligue para alguém que mora longe só para dizer que está com saudade."),
  M("Efésios 4:29", "Falem só o que é bom, para ajudar quem ouve.", "Mande um elogio sincero para alguém hoje. Pode ser no WhatsApp!"),
  M("Romanos 1:12", "Que a gente se anime juntos, pela fé que temos.", "Envie um versículo para alguém e escreva: “Pensei em você, Deus te ama”."),
  M("Hebreus 3:13", "Animem uns aos outros todos os dias.", "Mande um “bom dia, você é importante” para alguém que você ama."),
  M("Provérbios 27:9", "O conselho de um amigo sincero alegra o coração.", "Mande uma mensagem para um amigo antigo perguntando como ele está."),
  M("3 João 1:2", "Desejo que tudo vá bem com você e que você tenha saúde.", "Escreva para alguém: “Estou orando por você, que Deus te dê saúde e paz”."),
  M("2 Timóteo 1:4", "Lembrando das suas lágrimas, tenho saudade de te ver.", "Mande uma mensagem dizendo que está com saudade de alguém especial."),

  // pedir e dar perdão
  M("Efésios 4:32", "Sejam bondosos e perdoem uns aos outros, como Deus perdoou vocês.", "Se magoou alguém, vá lá e diga: “Me desculpa, eu errei”. Coragem!"),
  M("Colossenses 3:13", "Suportem e perdoem uns aos outros.", "Tem alguém que te chateou? Perdoe no coração e trate essa pessoa com carinho hoje."),
  M("Mateus 5:24", "Primeiro faça as pazes com o seu irmão, depois venha adorar.", "Antes de dormir, faça as pazes com quem você brigou hoje."),
  M("Mateus 6:12", "Perdoa as nossas ofensas, como nós perdoamos a quem nos ofende.", "Faça uma oração perdoando quem te magoou. O coração fica leve!"),
  M("Lucas 17:4", "Se ele pedir perdão, perdoe, mesmo que seja muitas vezes.", "Alguém te pediu desculpa? Dê um abraço e diga: “Tá tudo bem, eu te perdoo”."),
  M("Provérbios 28:13", "Quem confessa o erro e muda encontra misericórdia.", "Errou em alguma coisa? Conte a verdade para seus pais e peça perdão."),
  M("Mateus 18:22", "Jesus disse para perdoar setenta vezes sete.", "Perdoar não tem limite. Deixe pra lá aquela briguinha e volte a brincar junto."),
  M("Tiago 5:16", "Confessem os erros uns aos outros e orem uns pelos outros.", "Peça desculpa para alguém e depois orem juntos. É lindo!"),
  M("Romanos 12:18", "Façam o possível para viver em paz com todos.", "Mande uma mensagem para alguém com quem você está brigado: “Vamos fazer as pazes?”."),
  M("Provérbios 19:11", "É bonito deixar passar uma ofensa.", "Alguém falou algo chato? Não responda com raiva. Respire e responda com calma."),
  M("Lucas 23:34", "Jesus orou: Pai, perdoa, eles não sabem o que fazem.", "Ore por alguém que não foi legal com você. Jesus fez assim."),

  // família e gratidão
  M("Êxodo 20:12", "Honre o seu pai e a sua mãe.", "Diga para seus pais ou responsáveis: “Obrigado por cuidar de mim, eu te amo”."),
  M("Efésios 6:1", "Filhos, obedeçam a seus pais, porque isso é certo.", "Faça hoje o que seus pais pedirem na primeira vez, sem reclamar."),
  M("Provérbios 31:28", "Os filhos se levantam e chamam a mãe de feliz.", "Faça um elogio para a sua mãe (ou quem cuida de você) agora mesmo."),
  M("Salmos 127:3", "Os filhos são presente de Deus.", "Pais: abracem seus filhos e digam “você é um presente de Deus para mim”."),
  M("Salmos 133:1", "Como é bom e agradável os irmãos viverem unidos!", "Brinque com o seu irmão ou irmã sem brigar. E deixe ele escolher a brincadeira!"),
  M("Provérbios 16:31", "Os cabelos brancos são uma coroa de honra.", "Ligue ou visite seus avós. Pergunte como foi a infância deles."),
  M("1 Tessalonicenses 5:18", "Em tudo deem graças.", "Antes da próxima refeição, agradeça a Deus pela comida e por quem preparou."),
  M("Salmos 100:4", "Entrem pelas portas do Senhor com gratidão.", "Diga três coisas pelas quais você é grato hoje, em voz alta."),
  M("Colossenses 3:15", "Sejam agradecidos.", "Agradeça a alguém que fez algo por você hoje, mesmo que seja pequeno."),
  M("Josué 24:15", "Eu e a minha casa serviremos ao Senhor.", "Chame a família para orar junto hoje à noite, nem que seja um minutinho."),
  M("Deuteronômio 6:7", "Falem das palavras de Deus em casa, no caminho, ao deitar e ao levantar.", "Conte para alguém da sua casa uma história da Bíblia que você gosta."),
  M("Lucas 2:51", "Jesus obedecia a seus pais.", "Ajude seus pais sem eles pedirem: arrume a mesa ou guarde os brinquedos."),
  M("Provérbios 1:8", "Ouça os ensinamentos do seu pai e da sua mãe.", "Pergunte para um adulto da sua casa: “Qual o melhor conselho que você já recebeu?”."),
  M("Malaquias 4:6", "Ele fará o coração dos pais voltar para os filhos, e dos filhos para os pais.", "Pais e filhos: deem um abraço demorado e digam “eu te amo” olhando nos olhos."),

  // ajudar e servir
  M("Gálatas 6:2", "Ajudem a carregar o peso uns dos outros.", "Ajude alguém da sua casa numa tarefa: lavar a louça, varrer ou guardar as compras."),
  M("Marcos 10:45", "Jesus não veio para ser servido, mas para servir.", "Sirva alguém hoje: leve um copo de água ou um café para quem está perto."),
  M("Atos 20:35", "Há mais alegria em dar do que em receber.", "Separe um brinquedo, roupa ou livro em bom estado para doar a quem precisa."),
  M("Mateus 25:35", "Eu tive fome e vocês me deram de comer.", "Divida o seu lanche com alguém hoje. Quem reparte, alegra o coração de Deus."),
  M("Lucas 10:33", "O bom samaritano viu o homem ferido e cuidou dele.", "Viu alguém triste ou sozinho? Chegue perto e pergunte: “Posso te ajudar?”."),
  M("Hebreus 13:16", "Não se esqueçam de fazer o bem e de repartir.", "Faça uma surpresa boa para alguém: um desenho, um bilhete ou um doce."),
  M("1 João 3:18", "Não amemos só com palavras, mas com atitudes.", "Mostre amor com uma atitude: arrume a cama de alguém ou ajude no jantar."),
  M("Provérbios 3:27", "Não deixe de fazer o bem a quem precisa, quando você pode.", "Ajude um vizinho ou um idoso: carregar uma sacola, abrir a porta, dar bom dia."),
  M("Lucas 6:31", "Façam aos outros o que vocês querem que façam a vocês.", "Trate todo mundo hoje do jeito que você gosta de ser tratado."),
  M("Gálatas 5:13", "Sirvam uns aos outros com amor.", "Pergunte para alguém da família: “O que eu posso fazer para te ajudar hoje?”."),
  M("Mateus 5:16", "Que a luz de vocês brilhe para que vejam as boas obras.", "Faça uma boa ação escondida hoje e não conte para ninguém. Só Deus vai saber!"),
  M("Isaías 1:17", "Aprendam a fazer o bem e ajudem quem precisa.", "Ore por alguém que está doente e mande uma mensagem de carinho para ele."),

  // amizade e bondade
  M("Mateus 22:39", "Ame o seu próximo como você ama a si mesmo.", "Trate o coleguinha do jeito que você gosta de ser tratado. Um sorriso e um “por favor” fazem bem!"),
  M("Provérbios 18:24", "Existe amigo mais chegado que um irmão.", "Diga para o seu melhor amigo: “Obrigado por ser meu amigo”."),
  M("Eclesiastes 4:9", "Dois são melhores que um, porque um ajuda o outro.", "Convide alguém que está sozinho para brincar ou conversar com você."),
  M("1 Samuel 18:3", "Jônatas amava Davi como a si mesmo.", "Defenda um amigo quando alguém falar mal dele. Amigo de verdade protege."),
  M("Romanos 12:15", "Alegrem-se com quem está alegre e chorem com quem chora.", "Alguém está feliz? Comemore junto! Alguém está triste? Fique do lado dele."),
  M("Gálatas 5:22", "O fruto do Espírito é amor, alegria, paz, paciência e bondade.", "Escolha uma dessas: seja paciente com alguém que te irrita hoje."),
  M("Zacarias 7:9", "Mostrem bondade e compaixão uns com os outros.", "Elogie um colega da escola ou do trabalho por algo bom que ele fez."),
  M("Tiago 1:19", "Sejam rápidos para ouvir e lentos para falar.", "Hoje, quando alguém falar com você, escute até o fim sem interromper."),
  M("Provérbios 15:1", "A resposta calma acalma a raiva.", "Quando alguém estiver bravo, responda com calma e voz mansa. Isso acalma tudo."),
  M("Mateus 5:9", "Felizes os que promovem a paz: serão chamados filhos de Deus.", "Viu dois amigos brigando? Ajude eles a fazerem as pazes."),
  M("Lucas 6:35", "Amem até os inimigos e façam o bem a eles.", "Seja gentil com alguém que não foi gentil com você. Isso surpreende!"),
  M("Romanos 15:7", "Acolham uns aos outros, como Cristo acolheu vocês.", "Sente perto do colega novo ou de quem ninguém chama para brincar."),
  M("Filipenses 2:4", "Não pensem só em vocês, mas também nos outros.", "Deixe alguém escolher primeiro hoje: o lugar, o jogo ou o pedaço de bolo."),
  M("Provérbios 11:25", "Quem é generoso prospera, quem dá alívio também recebe.", "Empreste algo seu para alguém que precisa e cuide para devolverem."),

  // palavras e elogios
  M("Provérbios 12:25", "A preocupação deixa o coração pesado, mas uma palavra boa alegra.", "Diga para alguém que parece cansado: “Você está indo muito bem!”."),
  M("Provérbios 15:4", "Palavras boas são como árvore de vida.", "Fale três coisas boas sobre alguém da sua família, na frente dele."),
  M("Colossenses 4:6", "Que a conversa de vocês seja sempre agradável.", "Hoje, troque a reclamação por um elogio. Tente o dia todo!"),
  M("Salmos 141:3", "Senhor, guarda a minha boca.", "Se der vontade de falar algo que machuca, fique quietinho e ore."),
  M("Provérbios 10:19", "Quem controla a língua é sábio.", "Não faça fofoca hoje. Se alguém falar mal de outro, mude de assunto."),
  M("Efésios 4:15", "Falem a verdade com amor.", "Seja sincero com alguém hoje, mas com carinho e respeito."),
  M("1 Coríntios 13:4", "O amor é paciente e bondoso.", "Seja paciente com quem demora: o irmão menor, o avô, o colega."),
  M("1 Coríntios 13:7", "O amor tudo suporta, tudo crê, tudo espera.", "Diga para alguém que está desanimado: “Eu acredito em você”."),

  // oração e fé
  M("1 Tessalonicenses 5:17", "Orem sem parar.", "Feche os olhos agora e ore por alguém da sua família, falando o nome dele."),
  M("Tiago 5:16", "A oração de quem é justo tem muito poder.", "Pergunte para alguém: “Posso orar por você?”. E ore ali mesmo!"),
  M("Filipenses 4:6", "Não se preocupem com nada, mas falem tudo com Deus em oração.", "Conte para Deus em oração o que te preocupa. Ele cuida de você."),
  M("Mateus 18:20", "Onde dois ou três se reúnem em meu nome, eu estou ali.", "Chame alguém para orar junto com você agora. Jesus está no meio!"),
  M("Salmos 55:22", "Entregue suas preocupações ao Senhor, e Ele te sustentará.", "Ore por alguém que está passando por um problema e mande uma mensagem de força."),
  M("1 Timóteo 2:1", "Façam orações por todas as pessoas.", "Ore hoje pelo seu professor, pelo seu chefe ou pelo pastor da sua igreja."),
  M("Mateus 6:6", "Quando orar, vá para o seu quarto e fale com o Pai em segredo.", "Antes de dormir, converse com Deus como se fosse seu melhor amigo."),
  M("Salmos 46:1", "Deus é o nosso refúgio e a nossa força.", "Mande para alguém que está com medo: “Deus é a sua força, não tenha medo”."),
  M("Josué 1:9", "Seja forte e corajoso, Deus está com você.", "Mande essa mensagem para quem vai enfrentar algo difícil: “Deus está com você!”."),
  M("Isaías 41:10", "Não tenha medo, porque eu estou com você.", "Abrace alguém que está com medo ou preocupado e diga: “Vai dar tudo certo”."),
  M("Salmos 23:1", "O Senhor é o meu pastor, nada me faltará.", "Agradeça a Deus por três coisas que você tem e que muita gente não tem."),
  M("Jeremias 29:11", "Eu sei os planos que tenho para vocês: planos de paz.", "Diga para alguém que está triste: “Deus tem um plano lindo para você”."),
  M("Romanos 8:28", "Todas as coisas cooperam para o bem dos que amam a Deus.", "Lembre de algo difícil que virou bênção e conte para alguém da sua casa."),
  M("Salmos 118:24", "Este é o dia que o Senhor fez, vamos nos alegrar nele.", "Comece um “dia da alegria”: sorria e cumprimente todo mundo que encontrar."),

  // cuidar do mundo, dos animais e de si
  M("Gênesis 2:15", "Deus colocou o homem no jardim para cuidar dele.", "Deus nos deu o mundo para cuidar. Não jogue lixo no chão, a natureza agradece!"),
  M("Provérbios 12:10", "O justo cuida bem dos seus animais.", "Cuide dos bichinhos: dê água, carinho e nunca machuque nenhum animal."),
  M("Salmos 139:14", "Eu te louvo porque fui feito de um jeito maravilhoso.", "Deus fez cada pessoa diferente. Diga para alguém: “Você é único e especial”."),
  M("Salmos 24:1", "Do Senhor é a terra e tudo o que nela existe.", "Regue uma planta ou plante uma sementinha hoje com alguém da família."),
  M("1 Coríntios 6:19", "O seu corpo é templo do Espírito Santo.", "Cuide de você: beba água, coma uma fruta e durma cedo hoje."),
  M("Mateus 6:26", "Olhem as aves do céu: o Pai do céu cuida delas.", "Coloque água para os passarinhos e agradeça a Deus pela natureza."),

  // alegria, humildade e respeito
  M("Provérbios 17:22", "O coração alegre é bom remédio.", "Conte uma piada ou faça alguém rir hoje. Alegria também é cuidado!"),
  M("Filipenses 4:4", "Alegrem-se sempre no Senhor.", "Cante um louvor bem alto com alguém da sua casa."),
  M("1 Pedro 5:5", "Sejam humildes uns com os outros.", "Quando ganhar no jogo, dê os parabéns para quem perdeu também."),
  M("Romanos 12:16", "Vivam em harmonia e não se achem melhores que os outros.", "Ninguém é melhor que ninguém. Respeite quem é diferente de você."),
  M("Levítico 19:32", "Levante-se diante dos idosos e honre-os.", "Ceda o lugar para um idoso e ajude ele com carinho."),
  M("Tito 3:2", "Não falem mal de ninguém e sejam gentis com todos.", "Fale “por favor”, “obrigado” e “com licença” o dia inteiro hoje."),
  M("Mateus 7:12", "Façam aos outros o que querem que façam a vocês.", "Espere a sua vez na fila e na brincadeira, sem empurrar ninguém."),
  M("Miquéias 6:8", "Pratique a justiça, ame a bondade e ande humildemente com Deus.", "Seja justo no jogo: não trapaceie, mesmo se ninguém estiver vendo."),
  M("Provérbios 22:1", "Ter bom nome vale mais que muitas riquezas.", "Cumpra o que você prometeu para alguém. Palavra dada é palavra cumprida."),
  M("Daniel 6:10", "Daniel orava e agradecia a Deus três vezes por dia.", "Faça como Daniel: ore de manhã, à tarde e à noite hoje."),
  M("Lucas 19:8", "Zaqueu disse: vou devolver tudo o que tirei de alguém.", "Pegou algo que não era seu? Devolva e peça desculpa. Deus se alegra!"),
  M("João 15:13", "Ninguém tem amor maior que aquele que dá a vida pelos amigos.", "Faça algo de bom para um amigo, mesmo que custe um pouquinho de você."),
  M("João 3:16", "Deus amou tanto o mundo que deu o seu Filho, Jesus.", "Conte para alguém hoje: “Jesus te ama muito!”. Pode ser por mensagem."),
  M("1 João 4:19", "Nós amamos porque Ele nos amou primeiro.", "Ame primeiro: dê o primeiro abraço, o primeiro bom dia, o primeiro sorriso."),
  M("Romanos 5:8", "Deus mostrou o seu amor: Cristo morreu por nós.", "Agradeça a Jesus pelo amor dele e abrace alguém para passar esse amor adiante."),
];

// Sorteia sem repetir: só volta a mostrar uma mensagem depois de passar por todas (fica guardado no aparelho).
const CHAVE = "cmc-mensagens-amor";
export function proximaMensagemAmor(): MensagemAmor {
  const n = MENSAGENS_AMOR.length;
  let fila: number[] = [];
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    if (Array.isArray(salvo)) fila = salvo.filter((i) => Number.isInteger(i) && i >= 0 && i < n);
  } catch { /* sem armazenamento: sorteia normal */ }
  if (fila.length === 0) {
    fila = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fila[i], fila[j]] = [fila[j]!, fila[i]!];
    }
  }
  const idx = fila.shift()!;
  try { localStorage.setItem(CHAVE, JSON.stringify(fila)); } catch { /* ignora */ }
  return MENSAGENS_AMOR[idx]!;
}
