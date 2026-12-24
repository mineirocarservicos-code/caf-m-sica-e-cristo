import { fraseDoVersiculo } from "@/lib/fraseDoVersiculo";
import { proximaFrase } from "@/lib/frasesEfeito";
import { phraseShareText, songShareText, verseShareText } from "@/lib/shareText";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarClock, Copy, Download, Image as ImageIcon, Loader2, Music2, Pause, Play, Quote, Search, Send, Shuffle, Sparkles, X } from "lucide-react";
import { Portal } from "@/components/Portal";
import { CupWait } from "@/components/site/WaitOverlay";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cacheGet, cacheSet, loadBlob, saveBlob, useCached } from "@/lib/studioCache";
import { ShareSheet, type SharePayload } from "@/components/site/ShareSheet";
import { dateLabel } from "@/components/site/DailyVerseCard";
import { adminListSongs, listSongs, toTrack, type Song } from "@/lib/api";
import { cleanCues, cueAt, loadClipAudio } from "@/lib/songStory";
import { useSiteSettings } from "@/lib/content";
import { db, siteOrigin, songLink } from "@/lib/db";
import { dayIndex, getDailyVerse, getVerseOption, todayKey, verseText } from "@/lib/dailyVerse";
import {
  Q_H,
  Q_W,
  QUOTE_SECONDS,
  STYLE_LABEL,
  drawQuoteFrame,
  makeQuoteVideo,
  prepareQuote,
  quoteImage,
  type QuoteMusic,
  type QuotePrepared,
  type QuoteStyle,
} from "@/lib/quoteVideo";
import { downloadBlob } from "@/lib/verseImage";

export const Route = createFileRoute("/admin/estudio")({
  component: () => <StudioApp admin />,
});

// No painel (admin) o Estúdio vê todas as músicas e tem a aba Automático; para o usuário Pro
// (página /criar) é o mesmo Estúdio, só com as músicas publicadas e sem a parte de postagem.
const AdminCtx = createContext(true);
function useStudioSongs() {
  const admin = useContext(AdminCtx);
  return useQuery({ queryKey: ["studio-songs", admin], queryFn: admin ? adminListSongs : listSongs });
}

type Tab = "versiculo" | "frase" | "musica" | "auto";

const TABS: { id: Tab; label: string; short: string; icon: typeof BookOpen }[] = [
  { id: "versiculo", label: "Versículo do dia", short: "Versículo", icon: BookOpen },
  { id: "frase", label: "Frase de impacto", short: "Frase", icon: Quote },
  { id: "musica", label: "Trecho de música", short: "Música", icon: Music2 },
  { id: "auto", label: "Automático", short: "Auto", icon: CalendarClock },
];

const field = "st-field";

export function StudioApp({ admin = false }: { admin?: boolean }) {
  const [tab, setTab] = useState<Tab>("versiculo");
  const tabs = admin ? TABS : TABS.filter((t) => t.id !== "auto");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("aba") === "auto") setTab("auto");
  }, []);
  return (
    <AdminCtx.Provider value={admin}>
    <div
      className="studio max-w-3xl"
      style={admin ? undefined : ({ "--edge": "oklch(1 0 0 / 11%)", "--muted-ink": "var(--text-muted)" } as CSSProperties)}
    >
      {admin && <h1>Estúdio</h1>}
      {admin && <p className="mt-1 text-sm text-[var(--muted-ink)]">Vídeos curtos para TikTok, Instagram e Status.</p>}
      <div className="st-tabs mt-4" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className="st-tab" data-on={tab === t.id}>
            <t.icon size={16} />
            <span>{t.short}</span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === "versiculo" && <VerseStudio />}
        {tab === "frase" && <PhraseStudio />}
        {tab === "musica" && <MusicStudio />}
        {admin && tab === "auto" && <AutoStudio />}
      </div>
      <style>{STUDIO_CSS}</style>
    </div>
    </AdminCtx.Provider>
  );
}

const STUDIO_CSS = `
.studio .st-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--surface-2);border:1px solid var(--edge)}
.studio .st-tab{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 6px;border-radius:10px;font-size:13px;font-weight:700;color:var(--text-muted);transition:background .15s,color .15s}
.studio .st-tab[data-on="true"]{background:var(--brand);color:var(--brand-ink)}
.studio .st-card{background:var(--surface);border:1px solid var(--edge);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:14px}
.studio .st-label{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted)}
.studio .st-field{width:100%;min-height:44px;border-radius:12px;padding:10px 12px;font-weight:600}
.studio .st-styles{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.studio .st-style{display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 10px;border-radius:12px;border:1.5px solid var(--edge);background:var(--surface-2);font-size:12px;font-weight:700;color:var(--text-muted)}
.studio .st-style i{display:block;width:44px;aspect-ratio:9/12;border-radius:8px;border:1px solid rgba(255,255,255,.12)}
.studio .st-style[data-on="true"]{border-color:var(--brand);color:var(--text)}
.studio .btn-studio{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:9999px;background:var(--brand);color:var(--brand-ink);font-size:14px;font-weight:800;width:100%}
.studio .btn-studio:disabled{opacity:.45}
.studio .btn-studio-alt{background:transparent;color:var(--text);border:1.5px solid var(--edge)}
.studio .btn-mini{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border-radius:9999px;background:var(--surface-3);color:var(--text);border:1px solid var(--edge);font-size:13px;font-weight:700;white-space:nowrap}
.studio .st-verse{border-radius:14px;padding:14px;background:var(--surface-2);border:1px solid var(--edge)}
.studio .st-row{display:flex;flex-wrap:wrap;gap:8px}\n.studio .st-row>.btn-mini{flex:1 1 150px;white-space:normal;text-align:center;padding:8px 12px;line-height:1.2}\n.studio .st-row>.st-field{flex:1 1 150px;width:auto;min-width:0}
.studio .st-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9999px;font-size:13px;font-weight:800}
.studio .st-badge-ok{background:rgba(34,197,94,.18);color:#4ade80;border:1px solid rgba(34,197,94,.5)}
.studio .st-badge-err{background:rgba(239,68,68,.16);color:#f87171;border:1px solid rgba(239,68,68,.5)}
.studio .st-badge-wait{background:rgba(245,158,11,.16);color:#fbbf24;border:1px solid rgba(245,158,11,.5)}
.studio .st-badge-off{background:var(--surface-3);color:var(--text-muted);border:1px solid var(--edge)}
.studio .st-bar{position:relative;height:56px;border-radius:12px;background:var(--surface-3);border:1px solid var(--edge);touch-action:none;cursor:pointer;overflow:hidden;background-image:repeating-linear-gradient(90deg,var(--edge) 0 2px,transparent 2px 8px)}
.studio .st-win{position:absolute;top:0;bottom:0;min-width:34px;border-radius:10px;background:color-mix(in oklab,var(--brand) 55%,transparent);border:2px solid var(--brand);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--brand-ink);pointer-events:none}
.studio .st-win b{background:var(--brand);padding:1px 6px;border-radius:6px}
.studio .st-cues{position:relative;height:176px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;border-radius:12px;background:var(--surface-3);border:1px solid var(--edge);padding:6px;scrollbar-width:none}
.studio .st-cue{display:block;width:100%;text-align:left;border-radius:10px;padding:8px 10px;font-size:15px;line-height:1.3;color:var(--text-muted);background:transparent;border:0;cursor:pointer}
.studio .st-cue[data-in]{color:var(--text);background:color-mix(in oklab,var(--brand) 16%,transparent)}
.studio .st-cue[data-now]{color:var(--text);font-weight:800}
`;

const STYLE_SWATCH: Record<QuoteStyle, string> = {
  clean: "linear-gradient(#e8e4de,#e6dac8)",
  cafe: "linear-gradient(#000,#1a1a1a)",
};

function StyleChips({ value, onChange }: { value: QuoteStyle; onChange: (s: QuoteStyle) => void }) {
  return (
    <div>
      <div className="st-label mb-2">Estilo</div>
      <div className="st-styles">
        {(Object.keys(STYLE_LABEL) as QuoteStyle[]).map((s) => (
          <button key={s} type="button" className="st-style" data-on={value === s} onClick={() => onChange(s)}>
            <i style={{ background: STYLE_SWATCH[s] }} />
            {STYLE_LABEL[s]}
          </button>
        ))}
      </div>
    </div>
  );
}

type MusicChoice = { songId: string; start: number };

const fmt = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;

/** Música de fundo opcional: escolhe a música, ouve e arrasta a janela de 50 segundos. */
function BackgroundMusic({ value, onChange }: { value: MusicChoice; onChange: (v: MusicChoice) => void }) {
  const songs = useStudioSongs();
  const song = songs.data?.find((s) => s.id === value.songId);
  const track = song ? toTrack(song) : null;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const [dur, setDur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cues = useMemo(() => cleanCues(song?.lyrics_sync), [song]);
  const hasLyrics = cues.length > 0;
  const [now, setNow] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const userScrollAt = useRef(0);
  const total = dur || track?.duration || 0;
  const win = Math.min(QUOTE_SECONDS, total || QUOTE_SECONDS);
  const maxStart = Math.max(0, total - win);
  const start = Math.min(value.start, maxStart);

  useEffect(() => {
    setDur(0);
    setPlaying(false);
  }, [value.songId]);

  // para de tocar quando passa do fim da janela
  const onTime = () => {
    const a = audioRef.current;
    if (a) setNow(a.currentTime);
    if (a && playing && a.currentTime >= start + win) {
      a.pause();
      setPlaying(false);
    }
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.currentTime = start;
      void a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  // toca numa frase da letra: o trecho começa nela (igual à tela de compartilhar a música)
  const LEAD = 0.4;
  const pickCue = (t: number) => {
    const s = Math.max(0, Math.min(t - LEAD, maxStart));
    onChange({ ...value, start: s });
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = s;
    void a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const playingCue = hasLyrics && playing ? cueAt(cues, now) : -1;
  useEffect(() => {
    if (playingCue < 0) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cue="${playingCue}"]`);
    // enquanto o dedo está rolando a letra, a rolagem automática não mexe (senão a lista "foge" do dedo)
    if (Date.now() - userScrollAt.current < 3500) return;
    if (el && listRef.current) listRef.current.scrollTo({ top: el.offsetTop - listRef.current.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" });
  }, [playingCue]);

  // arrastar (ou tocar na barra) move a janela
  const move = (clientX: number) => {
    const el = barRef.current;
    if (!el || !total) return;
    const r = el.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const s = Math.round(Math.min(maxStart, Math.max(0, frac * total - win / 2)));
    onChange({ ...value, start: s });
    const a = audioRef.current;
    if (a && playing) a.currentTime = s;
  };

  return (
    <div className="st-verse space-y-2">
      <label className="block">
        <span className="st-label">Música de fundo (opcional)</span>
        <select value={value.songId} onChange={(e) => onChange({ songId: e.target.value, start: 0 })} className={`${field} mt-1`}>
          <option value="">Sem música</option>
          {songs.data?.filter((s) => s.audio_path).map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      {track && (
        <div className="space-y-2">
          <audio
            ref={audioRef}
            src={track.audioUrl}
            preload="metadata"
            onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 0)}
            onTimeUpdate={onTime}
            onEnded={() => setPlaying(false)}
          />
          {hasLyrics ? (
            <div>
              <p className="st-label" style={{ marginBottom: 6 }}>Role a letra e toque onde quer começar</p>
              <div
                ref={listRef}
                className="st-cues"
                onTouchStart={() => { userScrollAt.current = Date.now(); }}
                onTouchMove={() => { userScrollAt.current = Date.now(); }}
                onWheel={() => { userScrollAt.current = Date.now(); }}
                onTouchEnd={() => { userScrollAt.current = Date.now(); }}
              >
                {cues.map((c, i) => (
                  <button
                    key={`${c.t}-${i}`}
                    type="button"
                    data-cue={i}
                    data-in={c.t >= start && c.t < start + win ? "1" : undefined}
                    data-now={i === playingCue ? "1" : undefined}
                    onClick={() => pickCue(c.t)}
                    className="st-cue"
                  >
                    {c.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
          <div
              ref={barRef}
              className="st-bar"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e.clientX);
              }}
              onPointerMove={(e) => e.buttons > 0 && move(e.clientX)}
            >
              {total > 0 && (
                <div className="st-win" style={{ left: `${(start / total) * 100}%`, width: `${(win / total) * 100}%` }}>
                  <b>{fmt(start)}</b>
                </div>
              )}
            </div>
          )}
          <div className="st-row" style={{ alignItems: "center", justifyContent: "space-between" }}>
            <button type="button" onClick={toggle} className="btn-mini">
              {playing ? <Pause size={15} /> : <Play size={15} />} {playing ? "Parar" : "Ouvir o trecho"}
            </button>
            <span className="text-xs font-bold text-[var(--muted-ink)]">
              {fmt(start)} – {fmt(start + win)}
              {total ? ` de ${fmt(total)}` : ""}
            </span>
          </div>
          <p className="text-xs text-[var(--muted-ink)]">{hasLyrics ? "Toque numa frase para a música começar nela." : "Esta música ainda não tem letra sincronizada. Arraste o quadrado para escolher onde ela começa."}</p>
        </div>
      )}
    </div>
  );
}

function pickMusic(songs: Song[] | undefined, c: MusicChoice): QuotePreparedInput["music"] {
  const song = songs?.find((s) => s.id === c.songId);
  const track = song ? toTrack(song) : null;
  if (!song || !track) return undefined;
  return { url: track.audioUrl, start: c.start, duration: track.duration ?? 0, title: song.title };
}

/** "Salmos 23:1-6" + versículos [1,2,3] → "Salmos 23:1-3". */
function shortRef(ref: string, nums: number[]) {
  const base = ref.replace(/:\d.*$/, "");
  const parts: string[] = [];
  let i = 0;
  while (i < nums.length) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j]! + 1) j++;
    parts.push(j > i ? `${nums[i]}-${nums[j]}` : `${nums[i]}`);
    i = j + 1;
  }
  return `${base}:${parts.join(",")}`;
}

type VerseFound = Awaited<ReturnType<typeof getVerseOption>>;
const REF_RE = /^\s*[1-3]?\s?[A-Za-zÀ-ÿ]{2,}\.?\s+\d{1,3}(?:\s*[:.,]\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?)?\s*$/;

/** Quando a pessoa digita uma referência bíblica (Sl 23, João 3:16), busca o versículo e entrega para trocar o texto. */
function useVerseFromRef(ref: string, known: string, onFound: (v: VerseFound) => void) {
  const last = useRef(known.toLowerCase());
  const cb = useRef(onFound);
  cb.current = onFound;
  useEffect(() => {
    last.current = known.toLowerCase();
  }, [known]);
  useEffect(() => {
    const r = ref.trim();
    if (!REF_RE.test(r) || r.toLowerCase() === last.current) return;
    let cancelled = false;
    const t = setTimeout(() => {
      getVerseOption({ ref: r })
        .then((v) => {
          if (cancelled) return;
          last.current = v.verseRef.toLowerCase();
          cb.current(v);
        })
        .catch(() => undefined);
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [ref]);
}

function VerseStudio() {
  const settings = useSiteSettings();
  const [date, setDate] = useCached("v:date", todayKey());
  const [style, setStyle] = useCached<QuoteStyle>("v:style", "clean");
  const [scene, setScene] = useCached<QuotePreparedInput | null>("v:scene", null);
  const [open, setOpen] = useState(false);
  const [fraseN, setFraseN] = useState(0);
  const [mus, setMus] = useCached<MusicChoice>("v:mus", { songId: "", start: 0 });
  const allSongs = useStudioSongs();
  const [pick, setPick] = useCached<{ verseRef: string; verses: { number: number; text: string }[] } | null>("v:pick", null);
  const [typed, setTyped] = useCached("v:typed", "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [offset, setOffset] = useCached("v:offset", 0);
  // trecho que vai para o vídeo: versículos marcados (e o texto pode ser editado à mão)
  const [sel, setSel] = useCached<number[]>("v:sel", []);
  const [text, setText] = useCached("v:text", "");
  const [refText, setRefText] = useCached("v:refText", "");
  const footer = footerOf(settings.site_url);
  // digitou outra referência na caixa "Referência": troca o texto pelo versículo dela
  useVerseFromRef(refText, pick?.verseRef ?? "", (v) => setPick(v));

  // ao voltar para a tela, mantém o que já estava (versículo, trecho marcado e texto editado)
  const restored = useRef(pick !== null);
  // carrega o versículo do dia escolhido (some a escolha manual ao mudar a data)
  useEffect(() => {
    if (restored.current) {
      restored.current = false;
      return;
    }
    let dead = false;
    setErr(null);
    setOffset(0);
    getDailyVerse(date)
      .then((v) => !dead && setPick({ verseRef: v.verseRef, verses: v.verses }))
      .catch(() => !dead && setErr("Não consegui buscar o versículo agora."));
    return () => {
      dead = true;
    };
  }, [date]);

  const restoredSel = useRef(pick !== null);
  useEffect(() => {
    if (!pick) return;
    if (restoredSel.current) {
      restoredSel.current = false;
      return;
    }
    setSel(pick.verses.map((v) => v.number));
  }, [pick]);

  const restoredText = useRef(pick !== null);
  useEffect(() => {
    if (!pick) return;
    if (restoredText.current) {
      restoredText.current = false;
      return;
    }
    const chosen = pick.verses.filter((v) => sel.includes(v.number));
    setText(verseText(chosen.length ? chosen : pick.verses));
    setRefText(chosen.length && chosen.length < pick.verses.length ? shortRef(pick.verseRef, chosen.map((v) => v.number)) : pick.verseRef);
  }, [pick, sel]);

  const swap = async () => {
    setBusy(true);
    setErr(null);
    try {
      const next = offset + 1;
      setOffset(next);
      setPick(await getVerseOption({ index: dayIndex(date) + next }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não consegui trocar agora.");
    } finally {
      setBusy(false);
    }
  };

  const useTyped = async () => {
    if (!typed.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      setPick(await getVerseOption({ ref: typed.trim() }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não achei esse versículo.");
    } finally {
      setBusy(false);
    }
  };

  const generate = () => {
    if (!pick || !text.trim()) return;
    setScene({
      text: text.trim(),
      reference: refText.trim(),
      kicker: "Versículo do dia",
      style,
      footer,
      key: `${date}-${refText}-${style}-${Date.now()}`,
      share: `${verseShareText()}\n${verseLink(refText.trim())}`,
      file: `versiculo-${date}`,
      music: pickMusic(allSongs.data, mus),
    });
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="st-card" data-card>
        <div>
          <div className="st-label mb-2">Versículo</div>
          <div className="st-verse space-y-2">
            {pick ? (
              <>
                {pick.verses.length > 1 && (
                  <div>
                    <div className="st-label mb-1">Toque nos versículos que quer usar</div>
                    <div className="flex flex-wrap gap-1.5">
                      {pick.verses.map((v) => (
                        <button
                          key={v.number}
                          type="button"
                          className="btn-mini"
                          style={sel.includes(v.number) ? { background: "var(--brand)", color: "var(--brand-ink)", minHeight: 34 } : { minHeight: 34 }}
                          onClick={() => setSel((c) => (c.includes(v.number) ? c.filter((n) => n !== v.number) : [...c, v.number].sort((x, y) => x - y)))}
                        >
                          {v.number}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <label className="block">
                  <span className="st-label">Texto do vídeo (apague o que não quer; *palavra* destaca)</span>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className={`${field} mt-1`} />
                </label>
                <label className="block">
                  <span className="st-label">Referência</span>
                  <input value={refText} onChange={(e) => setRefText(e.target.value.slice(0, 40))} className={`${field} mt-1`} />
                </label>
                <div className="st-row">
                  <button
                    type="button"
                    onClick={() => {
                      const base = verseText(pick.verses.filter((v) => sel.includes(v.number)).length ? pick.verses.filter((v) => sel.includes(v.number)) : pick.verses);
                      setText(fraseDoVersiculo(base, fraseN));
                      setRefText("Café, Música e Cristo");
                      setFraseN((n) => n + 1);
                    }}
                    className="btn-mini"
                  >
                    <Sparkles size={15} /> Criar frase de efeito
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = pick.verses.filter((v) => sel.includes(v.number));
                      setText(verseText(chosen.length ? chosen : pick.verses));
                      setRefText(chosen.length && chosen.length < pick.verses.length ? shortRef(pick.verseRef, chosen.map((v) => v.number)) : pick.verseRef);
                    }}
                    className="btn-mini"
                  >
                    Voltar ao versículo
                  </button>
                </div>
              </>
            ) : (
              <Loader2 className="animate-spin" size={18} />
            )}
          </div>
          <div className="st-row mt-2">
            <button type="button" disabled={busy} onClick={() => void swap()} className="btn-mini">
              <Shuffle size={15} /> Trocar versículo
            </button>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value || todayKey())} className="st-field" aria-label="Dia" style={{ minWidth: 0 }} />
          </div>
          <div className="st-row mt-2">
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value.slice(0, 40))}
              onKeyDown={(e) => e.key === "Enter" && void useTyped()}
              placeholder="Ou digite: Sl 23 ou João 3:16-18"
              className="st-field"
            />
            <button type="button" disabled={busy || !typed.trim()} onClick={() => void useTyped()} className="btn-mini" aria-label="Buscar">
              <Search size={15} /> Buscar
            </button>
          </div>
        </div>
        <StyleChips value={style} onChange={setStyle} />
        <BackgroundMusic value={mus} onChange={setMus} />
        <button type="button" disabled={!pick || busy || !text.trim()} onClick={generate} className="btn-studio">
          <Sparkles size={18} /> Gerar vídeo
        </button>
        {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
      </div>
      {scene && <ResultModal scene={scene} cacheKey="v:result" open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} />}
    </div>
  );
}

function PhraseStudio() {
  const settings = useSiteSettings();
  const [text, setText] = useCached("f:text", "");
  const [ref, setRef] = useCached("f:ref", "");
  const [style, setStyle] = useCached<QuoteStyle>("f:style", "clean");
  const [scene, setScene] = useCached<QuotePreparedInput | null>("f:scene", null);
  const [open, setOpen] = useState(false);
  const [mus, setMus] = useCached<MusicChoice>("f:mus", { songId: "", start: 0 });
  const allSongs = useStudioSongs();
  const footer = footerOf(settings.site_url);
  // digitou uma referência bíblica na assinatura: traz o versículo para a caixa da frase
  useVerseFromRef(ref, "", (v) => {
    setText(verseText(v.verses).slice(0, 220));
    setRef(v.verseRef.slice(0, 60));
  });
  const generate = () => {
    if (!text.trim()) return;
    setScene({
      text: text.trim(),
      reference: ref.trim(),
      kicker: "Frase do dia",
      style,
      footer,
      key: `frase-${Date.now()}`,
      share: `${phraseShareText()}\n${siteLink()}`,
      file: "frase",
      music: pickMusic(allSongs.data, mus),
    });
    setOpen(true);
  };
  return (
    <div className="space-y-4">
      <div className="st-card">
        <button
          type="button"
          onClick={() => {
            setText(proximaFrase());
            setRef("Café, Música e Cristo");
          }}
          className="btn-studio btn-studio-alt"
        >
          <Sparkles size={18} /> Gerar frase de efeito
        </button>
        <label className="block">
          <span className="st-label">Frase de impacto</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 220))}
            rows={4}
            placeholder="Escreva a frase. Coloque *asteriscos* na palavra que quer destacar"
            className={`${field} mt-1`}
          />
        </label>
        <label className="block">
          <span className="st-label">Assinatura (opcional)</span>
          <input value={ref} onChange={(e) => setRef(e.target.value.slice(0, 60))} placeholder="Ex.: Café, Música e Cristo" className={`${field} mt-1`} />
        </label>
        <StyleChips value={style} onChange={setStyle} />
        <BackgroundMusic value={mus} onChange={setMus} />
        <button type="button" disabled={!text.trim()} onClick={generate} className="btn-studio">
          <Sparkles size={18} /> Gerar vídeo
        </button>
      </div>
      {scene && <ResultModal scene={scene} cacheKey="f:result" open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} />}
    </div>
  );
}

function MusicStudio() {
  const songs = useStudioSongs();
  const [id, setId] = useCached("m:id", "");
  const [open, setOpen] = useState(false);
  const song = songs.data?.find((s) => s.id === id);
  const track = song ? toTrack(song) : null;
  const url = song ? songLink(song.slug) : "";
  const noLyrics = !!song && !(Array.isArray(song.lyrics_sync) && song.lyrics_sync.length);

  // mesma janela do botão compartilhar da página de músicas (letra, fundo e disco iguais)
  const payload: SharePayload | null =
    song && track
      ? {
          title: track.title,
          text: songShareText(track.title),
          url,
          keepLast: true,
          story: {
            title: track.title,
            artist: track.artist,
            coverUrl: track.coverUrl,
            audioUrl: track.audioUrl,
            url,
            slug: song.slug,
            duration: track.duration ?? null,
            startAt: 0,
          },
        }
      : null;

  return (
    <div className="st-card">
      <p className="text-sm text-[var(--muted-ink)]">Escolha a música. Abre a mesma tela de compartilhar do site, com a letra passando.</p>
      <select value={id} onChange={(e) => setId(e.target.value)} className={field}>
        <option value="">Escolha uma música…</option>
        {songs.data?.map((s) => (
          <option key={s.id} value={s.id}>
            {s.title}
          </option>
        ))}
      </select>
      <button type="button" disabled={!track} onClick={() => setOpen(true)} className="btn-studio">
        <Music2 size={18} /> Criar trecho com áudio
      </button>
      {song && !track && <p className="text-sm font-semibold text-red-700">Esta música ainda não tem áudio.</p>}
      {song && track && noLyrics && (
        <p className="text-sm font-semibold text-[var(--brand)]">Esta música ainda não tem a letra sincronizada, por isso a letra não aparece. Marque em Músicas → a música → Letra sincronizada.</p>
      )}
      {payload && <ShareSheet open={open} onClose={() => setOpen(false)} payload={payload} />}
    </div>
  );
}

type QuotePreparedInput = {
  badge?: string | undefined;
  text: string;
  reference: string;
  kicker: string;
  style: QuoteStyle;
  footer: string;
  key: string;
  share: string;
  file: string;
  music?: { url: string; start: number; duration: number; title: string } | undefined;
};

/** Endereço do site (o mesmo que o site usa nos links das músicas). */
function siteLink() {
  return siteOrigin() || "https://cafemusicaecristo.com.br";
}

/** Endereço que aparece no rodapé do vídeo. */
function footerOf(_siteUrl?: string | null) {
  return siteLink().replace(/^https?:\/\//, "").replace(/^www\./, "");
}

/** Link do versículo: abre a tela do devocional já com o estudo daquele versículo. */
function verseLink(ref: string) {
  // versículos soltos ("23:1,3") viram um trecho contínuo ("23:1-3"), que o site entende
  const m = ref.match(/^(.*?:)\s*(\d[\d\s,-]*)$/);
  let r = ref.trim();
  if (m) {
    const nums = (m[2] ?? "").split(/[^\d]+/).filter(Boolean).map(Number);
    const lo = Math.min(...nums);
    const hi = Math.max(...nums);
    r = `${m[1]!.trim()}${lo}${hi > lo ? `-${hi}` : ""}`;
  }
  return `${siteLink()}/versiculo-do-dia?v=${encodeURIComponent(r)}`;
}


/** Pop-up que cobre a tela enquanto o vídeo é feito; quando termina, mostra a prévia e os botões de compartilhar e baixar. */
function ResultModal({ scene, cacheKey, open, onOpen, onClose }: { scene: QuotePreparedInput; cacheKey: string; open: boolean; onOpen: () => void; onClose: () => void }) {
  const [st, setSt] = useState({ ready: false, progress: 0, failed: false });
  const [prepared, setPrepared] = useState<QuotePrepared | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Primeiro prepara somente a arte estática. Nenhum quadro de vídeo é codificado aqui.
  useEffect(() => {
    if (!open) return;
    let dead = false;
    setPreparing(true);
    setPrepared(null);
    setConfirmed(false);
    setSt({ ready: false, progress: 0, failed: false });
    void prepareQuote(scene)
      .then((p) => {
        if (!dead) setPrepared(p);
      })
      .catch(() => {
        if (!dead) setPrepared(null);
      })
      .finally(() => {
        if (!dead) setPreparing(false);
      });
    return () => {
      dead = true;
    };
  }, [open, scene]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!prepared || !canvas || confirmed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Quadro congelado: exatamente a composição usada como primeiro quadro do vídeo.
    drawQuoteFrame(ctx, prepared, QUOTE_SECONDS, QUOTE_SECONDS * 24);
  }, [prepared, confirmed]);

  if (!open) {
    return (
      <button type="button" onClick={onOpen} className="btn-studio btn-studio-alt">
        <Play size={18} /> Ver o último vídeo gerado
      </button>
    );
  }

  const working = confirmed && !st.ready && !st.failed;
  return (
    <Portal>
      <div
        className="studio theme-dark"
        role="dialog"
        aria-modal="true"
        aria-label={confirmed ? "Gerando o seu vídeo" : "Pré-visualização do vídeo"}
        style={{ position: "fixed", inset: 0, zIndex: 120, background: "rgba(12,8,5,.97)", color: "var(--text, #f5ece0)", overflowY: "auto", overscrollBehavior: "contain", "--edge": "oklch(1 0 0 / 11%)", "--muted-ink": "var(--text-muted)" } as CSSProperties}
      >
        <style>{STUDIO_CSS}</style>
        <button
          type="button"
          onClick={() => working ? setConfirmCancel(true) : onClose()}
          aria-label={working ? "Solicitar cancelamento" : "Fechar"}
          className="btn-mini"
          style={{ position: "fixed", top: 12, right: 12, zIndex: 2, width: 44, height: 44, justifyContent: "center" }}
        >
          <X size={20} />
        </button>

        {working && <CupWait progress={st.progress} onCancel={() => setConfirmCancel(true)} />}
        {confirmCancel && working && (
          <div className="fixed inset-0 z-[5] flex items-center justify-center bg-black/75 px-5" role="alertdialog" aria-modal="true" aria-labelledby="cancel-video-title">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#21170f] p-5 text-center shadow-2xl">
              <p id="cancel-video-title" className="text-lg font-extrabold">Cancelar a geração do vídeo?</p>
              <p className="mt-2 text-sm text-[var(--text-muted)]">O vídeo não será concluído. Você poderá voltar e gerar novamente depois.</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setConfirmCancel(false)} className="btn-studio btn-studio-alt">Continuar gerando</button>
                <button type="button" onClick={onClose} className="btn-studio" style={{ background: "#b45309", color: "#fff" }}>Sim, cancelar</button>
              </div>
            </div>
          </div>
        )}
        {st.failed && (
          <div className="flex min-h-full flex-col items-center justify-center px-6 text-center">
            <p className="text-lg font-extrabold">Não consegui gerar agora</p>
            <p className="mt-1 max-w-xs text-sm text-[var(--text-muted)]">Feche e tente de novo em instantes.</p>
            <button type="button" onClick={() => { setConfirmed(false); setSt({ ready: false, progress: 0, failed: false }); }} className="btn-studio mt-5" style={{ maxWidth: 260 }}>Voltar à prévia</button>
          </div>
        )}

        {!confirmed && (
          <div className="mx-auto max-w-md px-4 pb-10 pt-16">
            <p className="mb-2 text-center text-xl font-extrabold">Pré-visualização</p>
            <p className="mb-4 text-center text-sm text-[var(--text-muted)]">Confira como o texto ficará sobre o fundo escolhido antes de gerar o vídeo.</p>
            <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl bg-black shadow-lg">
              {prepared ? (
                <canvas ref={previewRef} width={Q_W} height={Q_H} className="block h-auto w-full" />
              ) : (
                <div className="flex aspect-[9/16] items-center justify-center text-[var(--cream)]">
                  <Loader2 className="animate-spin" />
                </div>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
              {preparing || !prepared ? "Preparando a imagem de prévia…" : "Esta é a imagem congelada do vídeo. O vídeo ainda não foi gerado."}
            </p>
            <div className="mt-4 grid gap-2">
              <button type="button" disabled={!prepared || preparing} onClick={() => setConfirmed(true)} className="btn-studio">
                <Sparkles size={18} /> Gerar vídeo agora
              </button>
              <button type="button" onClick={onClose} className="btn-studio btn-studio-alt">Voltar e ajustar</button>
            </div>
          </div>
        )}

        {/* o vídeo é feito aqui dentro (escondido enquanto espera) e aparece quando fica pronto */}
        {confirmed && (
          <div className="mx-auto max-w-md px-4 pb-10 pt-14" style={working || st.failed ? { display: "none" } : undefined}>
            <p className="mb-3 text-center text-lg font-extrabold">Seu vídeo está pronto ✨</p>
            <Result scene={scene} cacheKey={cacheKey} onState={setSt} />
            <button type="button" onClick={onClose} className="btn-studio btn-studio-alt mt-3 w-full">Fechar</button>
          </div>
        )}
      </div>
    </Portal>
  );
}

/** Prévia ao vivo + vídeo pronto + compartilhar e baixar. */
type ResultCache = { scene: QuotePreparedInput; prepared: QuotePrepared | null; video: Blob | null; fallback: Blob | null };

function Result({ scene, cacheKey, onState }: { scene: QuotePreparedInput; cacheKey: string; onState?: ((s: { ready: boolean; progress: number; failed: boolean }) => void) | undefined }) {
  const [prepared, setPrepared] = useState<QuotePrepared | null>(null);
  const [video, setVideo] = useState<Blob | null>(null);
  const [fallback, setFallback] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const isAdmin = useContext(AdminCtx);

  // monta a cena e já começa a gerar o vídeo
  useEffect(() => {
    let dead = false;
    const ac = new AbortController();
    // já gerado antes para esta mesma cena? reaproveita, sem gerar de novo
    const saved = cacheGet<ResultCache>(cacheKey);
    if (saved && saved.scene === scene && saved.prepared && (saved.video || saved.fallback)) {
      setPrepared(saved.prepared);
      setVideo(saved.video);
      setFallback(saved.fallback);
      setError(saved.video ? null : "Este celular não faz vídeo; gerei uma imagem no lugar.");
      setProgress(1);
      setMsg(null);
      return;
    }
    setPrepared(null);
    setVideo(null);
    setFallback(null);
    setError(null);
    setProgress(0);
    setMsg(null);
    const tag = JSON.stringify(scene);
    void (async () => {
      try {
        const p = await prepareQuote(scene);
        if (dead) return;
        setPrepared(p);
        // o celular recarregou o site? usa o vídeo que já estava guardado no aparelho
        const disk = await loadBlob(cacheKey);
        if (dead) return;
        if (disk && disk.tag === tag) {
          const isVideo = disk.blob.type.startsWith("video");
          setVideo(isVideo ? disk.blob : null);
          setFallback(isVideo ? null : disk.blob);
          if (!isVideo) setError("Este celular não faz vídeo; gerei uma imagem no lugar.");
          setProgress(1);
          cacheSet(cacheKey, { scene, prepared: p, video: isVideo ? disk.blob : null, fallback: isVideo ? null : disk.blob } satisfies ResultCache);
          return;
        }
        try {
          let music: QuoteMusic | null = null;
          if (scene.music) {
            try {
              const audio = await loadClipAudio(scene.music.url, scene.music.start, QUOTE_SECONDS, scene.music.duration);
              music = { audio, start: scene.music.start };
            } catch {
              if (!dead) setMsg("Não consegui abrir a música; o vídeo sai sem som.");
            }
          }
          const blob = await makeQuoteVideo(p, (n) => !dead && setProgress(n), ac.signal, music);
          if (!dead) {
            setVideo(blob);
            cacheSet(cacheKey, { scene, prepared: p, video: blob, fallback: null } satisfies ResultCache);
            void saveBlob(cacheKey, blob, tag);
          }
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
          const img = await quoteImage(p);
          if (!dead) {
            cacheSet(cacheKey, { scene, prepared: p, video: null, fallback: img } satisfies ResultCache);
            void saveBlob(cacheKey, img, tag);
            setFallback(img);
            setError("Este celular não faz vídeo; gerei uma imagem no lugar.");
          }
        }
      } catch (e) {
        if (!dead) setError(e instanceof Error ? e.message : "Não consegui gerar agora.");
      }
    })();
    return () => {
      dead = true;
      ac.abort();
    };
  }, [scene]);

  // prévia ao vivo, em repetição
  useEffect(() => {
    const cv = cvRef.current;
    if (!prepared || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      const t = ((performance.now() - t0) / 1000) % 11.5; // a prévia repete os primeiros 10 s
      drawQuoteFrame(ctx, prepared, Math.min(t, 10), Math.floor(t * 24));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prepared]);

  const [png, setPng] = useState<Blob | null>(null);
  useEffect(() => {
    let dead = false;
    setPng(null);
    if (prepared) void quoteImage(prepared).then((b) => !dead && setPng(b)).catch(() => undefined);
    return () => {
      dead = true;
    };
  }, [prepared]);

  const blob = video ?? fallback;
  const isVideo = !!video;
  const name = `${scene.file}.${isVideo ? "mp4" : "png"}`;
  const type = isVideo ? "video/mp4" : "image/png";
  const ready = useMemo(() => !!blob, [blob]);
  useEffect(() => {
    onState?.({ ready, progress, failed: !!error && !blob });
  }, [ready, progress, error, blob]); // eslint-disable-line react-hooks/exhaustive-deps

  const share = async () => {
    if (!blob) return;
    // Instagram e TikTok ignoram o texto: deixa a legenda copiada para colar
    await navigator.clipboard?.writeText(scene.share).catch(() => undefined);
    const file = new File([blob], name, { type });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text: scene.share });
        return;
      } catch {
        return; // cancelou
      }
    }
    downloadBlob(blob, name);
    setMsg("Seu aparelho não abre o compartilhar com arquivo, então baixei. Poste pela galeria.");
  };

  return (
    <div className="st-card">
      <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl bg-black shadow-lg">
        {prepared ? (
          <canvas ref={cvRef} width={Q_W} height={Q_H} className="block h-auto w-full" />
        ) : (
          <div className="flex aspect-[9/16] items-center justify-center text-[var(--cream)]">
            <Loader2 className="animate-spin" />
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--muted-ink)]">
        {ready ? "Pronto! É assim que vai ficar (a prévia repete)." : prepared ? `Preparando o vídeo… ${Math.round(progress * 100)}%` : "Montando…"}
      </p>
      <div className="mt-1 grid gap-2">
        <button type="button" disabled={!ready} onClick={() => void share()} className="btn-studio">
          <Send size={18} /> Compartilhar
        </button>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(scene.share).then(() => setMsg("Texto com o link copiado. Cole na descrição ou no status."));
          }}
          className="btn-studio btn-studio-alt"
        >
          <Copy size={18} /> Copiar texto com o link
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!video}
            onClick={() => {
              if (!video) return;
              void navigator.clipboard?.writeText(scene.share).catch(() => undefined);
              downloadBlob(video, `${scene.file}.mp4`);
            }}
            className="btn-studio btn-studio-alt"
          >
            <Download size={18} /> Baixar vídeo
          </button>
          <button
            type="button"
            disabled={!png}
            onClick={() => {
              if (!png) return;
              void navigator.clipboard?.writeText(scene.share).catch(() => undefined);
              downloadBlob(png, `${scene.file}.png`);
            }}
            className="btn-studio btn-studio-alt"
          >
            <ImageIcon size={18} /> Baixar PNG
          </button>
        </div>
      </div>
      {isAdmin && (video || png || fallback) && (
        <ProgramarPost video={video} image={png ?? fallback} legendaInicial={scene.share} titulo={scene.reference || scene.kicker} />
      )}
      {!video && prepared && !fallback && <p className="flex items-center justify-center gap-1 text-xs text-[var(--muted-ink)]"><Play size={12} /> O vídeo libera quando terminar de preparar. O PNG já pode baixar.</p>}
      {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- programar no Metricool (só admin)

const REDES_POST = [
  { id: "instagram", nome: "Instagram", soVideo: false },
  { id: "tiktok", nome: "TikTok", soVideo: false },
  { id: "facebook", nome: "Facebook", soVideo: false },
  { id: "youtube", nome: "YouTube Shorts", soVideo: true },
  { id: "pinterest", nome: "Pinterest", soVideo: false },
] as const;

type PedidoFila = {
  id: string;
  quando: string;
  redes: string[];
  titulo: string;
  status: "pendente" | "agendado" | "erro" | "cancelado";
  agendadoPara?: string;
  erro?: string;
};

async function agendarApi(method: "GET" | "POST", body?: unknown) {
  const { data } = await db().auth.getSession();
  const res = await fetch("/api/admin-agendar", {
    method,
    headers: { authorization: `Bearer ${data.session?.access_token ?? ""}`, "content-type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: string };
  if (!res.ok) throw new Error(json.error ?? "Não foi possível agora.");
  return json;
}

function hojeBrasilia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const prox = (Number(g("hour")) + 1) % 24;
  return { dia: `${g("year")}-${g("month")}-${g("day")}`, hora: `${String(prox).padStart(2, "0")}:00` };
}

function quandoTexto(p: PedidoFila) {
  const q = p.agendadoPara ?? p.quando;
  if (q === "agora") return "Publicar agora";
  const m = q.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${m[3]}/${m[2]} às ${m[4]}h${m[5]}` : q;
}

const STATUS_TEXTO: Record<PedidoFila["status"], string> = {
  pendente: "⏳ Na fila (agendo em até 1 hora)",
  agendado: "✅ Agendado no Metricool",
  erro: "⚠️ Não deu certo",
  cancelado: "Cancelado",
};

function ProgramarPost({ video, image, legendaInicial, titulo }: { video: Blob | null; image: Blob | null; legendaInicial: string; titulo: string }) {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState<"agora" | "programar">("programar");
  const inicio = useMemo(hojeBrasilia, []);
  const [dia, setDia] = useState(inicio.dia);
  const [hora, setHora] = useState(inicio.hora);
  const [usarVideo, setUsarVideo] = useState(!!video);
  const [redes, setRedes] = useState<string[]>(["instagram", "tiktok"]);
  const [legenda, setLegenda] = useState(legendaInicial);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const fila = useQuery({
    queryKey: ["fila-metricool"],
    queryFn: () => agendarApi("GET") as Promise<{ pedidos: PedidoFila[] }>,
    enabled: aberto,
  });

  useEffect(() => setUsarVideo(!!video), [video]);
  useEffect(() => setLegenda(legendaInicial), [legendaInicial]);

  const arquivo = usarVideo && video ? video : image;
  const ehVideo = usarVideo && !!video;
  const redesValidas = redes.filter((r) => ehVideo || !REDES_POST.find((x) => x.id === r)?.soVideo);

  const enviar = async () => {
    setAviso(null);
    if (!arquivo) return setAviso({ ok: false, texto: "O vídeo ainda está sendo preparado." });
    if (!redesValidas.length) return setAviso({ ok: false, texto: "Marque pelo menos uma rede social." });
    if (modo === "programar" && (!dia || !hora)) return setAviso({ ok: false, texto: "Escolha o dia e o horário." });
    setEnviando(true);
    try {
      const ext = ehVideo ? "mp4" : "png";
      const { id, url } = (await agendarApi("POST", { action: "envio", ext })) as { id: string; url: string };
      const put = await fetch(url, {
        method: "PUT",
        headers: { "content-type": ehVideo ? "video/mp4" : "image/png", "x-upsert": "true" },
        body: arquivo,
      });
      if (!put.ok) throw new Error("Não consegui enviar o arquivo. Tente de novo.");
      await agendarApi("POST", {
        action: "criar",
        id,
        ext,
        quando: modo === "agora" ? "agora" : `${dia}T${hora}`,
        redes: redesValidas,
        legenda,
        titulo,
      });
      setAviso({
        ok: true,
        texto:
          modo === "agora"
            ? "Recebido! ☕ Vou publicar em até 1 hora nas redes marcadas."
            : `Recebido! ☕ Vou agendar no Metricool para ${dia.split("-").reverse().slice(0, 2).join("/")} às ${hora}.`,
      });
      void fila.refetch();
    } catch (e) {
      setAviso({ ok: false, texto: e instanceof Error ? e.message : "Não foi possível agora." });
    } finally {
      setEnviando(false);
    }
  };

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="btn-studio mt-2 w-full">
        <CalendarClock size={18} /> Programar post automático
      </button>
    );
  }

  const chip = (ativo: boolean) =>
    `rounded-full px-3 py-2 text-sm font-bold ${ativo ? "bg-[var(--accent,#c9a14a)] text-black" : "bg-[var(--surface-3)] text-[var(--text)]"}`;

  return (
    <div className="mt-3 grid gap-3 rounded-2xl border border-white/10 p-3">
      <p className="flex items-center gap-2 font-extrabold">
        <CalendarClock size={18} /> Programar post automático
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setModo("agora")} className={chip(modo === "agora")}>
          Publicar agora
        </button>
        <button type="button" onClick={() => setModo("programar")} className={chip(modo === "programar")}>
          Programar
        </button>
      </div>

      {modo === "programar" && (
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-xs font-bold">
            Dia
            <input type="date" value={dia} min={inicio.dia} onChange={(e) => setDia(e.target.value)} className="rounded-xl bg-[var(--surface-3)] p-2 text-base" />
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Horário
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="rounded-xl bg-[var(--surface-3)] p-2 text-base" />
          </label>
        </div>
      )}

      {video && image && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setUsarVideo(true)} className={chip(usarVideo)}>
            Vídeo
          </button>
          <button type="button" onClick={() => setUsarVideo(false)} className={chip(!usarVideo)}>
            Imagem
          </button>
        </div>
      )}

      <div className="grid gap-1">
        <p className="text-xs font-bold">Onde publicar</p>
        {REDES_POST.map((r) => {
          const bloqueada = r.soVideo && !ehVideo;
          return (
            <label key={r.id} className={`flex items-center gap-2 rounded-xl bg-[var(--surface-3)] px-3 py-2 ${bloqueada ? "opacity-40" : ""}`}>
              <input
                type="checkbox"
                className="h-5 w-5"
                disabled={bloqueada}
                checked={redes.includes(r.id) && !bloqueada}
                onChange={(e) => setRedes((x) => (e.target.checked ? [...x, r.id] : x.filter((y) => y !== r.id)))}
              />
              <span className="font-bold">{r.nome}</span>
              {bloqueada && <span className="text-xs">(só vídeo)</span>}
            </label>
          );
        })}
      </div>

      <label className="grid gap-1 text-xs font-bold">
        Legenda
        <textarea value={legenda} onChange={(e) => setLegenda(e.target.value)} rows={5} className="rounded-xl bg-[var(--surface-3)] p-2 text-sm font-normal" />
      </label>

      <button type="button" disabled={enviando || !arquivo} onClick={() => void enviar()} className="btn-studio">
        {enviando ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} {enviando ? "Enviando…" : "Enviar"}
      </button>
      {aviso && <p className={`text-sm font-semibold ${aviso.ok ? "" : "text-red-500"}`}>{aviso.texto}</p>}

      {!!fila.data?.pedidos?.length && (
        <div className="grid gap-1">
          <p className="text-xs font-bold">Últimos pedidos</p>
          {fila.data.pedidos.slice(0, 6).map((p) => (
            <div key={p.id} className="rounded-xl bg-[var(--surface-3)] px-3 py-2 text-xs">
              <p className="font-bold">{p.titulo || "Post"} · {quandoTexto(p)}</p>
              <p>{p.redes.join(", ")} · {STATUS_TEXTO[p.status]}{p.erro ? ` (${p.erro})` : ""}</p>
              {p.status === "pendente" && (
                <button
                  type="button"
                  className="mt-1 underline"
                  onClick={() => void agendarApi("POST", { action: "cancelar", id: p.id }).then(() => fila.refetch())}
                >
                  Cancelar
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={() => setAberto(false)} className="text-xs underline">
        Fechar
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- postagem automática

type AutoCfg = {
  enabled: boolean;
  frequency: "daily" | "alternate";
  time: string;
  mode: "verse" | "phrases" | "alternate";
  phrases: string;
  style: "clean" | "cafe" | "alternar";
  musicMode: "none" | "fixed" | "random";
  songId: string;
  caption: string;
  hasToken: boolean;
  igUsername: string;
};
type ReadyVideo = { slot: string; url: string; caption: string; at: string; posted: boolean };
type AutoLog = { slot: string; status: string; attempts: number; error: string | null; updated_at: string };

async function autoApi(method: "GET" | "POST", body?: unknown) {
  const { data } = await db().auth.getSession();
  const res = await fetch("/api/admin-postagem", {
    method,
    headers: { authorization: `Bearer ${data.session?.access_token ?? ""}`, "content-type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: string };
  if (!res.ok) throw new Error(json.error ?? "Não foi possível agora.");
  return json;
}

function AutoStudio() {
  const q = useQuery({
    queryKey: ["auto-post"],
    queryFn: () => autoApi("GET") as Promise<{ config: AutoCfg; log: AutoLog[]; videos: ReadyVideo[] }>,
  });
  const songs = useStudioSongs();
  const [cfg, setCfg] = useState<AutoCfg | null>(null);
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (q.data && !cfg) setCfg(q.data.config);
  }, [q.data, cfg]);

  // ao colar o token, conecta sozinho
  const [tokState, setTokState] = useState<{ s: "idle" | "checking" | "error"; msg?: string }>({ s: "idle" });
  const refetch = q.refetch;
  useEffect(() => {
    const tk = token.trim();
    if (tk.length < 30) {
      setTokState({ s: "idle" });
      return;
    }
    setTokState({ s: "checking" });
    let dead = false;
    const id = setTimeout(() => {
      void (async () => {
        try {
          await autoApi("POST", { action: "connect", token: tk });
          if (dead) return;
          setToken("");
          setTokState({ s: "idle" });
          const r = await refetch();
          const fresh = r.data?.config;
          if (fresh) setCfg((c) => (c ? { ...c, hasToken: fresh.hasToken, igUsername: fresh.igUsername } : fresh));
        } catch (e) {
          if (!dead) setTokState({ s: "error", msg: e instanceof Error ? e.message : "Token não aceito." });
        }
      })();
    }, 700);
    return () => {
      dead = true;
      clearTimeout(id);
    };
  }, [token, refetch]);

  if (q.isLoading || !cfg) return <p className="text-sm">Carregando…</p>;
  if (q.error) return <p className="text-sm font-semibold text-red-700">{(q.error as Error).message}</p>;
  const set = (v: Partial<AutoCfg>) => setCfg({ ...cfg, ...v });

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setMsg(null);
    try {
      const m = await fn();
      if (m) setMsg(m);
      const r = await q.refetch();
      const fresh = r.data?.config;
      if (fresh) setCfg((c) => (c ? { ...c, hasToken: fresh.hasToken, igUsername: fresh.igUsername } : fresh));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível agora.");
    } finally {
      setBusy(false);
    }
  };
  const save = () =>
    run(async () => {
      await autoApi("POST", { action: "save", config: cfg });
      return "Salvo!";
    });

  return (
    <div className="space-y-4">
      <ReadyVideos videos={q.data?.videos ?? []} />
      <section className="space-y-3 rounded-2xl bg-white/80 p-4">
        <h2 className="text-lg font-bold">Instagram automático (opcional)</h2>
        <p className="text-xs text-[var(--muted-ink)]">Sem conectar, o vídeo fica pronto no horário e você recebe um aviso para compartilhar.</p>
        <div className="flex flex-wrap items-center gap-2">
          {cfg.hasToken ? (
            <span className="st-badge st-badge-ok">● Conectado{cfg.igUsername ? ` · @${cfg.igUsername}` : ""}</span>
          ) : tokState.s === "checking" ? (
            <span className="st-badge st-badge-wait">Verificando o token…</span>
          ) : tokState.s === "error" ? (
            <span className="st-badge st-badge-err">● Token não aceito</span>
          ) : (
            <span className="st-badge st-badge-off">● Não conectado</span>
          )}
        </div>
        {cfg.hasToken ? (
          <button type="button" disabled={busy} className="btn-mini" onClick={() => void run(async () => { await autoApi("POST", { action: "disconnect" }); return "Desconectado."; })}>
            Desconectar
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-[var(--muted-ink)]">Cole o token do Instagram aqui. Ele conecta e salva sozinho (a conta precisa ser Profissional).</p>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Cole o token do Instagram" className={field} />
            {tokState.s === "error" && <p className="text-sm font-semibold text-red-700">{tokState.msg}</p>}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-2xl bg-white/80 p-4">
        <h2 className="text-lg font-bold">Quando e o quê</h2>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={cfg.enabled} onChange={(e) => set({ enabled: e.target.checked })} className="h-5 w-5 accent-[var(--coffee)]" />
          Postagem automática ligada
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">
            Frequência
            <select value={cfg.frequency} onChange={(e) => set({ frequency: e.target.value as AutoCfg["frequency"] })} className={`${field} mt-1`}>
              <option value="daily">Todo dia</option>
              <option value="alternate">Dia sim, dia não</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            Horário (Brasília)
            <input type="time" value={cfg.time} onChange={(e) => set({ time: e.target.value })} className={`${field} mt-1`} />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Conteúdo
          <select value={cfg.mode} onChange={(e) => set({ mode: e.target.value as AutoCfg["mode"] })} className={`${field} mt-1`}>
            <option value="verse">Versículo do dia</option>
            <option value="phrases">Minhas frases (em rodízio)</option>
            <option value="alternate">Alterna: versículo e minhas frases</option>
          </select>
        </label>
        {cfg.mode !== "verse" && (
          <label className="block text-sm font-semibold">
            Minhas frases (uma por linha; se quiser, use “frase | assinatura”)
            <textarea value={cfg.phrases} onChange={(e) => set({ phrases: e.target.value })} rows={6} className={`${field} mt-1`} placeholder={"Jesus não se esqueceu de você | Isaías 49:15\nO café esfria, mas o amor de Cristo não."} />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Estilo do vídeo
          <select value={cfg.style} onChange={(e) => set({ style: e.target.value as AutoCfg["style"] })} className={`${field} mt-1`}>
            <option value="alternar">Alterna entre os estilos</option>
            {(Object.keys(STYLE_LABEL) as QuoteStyle[]).map((k) => (
              <option key={k} value={k}>{STYLE_LABEL[k]}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Música de fundo
          <select value={cfg.musicMode} onChange={(e) => set({ musicMode: e.target.value as AutoCfg["musicMode"] })} className={`${field} mt-1`}>
            <option value="random">Sorteia uma das minhas músicas</option>
            <option value="fixed">Sempre a mesma música</option>
            <option value="none">Sem música</option>
          </select>
        </label>
        {cfg.musicMode !== "none" && <p className="text-xs text-[var(--muted-ink)]">No automático a música sempre começa no segundo 40.</p>}
        {cfg.musicMode === "fixed" && (
          <select value={cfg.songId} onChange={(e) => set({ songId: e.target.value })} className={field}>
            <option value="">Escolha a música…</option>
            {songs.data?.filter((s) => s.audio_path).map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        )}
        <label className="block text-sm font-semibold">
          Legenda do post
          <textarea value={cfg.caption} onChange={(e) => set({ caption: e.target.value })} rows={5} className={`${field} mt-1`} />
          <span className="text-xs font-normal text-[var(--muted-ink)]">Use {"{texto}"}, {"{ref}"} e {"{site}"} onde quiser.</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => void save()} className="btn-studio">Salvar</button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(async () => { await autoApi("POST", { action: "save", config: cfg }); await autoApi("POST", { action: "now" }); return "Combinado! O vídeo fica pronto em até 15 minutos e você recebe um aviso."; })}
            className="btn-studio btn-studio-alt"
          >
            Fazer um vídeo agora
          </button>
        </div>
        {msg && <p className="text-sm font-semibold">{msg}</p>}
      </section>

      <section className="rounded-2xl bg-white/80 p-4">
        <h2 className="text-lg font-bold">Últimas postagens</h2>
        {q.data?.log.length ? (
          <ul className="mt-2 space-y-1 text-sm">
            {q.data.log.map((l) => (
              <li key={l.slot}>
                {l.status === "ok" ? "✅" : l.status === "erro" ? "⚠️" : "⏳"} {new Date(l.updated_at).toLocaleString("pt-BR")}
                {l.error ? ` — ${l.error}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-[var(--muted-ink)]">Ainda não há postagens.</p>
        )}
        <p className="mt-3 text-xs text-[var(--muted-ink)]">TikTok: entra depois, quando o TikTok aprovar o aplicativo (até lá só posta como privado).</p>
      </section>
    </div>
  );
}

function ReadyVideos({ videos }: { videos: ReadyVideo[] }) {
  const [msg, setMsg] = useState<string | null>(null);
  const getFile = async (v: ReadyVideo) => {
    const res = await fetch(v.url);
    if (!res.ok) throw new Error("Não consegui abrir o vídeo.");
    return new File([await res.blob()], `cafe-${v.slot}.mp4`, { type: "video/mp4" });
  };
  const share = async (v: ReadyVideo) => {
    setMsg(null);
    try {
      const file = await getFile(v);
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], text: v.caption });
        return;
      }
      downloadBlob(file, file.name);
      setMsg("Baixei o vídeo. Poste pela galeria.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsg(e instanceof Error ? e.message : "Não foi possível agora.");
    }
  };
  const download = async (v: ReadyVideo) => {
    try {
      const file = await getFile(v);
      downloadBlob(file, file.name);
    } catch {
      window.open(v.url, "_blank");
    }
  };
  const copy = async (v: ReadyVideo) => {
    try {
      await navigator.clipboard.writeText(v.caption);
      setMsg("Legenda copiada!");
    } catch {
      setMsg("Não consegui copiar. Selecione o texto da legenda.");
    }
  };
  return (
    <section className="space-y-3 rounded-2xl bg-white/80 p-4">
      <h2 className="text-lg font-bold">Vídeos prontos</h2>
      {!videos.length && <p className="text-sm text-[var(--muted-ink)]">Quando o robô fizer um vídeo, ele aparece aqui e você recebe um aviso no celular.</p>}
      {videos.map((v) => (
        <div key={v.slot} className="flex gap-3 rounded-xl bg-[var(--cream)]/60 p-3">
          <video src={v.url} controls playsInline preload="metadata" className="h-40 w-24 shrink-0 rounded-lg bg-black object-cover" />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-semibold">{new Date(v.at).toLocaleString("pt-BR")}{v.posted ? " · postado no Instagram ✅" : ""}</p>
            <p className="line-clamp-3 text-xs text-[var(--muted-ink)]">{v.caption}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void share(v)} className="btn-studio !px-3 !py-1.5 text-sm"><Send size={14} /> Compartilhar</button>
              <button type="button" onClick={() => void download(v)} className="btn-studio btn-studio-alt !px-3 !py-1.5 text-sm"><Download size={14} /> Baixar</button>
              <button type="button" onClick={() => void copy(v)} className="btn-studio btn-studio-alt !px-3 !py-1.5 text-sm">Copiar legenda</button>
            </div>
          </div>
        </div>
      ))}
      {msg && <p className="text-sm font-semibold">{msg}</p>}
    </section>
  );
}
