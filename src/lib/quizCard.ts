// Cartão em imagem para compartilhar a nota do Quiz da Sabedoria.
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
<path d="M22 66V58a38 38 0 0 1 76 0v8" stroke="#e0a94a" stroke-width="6" stroke-linecap="round"/>
<rect x="14" y="58" width="12" height="26" rx="6" fill="#8aa83a"/><rect x="94" y="58" width="12" height="26" rx="6" fill="#8aa83a"/>
<path d="M52 30c-4-5 4-8 0-13M62 30c-4-5 4-8 0-13" stroke="#e0a94a" stroke-width="3.5" stroke-linecap="round"/>
<path d="M40 40h40v18a20 20 0 0 1-40 0V40Z" fill="#f2e3c4"/><path d="M80 44h6a8 8 0 0 1 0 16h-7" stroke="#f2e3c4" stroke-width="5" stroke-linecap="round"/>
<path d="M14 82c14-5 30-3 46 6 16-9 32-11 46-6v12c-14-4-30-2-46 7-16-9-32-11-46-7V82Z" fill="#e0a94a"/>
<path d="M16 100c14-3 30 0 44 8 14-8 30-11 44-8" stroke="#8aa83a" stroke-width="3.5" stroke-linecap="round"/></svg>`;

function loadMark(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(MARK_SVG)}`;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export async function makeQuizCard(o: { name: string; points: number; correct: number; total: number }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const serif = '"Fraunces", Georgia, "Times New Roman", serif';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  try { await document.fonts?.load(`700 80px ${serif}`); } catch { /* usa a fonte reserva */ }

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#4a3120");
  bg.addColorStop(0.55, "#1d140d");
  bg.addColorStop(1, "#0d0905");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.12, 20, W * 0.85, H * 0.12, 700);
  glow.addColorStop(0, "rgba(224,169,74,.35)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const mark = await loadMark();
  ctx.textAlign = "center";
  if (mark) ctx.drawImage(mark, W / 2 - 70, 70, 140, 140);
  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 46px ${serif}`;
  ctx.fillText("Café, Música e ", W / 2 - 52, 270);
  ctx.fillStyle = "#9ab944";
  ctx.fillText("Cristo", W / 2 + ctx.measureText("Café, Música e ").width / 2 + 2, 270);

  ctx.fillStyle = "#f7efe0";
  ctx.font = `700 120px ${serif}`;
  ctx.fillText("Parabéns!", W / 2, 440);
  ctx.fillStyle = "#e6d9bf";
  ctx.font = `400 38px ${sans}`;
  const blessing = wrap(ctx, "Que o seu dia seja abençoado. Que a sua vida seja abençoada por Jesus.", 820);
  blessing.forEach((l, i) => ctx.fillText(l, W / 2, 515 + i * 54));

  // cartão da nota
  const x = 120;
  const y = 700;
  const w = W - 240;
  const h = 360;
  ctx.fillStyle = "rgba(255,255,255,.08)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 40);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 28px ${sans}`;
  ctx.fillText("QUIZ DA SABEDORIA", W / 2, y + 62);
  ctx.fillStyle = "#f7efe0";
  ctx.font = `700 150px ${serif}`;
  ctx.fillText(String(o.points), W / 2 - 40, y + 210);
  ctx.font = `600 52px ${sans}`;
  ctx.fillStyle = "#9ab944";
  ctx.fillText("pontos", W / 2 + ctx.measureText(String(o.points)).width * 0 + 215 + Math.max(0, String(o.points).length - 2) * 40, y + 210);
  ctx.fillStyle = "#e6d9bf";
  ctx.font = `500 36px ${sans}`;
  ctx.fillText(`${o.correct} de ${o.total} acertos hoje`, W / 2, y + 270);
  ctx.fillStyle = "#f7efe0";
  ctx.font = `700 40px ${sans}`;
  const nm = o.name.length > 28 ? `${o.name.slice(0, 27)}…` : o.name;
  ctx.fillText(nm, W / 2, y + 328);

  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 54px ${serif}`;
  ctx.fillText("Faça você também o quiz!", W / 2, 1150);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 40px ${sans}`;
  ctx.fillText("cafemusicaecristo.com.br", W / 2, 1220);
  ctx.fillStyle = "#b8ab94";
  ctx.font = `400 28px ${sans}`;
  ctx.fillText("Para ler, ouvir e se apaixonar por Jesus", W / 2, 1280);

  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}
