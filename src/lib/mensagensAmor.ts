// Banco de mensagens dos jogos: um versículo (em linguagem simples) e uma atitude de amor para fazer agora.
// Usado quando o jogador pega a Bíblia (Estrada de Jericó) ou abre um baú.
export type MensagemAmor = {
  ref: string;
  verse: string;
  tip: string;
  /** "eu" = oração/momento só seu; "mandar" = palavra para mandar a alguém pelo WhatsApp. */
  tipo?: "eu" | "mandar";
  /** Mensagem de carinho que vai no cartão "lembrei de você". */
  msg?: string;
};

const M = (ref: string, verse: string, tip: string): MensagemAmor => ({ ref, verse, tip });
const EU = (ref: string, verse: string, tip: string): MensagemAmor => ({ ref, verse, tip, tipo: "eu" });
const MANDAR = (ref: string, verse: string, msg: string): MensagemAmor => ({
  ref,
  verse,
  tip: "Missão: mande esta palavra agora para alguém que veio ao seu coração. Toque em compartilhar e escolha o WhatsApp.",
  tipo: "mandar",
  msg,
});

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
  M("Marcos 10:16", "Jesus pegava as crianças no colo, abraçava e abençoava.", "Abrace uma criança ou um adulto da sua casa e diga “Jesus te abençoe”."),
  M("1 Pedro 4:8", "Tenham amor intenso uns pelos outros.", "Faça um carinho no cabelo de quem você ama ou dê um beijo na bochecha."),
  M("Romanos 16:16", "Cumprimentem uns aos outros com carinho.", "Hoje, quando alguém chegar em casa, receba com um abraço e um sorriso."),

  // mensagem para quem ama
  M("Filipenses 1:3", "Agradeço ao meu Deus toda vez que lembro de vocês.", "Mande agora uma mensagem para alguém: “Lembrei de você e agradeci a Jesus pela sua vida”."),
  M("Provérbios 17:17", "O amigo ama em todos os momentos.", "Mande uma mensagem para um amigo dizendo o quanto ele é especial para você."),
  M("Provérbios 25:11", "Uma palavra dita na hora certa vale como ouro.", "Escreva para alguém da família: “Eu te amo muito, você faz meu dia melhor”."),
  M("1 Tessalonicenses 5:11", "Animem uns aos outros e ajudem uns aos outros a crescer.", "Mande um áudio carinhoso para alguém que está passando por um momento difícil."),
  M("Provérbios 16:24", "Palavras bondosas são como mel: doces para a alma.", "Mande uma mensagem carinhosa para a sua avó ou o seu avô. Eles vão amar!"),
  M("Filemom 1:7", "O seu amor me trouxe muita alegria e ânimo.", "Diga para alguém por mensagem: “Você me deixa feliz, obrigado por existir”."),
  M("2 João 1:12", "Espero ver vocês e conversar pessoalmente, para que a alegria seja completa.", "Ligue para alguém que mora longe só para dizer que está com saudade."),
  M("Efésios 4:29", "Falem só o que é bom, para ajudar quem ouve.", "Mande um elogio sincero para alguém hoje. Pode ser no WhatsApp!"),
  M("Romanos 1:12", "Que a gente se anime juntos, pela fé que temos.", "Envie um versículo para alguém e escreva: “Pensei em você, Jesus te ama”."),
  M("Hebreus 3:13", "Animem uns aos outros todos os dias.", "Mande um “bom dia, você é importante” para alguém que você ama."),
  M("Provérbios 27:9", "O conselho de um amigo sincero alegra o coração.", "Mande uma mensagem para um amigo antigo perguntando como ele está."),
  M("3 João 1:2", "Desejo que tudo vá bem com você e que você tenha saúde.", "Escreva para alguém: “Estou orando por você, que Jesus te dê saúde e paz”."),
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
  M("Salmos 127:3", "Os filhos são presente de Deus.", "Pais: abracem seus filhos e digam “você é um presente de Jesus para mim”."),
  M("Salmos 133:1", "Como é bom e agradável os irmãos viverem unidos!", "Brinque com o seu irmão ou irmã sem brigar. E deixe ele escolher a brincadeira!"),
  M("Provérbios 16:31", "Os cabelos brancos são uma coroa de honra.", "Ligue ou visite seus avós. Pergunte como foi a infância deles."),
  M("1 Tessalonicenses 5:18", "Em tudo deem graças.", "Antes da próxima refeição, agradeça a Jesus pela comida e por quem preparou."),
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
  M("Mateus 25:35", "Eu tive fome e vocês me deram de comer.", "Divida o seu lanche com alguém hoje. Quem reparte, alegra o coração de Jesus."),
  M("Lucas 10:33", "O bom samaritano viu o homem ferido e cuidou dele.", "Viu alguém triste ou sozinho? Chegue perto e pergunte: “Posso te ajudar?”."),
  M("Hebreus 13:16", "Não se esqueçam de fazer o bem e de repartir.", "Faça uma surpresa boa para alguém: um desenho, um bilhete ou um doce."),
  M("1 João 3:18", "Não amemos só com palavras, mas com atitudes.", "Mostre amor com uma atitude: arrume a cama de alguém ou ajude no jantar."),
  M("Provérbios 3:27", "Não deixe de fazer o bem a quem precisa, quando você pode.", "Ajude um vizinho ou um idoso: carregar uma sacola, abrir a porta, dar bom dia."),
  M("Lucas 6:31", "Façam aos outros o que vocês querem que façam a vocês.", "Trate todo mundo hoje do jeito que você gosta de ser tratado."),
  M("Gálatas 5:13", "Sirvam uns aos outros com amor.", "Pergunte para alguém da família: “O que eu posso fazer para te ajudar hoje?”."),
  M("Mateus 5:16", "Que a luz de vocês brilhe para que vejam as boas obras.", "Faça uma boa ação escondida hoje e não conte para ninguém. Só Jesus vai saber!"),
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
  M("Filipenses 4:6", "Não se preocupem com nada, mas falem tudo com Deus em oração.", "Conte para Jesus em oração o que te preocupa. Ele cuida de você."),
  M("Mateus 18:20", "Onde dois ou três se reúnem em meu nome, eu estou ali.", "Chame alguém para orar junto com você agora. Jesus está no meio!"),
  M("Salmos 55:22", "Entregue suas preocupações ao Senhor, e Ele te sustentará.", "Ore por alguém que está passando por um problema e mande uma mensagem de força."),
  M("1 Timóteo 2:1", "Façam orações por todas as pessoas.", "Ore hoje pelo seu professor, pelo seu chefe ou pelo pastor da sua igreja."),
  M("Mateus 6:6", "Quando orar, vá para o seu quarto e fale com o Pai em segredo.", "Antes de dormir, converse com Jesus como se fosse seu melhor amigo."),
  M("Salmos 46:1", "Deus é o nosso refúgio e a nossa força.", "Mande para alguém que está com medo: “Jesus é a sua força, não tenha medo”."),
  M("Josué 1:9", "Seja forte e corajoso, Deus está com você.", "Mande essa mensagem para quem vai enfrentar algo difícil: “Jesus está com você!”."),
  M("Isaías 41:10", "Não tenha medo, porque eu estou com você.", "Abrace alguém que está com medo ou preocupado e diga: “Vai dar tudo certo”."),
  M("Salmos 23:1", "O Senhor é o meu pastor, nada me faltará.", "Agradeça a Jesus por três coisas que você tem e que muita gente não tem."),
  M("Jeremias 29:11", "Eu sei os planos que tenho para vocês: planos de paz.", "Diga para alguém que está triste: “Jesus tem um plano lindo para você”."),
  M("Romanos 8:28", "Todas as coisas cooperam para o bem dos que amam a Deus.", "Lembre de algo difícil que virou bênção e conte para alguém da sua casa."),
  M("Salmos 118:24", "Este é o dia que o Senhor fez, vamos nos alegrar nele.", "Comece um “dia da alegria”: sorria e cumprimente todo mundo que encontrar."),

  // cuidar do mundo, dos animais e de si
  M("Gênesis 2:15", "Deus colocou o homem no jardim para cuidar dele.", "Jesus nos deu o mundo para cuidar. Não jogue lixo no chão, a natureza agradece!"),
  M("Provérbios 12:10", "O justo cuida bem dos seus animais.", "Cuide dos bichinhos: dê água, carinho e nunca machuque nenhum animal."),
  M("Salmos 139:14", "Eu te louvo porque fui feito de um jeito maravilhoso.", "Jesus fez cada pessoa diferente. Diga para alguém: “Você é único e especial”."),
  M("Salmos 24:1", "Do Senhor é a terra e tudo o que nela existe.", "Regue uma planta ou plante uma sementinha hoje com alguém da família."),
  M("1 Coríntios 6:19", "O seu corpo é templo do Espírito Santo.", "Cuide de você: beba água, coma uma fruta e durma cedo hoje."),
  M("Mateus 6:26", "Olhem as aves do céu: o Pai do céu cuida delas.", "Coloque água para os passarinhos e agradeça a Jesus pela natureza."),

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
  M("Lucas 19:8", "Zaqueu disse: vou devolver tudo o que tirei de alguém.", "Pegou algo que não era seu? Devolva e peça desculpa. Jesus se alegra!"),
  M("João 15:13", "Ninguém tem amor maior que aquele que dá a vida pelos amigos.", "Faça algo de bom para um amigo, mesmo que custe um pouquinho de você."),
  M("João 3:16", "Deus amou tanto o mundo que deu o seu Filho, Jesus.", "Conte para alguém hoje: “Jesus te ama muito!”. Pode ser por mensagem."),
  M("1 João 4:19", "Nós amamos porque Ele nos amou primeiro.", "Ame primeiro: dê o primeiro abraço, o primeiro bom dia, o primeiro sorriso."),
  M("Romanos 5:8", "Deus mostrou o seu amor: Cristo morreu por nós.", "Agradeça a Jesus pelo amor dele e abrace alguém para passar esse amor adiante."),
];

// Momentos só seus: oração curta, gratidão, silêncio. Não precisam de ninguém por perto.
const PARA_VOCE: MensagemAmor[] = [
  EU("Salmos 118:24", "Este é o dia que o Senhor fez, vamos nos alegrar e ser felizes nele.", "Faça uma oração curta agradecendo o seu dia. Diga: “Senhor, obrigado por este dia e por tudo que vivi nele”."),
  EU("1 Tessalonicenses 5:18", "Agradeçam a Deus em todas as situações.", "Pense em três coisas boas de hoje e agradeça a Jesus por cada uma, com uma oração bem curta."),
  EU("Filipenses 4:6", "Não se preocupem com nada, mas orem a Deus em tudo.", "Fale com Jesus agora, do jeito que você está: “Pai, eu entrego a Ti o que está me preocupando”."),
  EU("Salmos 4:8", "Eu me deito em paz e logo durmo, pois só Tu, Senhor, me fazes viver em segurança.", "Antes de dormir, ore: “Senhor, guarda o meu sono e a minha família”."),
  EU("Salmos 23:1", "O Senhor é o meu pastor, nada me faltará.", "Respire fundo três vezes e repita devagar: “O Senhor é o meu pastor”."),
  EU("1 Pedro 5:7", "Lancem sobre Ele toda a ansiedade, porque Ele cuida de vocês.", "Faça uma oração curta entregando a Jesus a sua maior preocupação de hoje."),
  EU("Mateus 6:6", "Quando orar, entre no seu quarto, feche a porta e ore ao Pai.", "Fique um minutinho em silêncio e ore com as suas palavras. É só você e Jesus."),
  EU("Tiago 5:16", "Orem uns pelos outros.", "Faça uma oração curta para a primeira pessoa que veio ao seu pensamento agora."),
  EU("1 Timóteo 2:1", "Orem por todas as pessoas.", "Pense em alguém que precisa de Jesus hoje e ore por ela em silêncio: “Senhor, abençoa essa pessoa”."),
  EU("Números 6:24", "O Senhor te abençoe e te guarde.", "Ore pela sua casa: “Senhor, abençoa e guarda quem mora aqui e quem eu amo”."),
  EU("Salmos 139:14", "Eu te louvo porque fui feito de um jeito maravilhoso.", "Pense em você e diga: “Obrigado, Jesus, por me fazer do meu jeito”."),
  EU("Salmos 51:10", "Cria em mim, ó Deus, um coração puro.", "Faça uma oração curta pedindo a Jesus um coração limpo e tranquilo."),
  EU("Colossenses 3:13", "Suportem e perdoem uns aos outros.", "Tem alguém que te magoou? Diga a Jesus: “Eu perdoo”. Ninguém precisa saber, é só entre você e Ele."),
  EU("Salmos 46:10", "Aquietem-se e saibam que Eu sou Deus.", "Fique 30 segundos em silêncio, só respirando, e sinta que Jesus está com você."),
  EU("Salmos 100:4", "Entrem com gratidão, louvem o nome do Senhor.", "Cante ou cantarole agora um louvor que você ama."),
  EU("Provérbios 3:5", "Confie no Senhor de todo o seu coração.", "Faça uma oração curta entregando a Jesus o seu amanhã."),
  EU("Isaías 41:10", "Não tenha medo, pois Eu estou com você.", "Conte a Jesus o seu maior medo agora e fique um instante em silêncio, deixando Ele te acalmar."),
  EU("João 14:27", "Deixo a paz com vocês; a minha paz eu dou a vocês.", "Respire fundo e ore: “Jesus, me dá a Tua paz”."),
  EU("Mateus 11:28", "Venham a mim, todos os cansados, e eu darei descanso.", "Está cansado? Faça uma oração curta e entregue o seu cansaço a Jesus."),
  EU("Salmos 119:105", "A tua palavra é lâmpada para os meus pés.", "Abra a Bíblia e leia em voz baixa um versículo que você gosta."),
  EU("Lamentações 3:22-23", "As misericórdias do Senhor se renovam a cada manhã.", "Agradeça: “Obrigado, Senhor, por um novo recomeço”."),
  EU("Salmos 34:1", "Louvarei o Senhor em todo tempo.", "Faça uma oração só de agradecimento, sem pedir nada. Só diga “obrigado”."),
  EU("Efésios 5:20", "Agradeçam sempre a Deus Pai por tudo.", "Agradeça a Jesus pela sua casa, pelo seu alimento e pela sua saúde."),
  EU("Salmos 37:4", "Agrade-se do Senhor, e Ele atenderá os desejos do seu coração.", "Conte a Jesus um sonho seu e faça uma oração curta sobre ele."),
  EU("Josué 1:9", "Seja forte e corajoso, o Senhor está com você por onde você andar.", "Diga em voz alta: “Eu sou forte, Jesus está comigo”."),
  EU("Salmos 91:11", "Ele mandará os seus anjos para guardar você.", "Peça proteção a Jesus para o seu caminho e para a sua família hoje."),
  EU("Mateus 5:44", "Orem por aqueles que os maltratam.", "Faça uma oração curta por alguém que te chateou. Jesus cuida do seu coração."),
  EU("Romanos 8:28", "Deus faz todas as coisas contribuírem para o bem de quem o ama.", "Pense numa coisa difícil que virou bênção e agradeça com uma oração curta."),
  EU("Salmos 16:11", "Na tua presença há plenitude de alegria.", "Sorria agora, mesmo sozinho, e agradeça a Jesus pela alegria que Ele coloca em você."),
  EU("Salmos 63:6", "Quando me deito, lembro de Ti e penso em Ti durante a noite.", "Antes de dormir, conte a Jesus como foi o seu dia, do começo ao fim."),
  EU("Salmos 143:8", "Faz-me ouvir de manhã a tua bondade.", "Amanhã, ao acordar, a primeira coisa: “Bom dia, Senhor”. Comece já treinando agora."),
];

// Palavras para mandar a alguém (WhatsApp), com o cartão "lembrei de você".
const PARA_MANDAR: MensagemAmor[] = [
  MANDAR("Filipenses 1:3", "Agradeço ao meu Deus toda vez que lembro de vocês.", "Lembrei de você agora e agradeci a Jesus pela sua vida. Estou te mandando um abraço apertado! 🤗"),
  MANDAR("Números 6:24", "O Senhor te abençoe e te guarde.", "Estou orando por você hoje. Que Jesus te abençoe e te guarde! 🙏"),
  MANDAR("João 3:16", "Deus amou tanto o mundo que deu o seu Filho, Jesus.", "Passando para te lembrar: Jesus te ama muito. Nunca esqueça disso! ❤️"),
  MANDAR("Salmos 23:1", "O Senhor é o meu pastor, nada me faltará.", "Que o Senhor seja o seu pastor hoje e nada te falte. Estou torcendo por você!"),
  MANDAR("Isaías 41:10", "Não tenha medo, pois Eu estou com você.", "Não tenha medo, Jesus está com você. E eu também estou aqui por você!"),
  MANDAR("Provérbios 17:17", "O amigo ama em todos os momentos.", "Que bom que você existe na minha vida! Lembrei de você agora com muito carinho. 💛"),
  MANDAR("1 Tessalonicenses 5:11", "Animem uns aos outros.", "Passando para te animar: você é capaz e Jesus está contigo. Vai com fé! 💪"),
  MANDAR("Josué 1:9", "Seja forte e corajoso, o Senhor está com você.", "Seja forte e corajoso, Jesus vai à sua frente. Estou na torcida por você!"),
  MANDAR("Filipenses 4:13", "Tudo posso naquele que me fortalece.", "Você pode todas as coisas naquele que te fortalece. Eu acredito em você!"),
  MANDAR("Salmos 121:7", "O Senhor guardará você de todo mal.", "Que Jesus guarde você e a sua família hoje. Um abraço grande! 🤗"),
  MANDAR("João 14:27", "Deixo a paz com vocês; a minha paz eu dou a vocês.", "Que a paz de Jesus esteja no seu coração hoje. Estou pensando em você!"),
  MANDAR("Mateus 11:28", "Venham a mim, todos os cansados, e eu darei descanso.", "Se estiver cansado, descanse em Jesus. E se precisar conversar, estou aqui. 🤗"),
  MANDAR("Romanos 15:13", "O Deus da esperança encha vocês de alegria e paz.", "Que Jesus te encha de alegria e de paz hoje. Lembrei de você com carinho!"),
  MANDAR("Salmos 118:24", "Este é o dia que o Senhor fez, vamos nos alegrar nele.", "Bom dia! Que hoje seja um dia abençoado para você. Jesus te ama!"),
  MANDAR("1 Coríntios 13:13", "Permanecem a fé, a esperança e o amor, e o maior deles é o amor.", "Passando para dizer: eu te amo e Jesus também. Um beijo no seu coração! 😘"),
  MANDAR("Salmos 139:14", "Eu te louvo porque fui feito de um jeito maravilhoso.", "Você é uma obra linda de Jesus. Nunca se esqueça disso! ✨"),
  MANDAR("Lucas 1:37", "Para Deus nada é impossível.", "Para Jesus nada é impossível. Confie e não desista! Estou orando por você. 🙏"),
  MANDAR("Gálatas 6:2", "Levem os fardos uns dos outros.", "Se precisar de alguém para dividir o peso, pode contar comigo. Jesus cuida de você!"),
  MANDAR("Mateus 5:16", "Brilhe a luz de vocês diante das pessoas.", "Você ilumina a vida de quem está perto. Obrigado por ser luz! 🌟"),
  MANDAR("Hebreus 3:13", "Animem uns aos outros todos os dias.", "Você é importante! Jesus tem coisas lindas preparadas para a sua vida. 💛"),
  MANDAR("Jeremias 29:11", "Eu sei os planos que tenho para vocês, planos de paz e de esperança.", "Jesus tem planos de paz e de esperança para a sua vida. Acredite! 🙏"),
  MANDAR("3 João 1:2", "Desejo que tudo vá bem com você e que você tenha saúde.", "Estou orando para que você tenha saúde e que tudo vá bem. Jesus te abençoe!"),
  MANDAR("Romanos 12:12", "Sejam alegres na esperança e perseverantes na oração.", "Não desista! Jesus está cuidando de tudo. Estou orando por você. 🙏"),
  MANDAR("1 João 4:19", "Nós amamos porque Ele nos amou primeiro.", "Jesus te amou primeiro, e eu também te amo. Lembrei de você agora, receba um abraço apertado! 🤗"),
];

// Das mensagens antigas, só ficam as que não pedem alguém por perto (cuidar do mundo, dos bichos, de si).
const SEM_GENTE = /abra[çc]|Ligue|Mande|Envie|Escreva|Vá |alguém|ninguém|família|Cumpr|pessoa|casa|beijo|Corra|Dê |Ceda|pais|irm[ãa]|amigo|colega|vizinho|idoso|professor|chefe|pastor|mãe|brig|Brinque|elogi|doar|Trate|paciente|Ajude|Diga|Faça algo|Faça hoje|Errou|todo mundo|Fale /i;
const CUIDADO: MensagemAmor[] = MENSAGENS_AMOR.filter((m) => !SEM_GENTE.test(m.tip));

function sortear(chave: string, lista: MensagemAmor[]): MensagemAmor {
  const n = lista.length;
  let fila: number[] = [];
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) || "[]");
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
  try { localStorage.setItem(chave, JSON.stringify(fila)); } catch { /* ignora */ }
  return lista[idx]!;
}

/** Sorteia sem repetir (guardado no aparelho): 50% momentos só seus, 35% palavra para mandar, 15% cuidado com o mundo. */
export function proximaMensagemAmor(): MensagemAmor {
  const r = Math.random();
  if (r < 0.5) return sortear("cmc-msg-eu", PARA_VOCE);
  if (r < 0.85) return sortear("cmc-msg-mandar", PARA_MANDAR);
  return CUIDADO.length ? sortear("cmc-msg-cuidado", CUIDADO) : sortear("cmc-msg-eu", PARA_VOCE);
}
