// Mensagem do fim das corridas (Estrada de Jericó e Caça aos Tesouros) de acordo com até onde a pessoa chegou.
// Só dá parabéns quando foi bem; quando foi mal, fala a verdade com carinho e anima a tentar de novo.
export type Desempenho = { emoji: string; titulo: string; texto: string; festa: boolean };

export function desempenhoCorrida(fase: number): Desempenho {
  if (fase <= 1)
    return { emoji: "😕", titulo: "Não foi dessa vez", texto: "Você não passou da primeira fase. Respira, presta atenção nos obstáculos e tenta de novo. Quem cai e levanta, vai longe!", festa: false };
  if (fase <= 3)
    return { emoji: "💪", titulo: "Dá para ir mais longe", texto: `Você chegou na fase ${fase}. Foi um começo, mas dá para melhorar. Mais uma tentativa?`, festa: false };
  if (fase <= 6)
    return { emoji: "🙌", titulo: "Muito bem!", texto: `Você chegou na fase ${fase}. Boa corrida! Agora tente bater o seu recorde.`, festa: true };
  return { emoji: "🏆", titulo: "Parabéns, que corrida!", texto: `Você chegou na fase ${fase}. Mandou muito bem! Glória a Jesus!`, festa: true };
}
