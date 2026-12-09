import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { registerPlay, type Track } from "@/lib/api";

export type RepeatMode = "off" | "all" | "one";

type PlayerState = {
  queue: Track[];
  index: number;
  current: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  repeat: RepeatMode;
  shuffle: boolean;
  expanded: boolean;
  /** Áudio carregando/bufferizando. */
  buffering: boolean;
  /** Mensagem quando a música não consegue tocar. */
  error: string | null;
};

type PlayerActions = {
  /** Troca a fila e começa a tocar a partir de `startIndex`. */
  playQueue: (tracks: Track[], startIndex?: number, opts?: { autoplay?: boolean }) => void;
  /** Carrega uma música sem tocar (ex.: quando chega pelo QR Code). */
  load: (track: Track) => void;
  toggle: () => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (v: number) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  setExpanded: (v: boolean) => void;
  /** Para a música e fecha o player. */
  close: () => void;
};

const PlayerContext = createContext<(PlayerState & PlayerActions) | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer precisa estar dentro de <PlayerProvider>");
  return ctx;
}

const PLAY_COUNT_AFTER_SECONDS = 30;

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [originalQueue, setOriginalQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [shuffle, setShuffle] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const countedRef = useRef<string | null>(null);
  const listenedRef = useRef(0);
  const lastTimeRef = useRef(0);

  const current = queue[index] ?? null;

  // Refs para os handlers do elemento <audio> enxergarem o estado atual
  const stateRef = useRef({ queue, index, repeat });
  stateRef.current = { queue, index, repeat };

  // Cria o elemento de áudio só no navegador
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const onTime = () => {
      const t = audio.currentTime;
      setCurrentTime(t);
      const delta = t - lastTimeRef.current;
      if (delta > 0 && delta < 2) listenedRef.current += delta;
      lastTimeRef.current = t;
      const track = stateRef.current.queue[stateRef.current.index];
      if (
        track &&
        track.kind !== "episode" &&
        countedRef.current !== track.id &&
        listenedRef.current >= PLAY_COUNT_AFTER_SECONDS
      ) {
        countedRef.current = track.id;
        registerPlay(track.id).catch(() => {});
      }
    };
    const onDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => {
      setIsPlaying(true);
      setError(null);
    };
    const onWaiting = () => setBuffering(true);
    const onReady = () => setBuffering(false);
    const onError = () => {
      setBuffering(false);
      setIsPlaying(false);
      setError(
        typeof navigator !== "undefined" && !navigator.onLine
          ? "Sem internet: a música volta a tocar quando a conexão voltar."
          : "Não foi possível tocar esta música agora. Tente de novo em instantes.",
      );
    };
    const onPause = () => setIsPlaying(false);
    // Troca de faixa direto no elemento de áudio (sem esperar o React): é o que mantém
    // a playlist tocando com a tela bloqueada ou o app em segundo plano.
    const playAt = (ni: number) => {
      const t = stateRef.current.queue[ni];
      if (!t) return;
      autoplayRef.current = true;
      setIndex(ni);
      if (!audio.src.endsWith(t.audioUrl)) {
        setError(null);
        audio.src = t.audioUrl;
        setCurrentTime(0);
        setDuration(t.duration ?? 0);
        listenedRef.current = 0;
        lastTimeRef.current = 0;
        countedRef.current = null;
      } else {
        audio.currentTime = 0;
      }
      void audio.play().catch(() => setIsPlaying(false));
    };
    const onEnded = () => {
      const { queue: q, index: i, repeat: r } = stateRef.current;
      if (r === "one") {
        audio.currentTime = 0;
        void audio.play();
        return;
      }
      if (i < q.length - 1) {
        playAt(i + 1);
      } else if (r === "all" && q.length > 0) {
        playAt(0);
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onDuration);
    audio.addEventListener("durationchange", onDuration);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("loadstart", onWaiting);
    audio.addEventListener("canplay", onReady);
    audio.addEventListener("playing", onReady);
    audio.addEventListener("error", onError);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onDuration);
      audio.removeEventListener("durationchange", onDuration);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("loadstart", onWaiting);
      audio.removeEventListener("canplay", onReady);
      audio.removeEventListener("playing", onReady);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, []);

  // Quando a música atual muda, troca o arquivo
  const autoplayRef = useRef(false);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!current) {
      audio.removeAttribute("src");
      audio.load();
      return;
    }
    if (!audio.src.endsWith(current.audioUrl)) {
      setError(null);
      audio.src = current.audioUrl;
      setCurrentTime(0);
      setDuration(current.duration ?? 0);
      listenedRef.current = 0;
      lastTimeRef.current = 0;
      countedRef.current = null;
    }
    if (autoplayRef.current) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [current]);

  // Tela de bloqueio do celular / fone Bluetooth
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !current) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist ?? "Café, Música e Cristo",
      album: current.subtitle ?? (current.chapter ? `Capítulo ${current.chapter}` : "Café, Música e Cristo"),
      artwork: current.coverUrl
        ? [{ src: current.coverUrl, sizes: "512x512", type: "image/jpeg" }]
        : [],
    });
  }, [current]);

  const play = useCallback(() => {
    autoplayRef.current = true;
    const audio = audioRef.current;
    if (audio?.error) {
      // tenta carregar de novo depois de uma falha
      const src = audio.src;
      audio.src = src;
      setError(null);
    }
    audio?.play().catch(() => setIsPlaying(false));
  }, []);

  const pause = useCallback(() => {
    autoplayRef.current = false;
    audioRef.current?.pause();
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else pause();
  }, [play, pause]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    autoplayRef.current = false;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
  }, []);

  const playQueue = useCallback(
    (tracks: Track[], startIndex = 0, opts?: { autoplay?: boolean }) => {
      if (tracks.length === 0) return;
      const autoplay = opts?.autoplay ?? true;
      const start = tracks[startIndex] ?? tracks[0]!;
      setOriginalQueue(tracks);
      let q = tracks;
      let i = Math.max(0, Math.min(startIndex, tracks.length - 1));
      if (shuffle) {
        const rest = shuffled(tracks.filter((t) => t.id !== start.id));
        q = [start, ...rest];
        i = 0;
      }
      autoplayRef.current = autoplay;
      const audio = audioRef.current;
      const same = q[i]?.id === current?.id;
      setQueue(q);
      setIndex(i);
      if (same && audio) {
        if (autoplay) {
          audio.currentTime = 0;
          audio.play().catch(() => setIsPlaying(false));
        }
      }
    },
    [shuffle, current],
  );

  const load = useCallback(
    (track: Track) => {
      if (current?.id === track.id) return;
      autoplayRef.current = false;
      setOriginalQueue([track]);
      setQueue([track]);
      setIndex(0);
    },
    [current],
  );

  const next = useCallback(() => {
    if (queue.length === 0) return;
    autoplayRef.current = true;
    if (index < queue.length - 1) setIndex(index + 1);
    else if (repeat === "all") setIndex(0);
  }, [queue.length, index, repeat]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    autoplayRef.current = true;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    if (index > 0) setIndex(index - 1);
    else if (audio) audio.currentTime = 0;
  }, [index]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    lastTimeRef.current = seconds;
    setCurrentTime(seconds);
  }, []);

  const close = useCallback(() => {
    const audio = audioRef.current;
    autoplayRef.current = false;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setIsPlaying(false);
    setExpanded(false);
    setError(null);
    setQueue([]);
    setOriginalQueue([]);
    setIndex(0);
    setCurrentTime(0);
  }, []);

  const setVolume = useCallback((v: number) => {
    const vol = Math.max(0, Math.min(1, v));
    if (audioRef.current) audioRef.current.volume = vol;
    setVolumeState(vol);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((on) => {
      const nowOn = !on;
      if (current) {
        if (nowOn) {
          const rest = shuffled(queue.filter((t) => t.id !== current.id));
          setQueue([current, ...rest]);
          setIndex(0);
        } else {
          const base = originalQueue.length ? originalQueue : queue;
          setQueue(base);
          setIndex(Math.max(0, base.findIndex((t) => t.id === current.id)));
        }
      }
      return nowOn;
    });
  }, [current, queue, originalQueue]);

  // Estado e barra de progresso na tela de bloqueio
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = current ? (isPlaying ? "playing" : "paused") : "none";
  }, [isPlaying, current]);
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !duration) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: Math.min(currentTime, duration),
        playbackRate: 1,
      });
    } catch {
      /* não suportado */
    }
  }, [currentTime, duration]);

  // Botões da tela de bloqueio
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        /* ação não suportada neste navegador */
      }
    };
    set("play", () => play());
    set("pause", () => pause());
    set("stop", () => stop());
    set("nexttrack", () => next());
    set("previoustrack", () => previous());
    set("seekbackward", (d) => seek(Math.max(0, (audioRef.current?.currentTime ?? 0) - (d.seekOffset ?? 10))));
    set("seekforward", (d) => seek((audioRef.current?.currentTime ?? 0) + (d.seekOffset ?? 10)));
    set("seekto", (d) => {
      if (d.seekTime != null) seek(d.seekTime);
    });
  }, [play, pause, stop, next, previous, seek]);

  const value = useMemo(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      currentTime,
      duration,
      volume,
      repeat,
      shuffle,
      expanded,
      buffering,
      error,
      playQueue,
      load,
      toggle,
      play,
      pause,
      stop,
      next,
      previous,
      seek,
      setVolume,
      cycleRepeat,
      toggleShuffle,
      setExpanded,
      close,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      currentTime,
      duration,
      volume,
      repeat,
      shuffle,
      expanded,
      buffering,
      error,
      playQueue,
      load,
      toggle,
      play,
      pause,
      stop,
      next,
      previous,
      seek,
      setVolume,
      cycleRepeat,
      toggleShuffle,
      close,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
