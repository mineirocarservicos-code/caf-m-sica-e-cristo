import { cacheGet, cacheSet, cacheGetPersist, cacheSetPersist, loadBlob, saveBlob } from "@/lib/studioCache";
import { useQuery } from "@tanstack/react-query";
import { Check, Download, Loader2, Play, Send, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { getSongBySlug } from "@/lib/api";
import { usePlayer } from "@/components/player/PlayerProvider";
import { downloadBlob } from "@/lib/verseImage";
import { fileUrl } from "@/lib/db";
import { WaitOverlay } from "@/components/site/WaitOverlay";
import { cutStoryClip, warmStoryIndex } from "@/lib/storyCut";
import {
  CLIP_SECONDS,
  cleanCues,
  cueAt,
  drawStoryFrame,
  fakeWave,
  loadClipAudio,
  makeStoryVideo,
  prepareStory,
  storyImage,
  videoSupport,
  type Prepared,
  type SongStoryData,
} from "@/lib/songStory";

type Nav = Navigator & { canShare?: (d: ShareData) => boolean };

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Começa um tiquinho antes da frase, para não cortar a primeira palavra. */
const LEAD = 0.4;

/**
 * Compartilhar no Status (estilo Instagram).
 * - Enquanto escolhe: a música toca direto do site (nada é baixado à parte) e a
 *   letra sincronizada rola junto. A pessoa toca na frase e a música pula para ela.
 * - Ao tocar em Compartilhar: baixa só os 50 segundos escolhidos, monta o vídeo e envia.
 */
export function StoryEditor({
  story,
  message,
  onClose,
  keepLast = false,
}: {
  story: SongStoryData & { startAt?: number | undefined };
  message: string;
  onClose: () => void;
  keepLast?: boolean;
}) {
  const player = usePlayer();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const actxRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const lastKey = `story:${story.slug ?? story.title}`;
  const saved = keepLast ? cacheGet<{ start: number | null; result: Blob | null }>(lastKey) : undefined;
  const savedStart = keepLast ? (saved?.start ?? cacheGetPersist<number>(lastKey + ":start") ?? null) : null;
  const startRef = useRef(savedStart ?? 0);

  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [duration, setDuration] = useState<number>(story.duration ?? 0);
  const [start, setStart] = useState<number | null>(savedStart);
  const [playing, setPlaying] = useState(false);
  const [nowTime, setNowTime] = useState(0);
  const [phase, setPhase] = useState<"idle" | "working" | "ready">(saved?.result ? "ready" : "idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Blob | null>(saved?.result ?? null);
  // guarda o último trecho e o vídeo pronto: voltar não apaga, só "gerar de novo" limpa
  useEffect(() => {
    if (keepLast && start !== null) {
      cacheSet(lastKey, { start, result });
      cacheSetPersist(lastKey + ":start", start);
      if (result) void saveBlob(lastKey, result, String(start));
    }
  }, [keepLast, lastKey, start, result]);
  // o celular recarregou o site ao voltar do compartilhamento? traz o vídeo pronto de volta
  useEffect(() => {
    if (!keepLast || saved?.result) return;
    let dead = false;
    void loadBlob(lastKey).then((r) => {
      if (dead || !r || r.tag !== String(savedStart)) return;
      setResult(r.blob);
      setPhase("ready");
    });
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [note, setNote] = useState<string | null>(null);

  const songQ = useQuery({
    queryKey: ["story-song", story.slug],
    queryFn: async () => (story.slug ? (await getSongBySlug(story.slug)).song : null),
    enabled: !!story.slug,
    staleTime: 60_000,
  });
  const cues = useMemo(() => cleanCues(songQ.data?.lyrics_sync), [songQ.data]);
  const hasLyrics = cues.length > 0;
  // vídeo já pronto (feito pelo GitHub) e em dia com a música?
  const ready = useMemo(() => {
    const s = songQ.data;
    // usa o vídeo pronto mesmo que um detalhe da música tenha mudado há pouco
    // (o GitHub refaz sozinho); montar no celular é lento demais
    if (!s?.story_video?.bin || !s.story_video.idx) return null;
    const bin = fileUrl("audio", s.story_video.bin);
    const idx = fileUrl("audio", s.story_video.idx);
    return bin && idx ? { bin, idx } : null;
  }, [songQ.data]);
  useEffect(() => {
    if (ready) warmStoryIndex(ready);
  }, [ready]);
  const clipLen = Math.min(CLIP_SECONDS, duration || CLIP_SECONDS);
  const clip = useMemo(() => ({ start: start ?? 0, seconds: clipLen, cues }), [start, clipLen, cues]);
  const peaks = useMemo(() => fakeWave(story.slug ?? story.title), [story.slug, story.title]);

  // Abre: usa a música do site num player próprio (streaming, sem baixar à parte).
  useEffect(() => {
    if (player.isPlaying) player.pause();
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    actxRef.current = new AC(); // criado no toque: libera o plano B de gravação
    const a = new Audio(story.audioUrl);
    a.preload = "auto";
    audioRef.current = a;
    const onMeta = () => {
      if (a.duration && Number.isFinite(a.duration)) setDuration(a.duration);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    void prepareStory(story).then(setPrepared);
    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
      void actxRef.current?.close();
    };
    // abre uma vez só
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function jump(s: number) {
    setStart(s);
    startRef.current = s;
    setResult(null);
    setPhase("idle");
    setNote(null);
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = s;
    void a.play().catch(() => setPlaying(false));
  }

  // Trecho inicial: a frase mais perto de onde a pessoa estava ouvindo (ou 30% da música).
  useEffect(() => {
    if (start !== null || !duration || songQ.isLoading) return;
    const ref = story.startAt && story.startAt > 0 ? story.startAt : duration * 0.3;
    let s0 = ref;
    if (hasLyrics) {
      const i = Math.max(0, cueAt(cues, ref));
      s0 = (cues[i]?.t ?? ref) - LEAD;
    }
    jump(Math.max(0, Math.min(s0, duration - clipLen)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, songQ.isLoading, hasLyrics]);

  // Prévia: desenha o vídeo ao vivo pelo tempo do próprio áudio (sempre no compasso).
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !prepared) return;
    let raf = 0;
    let lastUi = 0;
    const draw = (now: number) => {
      const a = audioRef.current;
      const s = startRef.current;
      let cur = a?.currentTime ?? s;
      // repete o trecho
      if (a && !a.paused && (cur >= s + clipLen || cur < s - 1)) {
        a.currentTime = s;
        cur = s;
      }
      drawStoryFrame(ctx, prepared, { start: s, seconds: clipLen, cues }, Math.max(0, cur - s), duration);
      if (now - lastUi > 200) {
        lastUi = now;
        setNowTime(cur);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [prepared, cues, clipLen, duration]);

  // Mantém a frase tocando visível na lista
  const playingCue = hasLyrics ? cueAt(cues, nowTime) : -1;
  const touchedAt = useRef(0);
  useEffect(() => {
    // não atrapalha enquanto a pessoa está rolando a letra
    if (playingCue < 0 || Date.now() - touchedAt.current < 4000) return;
    listRef.current
      ?.querySelector(`[data-cue="${playingCue}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [playingCue]);

  // Sem letra sincronizada: arrasta o trecho na faixa
  const dragFrom = useRef<{ x: number; start: number } | null>(null);
  const clamp = (s: number) => Math.max(0, Math.min(duration - clipLen, s));
  const onBarDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (!barRef.current || start === null || !duration) return;
    barRef.current.setPointerCapture(e.pointerId);
    const rect = barRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const winL = (start / duration) * rect.width;
    const winW = (clipLen / duration) * rect.width;
    const s = x < winL || x > winL + winW ? clamp((x / rect.width) * duration - clipLen / 2) : start;
    setStart(s);
    startRef.current = s;
    dragFrom.current = { x: e.clientX, start: s };
  };
  const onBarMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!dragFrom.current || !barRef.current || !duration) return;
    const rect = barRef.current.getBoundingClientRect();
    const s = clamp(dragFrom.current.start + ((e.clientX - dragFrom.current.x) / rect.width) * duration);
    setStart(s);
    startRef.current = s;
  };
  const onBarUp = () => {
    if (!dragFrom.current) return;
    dragFrom.current = null;
    jump(startRef.current);
  };

  const sendFile = async (blob: Blob, onlyDownload = false) => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      /* sem permissão: segue */
    }
    const isVideo = blob.type.startsWith("video");
    const name = `cafe-musica-e-cristo.${isVideo ? "mp4" : "png"}`;
    const file = new File([blob], name, { type: isVideo ? "video/mp4" : "image/png" });
    const nav = navigator as Nav;
    if (onlyDownload) {
      downloadBlob(blob, name);
      setNote("Vídeo salvo no aparelho!");
      return;
    }
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text: message });
        onClose();
      } catch (e) {
        // quando a montagem demora, o celular pede um toque novo: o botão vira "Enviar"
        if ((e as Error).name !== "AbortError") setNote("Vídeo pronto! Toque em Enviar.");
      }
      return;
    }
    downloadBlob(blob, name);
    setNote("Vídeo salvo no aparelho. Poste no Status e cole o link (já está copiado).");
  };

  // Compartilhar: só agora baixa os 15 segundos e monta o vídeo.
  const share = async (onlyDownload = false) => {
    if (result) {
      await sendFile(result, onlyDownload);
      return;
    }
    if (!prepared || start === null || !story.audioUrl) return;
    setPhase("working");
    setProgress(0);
    setNote(null);
    audioRef.current?.pause();
    try {
      if (ready) {
        // caminho rápido: recorta do vídeo pronto (1 a 2 segundos em qualquer celular)
        try {
          const blob = await cutStoryClip(ready, start, clipLen, setProgress);
          setResult(blob);
          setPhase("ready");
          await sendFile(blob, onlyDownload);
          return;
        } catch {
          /* se falhar, monta no celular */
        }
      }
      const [audio, sup] = await Promise.all([
        loadClipAudio(story.audioUrl, start, clipLen, duration),
        videoSupport(),
      ]);
      const blob = sup
        ? await makeStoryVideo(prepared, audio, clip, duration, {
            actx: actxRef.current ?? undefined,
            onProgress: setProgress,
          })
        : await storyImage(prepared, clip, duration);
      setResult(blob);
      setPhase("ready");
      await sendFile(blob, onlyDownload);
    } catch {
      try {
        const img = await storyImage(prepared, clip, duration);
        setResult(img);
        setPhase("ready");
        setNote("Não deu para montar o vídeo neste celular. Vai como imagem.");
      } catch {
        setPhase("idle");
        setNote("Não foi possível preparar. Tente de novo.");
      }
    }
  };

  const winLeft = duration && start !== null ? (start / duration) * 100 : 0;
  const winWidth = duration ? (clipLen / duration) * 100 : 100;
  const inClip = (t: number) => start !== null && t >= start && t < start + clipLen;

  return (
    <div
      className="theme-dark fixed inset-0 z-[80] flex flex-col bg-[var(--bg)] text-[var(--text)]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-[var(--on)]/10">
          <X size={24} />
        </button>
        <p className="font-bold">Compartilhar no Status</p>
        <span className="w-10" />
      </div>

      {/* prévia */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-2">
        <button
          type="button"
          onClick={() => {
            const a = audioRef.current;
            if (!a) return;
            if (a.paused) void a.play();
            else a.pause();
          }}
          aria-label={playing ? "Pausar prévia" : "Tocar prévia"}
          className="relative h-full max-h-full overflow-hidden rounded-2xl bg-black/40 shadow-2xl"
          style={{ aspectRatio: "9 / 16" }}
        >
          <canvas ref={canvasRef} width={720} height={1280} className="h-full w-full" />
          {!prepared && (
            <span className="absolute inset-0 flex items-center justify-center">
              <Loader2 size={28} className="animate-spin text-[var(--brand)]" />
            </span>
          )}
          {prepared && !playing && phase !== "working" && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
              <Play size={44} fill="currentColor" />
            </span>
          )}
        </button>
      </div>

      <div className="mx-auto w-full max-w-md space-y-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {hasLyrics ? (
          <div>
            <p className="mb-1.5 text-xs text-[var(--text-muted)]">Role a letra e toque onde quer começar</p>
            <div
              ref={listRef}
              onTouchStart={() => (touchedAt.current = Date.now())}
              onPointerDown={() => (touchedAt.current = Date.now())}
              onWheel={() => (touchedAt.current = Date.now())}
              onScroll={() => {
                if (Date.now() - touchedAt.current < 4000) touchedAt.current = Date.now();
              }}
              className="h-36 overflow-y-auto rounded-xl bg-[var(--surface-2)] px-2 py-2 [scrollbar-width:none]"
            >
              {cues.map((c, i) => (
                <button
                  key={`${c.t}-${i}`}
                  type="button"
                  data-cue={i}
                  onClick={() => jump(Math.max(0, Math.min(c.t - LEAD, duration - clipLen)))}
                  className={`block w-full rounded-lg px-3 py-1.5 text-left text-[15px] leading-snug transition ${
                    i === playingCue
                      ? "font-bold text-[var(--text)]"
                      : inClip(c.t)
                        ? "text-[var(--text)]"
                        : "text-[var(--text-muted)]"
                  } ${inClip(c.t) ? "bg-[var(--brand)]/15" : ""}`}
                >
                  {c.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Arraste para escolher o trecho</span>
              {start !== null && (
                <span className="tabular-nums">
                  {fmt(start)} – {fmt(start + clipLen)}
                </span>
              )}
            </div>
            <div
              ref={barRef}
              onPointerDown={onBarDown}
              onPointerMove={onBarMove}
              onPointerUp={onBarUp}
              onPointerCancel={onBarUp}
              className="relative h-14 touch-none select-none overflow-hidden rounded-xl bg-[var(--surface-2)]"
            >
              <div className="absolute inset-0 flex items-center gap-[2px] px-1">
                {peaks.map((v, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-full bg-[var(--on)]/25"
                    style={{ height: `${Math.round(v * 80)}%` }}
                  />
                ))}
              </div>
              {start !== null && (
                <div
                  className="absolute inset-y-0 rounded-xl border-[3px] border-[var(--brand)] bg-[var(--brand)]/20"
                  style={{ left: `${winLeft}%`, width: `${winWidth}%` }}
                />
              )}
            </div>
          </div>
        )}

        {note && <p className="text-center text-sm text-[var(--brand)]">{note}</p>}

        <button
          type="button"
          onClick={() => void share()}
          disabled={phase === "working" || start === null || !prepared}
          className="relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#25D366] text-base font-bold text-white transition disabled:opacity-80"
        >
          {phase === "working" && (
            <span
              className="absolute inset-y-0 left-0 bg-black/20 transition-[width]"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          )}
          <span className="relative flex items-center gap-2">
            {phase === "working" ? (
              <>
                <Loader2 size={20} className="animate-spin" /> Montando o vídeo…
              </>
            ) : phase === "ready" ? (
              <>
                <Send size={20} /> Enviar
              </>
            ) : (
              <>
                <Check size={20} /> Compartilhar
              </>
            )}
          </span>
        </button>
        <button
          type="button"
          onClick={() => void share(true)}
          disabled={phase === "working" || start === null || !prepared}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] text-sm font-bold transition hover:bg-[var(--surface-3)] disabled:opacity-60"
        >
          <Download size={18} /> Baixar no aparelho
        </button>
        <p className="text-center text-[11px] text-[var(--text-muted)]">
          Vídeo de {Math.round(clipLen)} segundos. O link da música vai na legenda e fica clicável no Status.
        </p>
      </div>
      <WaitOverlay open={phase === "working"} title="Gerando o seu vídeo…" progress={progress} />
    </div>
  );
}
