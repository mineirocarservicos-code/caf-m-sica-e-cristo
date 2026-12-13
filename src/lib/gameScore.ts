import { db } from "@/lib/db";
import type { Ranking } from "@/lib/wisdom";

export type GameId = "carrinho" | "aventura" | "memoria" | "mimica";
export const GAME_INFO: Record<GameId, { title: string; emoji: string; path: "/jogo-carrinho" | "/jogo-aventura" | "/jogo-memoria" | "/jogo-mimica"; unit: string }> = {
  carrinho: { title: "Estrada de Jericó", emoji: "🚙", path: "/jogo-carrinho", unit: "pontos" },
  aventura: { title: "Caça aos Tesouros", emoji: "🏃", path: "/jogo-aventura", unit: "pontos" },
  memoria: { title: "Jogo da memória", emoji: "🃏", path: "/jogo-memoria", unit: "pontos" },
  mimica: { title: "Mímica Bíblica", emoji: "🎭", path: "/jogo-mimica", unit: "pontos" },
};

async function headers(): Promise<Record<string, string>> {
  const { data } = await db().auth.getSession();
  return { authorization: `Bearer ${data.session?.access_token ?? ""}`, "content-type": "application/json" };
}

/** Envia os pontos de uma partida para o ranking (só vale com cadastro). */
export async function submitGameScore(game: GameId, points: number): Promise<{ saved: number; today: number; capped?: boolean }> {
  const res = await fetch("/api/jogos-rank", { method: "POST", headers: await headers(), body: JSON.stringify({ game, points }) });
  const j = (await res.json().catch(() => ({}))) as { saved: number; today: number; capped?: boolean; error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível salvar os pontos.");
  return j;
}

export async function loadGameRanking(game: GameId, period: "week" | "all"): Promise<Ranking> {
  const res = await fetch(`/api/jogos-rank?game=${game}&period=${period}`, { headers: await headers() });
  const j = (await res.json().catch(() => ({}))) as Ranking & { error?: string };
  if (!res.ok) throw new Error(j.error ?? "Não foi possível carregar o ranking.");
  return j;
}
