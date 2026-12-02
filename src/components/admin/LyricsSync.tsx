import { Check, ChevronRight, Loader2, Pause, Play, RotateCcw, Trash2, Undo2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatTime, saveSong, type LyricCue } from "@/lib/api";
import { cleanCues, cueAt, lyricLines } from "@/lib/songStory";

/**
 * Sincronizar a letra (karaokê). Toque na frase no momento em que ela é cantada.
 * Quando o refrão repete, é só tocar de novo nas frases do refrão.
 */
export function LyricsSync({
  songId,
  audioUrl,
  lyrics,
  initial,
  onClose,
  onSaved,
}: {
  songId: string;
  audioUrl: string;
  lyrics: string;
  initial: LyricCue[] | null | undefined;
  onClose: () => void;
  onSaved: (cues: LyricCue[]) => void;
}) {
  const lines = useMemo(() => lyricLines(lyrics), [lyrics]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [cues, setCues] = useState<LyricCue[]>(() => cleanCues(initial));
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [lastLine, setLastLine] = useState(-1);
  const [flash, setFlash] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const a = new Audio(audioUrl);
    a.preload = "auto";
    audioRef.current = a;
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => setDuration(a.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("ended", onPause);
    let raf = 0;
    const tick = () => {
      if (!a.paused) setTime(a.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      a.pause();
      a.src = "";
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = slow ? 0.75 : 1;
  }, [slow]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };
  const seek = (t: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(duration || t, t));
    setTime(a.currentTime);
  };

  // marca a frase no tempo atual (desconta um tiquinho do tempo de reação)
  const mark = (lineIndex: number) => {
    const text = lines[lineIndex];
    const a = audioRef.current;
    if (!text || !a) return;
    const t = Math.max(0, Math.round((a.currentTime - 0.2) * 100) / 100);
    setCues((c) => [...c.filter((x) => Math.abs(x.t - t) > 0.15), { t, text }].sort((x, y) => x.t - y.t));
    setLastLine(lineIndex);
    setFlash(lineIndex);
    setTimeout(() => setFlash((f) => (f === lineIndex ? null : f)), 350);
    setMsg(null);
  };
  const next = () => mark(Math.min(lines.length - 1, lastLine + 1));
  const undo = () => {
    setCues((c) => {
      if (!c.length) return c;
      // desfaz a última marcada antes do tempo atual
      const i = cueAt(c, time + 0.01);
      const drop = i >= 0 ? i : c.length - 1;
      return c.filter((_, k) => k !== drop);
    });
  };

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await saveSong(songId, { lyrics_sync: cues.length ? cues : null });
      onSaved(cues);
      setMsg("Salvo! A letra já acompanha a música no compartilhar.");
    } catch (e) {
      setMsg((e as Error).message || "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  };

  const current = cueAt(cues, time);
  const currentText = current >= 0 ? cues[current]?.text : null;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#1a120c] text-[#f4f0e8]">
      <div className="flex items-center justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-white/10">
          <X size={24} />
        </button>
        <p className="font-bold">Sincronizar letra</p>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#e3a85c] px-4 py-2 text-sm font-bold text-[#24160c] disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Salvar
        </button>
      </div>

      <p className="px-4 pt-2 text-center text-xs text-white/60">
        Dê play e toque na frase <b>no momento em que ela começa a ser cantada</b>. No refrão que repete, toque de novo
        nas frases dele. O botão “Próxima” marca a frase seguinte.
      </p>

      {/* frase tocando agora, pelo que já foi marcado */}
      <div className="mx-4 mt-3 rounded-xl bg-black/30 px-4 py-3 text-center">
        <p className="text-[11px] uppercase tracking-widest text-[#e3a85c]">Tocando agora</p>
        <p className="mt-1 min-h-[1.5rem] font-semibold">{currentText ?? "—"}</p>
      </div>

      {/* frases da letra */}
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-4">
        {lines.length === 0 && (
          <p className="py-10 text-center text-sm text-white/60">Escreva a letra da música no campo “Letra” primeiro.</p>
        )}
        <ul className="space-y-1.5 pb-4">
          {lines.map((l, i) => {
            const count = cues.filter((c) => c.text === l).length;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => mark(i)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    flash === i
                      ? "bg-[#e3a85c] text-[#24160c]"
                      : i === lastLine
                        ? "bg-white/15"
                        : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="flex-1 text-[15px] leading-snug">{l}</span>
                  {count > 0 && (
                    <span className="shrink-0 rounded-full bg-[#e3a85c]/25 px-2 py-0.5 text-xs text-[#e3a85c]">
                      {count}×
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {cues.length > 0 && (
          <details className="mb-4 rounded-xl bg-black/25 p-3 text-sm">
            <summary className="cursor-pointer font-semibold">Marcações ({cues.length})</summary>
            <ul className="mt-2 space-y-1">
              {cues.map((c, i) => (
                <li key={`${c.t}-${i}`} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => seek(Math.max(0, c.t - 2))}
                    className="w-12 shrink-0 text-left tabular-nums text-[#e3a85c]"
                  >
                    {formatTime(c.t)}
                  </button>
                  <span className="flex-1 truncate text-white/80">{c.text}</span>
                  <button
                    type="button"
                    aria-label="Apagar marcação"
                    onClick={() => setCues((all) => all.filter((_, k) => k !== i))}
                    className="rounded p-1 text-white/50 hover:text-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Apagar todas as marcações?")) {
                  setCues([]);
                  setLastLine(-1);
                }
              }}
              className="mt-3 text-xs text-red-300"
            >
              Apagar todas
            </button>
          </details>
        )}
      </div>

      {/* controles */}
      <div className="border-t border-white/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(time, duration || 1)}
          onChange={(e) => seek(Number(e.target.value))}
          className="player-range w-full"
          aria-label="Posição da música"
        />
        <div className="flex justify-between text-xs tabular-nums text-white/60">
          <span>{formatTime(time)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        {msg && <p className="mt-1 text-center text-sm text-[#e3a85c]">{msg}</p>}
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => seek(time - 5)}
            aria-label="Voltar 5 segundos"
            className="rounded-full bg-white/10 p-3"
          >
            <RotateCcw size={20} />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pausar" : "Tocar"}
            className="rounded-full bg-[#e3a85c] p-3 text-[#24160c]"
          >
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          </button>
          <button
            type="button"
            onClick={next}
            disabled={!lines.length}
            className="flex h-12 flex-1 items-center justify-center gap-1 rounded-full bg-white text-base font-bold text-[#24160c] disabled:opacity-40"
          >
            Próxima <ChevronRight size={20} />
          </button>
          <button type="button" onClick={undo} aria-label="Desfazer" className="rounded-full bg-white/10 p-3">
            <Undo2 size={20} />
          </button>
        </div>
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={() => setSlow((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs ${slow ? "bg-[#e3a85c] text-[#24160c]" : "bg-white/10 text-white/70"}`}
          >
            {slow ? "Velocidade 0,75×" : "Mais devagar"}
          </button>
        </div>
      </div>
    </div>
  );
}
