import { Link } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Portal } from "@/components/Portal";
import { ShareButton, type SharePayload } from "@/components/site/ShareSheet";
import { useAuth } from "@/lib/authContext";
import { makeGameCard } from "@/lib/gameCard";
import { GAME_INFO, submitGameScore, type GameId } from "@/lib/gameScore";

const NUDGE_KEY = "cmc-jogos-partidas";

/** Aviso de cadastro: aparece de vez em quando para quem joga sem conta. */
function SignupPopup({ onClose }: { onClose: () => void }) {
  const { openAuth } = useAuth();
  return (
    <Portal>
      <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-5" onClick={onClose}>
        <div className="pop-in w-full max-w-sm rounded-[2rem] bg-[var(--surface)] p-6 text-center shadow-2xl ring-1 ring-white/15" onClick={(e) => e.stopPropagation()}>
          <p className="text-5xl">🏆</p>
          <h2 className="mt-2 text-xl font-black">Entre para o ranking!</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">Faça o seu cadastro, <b>é grátis e grátis para sempre</b>. Só quem tem cadastro aparece no ranking e guarda os pontos.</p>
          <button type="button" onClick={() => { onClose(); openAuth("generic", "signup"); }} className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[var(--brand)] font-extrabold text-[var(--brand-ink)]">Cadastrar grátis</button>
          <button type="button" onClick={onClose} className="mt-2 w-full py-2 text-sm font-bold text-[var(--text-muted)]">Agora não</button>
        </div>
      </div>
    </Portal>
  );
}

/**
 * Fim de partida de qualquer jogo: cartão com a pontuação, compartilhar, ranking
 * e convite para se cadastrar (os pontos só entram no ranking para quem tem conta).
 */
export function GameResult({
  game,
  points,
  big,
  headline = "MINHA PONTUAÇÃO",
  lines,
  note,
  shareText,
  getImage,
  rankPoints,
}: {
  game: GameId;
  /** Pontos que valem para o ranking (0 não envia). */
  points: number;
  big: string;
  headline?: string;
  lines?: { name: string; value: string }[];
  note?: string;
  shareText: string;
  getImage?: () => Promise<Blob>;
  rankPoints?: number;
}) {
  const info = GAME_INFO[game];
  const { session } = useAuth();
  const logged = !!session;
  const sent = useRef(false);
  const [state, setState] = useState<"idle" | "saving" | "ok" | "capped" | "err">("idle");
  const [popup, setPopup] = useState(false);
  const toSend = rankPoints ?? points;

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (!logged) {
      let n = 0;
      try { n = Number(localStorage.getItem(NUDGE_KEY) ?? "0") + 1; localStorage.setItem(NUDGE_KEY, String(n)); } catch { /* sem armazenamento */ }
      if (n % 2 === 1) setTimeout(() => setPopup(true), 900);
      return;
    }
    if (toSend <= 0) return;
    setState("saving");
    submitGameScore(game, toSend).then((r) => setState(r.saved > 0 ? (r.capped ? "capped" : "ok") : "capped")).catch(() => setState("err"));
  }, [logged, game, toSend]);

  const url = typeof window !== "undefined" ? `${window.location.origin}${info.path}` : `https://cafemusicaecristo.com.br${info.path}`;
  const payload: SharePayload = {
    title: `${info.title} — Café, Música e Cristo`,
    text: `${shareText}\n\nVem jogar também, é grátis:`,
    url,
    getImage: getImage ?? (() => makeGameCard({ game: info.title.toUpperCase(), emoji: info.emoji, headline, big, unit: "pontos", ...(lines ? { lines } : {}), ...(note ? { note } : {}), url })),
    imageName: `${game}.png`,
  };

  return (
    <div className="rise mt-4 rounded-[2rem] bg-[linear-gradient(160deg,#4a3120,#1d140d)] p-5 text-center ring-1 ring-white/10">
      {popup && <SignupPopup onClose={() => setPopup(false)} />}
      <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#e0a94a]">{info.emoji} {info.title}</p>
      <p className="mt-1 text-xs text-white/60">{headline.toLowerCase()}</p>
      <p className="font-serif text-6xl font-black text-white">{big}</p>
      {note && <p className="text-sm text-white/75">{note}</p>}
      {state === "ok" && <p className="mt-2 text-sm font-bold text-[#b9e36a]">✔ +{toSend} pontos salvos no ranking</p>}
      {state === "capped" && <p className="mt-2 text-xs font-bold text-[#e0a94a]">Você atingiu o limite de pontos do dia neste jogo. Volte amanhã!</p>}
      {state === "err" && <p className="mt-2 text-xs text-white/60">Não consegui salvar no ranking agora.</p>}
      {state === "saving" && <p className="mt-2 text-xs text-white/60">Salvando seus pontos…</p>}
      {!logged && (
        <div className="mt-3 rounded-2xl bg-white/10 p-3 text-sm text-white/90">
          <p><b>Quer entrar no ranking?</b> Faça o cadastro, é grátis e grátis para sempre.</p>
          <SignupButton />
        </div>
      )}
      <div className="mt-4 grid gap-2">
        <ShareButton payload={payload} label=" Compartilhar e convidar amigos" size={17} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-5 text-[15px] font-extrabold text-[var(--brand-ink)]" />
        <Link to="/ranking-jogos" search={{ jogo: game }} className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/30 text-sm font-extrabold text-white"><Crown size={16} /> Ver o ranking</Link>
      </div>
    </div>
  );
}

function SignupButton() {
  const { openAuth } = useAuth();
  return (
    <button type="button" onClick={() => openAuth("generic", "signup")} className="mt-2 inline-flex min-h-[42px] items-center justify-center rounded-full bg-white px-5 text-sm font-extrabold text-black">Cadastrar grátis</button>
  );
}
