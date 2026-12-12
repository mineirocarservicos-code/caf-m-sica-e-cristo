// Cartão em imagem do fim do jogo da memória: ganhador, jogadores e convite.
const COLORS = ["#e0a94a", "#8fb03e", "#e0704a", "#4aa3d6"];

export async function makeMemoryCard(o: { theme: string; emoji: string; players: { name: string; pairs: number }[]; winners: string[] }): Promise<Blob> {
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
  const glow = ctx.createRadialGradient(W / 2, 330, 20, W / 2, 330, 650);
  glow.addColorStop(0, "rgba(224,169,74,.35)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("CAFÉ, MÚSICA E CRISTO · JOGO DA MEMÓRIA", W / 2, 90);
  ctx.fillStyle = "#e6d9bf";
  ctx.font = `500 34px ${sans}`;
  ctx.fillText(`${o.emoji}  ${o.theme}`, W / 2, 150);

  ctx.font = "150px serif";
  ctx.fillText("🏆", W / 2, 330);
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 34px ${sans}`;
  ctx.fillText(o.winners.length > 1 ? "EMPATE ENTRE" : "O GANHADOR É", W / 2, 400);
  ctx.fillStyle = "#f7efe0";
  const wname = o.winners.join(" e ");
  let size = 120;
  ctx.font = `700 ${size}px ${serif}`;
  while (ctx.measureText(wname).width > W - 140 && size > 44) {
    size -= 6;
    ctx.font = `700 ${size}px ${serif}`;
  }
  ctx.fillText(wname, W / 2, 400 + 30 + size * 0.85);

  // jogadores
  const top = 640;
  const rowH = 92;
  ctx.font = `700 30px ${sans}`;
  ctx.fillStyle = "#b8ab94";
  ctx.fillText("PARTICIPANTES", W / 2, top - 30);
  o.players.forEach((p, i) => {
    const y = top + i * rowH;
    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.beginPath();
    ctx.roundRect(140, y, W - 280, 76, 38);
    ctx.fill();
    ctx.fillStyle = COLORS[i % 4]!;
    ctx.beginPath();
    ctx.arc(190, y + 38, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f7efe0";
    ctx.font = `700 36px ${sans}`;
    const nm = p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name;
    ctx.fillText(nm, 230, y + 50);
    ctx.textAlign = "right";
    ctx.fillStyle = COLORS[i % 4]!;
    ctx.fillText(`${p.pairs} ${p.pairs === 1 ? "par" : "pares"}`, W - 175, y + 50);
    ctx.textAlign = "center";
  });

  // convite
  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 52px ${serif}`;
  ctx.fillText("Vem jogar com a gente!", W / 2, 1100);
  ctx.fillStyle = "#7d9a32";
  ctx.beginPath();
  ctx.roundRect(150, 1135, W - 300, 96, 48);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = `800 40px ${sans}`;
  ctx.fillText("Jogue também, é grátis  →", W / 2, 1197);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 36px ${sans}`;
  ctx.fillText("cafemusicaecristo.com.br", W / 2, 1275);

  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}
