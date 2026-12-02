import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, Play, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { getSongBySlug } from "@/lib/api";
import { usePlayer } from "@/components/player/PlayerProvider";
import { downloadBlob } from "@/lib/verseImage";
import {
  CLIP_SECONDS,
  drawStoryFrame,
  fakeWave,
  linesPerClip,
  loadClipAudio,
  lyricLines,
  makeStoryVideo,
  prepareStory,
  storyImage,
  videoSupport,
  type ClipAudio,
  type Prepared,
  type SongStoryData,
} from "@/lib/songStory";

type Nav = Navigator & { canShare?: (d: ShareData) => boolean };

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Compartilhar no Status, no estilo Instagram: escolhe o trecho da música e a
 * frase da letra; o vídeo vai sendo montado enquanto a pessoa escolhe, e o
 * botão Compartilhar já envia pronto.
 */
export function StoryEditor({
  story,
  message,
  onClose,
}: {
  story: SongStoryData & { startAt?: number | undefined };
  message: string;
  onClose: () => void;
}) {
  const player = usePlayer();
  const actxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const playStartRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const genRef = useRef<AbortController | null>(null);

  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [audio, setAudio] = useState<ClipAudio | null>(null);
  const [songLen, setSongLen] = useState<number>(story.duration ?? 0);
  const [support, setSupport] = useState<"fast" | "realtime" | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [lineStart, setLineStart] = useState<number | null>(null);
  const [lineManual, setLineManual] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [result, setResult] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const lyricsQ = useQuery({
    queryKey: ["story-lyrics", story.slug],
    queryFn: async () => (story.slug ? ((await getSongBySlug(story.slug)).song?.lyrics ?? null) : null),
    enabled: !!story.slug,
    staleTime: 5 * 60_000,
  });
  const lines = useMemo(() => lyricLines(lyricsQ.data), [lyricsQ.data]);
  const perClip = linesPerClip();
  const duration = songLen;
  const clipLen = Math.min(CLIP_SECONDS, duration || CLIP_SECONDS);
  const clip = useMemo(
    () => ({
      start: start ?? 0,
      seconds: clipLen,
      lines: lineStart === null || lineStart < 0 ? [] : lines.slice(lineStart, lineStart + perClip),
    }),
    [start, clipLen, lineStart, lines, perClip],
  );
  const peaks = useMemo(() => fakeWave(story.slug ?? story.title), [story.slug, story.title]);
  // o pedaço carregado cobre o trecho escolhido?
  const covered =
    !!audio && start !== null && start >= audio.from && start + clipLen <= audio.from + audio.buffer.duration + 0.05;

  // Abre: cria o áudio (precisa ser logo após o toque), pausa o player e carrega tudo.
  useEffect(() => {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const actx = new AC();
    actxRef.current = actx;
    void actx.resume();
    if (player.isPlaying) player.pause();
    let alive = true;
    (async () => {
      try {
        if (!story.audioUrl) throw new Error("Música sem áudio.");
        let total = story.duration ?? 0;
        let first: ClipAudio | null = null;
        if (!total) {
          // sem a duração, abre a música toda uma vez
          first = await loadClipAudio(story.audioUrl, 0, CLIP_SECONDS, 0);
          total = first.buffer.duration;
        }
        const len = Math.min(CLIP_SECONDS, total);
        const guess = story.startAt && story.startAt > 0 ? story.startAt : total * 0.3;
        const s0 = Math.max(0, Math.min(guess, total - len));
        const [p, a, sup] = await Promise.all([
          prepareStory(story),
          first ?? loadClipAudio(story.audioUrl, s0, len, total),
          videoSupport(),
        ]);
        if (!alive) return;
        setSongLen(total);
        setPrepared(p);
        setAudio(a);
        setSupport(sup);
        setStart(s0);
      } catch (e) {
        if (alive) setLoadError((e as Error).message || "Não foi possível carregar a música.");
      }
    })();
    return () => {
      alive = false;
      genRef.current?.abort();
      try {
        sourceRef.current?.stop();
      } catch {
        /* já parou */
      }
      void actx.close();
    };
    // abre uma vez só
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Frase da letra: acompanha o trecho arrastado, até a pessoa escolher uma frase.
  useEffect(() => {
    if (lineManual || start === null || !duration || lyricsQ.isLoading) return;
    if (!lines.length) {
      setLineStart(-1);
      return;
    }
    const guess = Math.max(0, Math.min(lines.length - 1, Math.round((start / duration) * lines.length)));
    setLineStart((cur) => (cur === guess ? cur : guess));
  }, [lineManual, start, duration, lines, lyricsQ.isLoading]);

  // Mostra a frase escolhida na fileira da letra
  const chipsRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (lineStart === null || lineStart < 0) return;
    chipsRef.current
      ?.querySelector(`[data-line="${lineStart}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [lineStart]);

  // Arrastou para fora do pedaço carregado: busca o novo pedaço (só alguns KB).
  useEffect(() => {
    if (start === null || covered || !story.audioUrl || !duration) return;
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const a = await loadClipAudio(story.audioUrl!, start, clipLen, duration);
        if (alive) setAudio(a);
      } catch {
        /* tenta de novo no próximo movimento */
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [start, covered, clipLen, duration, story.audioUrl]);

  // Prévia do som: toca o trecho em repetição.
  const restartPreview = useCallback(() => {
    const actx = actxRef.current;
    try {
      sourceRef.current?.stop();
    } catch {
      /* já parou */
    }
    sourceRef.current = null;
    if (!actx || !audio || !covered || start === null || !playing) return;
    void actx.resume();
    const off = start - audio.from;
    const src = actx.createBufferSource();
    src.buffer = audio.buffer;
    src.loop = true;
    src.loopStart = off;
    src.loopEnd = off + clipLen;
    src.connect(actx.destination);
    src.start(0, off);
    sourceRef.current = src;
    playStartRef.current = actx.currentTime;
  }, [audio, covered, start, clipLen, playing]);

  useEffect(() => {
    restartPreview();
  }, [restartPreview]);

  // Prévia da imagem: desenha o vídeo ao vivo, sincronizado com o som.
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !prepared) return;
    let raf = 0;
    let frozen = 0;
    const draw = () => {
      const actx = actxRef.current;
      const t =
        playing && actx ? (((actx.currentTime - playStartRef.current) % clip.seconds) + clip.seconds) % clip.seconds : frozen;
      frozen = t;
      drawStoryFrame(ctx, prepared, clip, t, duration);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [prepared, clip, duration, playing]);

  // Monta o vídeo em segundo plano sempre que a escolha muda (espera a pessoa parar de mexer).
  useEffect(() => {
    if (!prepared || !audio || !covered || start === null || lineStart === null || support === undefined) return;
    setResult(null);
    setGenError(null);
    setProgress(0);
    genRef.current?.abort();
    const ctrl = new AbortController();
    genRef.current = ctrl;
    const timer = setTimeout(async () => {
      try {
        const blob = support
          ? await makeStoryVideo(prepared, audio, clip, duration, {
              actx: actxRef.current ?? undefined,
              onProgress: (p) => !ctrl.signal.aborted && setProgress(p),
              signal: ctrl.signal,
            })
          : await storyImage(prepared, clip, duration);
        if (!ctrl.signal.aborted) setResult(blob);
      } catch (e) {
        if ((e as Error).name !== "AbortError" && !ctrl.signal.aborted) {
          // se o vídeo falhar, ainda dá para mandar a imagem
          try {
            setResult(await storyImage(prepared, clip, duration));
          } catch {
            setGenError("Não foi possível preparar. Tente outro trecho.");
          }
        }
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [prepared, audio, covered, clip, support, duration, start, lineStart]);

  // Arrastar o trecho
  const dragFrom = useRef<{ x: number; start: number } | null>(null);
  const onBarDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (!barRef.current || start === null || !duration) return;
    barRef.current.setPointerCapture(e.pointerId);
    const rect = barRef.current.getBoundingClientRect();
    const winL = (start / duration) * rect.width;
    const winW = (clipLen / duration) * rect.width;
    const x = e.clientX - rect.left;
    // tocou fora da janela: centraliza nela; dentro: arrasta
    if (x < winL || x > winL + winW) {
      const s = (x / rect.width) * duration - clipLen / 2;
      setStart(Math.max(0, Math.min(duration - clipLen, s)));
      dragFrom.current = { x: e.clientX, start: Math.max(0, Math.min(duration - clipLen, s)) };
    } else {
      dragFrom.current = { x: e.clientX, start };
    }
  };
  const onBarMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!dragFrom.current || !barRef.current || !duration) return;
    const rect = barRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragFrom.current.x) / rect.width) * duration;
    setStart(Math.max(0, Math.min(duration - clipLen, dragFrom.current.start + dx)));
  };
  const onBarUp = () => {
    dragFrom.current = null;
  };

  const share = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(story.url);
    } catch {
      /* sem permissão: segue */
    }
    const isVideo = result.type.startsWith("video");
    const name = `cafe-musica-e-cristo.${isVideo ? "mp4" : "png"}`;
    const file = new File([result], name, { type: isVideo ? "video/mp4" : "image/png" });
    const nav = navigator as Nav;
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text: message });
        onClose();
      } catch (e) {
        if ((e as Error).name !== "AbortError") setNote("Toque de novo em Compartilhar.");
      }
      return;
    }
    downloadBlob(result, name);
    setNote("Vídeo salvo no aparelho. Poste no Status e cole o link (já está copiado).");
  };

  const ready = !!result;
  const winLeft = duration ? ((start ?? 0) / duration) * 100 : 0;
  const winWidth = duration ? (clipLen / duration) * 100 : 100;

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-[var(--bg)] text-[var(--text)]" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-white/10">
          <X size={24} />
        </button>
        <p className="font-bold">Compartilhar no Status</p>
        <span className="w-10" />
      </div>

      {/* prévia */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-2">
        {loadError ? (
          <p className="max-w-xs text-center text-sm text-[var(--text-muted)]">{loadError}</p>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? "Pausar prévia" : "Tocar prévia"}
            className="relative h-full max-h-full overflow-hidden rounded-2xl bg-black/40 shadow-2xl"
            style={{ aspectRatio: "9 / 16" }}
          >
            <canvas ref={canvasRef} width={720} height={1280} className="h-full w-full" />
            {!prepared && (
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-muted)]">
                <Loader2 size={28} className="animate-spin text-[var(--brand)]" />
                Carregando a música…
              </span>
            )}
            {prepared && !playing && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Play size={44} fill="currentColor" />
              </span>
            )}
          </button>
        )}
      </div>

      <div className="mx-auto w-full max-w-md space-y-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* trecho */}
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
                  className="flex-1 rounded-full bg-white/25"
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

        {/* letra */}
        {lines.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs text-[var(--text-muted)]">Toque na frase que começa nesse trecho</p>
            <div ref={chipsRef} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              <button
                type="button"
                onClick={() => {
                  setLineManual(true);
                  setLineStart(-1);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${lineStart === -1 ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)] text-[var(--text-muted)]"}`}
              >
                Sem letra
              </button>
              {lines.map((l, i) => {
                const on = lineStart !== null && lineStart >= 0 && i >= lineStart && i < lineStart + perClip;
                return (
                  <button
                    key={i}
                    type="button"
                    data-line={i}
                    onClick={() => {
                      setLineManual(true);
                      setLineStart(i);
                    }}
                    className={`max-w-[75vw] shrink-0 truncate rounded-full px-3 py-1.5 text-sm ${on ? (i === lineStart ? "bg-[var(--brand)] font-semibold text-[var(--brand-ink)]" : "bg-[var(--brand)]/25 text-[var(--text)]") : "bg-[var(--surface-2)] text-[var(--text-muted)]"}`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {note && <p className="text-center text-sm text-[var(--brand)]">{note}</p>}
        {genError && <p className="text-center text-sm text-red-300">{genError}</p>}

        <button
          type="button"
          onClick={share}
          disabled={!ready}
          className="relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#25D366] text-base font-bold text-white transition disabled:bg-[#25D366]/40"
        >
          {!ready && (
            <span
              className="absolute inset-y-0 left-0 bg-[#25D366]/60 transition-[width]"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          )}
          <span className="relative flex items-center gap-2">
            {ready ? (
              <>
                <Check size={20} /> Compartilhar
              </>
            ) : (
              <>
                <Loader2 size={20} className="animate-spin" /> Preparando o vídeo…
              </>
            )}
          </span>
        </button>
        <p className="text-center text-[11px] text-[var(--text-muted)]">
          O link da música vai junto na legenda e fica clicável no Status.
        </p>
      </div>
    </div>
  );
}
