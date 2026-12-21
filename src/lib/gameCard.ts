// Cartão em imagem do fim de qualquer jogo: pontuação grande e convite para jogar.
export type GameCardOpts = {
  game: string; // ex.: "ESTRADA DE JERICÓ"
  emoji: string;
  headline: string; // ex.: "MINHA PONTUAÇÃO"
  big: string; // ex.: "1.250"
  unit?: string; // ex.: "pontos"
  lines?: { name: string; value: string }[];
  note?: string;
  url: string;
};

const COLORS = ["#e0a94a", "#8fb03e", "#e0704a", "#4aa3d6", "#b985e0", "#e0679a"];

export async function makeGameCard(o: GameCardOpts): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const serif = '"Fraunces", Georgia, "Times New Roman", serif';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  try { await document.fonts?.load(`700 80px ${serif}`); } catch { /* fonte reserva */ }

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#4a3120");
  bg.addColorStop(0.55, "#1d140d");
  bg.addColorStop(1, "#0d0905");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 520, 20, W / 2, 520, 700);
  glow.addColorStop(0, "rgba(224,169,74,.38)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("CAFÉ, MÚSICA E CRISTO · JOGOS", W / 2, 90);
  ctx.fillStyle = "#f2ebdd";
  ctx.font = `700 54px ${serif}`;
  ctx.fillText(o.game, W / 2, 175);

  ctx.font = "170px serif";
  ctx.fillText(o.emoji, W / 2, 390);

  ctx.fillStyle = "#b8ab94";
  ctx.font = `700 32px ${sans}`;
  ctx.fillText(o.headline, W / 2, 470);
  ctx.fillStyle = "#f7efe0";
  let size = 230;
  ctx.font = `800 ${size}px ${serif}`;
  while (ctx.measureText(o.big).width > W - 160 && size > 80) {
    size -= 10;
    ctx.font = `800 ${size}px ${serif}`;
  }
  ctx.fillText(o.big, W / 2, 470 + 40 + size * 0.8);
  let y = 470 + 40 + size * 0.8 + 50;
  if (o.unit) {
    ctx.fillStyle = "#e0a94a";
    ctx.font = `700 44px ${sans}`;
    ctx.fillText(o.unit.toUpperCase(), W / 2, y);
    y += 40;
  }
  if (o.note) {
    ctx.fillStyle = "#e6d9bf";
    ctx.font = `500 34px ${sans}`;
    ctx.fillText(o.note, W / 2, y + 30);
    y += 60;
  }
  (o.lines ?? []).slice(0, 4).forEach((l, i) => {
    const yy = Math.max(y + 10, 800) + i * 84;
    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.beginPath();
    ctx.roundRect(140, yy, W - 280, 68, 34);
    ctx.fill();
    ctx.fillStyle = COLORS[i % COLORS.length]!;
    ctx.beginPath();
    ctx.arc(188, yy + 34, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f7efe0";
    ctx.font = `700 34px ${sans}`;
    ctx.fillText(l.name.length > 16 ? `${l.name.slice(0, 15)}…` : l.name, 224, yy + 46);
    ctx.textAlign = "right";
    ctx.fillStyle = COLORS[i % COLORS.length]!;
    ctx.fillText(l.value, W - 175, yy + 46);
    ctx.textAlign = "center";
  });

  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 52px ${serif}`;
  ctx.fillText("Será que você me vence?", W / 2, 1100);
  ctx.fillStyle = "#7d9a32";
  ctx.beginPath();
  ctx.roundRect(150, 1135, W - 300, 96, 48);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = `800 40px ${sans}`;
  ctx.fillText("Jogue também, é grátis  →", W / 2, 1197);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 36px ${sans}`;
  ctx.fillText(o.url.replace(/^https?:\/\//, "").replace(/\/.*$/, ""), W / 2, 1275);

  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}

/** Cartão "Eu te desafio!": convite para fazer o devocional e o quiz. */
export async function makeChallengeCard(o: { kind: "devocional" | "quiz"; url: string; score?: string }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const serif = '"Fraunces", Georgia, "Times New Roman", serif';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  try { await document.fonts?.load(`700 80px ${serif}`); } catch { /* fonte reserva */ }
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#2f4a1c");
  bg.addColorStop(0.5, "#1d140d");
  bg.addColorStop(1, "#0d0905");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 420, 20, W / 2, 420, 640);
  glow.addColorStop(0, "rgba(224,169,74,.4)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("CAFÉ, MÚSICA E CRISTO", W / 2, 90);
  ctx.font = "170px serif";
  ctx.fillText("🎯", W / 2, 290);
  ctx.fillStyle = "#f7efe0";
  ctx.font = `800 120px ${serif}`;
  ctx.fillText("EU TE", W / 2, 440);
  ctx.fillStyle = "#e0a94a";
  ctx.font = `800 150px ${serif}`;
  ctx.fillText("DESAFIO!", W / 2, 580);
  if (o.score) {
    ctx.fillStyle = "#e6d9bf";
    ctx.font = `600 38px ${sans}`;
    ctx.fillText(`Eu fiz ${o.score}. Será que você me vence?`, W / 2, 650);
  }
  const steps = o.kind === "devocional"
    ? ["1  Leia o devocional de hoje", "2  Responda o quiz de 10 perguntas", "3  Veja se você acerta mais que eu"]
    : ["1  Escolha um tema da Bíblia", "2  Responda o quiz de 5 perguntas", "3  Veja se você acerta mais que eu"];
  steps.forEach((t, i) => {
    const y = 700 + i * 100;
    ctx.fillStyle = "rgba(255,255,255,.09)";
    ctx.beginPath();
    ctx.roundRect(110, y, W - 220, 78, 39);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f7efe0";
    ctx.font = `700 38px ${sans}`;
    ctx.fillText(t, 150, y + 52);
    ctx.textAlign = "center";
  });
  ctx.fillStyle = "#7d9a32";
  ctx.beginPath();
  ctx.roundRect(150, 1100, W - 300, 100, 50);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = `800 42px ${sans}`;
  ctx.fillText("Aceitar o desafio, é grátis  →", W / 2, 1165);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 36px ${sans}`;
  ctx.fillText(o.url.replace(/^https?:\/\//, "").replace(/\/.*$/, ""), W / 2, 1275);
  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}

/** Cartão do devocional do dia: chama a pessoa para estudar a Palavra e fazer o quiz. */
export async function makeDevotionalCard(o: { title: string; verse: string; reference: string; dateLabel: string; url: string }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const serif = '"Fraunces", Georgia, "Times New Roman", serif';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  try { await document.fonts?.load(`700 80px ${serif}`); } catch { /* fonte reserva */ }
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#4a3120");
  bg.addColorStop(0.55, "#1d140d");
  bg.addColorStop(1, "#0d0905");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 380, 20, W / 2, 380, 700);
  glow.addColorStop(0, "rgba(224,169,74,.35)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const wrap = (text: string, font: string, max: number, maxLines: number) => {
    ctx.font = font;
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(t).width > max && cur) {
        lines.push(cur);
        cur = w;
      } else cur = t;
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      const cut = lines.slice(0, maxLines);
      cut[maxLines - 1] = `${cut[maxLines - 1]!.replace(/[ ,.;:]+$/, "")}…`;
      return cut;
    }
    return lines;
  };

  ctx.textAlign = "center";
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("CAFÉ, MÚSICA E CRISTO", W / 2, 88);
  ctx.font = "120px serif";
  ctx.fillText("☕", W / 2, 230);
  ctx.fillStyle = "#e0a94a";
  ctx.font = `800 36px ${sans}`;
  ctx.fillText("HORA DO ESTUDO · DEVOCIONAL DO DIA", W / 2, 305);
  ctx.fillStyle = "#b8ab94";
  ctx.font = `600 30px ${sans}`;
  ctx.fillText(o.dateLabel, W / 2, 352);

  let y = 440;
  ctx.fillStyle = "#f7efe0";
  const tl = wrap(o.title, `800 76px ${serif}`, W - 160, 3);
  ctx.font = `800 76px ${serif}`;
  tl.forEach((l) => {
    ctx.fillText(l, W / 2, y);
    y += 88;
  });
  y += 20;
  ctx.fillStyle = "rgba(255,255,255,.07)";
  const vl = wrap(`“${o.verse}”`, `italic 500 38px ${serif}`, W - 280, 5);
  const boxH = vl.length * 54 + 100;
  ctx.beginPath();
  ctx.roundRect(100, y, W - 200, boxH, 36);
  ctx.fill();
  ctx.fillStyle = "#e6d9bf";
  ctx.font = `italic 500 38px ${serif}`;
  vl.forEach((l, i) => ctx.fillText(l, W / 2, y + 62 + i * 54));
  ctx.fillStyle = "#e0a94a";
  ctx.font = `800 34px ${sans}`;
  ctx.fillText(o.reference, W / 2, y + 62 + vl.length * 54 + 14);

  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 44px ${serif}`;
  ctx.fillText("Estude a Palavra e faça o quiz no final", W / 2, 1090);
  ctx.fillStyle = "#7d9a32";
  ctx.beginPath();
  ctx.roundRect(130, 1125, W - 260, 100, 50);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = `800 40px ${sans}`;
  ctx.fillText("Fazer o devocional, é grátis  →", W / 2, 1190);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 36px ${sans}`;
  ctx.fillText(o.url.replace(/^https?:\/\//, "").replace(/\/.*$/, ""), W / 2, 1285);
  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}

/** Cartão de convite para fazer um jejum junto (com o link e, se der, o QR Code). */
export async function makeJejumConviteCard(o: { url: string; proposito: string }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const serif = '"Fraunces", Georgia, "Times New Roman", serif';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  try { await document.fonts?.load(`700 80px ${serif}`); } catch { /* fonte reserva */ }
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#4a3022");
  bg.addColorStop(1, "#1d130c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("CAFÉ, MÚSICA E CRISTO", W / 2, 90);
  ctx.font = "150px serif";
  ctx.fillText("☕", W / 2, 260);
  ctx.fillStyle = "#f7efe0";
  ctx.font = `800 96px ${serif}`;
  ctx.fillText("Faça um jejum", W / 2, 400);
  ctx.fillStyle = "#e0a94a";
  ctx.font = `800 110px ${serif}`;
  ctx.fillText("comigo", W / 2, 520);
  const prop = o.proposito.trim();
  if (prop) {
    ctx.fillStyle = "#e6d9bf";
    ctx.font = `600 40px ${sans}`;
    ctx.fillText(`Propósito: ${prop.slice(0, 40)}`, W / 2, 600);
  }
  ctx.fillStyle = "#f7efe0";
  ctx.font = `600 36px ${sans}`;
  ctx.fillText("7 dias de leitura, oração e entrega", W / 2, 680);
  ctx.fillText("com o livro Café, Jejum e Oração", W / 2, 730);
  // QR Code (serviço gratuito); se não carregar, o cartão segue só com o link
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("qr"));
      img.src = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=0&format=png&data=${encodeURIComponent(o.url)}`;
      setTimeout(() => reject(new Error("qr")), 4000);
    });
    ctx.fillStyle = "#f7efe0";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 150, 790, 300, 300, 24);
    ctx.fill();
    ctx.drawImage(img, W / 2 - 130, 810, 260, 260);
  } catch { /* sem QR */ }
  ctx.fillStyle = "#7d9a32";
  ctx.beginPath();
  ctx.roundRect(150, 1130, W - 300, 90, 45);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = `800 40px ${sans}`;
  ctx.fillText("Aponte a câmera ou abra o link  →", W / 2, 1190);
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText(o.url.replace(/^https?:\/\//, "").slice(0, 52), W / 2, 1275);
  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}
