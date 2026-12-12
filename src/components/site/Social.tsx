import { useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, MessageCircle, Send, Star, X } from "lucide-react";
import { ShareButton } from "./ShareSheet";
import { CoffeeHeart } from "./Decor";
import { Portal } from "@/components/Portal";
import { AddToPlaylistButton } from "./MyPlaylists";
import { songShareText } from "@/lib/shareText";
import { useState, type FormEvent } from "react";
import { songLink } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/authContext";
import { useFavorite } from "@/lib/account";
import { downloadSongMp3 } from "@/lib/downloadSong";
import { useNotice } from "@/lib/notice";
import {
  postComment,
  timeAgo,
  useCommentCount,
  useComments,
  useLike,
} from "@/lib/social";

function compact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".", ",")} mil`;
  return String(n);
}

export async function shareSong(title: string, slug: string): Promise<"shared" | "copied" | "none"> {
  const url = songLink(slug);
  try {
    if (navigator.share) {
      await navigator.share({ title, text: songShareText(title), url });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "none";
  }
}

/** Botão de curtir (coração) com contagem. */
export function LikeButton({ songId, size = 22, showCount = true }: { songId: string; size?: number; showCount?: boolean }) {
  const { liked, likes, toggle } = useLike(songId);
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        if (!liked) {
          setPop(true);
          setTimeout(() => setPop(false), 350);
        }
        toggle();
      }}
      aria-pressed={liked}
      aria-label={liked ? "Tirar meu café" : "Oferecer um café"}
      title={liked ? "Tirar meu café" : "Oferecer um café (curtir)"}
      className={`inline-flex items-center gap-1.5 rounded-full p-2 transition ${liked ? "text-[var(--brand)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"}`}
    >
      <CoffeeHeart
        size={size}
        filled={liked}
        className={`transition-transform duration-300 ${pop ? "-translate-y-0.5 scale-125" : "scale-100"}`}
      />
      {showCount && likes > 0 && <span className="text-sm font-semibold tabular-nums">{compact(likes)}</span>}
    </button>
  );
}

/** Botão de favoritar (estrela): pede conta grátis. */
export function FavoriteButton({ songId, size = 22 }: { songId: string; size?: number }) {
  const { session, needAccount } = useAuth();
  const { favorite, toggle } = useFavorite(songId);
  const { notify } = useNotice();
  const on = !!session && favorite;
  return (
    <button
      type="button"
      onClick={() => {
        if (!needAccount("favorite")) return;
        toggle();
        notify(
          on
            ? { kind: "info", title: "Tirada dos favoritos" }
            : { kind: "success", title: "Adicionada aos favoritos!", text: "Você acha em Minha conta." },
        );
      }}
      aria-pressed={on}
      aria-label={on ? "Tirar dos favoritos" : "Adicionar aos favoritos"}
      title={on ? "Tirar dos favoritos" : "Adicionar aos favoritos"}
      className={`inline-flex items-center rounded-full p-2 transition ${on ? "text-[var(--brand)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"}`}
    >
      <Star size={size} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

/** Baixar a música em MP3 (com nome, cantor e compositor gravados no arquivo). */
export function DownloadButton({
  title,
  artist,
  composer,
  chapter,
  audioUrl,
  coverUrl,
  size = 22,
}: {
  title: string;
  artist?: string | undefined;
  composer?: string | undefined;
  chapter?: number | null | undefined;
  audioUrl: string;
  coverUrl?: string | null | undefined;
  size?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const { notify } = useNotice();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        setFailed(false);
        try {
          await downloadSongMp3({ title, artist, composer, chapter, audioUrl, coverUrl });
          notify({ kind: "success", title: "Música baixada!", text: "O MP3 foi salvo com nome, cantor e compositor." });
        } catch {
          notify({ kind: "error", title: "Não consegui baixar a música", text: "Tente de novo em instantes." });
          setFailed(true);
          setTimeout(() => setFailed(false), 3000);
        } finally {
          setBusy(false);
        }
      }}
      aria-label="Baixar música em MP3"
      title={failed ? "Não foi possível baixar. Tente de novo." : "Baixar música em MP3"}
      className={`inline-flex items-center rounded-full p-2 transition hover:text-[var(--text)] ${failed ? "text-red-400" : "text-[var(--text-muted)]"}`}
    >
      {busy ? <Loader2 size={size} className="animate-spin" /> : <Download size={size} />}
    </button>
  );
}

/** Linha de ações: curtir, favoritar, comentar, compartilhar. */
export function SocialActions({
  songId,
  title,
  slug,
  onComment,
  media,
  showDownload = false,
  size = 24,
  className = "",
}: {
  songId: string;
  title: string;
  slug: string;
  onComment: () => void;
  /** Capa, áudio e cantor: liberam o vídeo/imagem para o Status. */
  media?: {
    coverUrl: string | null;
    audioUrl?: string | undefined;
    artist?: string | undefined;
    composer?: string | undefined;
    chapter?: number | null | undefined;
    duration?: number | null | undefined;
  };
  /** mostra o botão de baixar MP3 */
  showDownload?: boolean;
  size?: number;
  className?: string;
}) {
  const count = useCommentCount(songId);
  const player = usePlayer();
  const isCurrent = player.current?.id === songId;
  const url = songLink(slug);
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <LikeButton songId={songId} size={size} />
      <FavoriteButton songId={songId} size={size} />
      <AddToPlaylistButton songId={songId} size={size} />
      <button
        type="button"
        onClick={onComment}
        aria-label="Comentar"
        title="Comentar"
        className="inline-flex items-center gap-1.5 rounded-full p-2 text-[var(--text-muted)] transition hover:text-[var(--text)]"
      >
        <MessageCircle size={size} />
        {(count.data ?? 0) > 0 && (
          <span className="text-sm font-semibold tabular-nums">{compact(count.data ?? 0)}</span>
        )}
      </button>
      {showDownload && media?.audioUrl && (
        <DownloadButton
          title={title}
          artist={media.artist}
          composer={media.composer}
          chapter={media.chapter}
          audioUrl={media.audioUrl}
          coverUrl={media.coverUrl}
          size={size}
        />
      )}
      <ShareButton
        payload={{
          title,
          text: songShareText(title),
          url,
          story: media
            ? {
                title,
                artist: media.artist,
                coverUrl: media.coverUrl,
                audioUrl: media.audioUrl,
                url,
                slug,
                duration: media.duration || (isCurrent ? player.duration : null),
                // se a música estiver tocando, o vídeo usa o trecho que a pessoa está ouvindo
                startAt: isCurrent ? Math.max(0, player.currentTime - 2) : 0,
              }
            : undefined,
        }}
        size={size}
        className="inline-flex items-center gap-1.5 rounded-full p-2 text-[var(--text-muted)] transition hover:text-[var(--text)]"
      />
    </div>
  );
}

function CommentForm({ songId, autoFocus = false }: { songId: string; autoFocus?: boolean }) {
  const queryClient = useQueryClient();
  const { session, profile, needAccount } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useNotice();

  // quem não tem conta vê o convite: "Quer comentar? Crie sua conta grátis"
  if (!session) {
    return (
      <button
        type="button"
        onClick={() => needAccount("comment")}
        className="flex w-full items-center justify-between gap-3 rounded-lg bg-[var(--surface-3)] px-3 py-3 text-left text-[var(--text-muted)] transition hover:text-[var(--text)]"
      >
        <span>Quer comentar? Crie sua conta grátis</span>
        <MessageCircle size={20} className="shrink-0 text-[var(--brand)]" />
      </button>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Escreva o comentário.");
      return;
    }
    const name = profile?.name?.trim() || session.user.email?.split("@")[0] || "";
    if (!name) {
      setError("Complete seu nome em Minha conta.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await postComment(songId, { userId: session.user.id, name, photo: profile?.photo ?? null }, message);
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: ["song-comments", songId] });
      await queryClient.invalidateQueries({ queryKey: ["song-comment-count", songId] });
      notify({ kind: "success", title: "Comentário enviado!", text: "Obrigado por participar do Café." });
    } catch {
      notify({ kind: "error", title: "Não consegui enviar", text: "Tente de novo em instantes." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex items-end gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={600}
          rows={2}
          autoFocus={autoFocus}
          placeholder="Escreva um comentário, um testemunho, um amém…"
          className="min-h-[48px] flex-1 resize-none rounded-lg border border-transparent bg-[var(--surface-3)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]"
        />
        <button
          type="submit"
          disabled={busy}
          aria-label="Enviar comentário"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] transition hover:scale-105 disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </form>
  );
}

function CommentList({ songId }: { songId: string }) {
  const { data, isLoading } = useComments(songId);
  if (isLoading) return <p className="py-4 text-sm text-[var(--text-muted)]">Carregando comentários…</p>;
  if (!data || data.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-[var(--text-muted)]">
        Ninguém comentou ainda. Seja o primeiro!
      </p>
    );
  }
  return (
    <ul className="space-y-4">
      {data.map((c) => (
        <li key={c.id} className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--brand)]/20 text-sm font-bold uppercase text-[var(--brand)]">
            {c.author_photo ? (
              <img src={c.author_photo} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              c.author_name.trim().charAt(0)
            )}
          </span>
          <div className="min-w-0">
            <p className="text-sm">
              <span className="font-bold text-[var(--text)]">{c.author_name}</span>{" "}
              <span className="text-[var(--text-muted)]">· {timeAgo(c.created_at)}</span>
            </p>
            <p className="mt-0.5 whitespace-pre-line break-words text-[var(--text)]/90">{c.message}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Seção de comentários (página da música). */
export function CommentsSection({ songId }: { songId: string }) {
  const count = useCommentCount(songId);
  return (
    <section id="comentarios" className="rounded-xl bg-[var(--surface-2)] p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
        <MessageCircle size={22} className="text-[var(--brand)]" /> Comentários
        {(count.data ?? 0) > 0 && <span className="text-[var(--text-muted)]">({count.data})</span>}
      </h2>
      <CommentForm songId={songId} />
      <div className="mt-6">
        <CommentList songId={songId} />
      </div>
    </section>
  );
}

/** Painel de comentários que sobe por cima do player. */
export function CommentsSheet({
  songId,
  title,
  open,
  onClose,
}: {
  songId: string;
  title: string;
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <Portal>
    <div className="theme-dark fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-2xl bg-[var(--surface-2)] text-[var(--text)] shadow-2xl animate-in slide-in-from-bottom duration-200 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--stroke)] p-4">
          <div className="min-w-0">
            <p className="text-lg font-bold">Comentários</p>
            <p className="truncate text-sm text-[var(--text-muted)]">{title}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-[var(--on)]/10">
            <X size={22} />
          </button>
        </div>
        <div className="dark-scroll flex-1 overflow-y-auto p-4">
          <CommentList songId={songId} />
        </div>
        <div className="border-t border-[var(--stroke)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <CommentForm songId={songId} />
        </div>
      </div>
    </div>
    </Portal>
  );
}

export function cafesLabel(n: number): string {
  return `${compact(n)} ${n === 1 ? "café" : "cafés"}`;
}

/** "☕ 12 cafés" — total de curtidas da música. */
export function CafesCount({ songId, className = "" }: { songId: string; className?: string }) {
  const { likes, liked } = useLike(songId);
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <CoffeeHeart size={16} filled={liked} className={liked ? "text-[var(--brand)]" : ""} />
      {likes === 0 ? "Seja o primeiro a oferecer um café" : cafesLabel(likes)}
    </span>
  );
}
