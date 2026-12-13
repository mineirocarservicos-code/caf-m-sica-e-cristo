import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Shuffle, Play, RotateCcw, Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { pageMeta } from "@/lib/ssr";
import { sfx } from "@/lib/sfx";
import { GameInfoButton, GameMenu, MusicButton } from "@/components/site/GameMenu";
import { FullscreenButton, GameFrame, useFullscreen } from "@/components/site/GameFrame";
import { MuteButton } from "@/components/site/MuteButton";
import { GameResult } from "@/components/site/GameResult";
import { makeMemoryCard } from "@/lib/memoryCard";
import { type SharePayload } from "@/components/site/ShareSheet";
import { EXTRA_ITEMS, MEM_THEMES, type MemItem, type MemTheme } from "@/lib/memoryThemes";

export const Route = createFileRoute("/_site/jogo-memoria")({
  head: () => ({
    meta: pageMeta({
      title: "Jogo da memória bíblico",
      description: "Jogo da memória com personagens e temas da Bíblia, para jogar sozinho ou com até 4 jogadores.",
      path: "/jogo-memoria",
    }),
  }),
  component: Memoria,
});

const COLORS = ["#e0a94a", "#8fb03e", "#e0704a", "#4aa3d6"];
const WRONG_SECONDS = 3;
const PRAISE = [
  (n: string) => `Muito bem, ${n}! Continue jogando.`,
  (n: string) => `Parabéns, ${n}! É sua vez, jogue novamente.`,
  (n: string) => `Isso aí, ${n}! Continue jogando, é sua vez.`,
];

// Quantidades de pares que fecham o tabuleiro certinho (colunas × fileiras completas)
const SIZES = [6, 8, 9, 12, 15, 18, 20];
const COLS: Record<number, number> = { 6: 4, 8: 4, 9: 3, 12: 4, 15: 5, 18: 6, 20: 5 };

type Card = { uid: number; item: MemItem };
type Phase = "tema" | "jogadores" | "mesa" | "jogo" | "fim";

function shuffleArr<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function shuffled(theme: MemTheme, pairs: number): Card[] {
  // sorteia os pares do tema; se pedir mais do que o tema tem, completa com cartas extras
  const base = shuffleArr(theme.items);
  const items = (base.length >= pairs ? base : [...base, ...shuffleArr(EXTRA_ITEMS)]).slice(0, pairs);
  const cards = items.flatMap((item, i) => [
    { uid: i * 2, item },
    { uid: i * 2 + 1, item },
  ]);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j]!, cards[i]!];
  }
  return cards;
}

function CupBack() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit]" style={{ background: "linear-gradient(160deg,#5a3b25,#1d140d 70%)" }}>
      <div className="absolute inset-1.5 rounded-[1.1rem] border border-[#e0a94a]/50" />
      <div className="absolute -top-6 left-1/2 h-16 w-16 -translate-x-1/2 rounded-full bg-[#e0a94a]/25 blur-xl" />
      <svg viewBox="0 0 60 60" className="relative h-[70%] w-[70%]" aria-hidden="true">
        <path d="M24 14c-3-4 3-6 0-10M32 14c-3-4 3-6 0-10" stroke="#e0a94a" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M14 22h30v10a15 15 0 0 1-30 0V22Z" fill="#f2e3c4" />
        <path d="M44 25h4a5 5 0 0 1 0 10h-5" stroke="#f2e3c4" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="29" cy="22" rx="15" ry="3" fill="#7a4a2a" />
        <ellipse cx="29" cy="50" rx="19" ry="3.5" fill="#e0a94a" />
      </svg>
    </div>
  );
}

function Face({ card }: { card: Card }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
      {card.item.art(64)}
      <span className="absolute inset-x-0 bottom-0 bg-black/60 px-0.5 py-[2px] text-center text-[9px] font-bold leading-tight text-white">{card.item.name}</span>
    </div>
  );
}

function Memoria() {
  const [phase, setPhase] = useState<Phase>("tema");
  const [theme, setTheme] = useState<MemTheme | null>(null);
  const [nPlayers, setNPlayers] = useState(2);
  const [nPairs, setNPairs] = useState(12);
  const [runId, setRunId] = useState(0);
  const [names, setNames] = useState(["", "", "", ""]);
  const [deck, setDeck] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Record<number, number>>({});
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [lock, setLock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [mixing, setMixing] = useState(false);
  const timers = useRef<number[]>([]);
  const [banner, setBanner] = useState<{ title: string; text: string; color: string; key: number } | null>(null);
  const bannerTimer = useRef(0);
  const showBanner = (title: string, text: string, color: string, ms = 1500) => {
    window.clearTimeout(bannerTimer.current);
    setBanner({ title, text, color, key: Date.now() });
    bannerTimer.current = window.setTimeout(() => setBanner(null), ms);
  };

  const players = useMemo(() => Array.from({ length: nPlayers }, (_, i) => names[i]?.trim() || `Jogador ${i + 1}`), [nPlayers, names]);
  const cols = COLS[deck.length / 2] ?? 4;

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // Aviso rápido na tela: "Vez de fulano" some sozinho.
  useEffect(() => {
    if (phase !== "jogo") return;
    showBanner("Vez de", players[turn] ?? "", COLORS[turn] ?? "#e0a94a");
    sfx("beep");
    sfx("tick");
  }, [turn, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Contagem dos 5 segundos depois de um erro: as cartas desviram e passa a vez.
  useEffect(() => {
    if (!lock) return;
    if (count <= 0) {
      setFlipped([]);
      setLock(false);
      setTurn((t) => (t + 1) % nPlayers);
      return;
    }
    const id = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [lock, count, nPlayers]);

  const pickTheme = (t: MemTheme) => {
    setTheme(t);
    setPhase("jogadores");
  };
  const toTable = () => {
    if (!theme) return;
    setRunId((n) => n + 1);
    setDeck(shuffled(theme, nPairs));
    setFlipped([]);
    setMatched({});
    setScores([0, 0, 0, 0]);
    setTurn(0);
    setLock(false);
    setBusy(false);
    setPhase("mesa");
  };
  const shuffle = () => {
    if (!theme || mixing) return;
    setMixing(true);
    sfx("shuffle");
    timers.current.push(window.setTimeout(() => { setDeck(shuffled(theme, nPairs)); }, 350));
    timers.current.push(window.setTimeout(() => setMixing(false), 800));
  };

  const flip = (i: number) => {
    if (phase !== "jogo" || lock || busy || flipped.includes(i) || i in matched || flipped.length >= 2) return;
    sfx("flip");
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length < 2) return;
    const [a, b] = next as [number, number];
    if (deck[a]!.item.id === deck[b]!.item.id) {
      setBusy(true);
      timers.current.push(window.setTimeout(() => {
        sfx("right");
        showBanner("Acertou! 🎉", PRAISE[Math.floor(Math.random() * PRAISE.length)]!(players[turn] ?? ""), COLORS[turn] ?? "#e0a94a", 1800);
        const m = { ...matched, [a]: turn, [b]: turn };
        setMatched(m);
        setScores((s) => s.map((v, k) => (k === turn ? v + 1 : v)));
        setFlipped([]);
        setBusy(false);
        if (Object.keys(m).length >= deck.length) {
          timers.current.push(window.setTimeout(() => { sfx("win"); setPhase("fim"); }, 500));
        }
      }, 700));
    } else {
      timers.current.push(window.setTimeout(() => {
        sfx("wrong");
        const msgs = ["Calma, irmão! Vai na fé que dá certo! 🙏", "Quase! Deus não desiste de você 💛", "Errou? Tenta de novo, na fé! ✝️"];
        showBanner("Quase! 😅", msgs[Math.floor(Math.random() * msgs.length)]!, COLORS[turn] ?? "#e0a94a", 1500);
      }, 500));
      setLock(true);
      setCount(WRONG_SECONDS);
    }
  };

  const best = Math.max(...scores.slice(0, nPlayers));
  const winners = players.filter((_, i) => scores[i] === best);
  // o ranking conta os pares do Jogador 1 (10 por par, +20 se ganhar)
  const myPoints = (scores[0] ?? 0) * 10 + (nPlayers > 1 && winners.length === 1 && winners[0] === players[0] ? 20 : 0);

  const sharePayload: SharePayload = {
    title: "Jogo da memória — Café, Música e Cristo",
    text: `${winners.length > 1 ? `Empate entre ${winners.join(" e ")}` : `${winners[0]} ganhou`} no jogo da memória bíblico (${theme?.title ?? ""})! 🏆\n\nParticipantes: ${players.map((p, i) => `${p} (${scores[i]})`).join(", ")}.\n\nVem jogar com a gente! É grátis:`,
    url: typeof window !== "undefined" ? `${window.location.origin}/jogo-memoria` : "https://cafemusicaecristo.com.br/jogo-memoria",
    getImage: () => makeMemoryCard({ theme: theme?.title ?? "", emoji: theme?.emoji ?? "", players: players.map((name, i) => ({ name, pairs: scores[i] ?? 0 })), winners }),
    imageName: "jogo-da-memoria.png",
  };

  const card = (c: (typeof deck)[number], i: number, fill: boolean) => {
              const up = flipped.includes(i) || i in matched;
              const owner = matched[i];
              return (
                <button
                  key={c.uid}
                  type="button"
                  aria-label={up ? c.item.name : "Carta virada"}
                  onClick={() => flip(i)}
                  className={`${fill ? "h-full w-full" : "aspect-[3/4]"} rounded-2xl ${mixing ? "animate-pulse" : ""}`}
                  style={{ perspective: 700 }}
                >
                  <div className="relative h-full w-full rounded-2xl shadow-[0_10px_18px_-8px_rgba(0,0,0,.8)] transition-transform duration-500" style={{ transformStyle: "preserve-3d", transform: up ? "rotateY(180deg)" : "none" }}>
                    <div className="absolute inset-0 rounded-2xl" style={{ backfaceVisibility: "hidden" }}><CupBack /></div>
                    <div className="absolute inset-0 rounded-2xl ring-2 ring-white/60 transition-all duration-700" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", ...(owner !== undefined ? { filter: "grayscale(1)", opacity: 0.22 } : {}) }}>
                      <Face card={c} />
                    </div>
                  </div>
                </button>
              );
  };

  const rows = Math.max(1, Math.ceil(deck.length / (cols || 4)));
  const bannerEl = banner && phase === "jogo" ? (
        <div key={banner.key} className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center">
          <div className="pop-in rounded-3xl px-8 py-5 text-center shadow-2xl ring-2 ring-white/20 backdrop-blur" style={{ background: `${banner.color}f2` }}>
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-black/60">{banner.title}</p>
            <p className="mt-1 text-2xl font-black leading-tight text-black">{banner.text}</p>
          </div>
        </div>
  ) : null;
  const full = useFullscreen();
  const compactBoard = full && (phase === "mesa" || phase === "jogo");

  if (compactBoard) {
    return (
      <GameFrame scale={false}>
        {bannerEl}
        <div className="flex h-full w-full flex-col gap-1.5 bg-[var(--bg)] p-1.5 [overflow-wrap:anywhere]">
          <div className="flex h-9 shrink-0 items-center gap-1.5 text-[11px]">
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
              {players.map((p, i) => (
                <span key={i} className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 font-bold ${phase === "jogo" && turn === i ? "ring-1 ring-white/70" : "opacity-60"}`} style={{ background: `${COLORS[i]}33` }}>
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-black text-black" style={{ background: COLORS[i] }}>{scores[i]}</span>
                  <span className="max-w-[5.5rem] truncate">{p}</span>
                </span>
              ))}
              {phase === "jogo" && lock && <span className="shrink-0 whitespace-nowrap font-bold text-red-300">⏳ {count}s</span>}
            </div>
            {phase === "mesa" && (
              <>
                <button type="button" onClick={shuffle} className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[var(--brand)] px-2 text-[11px] font-extrabold text-[var(--brand-strong)]"><Shuffle size={12} /> Embaralhar</button>
                <button type="button" onClick={() => { setPhase("jogo"); sfx("start"); }} className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-[var(--brand)] px-2 text-[11px] font-extrabold text-[var(--brand-ink)]"><Play size={12} /> Começar</button>
              </>
            )}
            {phase === "jogo" && lock && <button type="button" onClick={() => setCount(0)} className="h-7 shrink-0 rounded-full bg-[var(--surface-2)] px-2 text-[11px] font-bold">Virar já</button>}
            <GameMenu title="Jogo da Memória" howTo="Vire duas cartas por vez. Se forem iguais, você fica com o par e joga de novo. Se forem diferentes, elas viram de volta e passa a vez. Ganha quem juntar mais pares." />
            <MuteButton />
            <FullscreenButton />
          </div>
          <div className={`grid min-h-0 flex-1 gap-1.5 rounded-2xl p-1.5 transition ${mixing ? "scale-95 opacity-80" : ""}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, background: "radial-gradient(circle at 50% 0%, rgba(224,169,74,.18), rgba(18,13,8,.9) 70%)" }}>
            {deck.map((c, i) => card(c, i, true))}
          </div>
        </div>
      </GameFrame>
    );
  }

  return (
    <GameFrame>
    <div className="mx-auto max-w-md px-4 py-5 [overflow-wrap:anywhere]">
      {bannerEl}
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <MuteButton /><FullscreenButton />
        <GameMenu title="Jogo da Memória" howTo="Vire duas cartas por vez. Se forem iguais, você fica com o par e joga de novo. Se forem diferentes, elas viram de volta e passa a vez. Ganha quem juntar mais pares." />
        {phase !== "tema" && (
          <button type="button" onClick={() => { setPhase("tema"); setLock(false); }} className="text-xs font-bold text-[var(--text-muted)] underline-offset-4 hover:underline">Trocar tema</button>
        )}
      </div>
      <p className="kicker mt-3">Jogo da memória</p>
      <h1 className="page-title !text-2xl">{theme && phase !== "tema" ? `${theme.emoji} ${theme.title}` : "Escolha um tema"}</h1>

      {phase === "tema" && (
        <div className="mt-4 grid gap-2.5">
          <MusicButton light />
          {MEM_THEMES.map((t) => (
            <button key={t.id} type="button" onClick={() => pickTheme(t)} className="lift flex items-center gap-3 rounded-3xl border border-[var(--stroke)] bg-[var(--surface)] p-3.5 text-left hover:bg-[var(--surface-2)]">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#5a3b25,#241810)] text-3xl">{t.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight">{t.title}</span>
                <span className="block text-xs text-[var(--text-muted)]">{t.desc} · {t.items.length} pares</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {phase === "jogadores" && (
        <div className="mt-4 rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--stroke)]">
          <p className="flex items-center gap-2 font-bold"><Users size={18} /> Quem vai jogar?</p>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button key={n} type="button" onClick={() => setNPlayers(n)} className={`h-11 flex-1 rounded-full text-sm font-extrabold ${nPlayers === n ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)] text-[var(--text-muted)]"}`}>
                {n} {n === 1 ? "jogador" : "jogadores"}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {Array.from({ length: nPlayers }, (_, i) => (
              <label key={i} className="flex items-center gap-3">
                <span className="h-8 w-8 shrink-0 rounded-full" style={{ background: COLORS[i] }} />
                <input
                  value={names[i] ?? ""}
                  maxLength={14}
                  onChange={(e) => setNames((n) => n.map((v, k) => (k === i ? e.target.value : v)))}
                  placeholder={`Jogador ${i + 1}`}
                  className="min-h-[46px] min-w-0 flex-1 rounded-full border border-[var(--stroke)] bg-[var(--surface-2)] px-4 text-[15px] outline-none focus:border-[var(--brand)]"
                />
              </label>
            ))}
          </div>
          <p className="mt-4 text-xs text-[var(--text-muted)]">O Jogador 1 é quem pontua no ranking (precisa estar com cadastro).</p>
          <div className="mt-4">
            <p className="text-sm font-bold">Quantos pares?</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {SIZES.map((n) => (
                <button key={n} type="button" onClick={() => { setNPairs(n); sfx("click"); }} className={`rounded-2xl py-2 text-center transition active:scale-95 ${nPairs === n ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}>
                  <span className="block text-lg font-black leading-none">{n}</span>
                  <span className="block text-[10px] font-bold opacity-70">{COLS[n]}×{(n * 2) / (COLS[n] ?? 4)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">{nPairs} pares = {nPairs * 2} cartas, tabuleiro de {COLS[nPairs]} colunas por {(nPairs * 2) / (COLS[nPairs] ?? 4)} fileiras, sem sobrar espaço.</p>
          </div>
          <button type="button" onClick={toTable} className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] text-[15px] font-extrabold text-[var(--brand-ink)]">
            Ir para a mesa
          </button>
        </div>
      )}

      <GameInfoButton title="Jogo da Memória">
        <p>Vire duas cartas por vez. Se forem iguais, você fica com o par e joga de novo. Se forem diferentes, elas viram de volta e passa a vez.</p>
        <p>Escolha o tema, o número de jogadores (de 1 a 4, cada um pode pôr o nome) e quantos pares quer. Ganha quem juntar mais pares.</p>
        <p>O Jogador 1 é quem pontua no ranking, e precisa estar com cadastro.</p>
      </GameInfoButton>

      {(phase === "mesa" || phase === "jogo") && (
        <>
          <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(nPlayers, 2)}, minmax(0, 1fr))` }}>
            {players.map((p, i) => (
              <div key={i} className={`flex items-center gap-1.5 rounded-full px-1.5 py-1.5 transition ${phase === "jogo" && turn === i ? "scale-[1.04]" : "opacity-65"}`} style={{ background: `${COLORS[i]}26`, ...(phase === "jogo" && turn === i ? { boxShadow: `0 0 0 2px ${COLORS[i]}, 0 8px 18px -8px ${COLORS[i]}` } : {}) }}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black text-black" style={{ background: COLORS[i] }}>{scores[i]}</span>
                <span className="min-w-0 truncate text-[11px] font-bold">{p}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 min-h-[44px] text-center">
            {phase === "mesa" ? (
              <p className="text-sm text-[var(--text-muted)]">Mistura as cartas e começa quando quiser.</p>
            ) : lock ? (
              <div className="flex items-center justify-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-red-400 text-xl font-black text-red-300">{count}</span>
                <p className="text-sm font-bold">Não é par! Vez de {players[(turn + 1) % nPlayers]} em {count}s</p>
                <button type="button" onClick={() => setCount(0)} className="rounded-full bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold">Virar já</button>
              </div>
            ) : (
              <p className="text-sm font-bold">Vez de <span style={{ color: COLORS[turn] }}>{players[turn]}</span>: vire duas cartas</p>
            )}
          </div>

          <div className={`mt-2 grid gap-2 rounded-[2rem] p-3 ring-1 ring-white/10 transition ${mixing ? "scale-95 opacity-80" : ""}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, background: "radial-gradient(circle at 50% 0%, rgba(224,169,74,.18), rgba(18,13,8,.9) 70%)" }}>
            {deck.map((c, i) => card(c, i, false))}
          </div>

          {phase === "mesa" && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={shuffle} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[var(--brand)] text-[15px] font-extrabold text-[var(--brand-strong)]"><Shuffle size={17} /> Embaralhar</button>
              <button type="button" onClick={() => { setPhase("jogo"); sfx("start"); }} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[var(--brand)] text-[15px] font-extrabold text-[var(--brand-ink)]"><Play size={17} /> Começar</button>
            </div>
          )}
        </>
      )}

      {phase === "fim" && (
        <div className="mt-5 rounded-3xl bg-[var(--surface)] p-6 text-center ring-1 ring-[var(--stroke)]">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-2 text-2xl font-extrabold">{winners.length > 1 ? "Empate!" : `${winners[0]} venceu!`}</h2>
          {winners.length > 1 && <p className="text-sm text-[var(--text-muted)]">{winners.join(" e ")}</p>}
          <ul className="mt-4 space-y-1.5">
            {players.map((p, i) => (
              <li key={i} className="flex items-center justify-between rounded-2xl px-4 py-2 text-sm font-bold" style={{ background: `${COLORS[i]}22` }}>
                <span>{p}</span><span style={{ color: COLORS[i] }}>{scores[i]} {scores[i] === 1 ? "par" : "pares"}</span>
              </li>
            ))}
          </ul>
          <GameResult key={runId} game="memoria" points={myPoints} big={String(myPoints)} headline={`PONTOS DE ${(players[0] ?? "").toUpperCase()}`} note={`${theme?.emoji ?? ""} ${theme?.title ?? ""} · ${nPairs} pares`} shareText={sharePayload.text.split("\n\nVem jogar")[0] ?? ""} getImage={sharePayload.getImage!} />
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={toTable} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[var(--brand)] font-extrabold text-[var(--brand-ink)]"><RotateCcw size={17} /> Jogar de novo</button>
            <button type="button" onClick={() => setPhase("tema")} className="min-h-[44px] text-sm font-bold text-[var(--text-muted)]">Escolher outro tema</button>
          </div>
        </div>
      )}
    </div>
    </GameFrame>
  );
}
