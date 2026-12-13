import { Link, useRouterState } from "@tanstack/react-router";
import {
  ChevronDown,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/api";
import { useDominantColor } from "@/lib/color";
import { Cover } from "@/components/site/Cover";
import { SoundBars } from "@/components/site/Decor";
import { CafesCount, CommentsSheet, LikeButton, SocialActions } from "@/components/site/Social";
import { ShareButton } from "@/components/site/ShareSheet";
import { songLink } from "@/lib/db";
import { usePlayer } from "./PlayerProvider";

function ProgressBar({ large = false }: { large?: boolean }) {
  const { currentTime, duration, seek } = usePlayer();
  const max = duration > 0 ? duration : 0;
  const pct = max > 0 ? (currentTime / max) * 100 : 0;
  if (large) {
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
        <div className="mt-1.5 flex justify-between text-xs tabular-nums text-[var(--text-muted)]">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-[var(--text-muted)]">
      <span className="w-10 text-right">{formatTime(currentTime)}</span>
      <input
        type="range"
        aria-label="Posição da música"
        min={0}
        max={max || 1}
        step={0.1}
        value={Math.min(currentTime, max || 1)}
        onChange={(e) => seek(Number(e.target.value))}
        className="player-range flex-1"
        style={{ ["--pct" as string]: `${pct}%` }}
      />
      <span className="w-10">{formatTime(duration)}</span>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  active = false,
  children,
  className = "",
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`relative rounded-full p-2 transition hover:scale-105 ${active ? "text-[var(--brand)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"} ${className}`}
    >
      {children}
      {active && (
        <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--brand)]" />
      )}
    </button>
  );
}

function Controls({ large = false }: { large?: boolean }) {
  const {
    buffering,
    isPlaying,
    toggle,
    next,
    previous,
    stop,
    repeat,
    cycleRepeat,
    shuffle,
    toggleShuffle,
  } = usePlayer();
  const s = large ? 26 : 18;
  return (
    <div className={`flex items-center justify-center ${large ? "w-full justify-between" : "gap-3"}`}>
      <IconButton label="Aleatório" onClick={toggleShuffle} active={shuffle}>
        <Shuffle size={s} />
      </IconButton>
      <IconButton label="Anterior" onClick={previous}>
        <SkipBack size={large ? 32 : 20} fill="currentColor" className="text-[var(--text)]" />
      </IconButton>
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pausar" : "Tocar"}
        className={`flex items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)] transition hover:scale-105 active:scale-95 ${large ? "h-[72px] w-[72px]" : "h-9 w-9"}`}
      >
        {buffering && isPlaying ? (
          <Loader2 size={large ? 30 : 18} className="animate-spin" />
        ) : isPlaying ? (
          <Pause size={large ? 32 : 18} fill="currentColor" />
        ) : (
          <Play size={large ? 32 : 18} fill="currentColor" className="translate-x-[1px]" />
        )}
      </button>
      <IconButton label="Próxima" onClick={next}>
        <SkipForward size={large ? 32 : 20} fill="currentColor" className="text-[var(--text)]" />
      </IconButton>
      <IconButton
        label={repeat === "off" ? "Repetir" : repeat === "all" ? "Repetir tudo" : "Repetir uma"}
        onClick={cycleRepeat}
        active={repeat !== "off"}
      >
        {repeat === "one" ? <Repeat1 size={s} /> : <Repeat size={s} />}
      </IconButton>
      {!large && (
        <IconButton label="Parar" onClick={stop} className="hidden lg:block">
          <Square size={14} fill="currentColor" />
        </IconButton>
      )}
    </div>
  );
}

function VolumeControl() {
  const { volume, setVolume } = usePlayer();
  const Icon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  return (
    <div className="flex items-center gap-1">
      <IconButton label={volume > 0 ? "Silenciar" : "Ativar som"} onClick={() => setVolume(volume > 0 ? 0 : 1)}>
        <Icon size={18} />
      </IconButton>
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
  const { current, isPlaying, toggle, setExpanded, currentTime, duration, buffering, error, close } = usePlayer();
  // arrastar o mini player para o lado fecha
  const [dragX, setDragX] = useState(0);
  const startX = useRef<number | null>(null);
  const startY = useRef(0);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const tint = useDominantColor(current?.coverUrl);
  const [commentsOpen, setCommentsOpen] = useState(false);
  // no leitor do livro o rodapé é do livro; a música continua tocando
  // nos jogos a tela fica só com o jogo (a música continua tocando)
  if (!current || pathname.startsWith("/ler/") || pathname.startsWith("/jogo-")) return null;
  const inAdmin = pathname.startsWith("/admin") || pathname.startsWith("/versiculo-do-dia");
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const subtitle =
    current.subtitle ?? (current.chapter ? `Capítulo ${current.chapter}` : "Café, Música e Cristo");
  const isEpisode = current.kind === "episode";

  return (
    <>
      {error && (
        <div
          role="alert"
          className={`fixed inset-x-2 z-40 rounded-lg bg-[#5a1d1d] px-4 py-2.5 text-sm text-white shadow-lg md:inset-x-auto md:bottom-[96px] md:left-1/2 md:w-[480px] md:-translate-x-1/2 ${inAdmin ? "bottom-[76px]" : "bottom-[calc(132px+env(safe-area-inset-bottom))]"}`}
        >
          {error}
        </div>
      )}
      {/* Celular: mini player flutuante acima do menu */}
      <div
        className={`theme-dark fixed inset-x-2 z-40 md:hidden ${inAdmin ? "bottom-2" : "bottom-[calc(64px+env(safe-area-inset-bottom))]"}`}
        onTouchStart={(e) => {
          startX.current = e.touches[0]!.clientX;
          startY.current = e.touches[0]!.clientY;
        }}
        onTouchMove={(e) => {
          if (startX.current == null) return;
          const dx = e.touches[0]!.clientX - startX.current;
          const dy = e.touches[0]!.clientY - startY.current;
          if (Math.abs(dx) > Math.abs(dy)) setDragX(dx);
        }}
        onTouchEnd={() => {
          if (Math.abs(dragX) > 110) {
            setDragX(dragX > 0 ? 600 : -600);
            setTimeout(() => {
              close();
              setDragX(0);
            }, 180);
          } else {
            setDragX(0);
          }
          startX.current = null;
        }}
      >
        <div
          className="overflow-hidden rounded-lg text-[var(--text)] shadow-xl"
          style={{
            backgroundColor: tint,
            transform: `translateX(${dragX}px)`,
            opacity: 1 - Math.min(Math.abs(dragX) / 300, 0.7),
            transition: startX.current == null ? "transform 0.2s ease, opacity 0.2s ease" : "none",
          }}
        >
          <div className="flex items-center gap-3 p-2">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              aria-label="Abrir player"
            >
              <Cover src={current.coverUrl} alt={current.title} className="h-10 w-10 rounded" />
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-semibold leading-tight break-words [overflow-wrap:anywhere]">{current.title}</p>
                <p className="truncate text-xs opacity-80">{subtitle}</p>
              </div>
            </button>
            {!isEpisode && (
              <span className="shrink-0 [&_button:not([aria-pressed=true])]:!text-[var(--text)]">
                <LikeButton songId={current.id} size={22} showCount={false} />
              </span>
            )}
            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? "Pausar" : "Tocar"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--on)]/60"
            >
              {buffering && isPlaying ? (
                <Loader2 size={22} className="animate-spin" />
              ) : isPlaying ? (
                <Pause size={24} fill="currentColor" />
              ) : (
                <Play size={24} fill="currentColor" />
              )}
            </button>
            <button
              type="button"
              onClick={close}
              aria-label="Fechar player"
              title="Fechar"
              className="-ml-1 flex h-9 w-8 shrink-0 items-center justify-center rounded-full opacity-80 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--on)]/60"
            >
              <X size={20} />
            </button>
          </div>
          <div className="h-[2px] bg-[var(--on)]/20">
            <div className="h-full bg-[var(--text)]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Computador: barra completa */}
      <div className="theme-dark fixed inset-x-0 bottom-0 z-40 hidden h-[88px] items-center gap-4 bg-[var(--bg)] px-4 text-[var(--text)] md:flex">
        <div className="flex w-[30%] min-w-0 items-center gap-3">
          <button type="button" onClick={() => setExpanded(true)} aria-label="Abrir player" className="group relative">
            <Cover src={current.coverUrl} alt={current.title} className="h-14 w-14 rounded-md" />
          </button>
          <div className="min-w-0">
            {isEpisode ? (
              <Link to="/podcast" className="line-clamp-2 block text-sm font-semibold leading-tight hover:underline">
                {current.title}
              </Link>
            ) : (
              <Link
                to="/m/$slug"
                params={{ slug: current.slug }}
                className="line-clamp-2 block text-sm font-semibold leading-tight hover:underline"
              >
                {current.title}
              </Link>
            )}
            <p className="truncate text-xs text-[var(--text-muted)]">{subtitle}</p>
          </div>
          {!isEpisode && (
            <SocialActions
              songId={current.id}
              title={current.title}
              slug={current.slug}
              media={{ coverUrl: current.coverUrl, audioUrl: current.audioUrl, artist: current.artist, duration: current.duration }}
              onComment={() => setCommentsOpen(true)}
              size={18}
              className="shrink-0"
            />
          )}
        </div>
        <div className="flex w-[40%] max-w-[720px] flex-col items-center gap-1">
          <Controls />
          <ProgressBar />
        </div>
        <div className="flex w-[30%] items-center justify-end gap-1">
          <VolumeControl />
          <IconButton label="Tela cheia" onClick={() => setExpanded(true)}>
            <Maximize2 size={16} />
          </IconButton>
          <IconButton label="Fechar player" onClick={close}>
            <X size={18} />
          </IconButton>
        </div>
      </div>

      <FullPlayer tint={tint} onComment={() => setCommentsOpen(true)} />
      {!isEpisode && (
        <CommentsSheet
          songId={current.id}
          title={current.title}
          open={commentsOpen}
          onClose={() => setCommentsOpen(false)}
        />
      )}
    </>
  );
}

function FullPlayer({ tint, onComment }: { tint: string; onComment: () => void }) {
  const { current, expanded, setExpanded, queue, index, playQueue, isPlaying, currentTime, duration } = usePlayer();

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
    <div
      className="dark-scroll theme-dark fixed inset-0 z-50 overflow-y-auto text-[var(--text)] animate-in slide-in-from-bottom duration-300"
      style={{ background: `linear-gradient(180deg, ${tint} 0%, var(--bg) 85%)` }}
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pb-10 pt-[max(1rem,env(safe-area-inset-top))] lg:max-w-5xl">
        <div className="flex items-center justify-between py-2">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Fechar player"
            className="rounded-full p-2 hover:bg-[var(--on)]/10"
          >
            <ChevronDown size={28} />
          </button>
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-widest opacity-80">Tocando agora</p>
            <p className="text-sm font-semibold">Café, Música e Cristo</p>
          </div>
          <ShareButton
            payload={{
              title: current.title,
              text:
                current.kind === "episode"
                  ? `🎙️ Ouça "${current.title}" — Podcast Café, Música e Cristo`
                  : `🎧 Ouça "${current.title}" — Café, Música e Cristo`,
              url:
                current.kind === "episode"
                  ? `${typeof window !== "undefined" ? window.location.origin : ""}/podcast`
                  : songLink(current.slug),
              story:
                current.kind === "episode"
                  ? undefined
                  : {
                      title: current.title,
                      artist: current.artist,
                      coverUrl: current.coverUrl,
                      audioUrl: current.audioUrl,
                      url: songLink(current.slug),
                      slug: current.slug,
                      duration: current.duration || duration,
                      startAt: Math.max(0, currentTime - 2),
                    },
            }}
            size={22}
            className="rounded-full p-2 hover:bg-[var(--on)]/10"
          />
        </div>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Cover
            src={current.coverUrl}
            alt={current.title}
            className={`aspect-square w-full rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.5)] transition-transform duration-500 ${isPlaying ? "scale-100" : "scale-[0.94]"}`}
          />
          <div>
            <SoundBars
              bars={40}
              animated={isPlaying}
              className="mb-6 h-10 text-[var(--brand)]/70"
            />
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                {current.kind === "episode" ? (
                  <p className="text-2xl font-bold leading-tight sm:text-3xl break-words [overflow-wrap:anywhere]">{current.title}</p>
                ) : (
                  <Link
                    to="/m/$slug"
                    params={{ slug: current.slug }}
                    onClick={() => setExpanded(false)}
                    className="block text-2xl font-bold leading-tight hover:underline sm:text-3xl break-words [overflow-wrap:anywhere]"
                  >
                    {current.title}
                  </Link>
                )}
                <p className="mt-1 text-[var(--text-muted)]">
                  {current.subtitle ??
                    `${current.chapter ? `Capítulo ${current.chapter} · ` : ""}Café, Música e Cristo`}
                </p>
                {current.kind !== "episode" && (
                  <CafesCount songId={current.id} className="mt-2 text-sm font-semibold text-[var(--text)]/85" />
                )}
              </div>
            </div>
            {current.kind !== "episode" && (
              <SocialActions
                songId={current.id}
                title={current.title}
                slug={current.slug}
                media={{
                  coverUrl: current.coverUrl,
                  audioUrl: current.audioUrl,
                  artist: current.artist,
                  composer: current.composer,
                  chapter: current.chapter,
                  duration: current.duration,
                }}
                showDownload
                onComment={onComment}
                size={26}
                className="-ml-2 mt-4 [&_button:not([aria-pressed=true])]:!text-[var(--text)]"
              />
            )}
            <div className="mt-4">
              <ProgressBar large />
            </div>
            <div className="mt-4">
              <Controls large />
            </div>
            <div className="mt-6 hidden justify-center md:flex">
              <VolumeControl />
            </div>

            {queue.length > 1 && (
              <div className="mt-10 rounded-xl bg-black/25 p-4">
                <p className="mb-3 font-bold">A seguir</p>
                <ul className="space-y-1">
                  {queue.map((t, i) => (
                    <li key={`${t.id}-${i}`}>
                      <button
                        type="button"
                        onClick={() => playQueue(queue, i)}
                        className={`flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-[var(--on)]/10 ${i === index ? "bg-[var(--on)]/10" : ""}`}
                      >
                        <Cover src={t.coverUrl} alt="" className="h-10 w-10 rounded" />
                        <span className={`leading-snug ${i === index ? "font-semibold text-[var(--brand)]" : ""}`}>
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
      </div>
    </div>
  );
}
