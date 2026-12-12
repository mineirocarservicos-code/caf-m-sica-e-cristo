import type { Verse } from "@/lib/bible";

// Quiz gerado a partir de uma passagem bíblica, direto no aparelho (sem servidor).
// Cada vez que gera, sorteia outros versículos e outras palavras: sempre um quiz diferente.
export type PassageQ = { q: string; o: string[]; a: number; e: string };

const STOP = new Set(["porque", "quando", "entre", "sobre", "também", "estava", "disse", "então", "todos", "todas", "tinha", "foram", "serão", "assim", "aquele", "aquela", "ainda", "contra", "depois", "dele", "dela", "deles", "mesmo", "pois", "pelo", "pela", "para", "como", "esse", "essa", "este", "esta", "isso", "isto", "seus", "suas", "onde", "qual", "quem", "nele", "nela", "muito", "outro", "outra", "cada", "sendo", "será", "está", "estão", "havia", "fazer", "farei", "disse-lhe", "senhor", "deus"]);
const FILLER = ["amor", "fé", "paz", "vida", "luz", "graça", "caminho", "verdade", "coração", "espírito", "povo", "terra", "mundo", "céu", "reino", "palavra", "alegria", "esperança", "força", "justiça", "misericórdia", "salvação", "glória", "nome", "casa", "mão", "alma", "filhos", "pai", "mãe"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
const clean = (w: string) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
const low = (w: string) => w.toLowerCase();

function snippet(t: string, max = 150): string {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

function place(correct: string, wrong: string[]): { o: string[]; a: number } {
  const o = shuffle([correct, ...wrong.slice(0, 3)]);
  return { o, a: o.indexOf(correct) };
}

export function generatePassageQuiz(verses: Verse[], refLabel: string, total = 5): PassageQ[] {
  const usable = verses.filter((v) => v.text.split(/\s+/).length >= 5);
  if (usable.length === 0) return [];
  const pool = shuffle(
    Array.from(new Set(verses.flatMap((v) => v.text.split(/\s+/).map(clean).filter((w) => w.length >= 5 && !STOP.has(low(w)))).map(low))),
  );
  const out: PassageQ[] = [];
  const usedVerse = new Set<number>();
  const order = shuffle(usable);
  const wantRef = verses.length >= 4;

  for (const v of order) {
    if (out.length >= total) break;
    // Nas passagens maiores, intercala perguntas "em qual versículo?".
    if (wantRef && out.length % 2 === 1) {
      const others = shuffle(verses.filter((x) => x.number !== v.number)).map((x) => `Versículo ${x.number}`);
      if (others.length >= 3) {
        const { o, a } = place(`Versículo ${v.number}`, others);
        out.push({ q: `Em qual versículo de ${refLabel} está escrito: “${snippet(v.text)}”?`, o, a, e: `Está no versículo ${v.number}: “${snippet(v.text, 220)}”` });
        usedVerse.add(v.number);
        continue;
      }
    }
    const words = shuffle(v.text.split(/\s+/).map(clean).filter((w) => w.length >= 5 && !STOP.has(low(w))));
    const target = words[0];
    if (!target) continue;
    const wrong = shuffle(pool.filter((w) => w !== low(target) && Math.abs(w.length - target.length) <= 3)).slice(0, 3);
    for (const f of shuffle(FILLER)) {
      if (wrong.length >= 3) break;
      if (f !== low(target) && !wrong.includes(f)) wrong.push(f);
    }
    const shown = low(target);
    const blanked = v.text.replace(new RegExp(`(^|[^\\p{L}])${target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu"), "$1_____");
    const { o, a } = place(shown, wrong.map(low));
    out.push({ q: `Complete o versículo (${refLabel.split(":")[0]}:${v.number}): “${blanked}”`, o, a, e: `O texto diz: “${snippet(v.text, 220)}”` });
    usedVerse.add(v.number);
  }
  return out.slice(0, total);
}
