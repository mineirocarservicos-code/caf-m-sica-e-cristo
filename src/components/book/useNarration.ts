import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Narração (audiobook) com a voz do próprio celular, em português.
 * Lê as páginas que estão na tela; ao terminar, chama `onPageDone` (que vira a página),
 * e continua lendo a próxima.
 */

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const br = voices.filter((v) => /^pt[-_]BR/i.test(v.lang));
  const pt = voices.filter((v) => /^pt/i.test(v.lang));
  const pool = br.length ? br : pt;
  return (
    pool.find((v) => /google/i.test(v.name)) ??
    pool.find((v) => /luciana|francisca|thalita|natural|premium|enhanced/i.test(v.name)) ??
    pool[0] ??
    null
  );
}

/** Quebra o texto em frases curtas (vozes do navegador travam com textos longos). */
function chunks(text: string): string[] {
  const clean = text
    .replace(/-\n(?=\p{Ll})/gu, "") // palavra quebrada no fim da linha
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^\d{1,4}$/.test(l) && !/^https?:\/\//i.test(l));
  const out: string[] = [];
  for (const line of clean) {
    for (const s of line.split(/(?<=[.!?…;])\s+/)) {
      let rest = s.trim();
      while (rest.length > 220) {
        const cut = rest.lastIndexOf(" ", 200);
        out.push(rest.slice(0, cut > 60 ? cut : 200));
        rest = rest.slice(cut > 60 ? cut + 1 : 200);
      }
      if (rest) out.push(rest);
    }
  }
  return out;
}

export function useNarration({
  texts,
  audio,
  visible,
  onPageDone,
}: {
  texts: string[] | null;
  /** narração pronta (voz neural) por página; null = usa a voz do celular */
  audio: (string | null)[] | null;
  /** páginas na tela (índices) */
  visible: number[];
  /** chamado quando terminou de ler as páginas da tela; retorna false se não há próxima */
  onPageDone: () => boolean;
}) {
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const token = useRef(0);
  const player = useRef<HTMLAudioElement | null>(null);
  const skipNext = useRef(false);
  const doneRef = useRef(onPageDone);
  doneRef.current = onPageDone;

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      const onVoices = () => window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
        window.speechSynthesis.cancel();
      };
    }
    return undefined;
  }, []);

  const key = visible.join(",");

  const speakVisible = useCallback(() => {
    const my = ++token.current;
    // voz neural pronta: toca os MP3 das páginas da tela
    if (audio) {
      const list = visible.map((i) => audio[i]).filter((u): u is string => !!u);
      const el = player.current ?? new Audio();
      player.current = el;
      el.pause();
      const finishA = () => {
        if (token.current !== my) return;
        if (!doneRef.current()) setPlaying(false);
      };
      if (!list.length) {
        setTimeout(finishA, 1200);
        return;
      }
      let k = 0;
      const playNext = () => {
        if (token.current !== my) return;
        if (k >= list.length) {
          setTimeout(finishA, 400);
          return;
        }
        el.src = list[k++]!;
        el.onended = playNext;
        el.onerror = playNext;
        void el.play().catch(() => {
          if (token.current === my) setPlaying(false);
        });
      };
      playNext();
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const text = visible.map((i) => texts?.[i] ?? "").join("\n");
    const parts = chunks(text);
    const finish = () => {
      if (token.current !== my) return;
      // vira a página e continua; sem próxima, para
      if (!doneRef.current()) setPlaying(false);
    };
    if (!parts.length) {
      // página sem texto (capa, imagem): espera um pouco e segue
      setTimeout(finish, 1500);
      return;
    }
    const voice = pickVoice();
    let i = 0;
    const next = () => {
      if (token.current !== my) return;
      if (i >= parts.length) {
        setTimeout(finish, 500);
        return;
      }
      const u = new SpeechSynthesisUtterance(parts[i++]);
      u.lang = voice?.lang ?? "pt-BR";
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.pitch = 1;
      u.onend = next;
      u.onerror = (e) => {
        if (e.error === "interrupted" || e.error === "canceled") return;
        next();
      };
      synth.speak(u);
    };
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, texts, audio]);

  // lendo: quando a página muda, lê a nova
  useEffect(() => {
    if (!playing) return;
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    speakVisible();
  }, [playing, speakVisible]);

  const start = () => {
    skipNext.current = true;
    setPlaying(true);
    speakVisible(); // começa já no toque (exigência do iPhone)
  };
  const stop = () => {
    token.current++;
    player.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  };

  useEffect(
    () => () => {
      token.current++;
      player.current?.pause();
    },
    [],
  );

  return {
    supported: !!audio?.some(Boolean) || (supported && !!texts?.some((t) => t.trim())),
    neural: !!audio?.some(Boolean),
    playing,
    start,
    stop,
  };
}
