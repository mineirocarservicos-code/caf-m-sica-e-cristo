import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect } from "react";
import { formatTime } from "@/lib/api";
import { Cover } from "@/components/site/Cover";
import { usePlayer } from "./PlayerProvider";

function ProgressBar({ large = false }: { large?: boolean }) {
  const { currentTime, duration, seek } = usePlayer();
  const max = duration > 0 ? duration : 0;
  const pct = max > 0 ? (currentTime / max) * 100 : 0;
  return (
    <div className="w-full">
      <input
        type="range"
        aria-label="Posição da música"
        min={0}
        max={max || 1}
        step={0.1}
        value={Math.min(currentTime, max || 1)}
        onChange={(e) => seek(Number(e.target.value))}
        className="player-range w-full"
        style={{ ["--pct" as string]: `${pct}%` }}
      />
      <div
        className={`mt-1 flex justify-between tabular-nums opacity-80 ${large ? "text-sm" : "text-[11px]"}`}
      >
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function RepeatButton({ size = 20 }: { size?: number }) {
  const { repeat, cycleRepeat } = usePlayer();
  const label =
    repeat === "off" ? "Repetir: desligado" : repeat === "all" ? "Repetir: tudo" : "Repetir: uma";
  return (
    <button
      type="button"
      onClick={cycleRepeat}
      aria-label={label}
      title={label}
      className={`rounded-full p-2 transition ${repeat === "off" ? "opacity-60 hover:opacity-100" : "text-[var(--gold)]"}`}
    >
      {repeat === "one" ? <Repeat1 size={size} /> : <Repeat size={size} />}
    </button>
  );
}

function ShuffleButton({ size = 20 }: { size?: number }) {
  const { shuffle, toggleShuffle } = usePlayer();
  return (
    <button
      type="button"
      onClick={toggleShuffle}
      aria-label={shuffle ? "Aleatório: ligado" : "Aleatório: desligado"}
      title="Aleatório"
      className={`rounded-full p-2 transition ${shuffle ? "text-[var(--gold)]" : "opacity-60 hover:opacity-100"}`}
    >
      <Shuffle size={size} />
    </button>
  );
}

function MainControls({ large = false }: { large?: boolean }) {
  const { isPlaying, toggle, next, previous, stop } = usePlayer();
  const icon = large ? 28 : 20;
  return (
    <div className={`flex items-center justify-center ${large ? "gap-5" : "gap-2"}`}>
      {large && <ShuffleButton size={22} />}
      <button
        type="button"
        onClick={previous}
        aria-label="Anterior"
        className="rounded-full p-2 opacity-90 hover:opacity-100"
      >
        <SkipBack size={icon} fill="currentColor" />
      </button>
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pausar" : "Tocar"}
        className={`flex items-center justify-center rounded-full bg-[var(--cream)] text-[var(--coffee)] shadow-md transition hover:scale-105 active:scale-95 ${large ? "h-16 w-16" : "h-10 w-10"}`}
      >
        {isPlaying ? (
          <Pause size={large ? 30 : 20} fill="currentColor" />
        ) : (
          <Play size={large ? 30 : 20} fill="currentColor" className="translate-x-[1px]" />
        )}
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Próxima"
        className="rounded-full p-2 opacity-90 hover:opacity-100"
      >
        <SkipForward size={icon} fill="currentColor" />
      </button>
      {large ? (
        <RepeatButton size={22} />
      ) : (
        <button
          type="button"
          onClick={stop}
          aria-label="Parar"
          className="hidden rounded-full p-2 opacity-60 hover:opacity-100 sm:block"
        >
          <Square size={16} fill="currentColor" />
        </button>
      )}
    </div>
  );
}

function VolumeControl() {
  const { volume, setVolume } = usePlayer();
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setVolume(volume > 0 ? 0 : 1)}
        aria-label={volume > 0 ? "Silenciar" : "Ativar som"}
        className="opacity-80 hover:opacity-100"
      >
        {volume > 0 ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      <input
        type="range"
        aria-label="Volume"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        className="player-range w-24"
        style={{ ["--pct" as string]: `${volume * 100}%` }}
      />
    </div>
  );
}

export function PlayerBar() {
  const { current, isPlaying, toggle, setExpanded } = usePlayer();
  if (!current) return null;
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/20 bg-[var(--coffee)] text-[var(--cream)] shadow-[0_-8px_24px_rgba(0,0,0,0.25)] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left sm:flex-none sm:w-64"
            aria-label="Abrir player"
          >
            <Cover src={current.coverUrl} alt={current.title} className="h-12 w-12 rounded-md" />
            <div className="min-w-0">
              <p className="truncate font-semibold leading-tight">{current.title}</p>
              <p className="truncate text-xs opacity-75">
                {current.chapter ? `Capítulo ${current.chapter}` : "Café, Música e Cristo"}
              </p>
            </div>
          </button>

          <div className="hidden flex-1 flex-col items-center gap-1 sm:flex">
            <div className="flex items-center gap-1">
              <ShuffleButton size={18} />
              <MainControls />
              <RepeatButton size={18} />
            </div>
            <div className="w-full max-w-xl">
              <ProgressBar />
            </div>
          </div>

          <div className="hidden w-48 justify-end lg:flex">
            <VolumeControl />
          </div>

          {/* Celular: só play/pause na barra; o resto abre em tela cheia */}
          <button
            type="button"
            onClick={toggle}
            aria-label={isPlaying ? "Pausar" : "Tocar"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--coffee)] sm:hidden"
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" className="translate-x-[1px]" />
            )}
          </button>
        </div>
        <MobileMiniProgress />
      </div>
      <FullPlayer />
    </>
  );
}

function MobileMiniProgress() {
  const { currentTime, duration } = usePlayer();
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;
  return (
    <div className="h-[3px] w-full bg-white/15 sm:hidden">
      <div className="h-full bg-[var(--gold)]" style={{ width: `${pct}%` }} />
    </div>
  );
}

function FullPlayer() {
  const { current, expanded, setExpanded, queue, index, playQueue } = usePlayer();

  useEffect(() => {
    if (!expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded, setExpanded]);

  if (!current || !expanded) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-[#6b4426] via-[var(--coffee)] to-[#24150b] text-[var(--cream)] animate-in slide-in-from-bottom duration-300">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between py-2">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Fechar player"
            className="rounded-full p-2 hover:bg-white/10"
          >
            <ChevronDown size={28} />
          </button>
          <p className="text-xs uppercase tracking-widest opacity-75">Tocando agora</p>
          <Link
            to="/m/$slug"
            params={{ slug: current.slug }}
            onClick={() => setExpanded(false)}
            className="rounded-full p-2 hover:bg-white/10"
            aria-label="Abrir página da música"
          >
            <ListMusic size={22} />
          </Link>
        </div>

        <Cover
          src={current.coverUrl}
          alt={current.title}
          className="mt-6 aspect-square w-full rounded-xl shadow-2xl"
        />

        <div className="mt-8">
          <h2 className="font-hand text-3xl leading-tight">{current.title}</h2>
          <p className="mt-1 text-sm opacity-75">
            {current.chapter ? `Capítulo ${current.chapter} · ` : ""}Café, Música e Cristo
          </p>
        </div>

        <div className="mt-6">
          <ProgressBar large />
        </div>
        <div className="mt-4">
          <MainControls large />
        </div>
        <div className="mt-6 hidden justify-center sm:flex">
          <VolumeControl />
        </div>

        {queue.length > 1 && (
          <div className="mt-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-75">
              A seguir
            </p>
            <ul className="space-y-1">
              {queue.map((t, i) => (
                <li key={`${t.id}-${i}`}>
                  <button
                    type="button"
                    onClick={() => playQueue(queue, i)}
                    className={`flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-white/10 ${i === index ? "bg-white/10" : ""}`}
                  >
                    <Cover src={t.coverUrl} alt={t.title} className="h-10 w-10 rounded" />
                    <span
                      className={`truncate ${i === index ? "font-semibold text-[var(--gold)]" : ""}`}
                    >
                      {t.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
