import { useQuery } from "@tanstack/react-query";
import { Info, Music2, Pause, Play, SkipForward, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { listSongs, toTracks } from "@/lib/api";
import { gameMusicState, nextTrack, playGameTrack, stopGameMusic, subscribeGameMusic, toggleGameMusic } from "@/lib/gameMusic";
import { usePlayer } from "@/components/player/PlayerProvider";
import { sfx } from "@/lib/sfx";

/** Lista das músicas do site + controles; toca de fundo enquanto a pessoa estiver nos jogos. */
export function MusicPicker({ compact = false }: { compact?: boolean }) {
  const st = useSyncExternalStore(subscribeGameMusic, gameMusicState, gameMusicState);
  const { close: closeSitePlayer } = usePlayer();
  const songs = useQuery({ queryKey: ["game-music-list"], queryFn: async () => toTracks(await listSongs()), staleTime: 5 * 60_000 });
  return (
    <div className={`theme-dark w-full text-left text-[var(--text)] ${compact ? "rounded-2xl bg-white/10 p-3" : ""}`}>
              <p className="flex items-center gap-2 text-sm font-extrabold"><Music2 size={16} className="text-[var(--brand)]" /> Músicas para jogar</p>
              {st.track && (
                <div className="mt-2 flex items-center gap-2 rounded-2xl bg-[var(--surface-2)] p-2">
                  <p className="min-w-0 flex-1 truncate pl-2 text-sm font-bold">{st.track.title}</p>
                  <button type="button" aria-label={st.playing ? "Pausar música" : "Tocar música"} onClick={toggleGameMusic} className="rounded-full bg-[var(--brand)] p-2 text-[var(--brand-ink)]">{st.playing ? <Pause size={16} /> : <Play size={16} />}</button>
                  <button type="button" aria-label="Próxima música" onClick={nextTrack} className="rounded-full bg-[var(--surface-3)] p-2"><SkipForward size={16} /></button>
                  <button type="button" aria-label="Fechar player" onClick={stopGameMusic} className="rounded-full bg-[var(--surface-3)] p-2"><X size={16} /></button>
                </div>
              )}
              <div className="mt-2 max-h-40 overflow-y-auto rounded-2xl">
                {songs.isLoading && <p className="p-3 text-sm text-[var(--text-muted)]">Carregando músicas…</p>}
                {songs.data?.map((t) => (
                  <button key={t.id} type="button" onClick={() => { closeSitePlayer(); playGameTrack(t, songs.data); }} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm ${st.track?.id === t.id ? "bg-[var(--brand)]/15 font-extrabold text-[var(--brand)]" : "font-semibold hover:bg-[var(--surface-2)]"}`}>
                    <span className="w-5 shrink-0 text-center">{st.track?.id === t.id && st.playing ? "🎵" : "▶"}</span>
                    <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">A música toca de fundo enquanto você estiver nos jogos e fecha sozinha ao sair.</p>
            </div>
  );
}

/** Botão de pause dos jogos: abre um menu com "como jogar" e o player de músicas do site. */
export function GameMenu({ title, howTo, onPause, onResume }: { title: string; howTo: string; onPause?: () => void; onResume?: () => void }) {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(false);

  useEffect(() => { if (open) onPause?.(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const shut = () => { setOpen(false); setInfo(false); onResume?.(); };

  return (
    <>
      <button type="button" aria-label="Pausar e abrir o menu" onClick={() => { sfx("click"); setOpen(true); }} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-extrabold text-[var(--text)]">
        <Pause size={13} /> Pause
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onPointerDown={(e) => e.stopPropagation()}>
          <div className="theme-dark max-h-[88vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--bg)] p-5 text-[var(--text)] shadow-2xl ring-1 ring-white/15">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Jogo pausado</p>
                <h2 className="text-xl font-black">{title}</h2>
              </div>
              <button type="button" aria-label="Fechar" onClick={shut} className="rounded-full bg-[var(--surface-2)] p-2"><X size={18} /></button>
            </div>
            <button type="button" onClick={shut} className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]"><Play size={18} /> Continuar jogando</button>
            <button type="button" onClick={() => setInfo((v) => !v)} className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] text-sm font-bold"><Info size={16} /> Como jogar</button>
            {info && <p className="mt-2 rounded-2xl bg-[var(--surface-2)] p-3 text-sm leading-relaxed text-[var(--text-muted)]">{howTo}</p>}

            <MusicPicker />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/** Botão "Escolher música" para as telas de início dos jogos: abre a mesma lista do pause. */
export function MusicButton({ className = "", light = false }: { className?: string; light?: boolean }) {
  const [open, setOpen] = useState(false);
  const st = useSyncExternalStore(subscribeGameMusic, gameMusicState, gameMusicState);
  return (
    <>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); sfx("click"); setOpen(true); }}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-bold ${light ? "bg-[var(--surface-2)] text-[var(--text)]" : "bg-white/15 text-white ring-1 ring-white/25"} ${className}`}
      >
        <Music2 size={16} /> {st.track ? `🎵 ${st.track.title}` : "Escolher música"}
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onPointerDown={(e) => e.stopPropagation()}>
          <div className="theme-dark max-h-[88vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--bg)] p-5 text-[var(--text)] shadow-2xl ring-1 ring-white/15">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-black">Escolher música</h2>
              <button type="button" aria-label="Fechar" onClick={() => setOpen(false)} className="rounded-full bg-[var(--surface-2)] p-2"><X size={18} /></button>
            </div>
            <MusicPicker />
            <button type="button" onClick={() => setOpen(false)} className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]">Pronto</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/** "i" padrão dos jogos: sempre redondo, do mesmo tamanho e centralizado embaixo; abre o "Como jogar". */
export function GameInfoButton({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 flex justify-center">
      <button type="button" aria-label="Como jogar" onClick={() => { sfx("click"); setOpen(true); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2a1f17] text-white ring-2 ring-white/40 active:scale-90"><Info size={24} /></button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <div className="max-h-[88svh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#1d1611] p-5 text-[#fff8ea] shadow-2xl ring-1 ring-white/15 [overflow-wrap:anywhere]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Como jogar">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Como jogar · {title}</h2>
              <button type="button" aria-label="Fechar" onClick={() => setOpen(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10"><X size={20} /></button>
            </div>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-white/85">{children}</div>
            <button type="button" onClick={() => setOpen(false)} className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]">Entendi</button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
