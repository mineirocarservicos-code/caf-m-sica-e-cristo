import { db } from "@/lib/db";

export type QuizAnswer = { q: number; choice: number | null; correct: boolean; answer: number; explain: string; points: number };
export type QuizState = {
  available: boolean;
  day?: string;
  read?: boolean;
  answers?: QuizAnswer[];
  bonus?: boolean;
  points?: number;
  done?: boolean;
  /** Só ao começar: as perguntas sorteadas e quais são. */
  questions?: { q: string; o: string[] }[];
  picks?: [number, number][];
  /** Só ao terminar: o gabarito comentado. */
  review?: QuizAnswer[];
};

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await db().auth.getSession();
  return { authorization: `Bearer ${data.session?.access_token ?? ""}`, "content-type": "application/json" };
}

export async function quizState(): Promise<QuizState> {
  const res = await fetch("/api/devocional-quiz", { headers: await authHeaders() });
  const j = (await res.json().catch(() => ({}))) as QuizState & { error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível carregar o quiz.");
  return j;
}

export async function quizPost(body: { action: "read" } | { action: "start" } | { action: "submit"; picks: [number, number][] }): Promise<QuizState> {
  const res = await fetch("/api/devocional-quiz", { method: "POST", headers: await authHeaders(), body: JSON.stringify(body) });
  const j = (await res.json().catch(() => ({}))) as QuizState & { error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível enviar.");
  return j;
}

export type CheckResult = { ok: boolean; choice: number; correct: boolean; answer: number; explain: string };
export async function quizCheck(pick: [number, number], choice: number): Promise<CheckResult> {
  const res = await fetch("/api/devocional-quiz", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ action: "check", pick, choice }) });
  const j = (await res.json().catch(() => ({}))) as CheckResult & { error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível conferir.");
  return j;
}

// ---- Quizzes rápidos por tema ----
export type FreeRound = { picks: number[]; questions: { q: string; o: string[] }[]; used: number; cap: number };
export type FreeResult = { correct: number; total: number; points: number; used: number; cap: number; capped: boolean };
async function freePost<T>(body: unknown): Promise<T> {
  const res = await fetch("/api/quiz-livre", { method: "POST", headers: await authHeaders(), body: JSON.stringify(body) });
  const j = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error((j as { error?: string }).error ?? "Não foi possível continuar.");
  return j;
}
export const freeStart = (theme: string) => freePost<FreeRound>({ action: "start", theme });
export const freeCheck = (theme: string, pick: number, choice: number) => freePost<CheckResult>({ action: "check", theme, pick, choice });
export const freeSubmit = (theme: string, picks: number[], choices: number[]) => freePost<FreeResult>({ action: "submit", theme, picks, choices });
export async function freeUsage(): Promise<{ used: number; cap: number; perQuiz: number }> {
  const res = await fetch("/api/quiz-livre", { headers: await authHeaders() });
  const j = (await res.json().catch(() => ({}))) as { used: number; cap: number; perQuiz: number; error?: string };
  if (!res.ok) throw new Error(j.error ?? "erro");
  return j;
}

export type RankRow = { pos: number; name: string; photo: string | null; city: string | null; points: number; days: number; me: boolean };
export type Ranking = { period: "week" | "all"; total: number; list: RankRow[]; me: RankRow | null };

export async function loadRanking(period: "week" | "all", board: "devocional" | "jogo" = "devocional"): Promise<Ranking> {
  const h = await authHeaders();
  const res = await fetch(`/api/sabedoria?period=${period}&board=${board}`, { headers: h });
  const j = (await res.json().catch(() => ({}))) as Ranking & { error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível carregar o ranking.");
  return j;
}

const RIGHT = [
  "Glória, glória a Jesus! Parabéns, acertou! 🙌",
  "Jesus te ama! Acertou! 💛",
  "Amém! Mandou muito bem, parabéns! 🔥",
  "Acertou! Jesus mandou falar que está orgulhoso de você 🤍",
  "Aleluia! Acertou em cheio, parabéns! 🎉",
  "Que o Senhor continue te ensinando! Acertou! 🙏",
];
const WRONG = [
  "Quase! Mas Jesus te ama do mesmo jeito 🤍",
  "Não foi dessa vez, mas Jesus nunca desiste de você 💛",
  "Calma, a gente aprende junto. Jesus mandou falar que te ama!",
  "Errar faz parte de aprender. Segue firme, ele está contigo 🙏",
];
export const rightMsg = (i: number) => RIGHT[i % RIGHT.length]!;
export const wrongMsg = (i: number) => WRONG[i % WRONG.length]!;

export function finalMsg(correct: number, total: number): { title: string; text: string; emoji: string; head: string; festa: boolean } {
  // a mensagem acompanha a nota: só dá parabéns quando foi bem
  const pct = total > 0 ? correct / total : 0;
  if (correct === total && total > 0) return { head: "Parabéns!", emoji: "🏆", festa: true, title: "Gabaritou! 🎉", text: "Jesus mandou falar que te ama!! Você acertou tudo e ganhou o bônus. Glória a Deus!" };
  if (pct >= 0.7) return { head: "Muito bem!", emoji: "🙌", festa: true, title: `Você acertou ${correct} de ${total} 🙌`, text: "Você foi bem e aprendeu mais da Palavra hoje. Amanhã tem mais, e Jesus mandou falar que te ama!" };
  if (pct >= 0.4) return { head: "Dá para melhorar", emoji: "💪", festa: false, title: `Você acertou ${correct} de ${total}`, text: "Foi razoável, mas dá para ir melhor. Leia de novo os textos de hoje com calma e tente outra vez. Cada dia na Palavra é um passo." };
  if (correct >= 1) return { head: "Não foi dessa vez", emoji: "📖", festa: false, title: `Você acertou só ${correct} de ${total}`, text: "A nota ficou baixa hoje. Que tal separar um tempinho para ler esses textos da Bíblia e tentar de novo? Jesus te ama e continua contigo." };
  return { head: "Não foi dessa vez", emoji: "📖", festa: false, title: `Você não acertou nenhuma`, text: "Hoje não deu, mas não desanime. Leia os versículos com calma e volte amanhã. O importante é ficar um tempo com Deus, e Ele te ama do jeitinho que você é!" };
}
