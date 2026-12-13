import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Eye, Play, RotateCcw, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pageMeta } from "@/lib/ssr";
import { sfx } from "@/lib/sfx";
import { GameInfoButton, GameMenu, MusicButton } from "@/components/site/GameMenu";
import { FullscreenButton, GameFrame } from "@/components/site/GameFrame";
import { MuteButton } from "@/components/site/MuteButton";
import { GameResult } from "@/components/site/GameResult";
import { makeGameCard } from "@/lib/gameCard";
import { MIMICA_THEMES, type MimicaTheme, type MimicaWord } from "@/lib/mimicaData";
import { dicaMimica } from "@/lib/mimicaDica";

export const Route = createFileRoute("/_site/jogo-mimica")({
  head: () => ({
    meta: pageMeta({
      title: "Jogo da Mímica Bíblica",
      description: "Jogo da mímica para até 6 jogadores: milagres de Jesus, passagens bíblicas, acontecimentos e animais da Bíblia.",
      path: "/jogo-mimica",
    }),
  }),
  component: Mimica,
});

const COLORS = ["#e0a94a", "#8fb03e", "#e0704a", "#4aa3d6", "#b985e0", "#e0679a"];
type Phase = "tema" | "jogadores" | "passe" | "segredo" | "tempo" | "quem" | "estudo" | "fim";

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function bell() {
  sfx("timeout");
  setTimeout(() => sfx("timeout"), 450);
  setTimeout(() => sfx("win"), 900);
  try { navigator.vibrate?.([300, 120, 300]); } catch { /* sem vibração */ }
}

function Mimica() {
  const [phase, setPhase] = useState<Phase>("tema");
  const pausedRef = useRef(false);
  const [theme, setTheme] = useState<MimicaTheme | null>(null);
  const [n, setN] = useState(3);
  const [names, setNames] = useState<string[]>(["", "", "", "", "", ""]);
  const [secs, setSecs] = useState(30);
  const [rounds, setRounds] = useState(2);
  const [players, setPlayers] = useState<string[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [turn, setTurn] = useState(0); // contador total de vezes
  const [word, setWord] = useState<MimicaWord | null>(null);
  const [left, setLeft] = useState(30);
  const pool = useRef<MimicaWord[]>([]);
  const [lastPoint, setLastPoint] = useState<string | null>(null);
  const [runId, setRunId] = useState(0);

  const cur = players.length ? turn % players.length : 0;
  const totalTurns = players.length * rounds;

  // palavras já usadas em partidas anteriores ficam guardadas no aparelho, para não repetir
  const fresh = (t: MimicaTheme): MimicaWord[] => {
    const key = `cmc-mimica-${t.id}`;
    let used: string[] = [];
    try { used = JSON.parse(localStorage.getItem(key) ?? "[]") as string[]; } catch { /* sem armazenamento */ }
    let list = t.words.filter((x) => !used.includes(x.w));
    if (list.length < 8) { list = t.words; try { localStorage.removeItem(key); } catch { /* sem armazenamento */ } }
    return shuffle(list);
  };
  const nextWord = (): MimicaWord | null => {
    if (!pool.current.length && theme) pool.current = fresh(theme);
    const w = pool.current.pop() ?? null;
    if (w && theme) {
      const key = `cmc-mimica-${theme.id}`;
      try {
        const used = JSON.parse(localStorage.getItem(key) ?? "[]") as string[];
        localStorage.setItem(key, JSON.stringify([...used, w.w]));
      } catch { /* sem armazenamento */ }
    }
    return w;
  };

  const startGame = () => {
    if (!theme) return;
    const ps = Array.from({ length: n }, (_, i) => names[i]!.trim() || `Jogador ${i + 1}`);
    setPlayers(ps);
    setScores(ps.map(() => 0));
    setTurn(0);
    setLastPoint(null);
    setRunId((n) => n + 1);
    pool.current = fresh(theme);
    setWord(nextWord());
    setPhase("passe");
  };

  // cronômetro
  useEffect(() => {
    if (phase !== "tempo") return;
    setLeft(secs);
    sfx("start");
    let t0 = Date.now();
    let lastTick = t0;
    const id = setInterval(() => {
      const nowT = Date.now();
      if (pausedRef.current) t0 += nowT - lastTick;
      lastTick = nowT;
      const l = Math.max(0, secs - Math.floor((Date.now() - t0) / 1000));
      setLeft((p) => {
        if (l !== p && l > 0) sfx(l <= 5 ? "beepHi" : "tick");
        return l;
      });
      if (l <= 0) {
        clearInterval(id);
        bell();
        setPhase("quem");
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase, secs]);

  const advance = (winner: number | null) => {
    if (winner !== null) {
      setScores((s) => s.map((v, i) => (i === winner ? v + 1 : v)));
      setLastPoint(players[winner] ?? null);
      sfx("right");
    } else {
      setLastPoint(null);
      sfx("click");
    }
    setPhase("estudo");
  };

  const proximo = () => {
    sfx("click");
    if (turn + 1 >= totalTurns) {
      setPhase("fim");
      sfx("win");
      return;
    }
    setTurn(turn + 1);
    setWord(nextWord());
    setPhase("passe");
  };

  const max = Math.max(0, ...scores);
  const winners = players.filter((_, i) => scores[i] === max && max > 0);
  const pct = (left / secs) * 100;
  const color = COLORS[cur % COLORS.length]!;

  return (
    <GameFrame>
    <div className="mx-auto max-w-md px-4 py-5 [overflow-wrap:anywhere]">
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <MuteButton /><FullscreenButton />
        <GameMenu title="Mímica Bíblica" howTo="Só quem está na vez vê a palavra secreta. Faça mímica, sem falar, antes de o tempo acabar. Quem acertar ganha 1 ponto. Depois leia o estudo da Bíblia sobre a palavra e passe o celular para o próximo." onPause={() => { pausedRef.current = true; }} onResume={() => { pausedRef.current = false; }} />
        {phase !== "tema" && phase !== "jogadores" && phase !== "fim" && phase !== "estudo" && (
          <button type="button" onClick={() => setPhase("fim")} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-muted)]"><X size={14} /> Encerrar</button>
        )}
      </div>

      {phase === "tema" && (
        <div className="rise">
          <p className="kicker mt-3">Jogo da mímica</p>
          <h1 className="page-title !text-2xl">Qual é o tema?</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Um faz a mímica sem falar nem fazer som. Os outros adivinham!</p>
          <MusicButton light className="mt-3" />
          <div className="mt-4 grid gap-3">
            {MIMICA_THEMES.map((t) => (
              <button key={t.id} type="button" onClick={() => { sfx("click"); setTheme(t); setPhase("jogadores"); }} className="lift flex items-center gap-4 rounded-3xl bg-[var(--surface)] p-4 text-left ring-1 ring-white/10">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-3xl">{t.emoji}</span>
                <span className="font-extrabold">{t.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "jogadores" && theme && (
        <div className="rise">
          <p className="kicker mt-3">{theme.emoji} {theme.title}</p>
          <h1 className="page-title !text-2xl">Quem vai jogar?</h1>
          <div className="mt-3 flex items-center gap-2">
            <Users size={18} />
            {[2, 3, 4, 5, 6].map((k) => (
              <button key={k} type="button" onClick={() => setN(k)} className={`h-10 w-10 rounded-full text-sm font-extrabold ${n === k ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}>{k}</button>
            ))}
          </div>
          <div className="mt-3 grid gap-2">
            {Array.from({ length: n }, (_, i) => (
              <label key={i} className="flex items-center gap-3 rounded-full bg-[var(--surface)] p-1.5 pr-4 ring-1 ring-white/10">
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-black text-black" style={{ background: COLORS[i] }}>{i + 1}</span>
                <input value={names[i]} maxLength={14} onChange={(e) => setNames((p) => p.map((v, k) => (k === i ? e.target.value : v)))} placeholder={`Jogador ${i + 1}`} className="min-w-0 flex-1 bg-transparent text-base font-bold outline-none" />
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">O Jogador 1 é quem pontua no ranking (precisa estar com cadastro).</p>
          <p className="mt-4 text-xs font-bold text-[var(--text-muted)]">Tempo da mímica</p>
          <div className="mt-1 flex gap-2">
            {[30, 45, 60].map((k) => (
              <button key={k} type="button" onClick={() => setSecs(k)} className={`flex-1 rounded-full py-2 text-sm font-extrabold ${secs === k ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}>{k}s</button>
            ))}
          </div>
          <p className="mt-3 text-xs font-bold text-[var(--text-muted)]">Quantas vezes cada um faz mímica</p>
          <div className="mt-1 flex gap-2">
            {[1, 2, 3].map((k) => (
              <button key={k} type="button" onClick={() => setRounds(k)} className={`flex-1 rounded-full py-2 text-sm font-extrabold ${rounds === k ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}>{k}x</button>
            ))}
          </div>
          <button type="button" onClick={startGame} className="mt-5 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]"><Play size={18} /> Iniciar o jogo</button>
          <button type="button" onClick={() => setPhase("tema")} className="mt-2 w-full text-center text-sm font-bold text-[var(--text-muted)]">Trocar o tema</button>
        </div>
      )}

      {phase === "passe" && (
        <div className="rise mt-4 flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-[2rem] p-6 text-center ring-1 ring-white/10" style={{ background: `radial-gradient(circle at 50% 0%, ${color}55, var(--surface) 70%)` }}>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">Vez {turn + 1} de {totalTurns}</p>
          <span className="flex h-24 w-24 items-center justify-center rounded-full text-4xl font-black text-black shadow-xl" style={{ background: color }}>{(players[cur] ?? "?").charAt(0).toUpperCase()}</span>
          <h2 className="text-3xl font-black">{players[cur]}</h2>
          <p className="max-w-[16rem] text-sm text-[var(--text-muted)]">Passe o celular para <b>{players[cur]}</b>. Só quem vai fazer a mímica pode olhar a tela!</p>
          <button type="button" onClick={() => { sfx("beep"); setPhase("segredo"); }} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--brand)] px-10 text-lg font-extrabold text-[var(--brand-ink)] shadow-lg"><Eye size={20} /> Começar</button>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {players.map((p, i) => <span key={i} className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: `${COLORS[i]}30` }}>{p}: {scores[i]}</span>)}
          </div>
          {lastPoint && <p className="text-xs font-bold text-[#b9e36a]">Último ponto: {lastPoint} 🎉</p>}
        </div>
      )}

      {phase === "segredo" && word && (
        <div className="rise mt-4 flex min-h-[60vh] flex-col gap-4 rounded-[2rem] bg-[var(--surface)] p-6 text-center ring-1 ring-white/10">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color }}>🤫 Sua missão, {players[cur]}</p>
          <p className="text-sm text-[var(--text-muted)]">Explique só com mímica a palavra secreta:</p>
          <h2 className="text-3xl font-black leading-tight text-[#e0a94a]">{word.w}</h2>
          <p className="rounded-2xl bg-[var(--surface-2)] p-4 text-sm leading-relaxed">{word.d}</p>
          <div className="rounded-2xl bg-[#e0a94a]/15 p-4 ring-1 ring-[#e0a94a]/50">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#e0a94a]">💡 Dica: a única coisa que você pode falar</p>
            <p className="mt-1 text-xl font-black">“{theme ? dicaMimica(theme.id, word) : ""}”</p>
          </div>
          <p className="text-xs text-[var(--text-muted)]">Fale só a dica uma vez; depois, nada de falar nem fazer som. Os outros têm {secs} segundos para adivinhar.</p>
          <button type="button" onClick={() => setPhase("tempo")} className="mt-auto inline-flex min-h-[58px] items-center justify-center gap-2 rounded-full bg-[var(--brand)] text-lg font-extrabold text-[var(--brand-ink)] shadow-lg"><Play size={20} /> Entendi, iniciar o tempo!</button>
        </div>
      )}

      {phase === "tempo" && (
        <div className="mt-4 flex min-h-[60vh] flex-col items-center justify-center gap-6 rounded-[2rem] p-6 text-center ring-1 ring-white/10" style={{ background: `radial-gradient(circle at 50% 40%, ${left <= 5 ? "#e0402a55" : color + "40"}, #0d0a07 75%)` }}>
          <p className="text-sm font-bold text-white/70">{players[cur]} está fazendo a mímica…</p>
          {word && theme && <p className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-extrabold text-[#ffe3a6]">💡 Dica: {dicaMimica(theme.id, word)}</p>}
          <div className="relative flex h-56 w-56 items-center justify-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6" />
              <circle cx="50" cy="50" r="45" fill="none" stroke={left <= 5 ? "#ff5a44" : color} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(pct / 100) * 282.7} 282.7`} style={{ transition: "stroke-dasharray .25s linear" }} />
            </svg>
            <span className={`text-8xl font-black tabular-nums ${left <= 5 ? "text-[#ff5a44]" : "text-white"}`}>{left}</span>
          </div>
        </div>
      )}

      {phase === "quem" && (
        <div className="rise mt-4 rounded-[2rem] bg-[var(--surface)] p-6 text-center ring-1 ring-white/10">
          <p className="text-5xl">🔔</p>
          <h2 className="mt-2 text-2xl font-black">Acabou o tempo!</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">A palavra era: <b className="text-[#e0a94a]">{word?.w}</b></p>
          <p className="mt-4 font-extrabold">Alguém acertou? Quem?</p>
          <div className="mt-3 grid gap-2">
            {players.map((p, i) => i !== cur && (
              <button key={i} type="button" onClick={() => advance(i)} className="flex items-center gap-3 rounded-full p-1.5 pr-5 text-left font-extrabold active:scale-95" style={{ background: `${COLORS[i]}30` }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-black text-black" style={{ background: COLORS[i] }}>{i + 1}</span>{p}
              </button>
            ))}
            <button type="button" onClick={() => advance(null)} className="mt-1 rounded-full bg-[var(--surface-2)] py-3 text-sm font-extrabold active:scale-95">Ninguém acertou</button>
          </div>
        </div>
      )}

      {phase === "estudo" && word && (
        <div className="rise mt-4 rounded-[2rem] bg-[var(--surface)] p-6 ring-1 ring-white/10">
          {lastPoint ? <p className="text-center text-sm font-extrabold text-[#b9e36a]">🎉 Ponto para {lastPoint}!</p> : <p className="text-center text-sm font-bold text-[var(--text-muted)]">Ninguém pontuou. Calma, irmão! Vai na fé que na próxima dá certo 🙏</p>}
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#e0a94a]">📖 Hora de estudar</p>
          <h2 className="mt-1 text-2xl font-black leading-tight">{word.w}</h2>
          <p className="mt-3 rounded-2xl bg-[var(--surface-2)] p-4 text-sm leading-relaxed">{word.d}</p>
          {word.ref && <p className="mt-3 text-sm">Leia na Bíblia: <b className="text-[#e0a94a]">{word.ref}</b></p>}
          <p className="mt-1 text-xs text-[var(--text-muted)]">Vale a pena ler o texto junto com a turma antes de seguir.</p>
          <button type="button" onClick={proximo} className="mt-5 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] font-extrabold text-[var(--brand-ink)]">{turn + 1 >= totalTurns ? "Ver o resultado" : "Próximo jogador"}</button>
        </div>
      )}

      {phase === "fim" && (
        <div className="rise mt-4 rounded-[2rem] bg-[var(--surface)] p-6 text-center ring-1 ring-white/10">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-2 text-2xl font-black">{winners.length === 0 ? "Fim de jogo!" : winners.length > 1 ? `Empate: ${winners.join(" e ")}` : `${winners[0]} venceu!`}</h2>
          <div className="mt-4 grid gap-2">
            {players.map((p, i) => ({ p, i, s: scores[i] ?? 0 })).sort((a, b) => b.s - a.s).map(({ p, i, s }) => (
              <div key={i} className="flex items-center gap-3 rounded-full p-1.5 pr-5" style={{ background: `${COLORS[i]}30` }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-black text-black" style={{ background: COLORS[i] }}>{s}</span>
                <span className="flex-1 text-left font-extrabold">{p}</span>
                <span className="text-xs font-bold text-[var(--text-muted)]">{s === 1 ? "1 ponto" : `${s} pontos`}</span>
              </div>
            ))}
          </div>
          <GameResult key={runId} game="mimica" points={(scores[0] ?? 0) * 10} big={winners.length === 0 ? "Fim de jogo" : winners.join(" e ")} headline={winners.length > 1 ? "EMPATE ENTRE" : "O GANHADOR É"} note={`${theme?.emoji ?? ""} ${theme?.title ?? ""}`} lines={players.map((p, i) => ({ name: p, value: `${scores[i] ?? 0} pts` }))} shareText={`${winners.length === 0 ? "Jogamos" : winners.length > 1 ? `Empate entre ${winners.join(" e ")}` : `${winners[0]} ganhou`} a Mímica Bíblica (${theme?.title ?? ""})! 🎭 ${players.map((p, i) => `${p} (${scores[i] ?? 0})`).join(", ")}.`} getImage={() => makeGameCard({ game: "MÍMICA BÍBLICA", emoji: "🎭", headline: winners.length > 1 ? "EMPATE ENTRE" : winners.length ? "O GANHADOR É" : "FIM DE JOGO", big: winners.join(" e ") || "Todos jogaram!", note: `${theme?.emoji ?? ""} ${theme?.title ?? ""}`, lines: players.map((p, i) => ({ name: p, value: `${scores[i] ?? 0} pts` })), url: window.location.origin })} />
          <button type="button" onClick={startGame} disabled={!theme || !players.length} className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] font-extrabold text-[var(--brand-ink)]"><RotateCcw size={18} /> Jogar de novo</button>
          <button type="button" onClick={() => setPhase("tema")} className="mt-2 w-full text-center text-sm font-bold text-[var(--text-muted)]">Escolher outro tema</button>
        </div>
      )}
      <GameInfoButton title="Mímica Bíblica">
        <p>Escolha o tema, de 2 a 6 jogadores (cada um com o nome), o tempo e as rodadas.</p>
        <p>Só quem está na vez vê a palavra secreta. Faça mímica sem falar nem fazer som, antes de o tempo acabar.</p>
        <p>Quem adivinhar ganha 1 ponto. Depois leia o estudo da Bíblia sobre a palavra e passe o celular para o próximo.</p>
      </GameInfoButton>
    </div>
    </GameFrame>
  );
}
