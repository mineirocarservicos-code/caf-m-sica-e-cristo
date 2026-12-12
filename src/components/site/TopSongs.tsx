import { Pause, Play, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { artistOf, toTracks, type Song } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";
import { SoundBars, Vinyl } from "./Decor";

/** Top 10: a mais ouvida em cima, as outras logo abaixo. */
export function TopSongs({ songs }: { songs: Song[] }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);
  return (
    <ol className="space-y-1">
      {songs.map((song, i) => {
        const idx = tracks.findIndex((t) => t.id === song.id);
        const isCurrent = current?.id === song.id;
        const play = () => {
          if (isCurrent) toggle();
          else if (idx >= 0) playQueue(tracks, idx);
        };
        return (
          <li key={song.id}>
            <button
              type="button"
              onClick={play}
              disabled={idx < 0}
              className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-[var(--surface-2)] disabled:opacity-60 ${isCurrent ? "bg-[var(--surface-2)]" : ""}`}
            >
              <span
                className={`w-7 shrink-0 text-center text-xl font-extrabold tabular-nums ${i === 0 ? "text-[var(--brand)]" : "text-[var(--text-muted)]"}`}
              >
                {i + 1}
              </span>
              <Cover src={fileUrl("covers", song.cover_path)} alt={song.title} className="h-12 w-12 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-bold ${isCurrent ? "text-[var(--brand)]" : ""}`}>{song.title}</span>
                <span className="block truncate text-sm text-[var(--text-muted)]">{artistOf(song)}</span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                {isCurrent && isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Top 10 em vitrine: destaque para a número 1 e carrossel de capas grandes. */
export function TopShowcase({ songs }: { songs: Song[] }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);
  const playSong = (song: Song) => {
    const idx = tracks.findIndex((t) => t.id === song.id);
    if (current?.id === song.id) toggle();
    else if (idx >= 0) playQueue(tracks, idx);
  };
  const first = songs[0];
  if (!first) return null;
  const rest = songs.slice(1);
  const playing = (s: Song) => current?.id === s.id && isPlaying;
  return (
    <div>
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,340px)_1fr] sm:gap-12">
        <button type="button" onClick={() => playSong(first)} aria-label={`Tocar ${first.title}`} className="lift group relative mx-auto block w-full max-w-[340px] overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
          <Cover src={fileUrl("covers", first.cover_path)} alt={first.title} className="aspect-square w-full" />
          <span className="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] shadow-lg transition group-hover:scale-105">
            {playing(first) ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
          </span>
        </button>
        <div>
          <p className="kicker">Nº 1 · a mais ouvida</p>
          <h3 className="display mt-2 text-3xl font-semibold leading-tight sm:text-5xl">{first.title}</h3>
          <p className="mt-2 text-[var(--text-muted)]">{artistOf(first)}</p>
          <button type="button" onClick={() => playSong(first)} className="btn btn-primary mt-6">
            {playing(first) ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {playing(first) ? "Pausar" : "Ouvir agora"}
          </button>
        </div>
      </div>
      {!!rest.length && (
        <div className="snap-row -mx-5 mt-10 flex gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8">
          {rest.map((song, i) => (
            <button key={song.id} type="button" onClick={() => playSong(song)} className="lift group w-[150px] shrink-0 text-left sm:w-[190px]">
              <span className="relative block overflow-hidden rounded-xl">
                <Cover src={fileUrl("covers", song.cover_path)} alt={song.title} className="aspect-square w-full" />
                <span className="absolute left-2 top-1 text-3xl font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,.8)]">{i + 2}</span>
                <span className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] opacity-95 shadow-md sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                  {playing(song) ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                </span>
              </span>
              <span className={`mt-2 block truncate text-[15px] font-bold ${current?.id === song.id ? "text-[var(--brand)]" : ""}`}>{song.title}</span>
              <span className="block truncate text-sm text-[var(--text-muted)]">{artistOf(song)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Cantor e compositor, um embaixo do outro (quebra linha se precisar). */
const credits = (song: Song) => {
  const singer = artistOf(song);
  const comp = song.composer?.trim();
  return comp && comp !== singer ? `${singer} · Composição: ${comp}` : singer;
};

const fmt = (t: number) => {
  const n = Math.max(0, Math.floor(t || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};

/** Top 10 com cara de player de música: disco, controles, barra de progresso e fila. */
export function TopPlayer({ songs }: { songs: Song[] }) {
  const { current, isPlaying, currentTime, duration, shuffle, playQueue, toggle, next, previous, seek, toggleShuffle } = usePlayer();
  const tracks = toTracks(songs);
  const inList = !!current && songs.some((x) => x.id === current.id);
  const shown = (inList ? songs.find((x) => x.id === current!.id) : null) ?? songs[0];
  if (!shown) return null;
  const playing = inList && isPlaying;
  const pos = songs.findIndex((x) => x.id === shown.id) + 1;
  const playSong = (song: Song) => {
    const idx = tracks.findIndex((t) => t.id === song.id);
    if (current?.id === song.id) toggle();
    else if (idx >= 0) playQueue(tracks, idx);
  };
  const t = inList ? currentTime : 0;
  const d = inList ? duration : 0;
  const pct = d > 0 ? Math.min(100, (t / d) * 100) : 0;
  const cover = fileUrl("covers", shown.cover_path);
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] bg-[#0a0705] ring-1 ring-white/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)]">
      {cover && <img src={cover} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-3xl" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/70" />
      <div className="relative">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)] sm:px-7">
          <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${playing ? "bg-[var(--brand-strong)]" : "bg-white/30"}`} />{playing ? "Tocando agora" : "Café, Música e Cristo · Top 10"}</span>
          <SoundBars bars={14} animated={playing} className="h-4 w-16 text-[var(--brand-strong)]" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 p-3 sm:p-7 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-10">
          {/* disco + controles */}
          <div>
            <div className="relative mx-auto w-full max-w-[420px] pr-[22%]">
              <Vinyl label={cover} spinning={playing} className="absolute inset-y-[3%] right-0 w-[78%]" />
              <button type="button" onClick={() => playSong(shown)} aria-label={`Tocar ${shown.title}`} className="relative block w-full overflow-hidden rounded-xl shadow-[0_20px_40px_-12px_rgba(0,0,0,.9)]">
                <Cover src={cover} alt={shown.title} className="aspect-square w-full" />
              </button>
            </div>
            <div className="mt-6 text-center md:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Nº {pos}</p>
              <h3 className="display mt-1 truncate text-2xl font-semibold sm:text-3xl">{shown.title}</h3>
              <p className="truncate text-[var(--text-muted)]">{artistOf(shown)}</p>
            </div>
            <div className="mt-4">
              <input
                type="range"
                min={0}
                max={d || 1}
                step={0.5}
                value={t}
                disabled={!inList || d <= 0}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Posição da música"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[var(--brand-strong)] disabled:cursor-default"
                style={{ background: `linear-gradient(to right, var(--brand-strong) ${pct}%, rgba(255,255,255,.18) ${pct}%)` }}
              />
              <div className="mt-1 flex justify-between text-xs tabular-nums text-[var(--text-muted)]"><span>{fmt(t)}</span><span>{fmt(d)}</span></div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-5 md:justify-start">
              <button type="button" onClick={toggleShuffle} aria-label="Aleatório" className={`p-2 ${shuffle ? "text-[var(--brand-strong)]" : "text-[var(--text-muted)]"}`}><Shuffle size={20} /></button>
              <button type="button" onClick={() => (inList ? previous() : playSong(songs[0]!))} aria-label="Anterior" className="p-2"><SkipBack size={26} fill="currentColor" /></button>
              <button type="button" onClick={() => playSong(shown)} aria-label={playing ? "Pausar" : "Tocar"} className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] shadow-[0_12px_30px_-8px_rgba(125,154,50,.8)] transition hover:scale-105 active:scale-95">
                {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-0.5" />}
              </button>
              <button type="button" onClick={() => (inList ? next() : playSong(songs[1] ?? songs[0]!))} aria-label="Próxima" className="p-2"><SkipForward size={26} fill="currentColor" /></button>
            </div>
          </div>
          {/* fila */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Fila · mais ouvidas</p>
            <ol className="space-y-0.5 md:max-h-[520px] md:overflow-y-auto md:pr-1 [scrollbar-width:thin]">
              {songs.map((song, i) => {
                const isCur = current?.id === song.id;
                return (
                  <li key={song.id}>
                    <button type="button" onClick={() => playSong(song)} className={`group flex w-full items-center gap-2 rounded-xl py-1.5 pl-0.5 pr-1 text-left transition hover:bg-white/10 ${isCur ? "bg-white/10" : ""}`}>
                      <span className="flex w-5 shrink-0 justify-center text-sm font-bold tabular-nums text-[var(--text-muted)]">
                        {isCur && isPlaying ? <SoundBars bars={4} className="h-4 w-4 text-[var(--brand-strong)]" /> : i + 1}
                      </span>
                      <Cover src={fileUrl("covers", song.cover_path)} alt={song.title} className="h-11 w-11 shrink-0 rounded-md" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[15px] font-bold leading-tight ${isCur ? "text-[var(--brand-strong)]" : ""}`}>{song.title}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-[var(--text-muted)]">{credits(song)}</span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 opacity-80 transition group-hover:bg-[var(--brand)] group-hover:opacity-100">
                        {isCur && isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
