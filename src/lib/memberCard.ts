// Credencial de membro do time Café, Música e Cristo (PNG 1080 × 1920, formato Status/Stories).
import { COLORS, fontsReady, loadImage, wrap } from "./verseImage";

export type MemberCardData = {
  name: string;
  photo: string | null;
  since: string | null; // ISO
  interests: string[];
  place: string;
  birthday: string;
  musicStyle: string;
  bookStyle: string;
  readingNow: string;
  booksRead: string;
  host: string;
  /** Pro com convite livre: o card oferece 30 dias de Pro grátis */
  invite?: boolean;
};

const CUP_STEAM = "M58 8c-6 8 6 12 0 22M70 4c-7 10 7 14 0 26M46 14c-4 6 4 9 0 16";
const CUP_BODY = "M18 46h76c0 28-14 52-38 52S18 74 18 46Z";
const CUP_HANDLE = "M92 56c14-4 22 4 18 14-4 10-16 12-24 8";

function drawCup(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.stroke(new Path2D(CUP_STEAM));
  ctx.lineWidth = 4;
  ctx.fillStyle = COLORS.cream;
  const body = new Path2D(CUP_BODY);
  ctx.fill(body);
  ctx.stroke(body);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(56, 46, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke(new Path2D(CUP_HANDLE));
  ctx.restore();
}

function sinceLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const m = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });
  return `Membro desde ${m}`;
}

export async function renderMemberCard(d: MemberCardData): Promise<Blob> {
  await fontsReady();
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não consegui criar a imagem.");

  // fundo
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, COLORS.bg2);
  bg.addColorStop(1, COLORS.bg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 560, 40, W / 2, 560, 620);
  glow.addColorStop(0, "rgba(227,168,92,0.28)");
  glow.addColorStop(1, "rgba(227,168,92,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // moldura do crachá
  ctx.strokeStyle = "rgba(227,168,92,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(48, 48, W - 96, H - 96, 56);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // logo: xícara + nome
  drawCup(ctx, W / 2 - 66, 96, 1.1, COLORS.brand);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "400 76px 'Gochi Hand', cursive";
  ctx.fillText("Café, Música e Cristo", W / 2, 268);
  ctx.fillStyle = COLORS.brand;
  ctx.font = "800 30px Inter, sans-serif";
  ctx.fillText("M E M B R O   D O   T I M E", W / 2, 322);

  // foto grande e redonda
  const cx = W / 2;
  const cy = 620;
  const r = 230;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.brand;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#3a2414";
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const img = d.photo ? await loadImage(d.photo) : null;
  if (img) {
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = COLORS.brand;
    ctx.font = "800 250px Inter, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText((d.name.trim().charAt(0) || "☕").toUpperCase(), cx, cy + 10);
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  // nome
  ctx.fillStyle = COLORS.cream;
  let size = 104;
  const name = d.name.trim() || "Membro";
  ctx.font = `800 ${size}px Inter, sans-serif`;
  while (ctx.measureText(name).width > W - 200 && size > 48) {
    size -= 4;
    ctx.font = `800 ${size}px Inter, sans-serif`;
  }
  ctx.fillText(name, W / 2, 970);
  const since = sinceLabel(d.since);
  const meta = [d.place, d.birthday ? `Aniversário ${d.birthday}` : ""].filter(Boolean).join("  ·  ");
  ctx.fillStyle = COLORS.muted;
  ctx.font = "500 32px Inter, sans-serif";
  if (since) ctx.fillText(since, W / 2, meta ? 1012 : 1022);
  if (meta) ctx.fillText(meta, W / 2, 1056);

  // divisor
  ctx.strokeStyle = "rgba(244,240,232,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 1092);
  ctx.lineTo(W - 140, 1092);
  ctx.stroke();

  // gostos
  const rows: [string, string][] = [
    ["MÚSICA QUE EU AMO", d.musicStyle],
    ["LIVROS QUE EU AMO", d.bookStyle],
    ["LENDO AGORA", d.readingNow],
    ["JÁ LI", d.booksRead],
  ];
  let y = 1154;
  ctx.textAlign = "left";
  for (const [label, value] of rows) {
    if (!value.trim()) continue;
    ctx.fillStyle = COLORS.brand;
    ctx.font = "800 26px Inter, sans-serif";
    ctx.fillText(label.split("").join(" "), 120, y);
    ctx.fillStyle = COLORS.cream;
    ctx.font = "600 40px Inter, sans-serif";
    const lines = wrap(ctx, value.trim(), W - 240).slice(0, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, 120, y + 50 + i * 50));
    y += 50 + lines.length * 50 + 34;
    if (y > 1640) break;
  }

  // cartãozinho de convite à fé
  if (y < 1620) {
    ctx.fillStyle = "rgba(227,168,92,0.16)";
    ctx.strokeStyle = "rgba(227,168,92,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(120, y - 14, W - 240, 92, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.cream;
    ctx.textAlign = "center";
    ctx.font = "700 36px Inter, sans-serif";
    ctx.fillText("Ler, ouvir e se apaixonar por Jesus", W / 2, y + 44);
    ctx.textAlign = "left";
    y += 126;
  }

  // interesses
  if (d.interests.length && y < 1690) {
    ctx.font = "700 30px Inter, sans-serif";
    let x = 120;
    for (const it of d.interests) {
      const w = ctx.measureText(it).width + 56;
      if (x + w > W - 120) break;
      ctx.fillStyle = "rgba(227,168,92,0.2)";
      ctx.beginPath();
      ctx.roundRect(x, y - 24, w, 60, 30);
      ctx.fill();
      ctx.fillStyle = COLORS.brand;
      ctx.fillText(it, x + 28, y + 16);
      x += w + 16;
    }
  }

  // rodapé
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 44px Inter, sans-serif";
  ctx.fillText(d.invite ? "Ganhe 30 dias de Pro grátis comigo ☕" : "Faça parte do time você também ☕", W / 2, 1768);
  ctx.fillStyle = COLORS.muted;
  ctx.font = "600 30px Inter, sans-serif";
  ctx.fillText(d.host, W / 2, 1822);

  return await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao gerar a imagem"))), "image/png"),
  );
}
