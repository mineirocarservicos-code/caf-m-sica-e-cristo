import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarClock, Download, Loader2, Music2, Play, Quote, Send, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Portal } from "@/components/Portal";
import { StoryEditor } from "@/components/site/StoryEditor";
import { dateLabel } from "@/components/site/DailyVerseCard";
import { adminListSongs, toTrack, type Song } from "@/lib/api";
import { loadClipAudio } from "@/lib/songStory";
import { useSiteSettings } from "@/lib/content";
import { db, songLink } from "@/lib/db";
import { getDailyVerse, todayKey, verseText } from "@/lib/dailyVerse";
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
  dayBadge,
} from "@/lib/quoteVideo";
import { downloadBlob } from "@/lib/verseImage";

export const Route = createFileRoute("/admin/estudio")({
  component: Estudio,
});

type Tab = "versiculo" | "frase" | "musica" | "auto";

const TABS: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "versiculo", label: "Versículo do dia", icon: BookOpen },
  { id: "frase", label: "Frase de impacto", icon: Quote },
  { id: "musica", label: "Trecho de música", icon: Music2 },
  { id: "auto", label: "Automático", icon: CalendarClock },
];

const field = "w-full rounded-xl border border-black/10 bg-white px-3 py-2";

function Estudio() {
  const [tab, setTab] = useState<Tab>("versiculo");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("aba") === "auto") setTab("auto");
  }, []);
  return (
    <div className="max-w-3xl">
      <h1>Estúdio</h1>
      <p className="mt-1 text-sm text-[var(--muted-ink)]">
        Crie vídeos curtos para TikTok, Instagram e Status. Escolha, gere, veja como ficou e compartilhe ou baixe.
      </p>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-1 rounded-2xl border-[3px] border-[var(--bk)] px-1 py-3 text-xs font-black transition sm:text-sm ${
              tab === t.id
                ? "translate-x-[3px] translate-y-[3px] bg-[var(--caramel)] shadow-none"
                : "bg-white shadow-[4px_4px_0_var(--bk)]"
            }`}
          >
            <t.icon size={20} />
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === "versiculo" && <VerseStudio />}
        {tab === "frase" && <PhraseStudio />}
        {tab === "musica" && <MusicStudio />}
        {tab === "auto" && <AutoStudio />}
      </div>
    </div>
  );
}

function StyleChips({ value, onChange }: { value: QuoteStyle; onChange: (s: QuoteStyle) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(STYLE_LABEL) as QuoteStyle[]).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
            value === s ? "bg-[var(--coffee)] text-[var(--cream)]" : "bg-white text-[var(--coffee)] ring-1 ring-black/10"
          }`}
        >
          {STYLE_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

type MusicChoice = { songId: string; start: number };

/** Música de fundo opcional (as músicas do site). */
function BackgroundMusic({ value, onChange }: { value: MusicChoice; onChange: (v: MusicChoice) => void }) {
  const songs = useQuery({ queryKey: ["studio-songs"], queryFn: adminListSongs });
  return (
    <div className="space-y-2 rounded-xl bg-[var(--cream)]/60 p-3">
      <label className="block text-sm font-semibold">
        Música de fundo (opcional)
        <select value={value.songId} onChange={(e) => onChange({ ...value, songId: e.target.value })} className={`${field} mt-1 font-normal`}>
          <option value="">Sem música</option>
          {songs.data?.filter((s) => s.audio_path).map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      {value.songId && (
        <label className="block text-sm font-semibold">
          Começar no segundo
          <input
            type="number"
            min={0}
            max={600}
            value={value.start}
            onChange={(e) => onChange({ ...value, start: Math.max(0, Number(e.target.value) || 0) })}
            className={`${field} mt-1 font-normal`}
          />
        </label>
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

function VerseStudio() {
  const settings = useSiteSettings();
  const [date, setDate] = useState(todayKey());
  const [style, setStyle] = useState<QuoteStyle>("clean");
  const [scene, setScene] = useState<QuotePreparedInput | null>(null);
  const [mus, setMus] = useState<MusicChoice>({ songId: "", start: 0 });
  const allSongs = useQuery({ queryKey: ["studio-songs"], queryFn: adminListSongs });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const footer = footerOf(settings.site_url);

  const generate = async () => {
    setBusy(true);
    setErr(null);
    try {
      const v = await getDailyVerse(date);
      setScene({
        text: verseText(v.verses),
        reference: v.verseRef,
        kicker: `Versículo do dia · ${dateLabel(v.dateKey)}`,
        badge: dayBadge(v.dateKey),
        style,
        footer,
        key: `${v.dateKey}-${style}-${Date.now()}`,
        share: `“${verseText(v.verses)}” — ${v.verseRef}\n\n☕ Café, Música e Cristo`,
        file: `versiculo-${v.dateKey}`,
        music: pickMusic(allSongs.data, mus),
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não consegui buscar o versículo agora.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl bg-white/80 p-4">
        <label className="block text-sm font-semibold">
          Dia do versículo
          <input type="date" value={date} onChange={(e) => setDate(e.target.value || todayKey())} className={`${field} mt-1 font-normal`} />
        </label>
        <StyleChips value={style} onChange={setStyle} />
        <BackgroundMusic value={mus} onChange={setMus} />
        <button type="button" disabled={busy} onClick={() => void generate()} className="btn-studio">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />} Gerar versículo do dia
        </button>
        {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
      </div>
      {scene && <Result scene={scene} />}
    </div>
  );
}

function PhraseStudio() {
  const settings = useSiteSettings();
  const [text, setText] = useState("");
  const [ref, setRef] = useState("");
  const [style, setStyle] = useState<QuoteStyle>("clean");
  const [scene, setScene] = useState<QuotePreparedInput | null>(null);
  const [mus, setMus] = useState<MusicChoice>({ songId: "", start: 0 });
  const allSongs = useQuery({ queryKey: ["studio-songs"], queryFn: adminListSongs });
  const footer = footerOf(settings.site_url);
  const generate = () => {
    if (!text.trim()) return;
    setScene({
      text: text.trim(),
      reference: ref.trim(),
      kicker: "Frase do dia",
      style,
      footer,
      key: `frase-${Date.now()}`,
      share: `${text.trim()}${ref.trim() ? ` — ${ref.trim()}` : ""}\n\n☕ Café, Música e Cristo`,
      file: "frase",
      music: pickMusic(allSongs.data, mus),
    });
  };
  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl bg-white/80 p-4">
        <label className="block text-sm font-semibold">
          Frase de impacto
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 220))}
            rows={4}
            placeholder="Escreva a frase. Coloque *asteriscos* na palavra que quer destacar"
            className={`${field} mt-1 font-normal`}
          />
        </label>
        <label className="block text-sm font-semibold">
          Assinatura (opcional)
          <input value={ref} onChange={(e) => setRef(e.target.value.slice(0, 60))} placeholder="Ex.: Salmos 23:1 ou nome da música" className={`${field} mt-1 font-normal`} />
        </label>
        <StyleChips value={style} onChange={setStyle} />
        <BackgroundMusic value={mus} onChange={setMus} />
        <button type="button" disabled={!text.trim()} onClick={generate} className="btn-studio">
          <Sparkles size={18} /> Gerar vídeo da frase
        </button>
      </div>
      {scene && <Result scene={scene} />}
    </div>
  );
}

function MusicStudio() {
  const songs = useQuery({ queryKey: ["studio-songs"], queryFn: adminListSongs });
  const settings = useSiteSettings();
  const [id, setId] = useState("");
  const [open, setOpen] = useState(false);
  const song = songs.data?.find((s) => s.id === id);
  const track = song ? toTrack(song) : null;
  const url = song ? songLink(song.slug) : "";
  return (
    <div className="space-y-3 rounded-2xl bg-white/80 p-4">
      <p className="text-sm text-[var(--muted-ink)]">
        Escolha a música. Depois você marca o trecho de 15 segundos com a letra passando e o disco girando, vê como fica e compartilha.
      </p>
      <select value={id} onChange={(e) => setId(e.target.value)} className={field}>
        <option value="">Escolha uma música…</option>
        {songs.data?.map((s) => (
          <option key={s.id} value={s.id}>
            {s.title}
          </option>
        ))}
      </select>
      <button type="button" disabled={!track} onClick={() => setOpen(true)} className="btn-studio">
        <Music2 size={18} /> Gerar trecho de música com áudio
      </button>
      {song && !track && <p className="text-sm font-semibold text-red-700">Esta música ainda não tem áudio.</p>}
      {open && song && track && (
        <Portal>
          <StoryEditor
            story={{
              title: track.title,
              artist: track.artist,
              coverUrl: track.coverUrl,
              audioUrl: track.audioUrl,
              url,
              slug: song.slug,
              duration: track.duration ?? null,
              startAt: 0,
            }}
            message={`🎧 Ouça "${track.title}" — Café, Música e Cristo\n\n${url || settings.site_url || ""}`}
            onClose={() => setOpen(false)}
          />
        </Portal>
      )}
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

function footerOf(siteUrl: string | null | undefined) {
  const u = (siteUrl || (typeof window !== "undefined" ? window.location.origin : "")).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  return u || "Café, Música e Cristo";
}

/** Prévia ao vivo + vídeo pronto + compartilhar e baixar. */
function Result({ scene }: { scene: QuotePreparedInput }) {
  const [prepared, setPrepared] = useState<QuotePrepared | null>(null);
  const [video, setVideo] = useState<Blob | null>(null);
  const [fallback, setFallback] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const cvRef = useRef<HTMLCanvasElement | null>(null);

  // monta a cena e já começa a gerar o vídeo
  useEffect(() => {
    let dead = false;
    const ac = new AbortController();
    setPrepared(null);
    setVideo(null);
    setFallback(null);
    setError(null);
    setProgress(0);
    setMsg(null);
    void (async () => {
      try {
        const p = await prepareQuote(scene);
        if (dead) return;
        setPrepared(p);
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
          if (!dead) setVideo(blob);
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
          const img = await quoteImage(p);
          if (!dead) {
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
      const t = ((performance.now() - t0) / 1000) % (QUOTE_SECONDS + 1.5);
      drawQuoteFrame(ctx, prepared, Math.min(t, QUOTE_SECONDS), Math.floor(t * 24));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prepared]);

  const blob = video ?? fallback;
  const isVideo = !!video;
  const name = `${scene.file}.${isVideo ? "mp4" : "png"}`;
  const type = isVideo ? "video/mp4" : "image/png";
  const ready = useMemo(() => !!blob, [blob]);

  const share = async () => {
    if (!blob) return;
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
    <div className="rounded-2xl bg-white/80 p-4">
      <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl bg-black shadow-lg">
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
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" disabled={!ready} onClick={() => void share()} className="btn-studio">
          <Send size={18} /> Compartilhar
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => blob && downloadBlob(blob, name)}
          className="btn-studio btn-studio-alt"
        >
          <Download size={18} /> Baixar
        </button>
      </div>
      {!ready && prepared && <p className="mt-2 flex items-center justify-center gap-1 text-xs text-[var(--muted-ink)]"><Play size={12} /> Os botões liberam quando o vídeo termina.</p>}
      {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
      <style>{`.btn-studio{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:9999px;background:var(--coffee);color:var(--cream);padding:.65rem 1.1rem;font-weight:700}.btn-studio:disabled{opacity:.45}.btn-studio-alt{background:transparent;color:var(--coffee);border:2px solid var(--coffee)}`}</style>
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
  style: "clean" | "cafe" | "papel" | "vinho" | "alternar";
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
  const songs = useQuery({ queryKey: ["studio-songs"], queryFn: adminListSongs });
  const [cfg, setCfg] = useState<AutoCfg | null>(null);
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (q.data && !cfg) setCfg(q.data.config);
  }, [q.data, cfg]);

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
        {cfg.hasToken ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold">Conectado{cfg.igUsername ? ` como @${cfg.igUsername}` : ""} ✅</p>
            <button type="button" disabled={busy} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-black/10" onClick={() => void run(async () => { await autoApi("POST", { action: "disconnect" }); return "Desconectado."; })}>
              Desconectar
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-[var(--muted-ink)]">
              Cole aqui o token do Instagram (a conta precisa ser Profissional: Criador ou Empresa). Eu te passo o passo a passo no chat.
            </p>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token do Instagram" className={field} />
            <button
              type="button"
              disabled={busy || !token.trim()}
              className="btn-studio"
              onClick={() => void run(async () => { const r = (await autoApi("POST", { action: "connect", token })) as { username?: string }; setToken(""); return `Conectado como @${r.username ?? ""}!`; })}
            >
              Conectar
            </button>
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
            <select value={cfg.frequency} onChange={(e) => set({ frequency: e.target.value as AutoCfg["frequency"] })} className={`${field} mt-1 font-normal`}>
              <option value="daily">Todo dia</option>
              <option value="alternate">Dia sim, dia não</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            Horário (Brasília)
            <input type="time" value={cfg.time} onChange={(e) => set({ time: e.target.value })} className={`${field} mt-1 font-normal`} />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Conteúdo
          <select value={cfg.mode} onChange={(e) => set({ mode: e.target.value as AutoCfg["mode"] })} className={`${field} mt-1 font-normal`}>
            <option value="verse">Versículo do dia</option>
            <option value="phrases">Minhas frases (em rodízio)</option>
            <option value="alternate">Alterna: versículo e minhas frases</option>
          </select>
        </label>
        {cfg.mode !== "verse" && (
          <label className="block text-sm font-semibold">
            Minhas frases (uma por linha; se quiser, use “frase | assinatura”)
            <textarea value={cfg.phrases} onChange={(e) => set({ phrases: e.target.value })} rows={6} className={`${field} mt-1 font-normal`} placeholder={"Deus não se esqueceu de você | Isaías 49:15\nO café esfria, mas o amor de Cristo não."} />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Estilo do vídeo
          <select value={cfg.style} onChange={(e) => set({ style: e.target.value as AutoCfg["style"] })} className={`${field} mt-1 font-normal`}>
            <option value="alternar">Alterna entre os estilos</option>
            {(Object.keys(STYLE_LABEL) as QuoteStyle[]).map((k) => (
              <option key={k} value={k}>{STYLE_LABEL[k]}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Música de fundo
          <select value={cfg.musicMode} onChange={(e) => set({ musicMode: e.target.value as AutoCfg["musicMode"] })} className={`${field} mt-1 font-normal`}>
            <option value="random">Sorteia uma das minhas músicas</option>
            <option value="fixed">Sempre a mesma música</option>
            <option value="none">Sem música</option>
          </select>
        </label>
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
          <textarea value={cfg.caption} onChange={(e) => set({ caption: e.target.value })} rows={5} className={`${field} mt-1 font-normal`} />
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
      <style>{`.btn-studio{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:9999px;background:var(--coffee);color:var(--cream);padding:.65rem 1.1rem;font-weight:700}.btn-studio:disabled{opacity:.45}.btn-studio-alt{background:transparent;color:var(--coffee);border:2px solid var(--coffee)}`}</style>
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
