import { loadMark, wrap } from "@/lib/quizCard";

/** Cartão "Lembrei de você" para mandar no WhatsApp: mensagem de carinho + versículo + site. */
export async function makeLembreiCard(o: { msg: string; verse: string; ref: string; url: string }): Promise<Blob> {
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
  bg.addColorStop(0, "#5a3a24");
  bg.addColorStop(0.55, "#241810");
  bg.addColorStop(1, "#0f0a06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.22, 20, W * 0.5, H * 0.22, 720);
  glow.addColorStop(0, "rgba(224,169,74,.38)");
  glow.addColorStop(1, "rgba(224,169,74,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const mark = await loadMark();
  ctx.textAlign = "center";
  if (mark) ctx.drawImage(mark, W / 2 - 60, 70, 120, 120);

  ctx.fillStyle = "#e0a94a";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText("PARA VOCÊ  💛", W / 2, 250);
  ctx.fillStyle = "#f7efe0";
  ctx.font = `700 92px ${serif}`;
  ctx.fillText("Olha, lembrei", W / 2, 350);
  ctx.fillStyle = "#9ab944";
  ctx.fillText("de você!", W / 2, 450);

  // mensagem de carinho
  ctx.fillStyle = "#f2ebdd";
  ctx.font = `500 40px ${sans}`;
  let y = 540;
  for (const l of wrap(ctx, o.msg, W - 220).slice(0, 4)) { ctx.fillText(l, W / 2, y); y += 56; }

  // versículo
  const top = Math.max(y + 30, 760);
  ctx.fillStyle = "rgba(255,255,255,.08)";
  ctx.beginPath();
  ctx.roundRect(100, top, W - 200, 330, 40);
  ctx.fill();
  ctx.strokeStyle = "rgba(224,169,74,.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f7efe0";
  ctx.font = `italic 600 42px ${serif}`;
  let vy = top + 80;
  for (const l of wrap(ctx, `“${o.verse}”`, W - 300).slice(0, 5)) { ctx.fillText(l, W / 2, vy); vy += 58; }
  ctx.fillStyle = "#e0a94a";
  ctx.font = `800 30px ${sans}`;
  ctx.fillText(o.ref.toUpperCase(), W / 2, top + 300);

  // rodapé pequeno
  ctx.fillStyle = "#f2ebdd";
  ctx.font = `600 32px ${serif}`;
  ctx.fillText("☕ Café, Música e Cristo", W / 2, 1210);
  ctx.fillStyle = "#b8ab94";
  ctx.font = `400 26px ${sans}`;
  ctx.fillText("Quer saber mais? Acesse:", W / 2, 1255);
  ctx.fillStyle = "#9ab944";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText(o.url.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 1298);

  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível criar a imagem."))), "image/png"));
}
