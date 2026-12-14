/** Texto que acompanha a música quando alguém compartilha (a mensagem final ganha o link embaixo). */
export function songShareText(title: string): string {
  return (
    `🎧 "${title}"\n\n` +
    "Espero que esta música toque o seu coração, alegre o seu dia ou mude a sua direção. " +
    "E não esqueça: Jesus ama você. 🤍\n\n" +
    "☕ Café, Música e Cristo\n\n" +
    "Ouça aqui:"
  );
}

/** Texto que acompanha o versículo do dia (o link vai embaixo). */
export function verseShareText(): string {
  return (
    "Espero que este versículo toque o seu coração, alegre o seu dia ou mude a sua direção. " +
    "E não esqueça: Jesus ama você. 🤍\n\n" +
    "☕ Café, Música e Cristo\n\n" +
    "Leia o estudo aqui:"
  );
}

/** Texto que acompanha a frase (o link do site vai embaixo). */
export function phraseShareText(): string {
  return (
    "Espero que esta frase toque o seu coração, alegre o seu dia ou mude a sua direção. " +
    "E não esqueça: Jesus ama você. 🤍\n\n" +
    "☕ Café, Música e Cristo\n\n" +
    "Músicas, Bíblia online, versículos e muito mais aqui:"
  );
}

/** Texto que acompanha o devocional do dia (o link vai embaixo). */
export function devotionalShareText(): string {
  return (
    "Faça comigo o devocional de hoje: estude a Palavra e responda o quiz no final. " +
    "Espero que toque o seu coração, alegre o seu dia ou mude a sua direção. " +
    "E não esqueça: Jesus ama você. 🤍\n\n" +
    "☕ Café, Música e Cristo\n\n" +
    "Faça o devocional aqui:"
  );
}
