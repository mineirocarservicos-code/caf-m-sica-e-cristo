import { ArrowLeft, Check, Disc3, Download, Image as ImageIcon, Link2, Loader2, MessageCircle, Share2, Smartphone, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { downloadBlob } from "@/lib/verseImage";
import { recordSongStoryVideo, renderSongStoryImage, videoMimeType, type SongStoryData } from "@/lib/songStory";

export type SharePayload = {
  title: string;
  /** Texto da mensagem (vai junto no WhatsApp e no compartilhamento do celular). */
  text: string;
  url: string;
  /** Gera a imagem para compartilhar/baixar (opcional). */
  getImage?: () => Promise<Blob>;
  imageName?: string;
  /** Música: permite gerar o vídeo/imagem de Status com o disco girando. */
  story?: (SongStoryData & { startAt?: number | undefined }) | undefined;
};

type Nav = Navigator & { canShare?: (d: ShareData) => boolean };

/**
 * Janela de compartilhar: compartilhamento do celular (WhatsApp, Status, Instagram…),
 * WhatsApp direto, copiar link e baixar a imagem.
 */
export function ShareSheet({
  open,
  onClose,
  payload,
}: {
  open: boolean;
  onClose: () => void;
  payload: SharePayload;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  const [canVideo, setCanVideo] = useState(false);
  const [studio, setStudio] = useState<"video" | "image" | null>(null);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && !!navigator.share);
    setCanVideo(!!videoMimeType());
  }, []);

  useEffect(() => {
    if (!open) setStudio(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const message = `${payload.text}\n\n${payload.url}`;

  const native = async () => {
    setBusy("native");
    try {
      const nav = navigator as Nav;
      if (payload.getImage) {
        const blob = await payload.getImage();
        const file = new File([blob], payload.imageName ?? "cafe-musica-e-cristo.png", { type: "image/png" });
        if (nav.canShare?.({ files: [file] })) {
          await nav.share({ files: [file], text: message });
          onClose();
          return;
        }
      }
      await nav.share({ title: payload.title, text: payload.text, url: payload.url });
      onClose();
    } catch {
      /* cancelado ou bloqueado: as outras opções continuam disponíveis */
    } finally {
      setBusy(null);
    }
  };

  const whatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payload.url);
    } catch {
      window.prompt("Copie o link:", payload.url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = async () => {
    if (!payload.getImage) return;
    setBusy("download");
    try {
      downloadBlob(await payload.getImage(), payload.imageName ?? "cafe-musica-e-cristo.png");
    } finally {
      setBusy(null);
    }
  };

  const Option = ({
    icon,
    label,
    hint,
    onClick,
    accent,
    loading,
  }: {
    icon: ReactNode;
    label: string;
    hint?: string;
    onClick: () => void;
    accent?: string;
    loading?: boolean;
  }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={!!busy}
      className="flex w-full items-center gap-4 rounded-xl p-3 text-left transition hover:bg-white/5 disabled:opacity-60"
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: accent ?? "var(--surface-3)" }}
      >
        {loading ? <Loader2 size={22} className="animate-spin" /> : icon}
      </span>
      <span>
        <span className="block font-semibold text-[var(--text)]">{label}</span>
        {hint && <span className="block text-sm text-[var(--text-muted)]">{hint}</span>}
      </span>
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="relative w-full max-w-md rounded-t-2xl bg-[var(--surface-2)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl animate-in slide-in-from-bottom duration-200 sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-lg font-bold">Compartilhar</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-white/10">
            <X size={20} />
          </button>
        </div>
        {payload.story && studio && (
          <StoryStudio
            kind={studio}
            story={payload.story}
            message={message}
            onBack={() => setStudio(null)}
            onDone={onClose}
          />
        )}
        {payload.story && !studio && (
          <>
            {canVideo && (
              <Option
                icon={<Disc3 size={22} />}
                label="Vídeo para o Status"
                hint="Disco girando com a música tocando (15 s)"
                onClick={() => setStudio("video")}
                accent="#25D366"
              />
            )}
            <Option
              icon={<ImageIcon size={22} />}
              label="Imagem para o Status"
              hint="O player do Café com o link da música"
              onClick={() => setStudio("image")}
              accent={canVideo ? "var(--surface-3)" : "#25D366"}
            />
            <div className="mx-3 my-1 h-px bg-white/10" />
          </>
        )}
        {!studio && canNative && (
          <Option
            icon={<Smartphone size={22} />}
            label="Opções do celular"
            hint="WhatsApp, Status, Instagram, Stories…"
            onClick={native}
            accent="var(--brand-strong)"
            loading={busy === "native"}
          />
        )}
        {!studio && (<>
        <Option
          icon={<MessageCircle size={22} />}
          label="WhatsApp"
          hint="Enviar para um contato ou grupo"
          onClick={whatsapp}
          accent="#25D366"
        />
        <Option
          icon={copied ? <Check size={22} /> : <Link2 size={22} />}
          label={copied ? "Link copiado!" : "Copiar link"}
          onClick={copy}
        />
        {payload.getImage && (
          <Option
            icon={<Download size={22} />}
            label="Baixar imagem"
            hint="Para postar no Status ou no Instagram"
            onClick={download}
            loading={busy === "download"}
          />
        )}
        </>)}
      </div>
    </div>
  );
}

type Nav2 = Navigator & { canShare?: (d: ShareData) => boolean };

/** Gera o vídeo ou a imagem de Status, mostra a prévia e compartilha. */
function StoryStudio({
  kind,
  story,
  message,
  onBack,
  onDone,
}: {
  kind: "video" | "image";
  story: SongStoryData & { startAt?: number | undefined };
  message: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const ctrl = new AbortController();
    (async () => {
      try {
        const b =
          kind === "video"
            ? await recordSongStoryVideo(story, { startAt: story.startAt, onProgress: setProgress, signal: ctrl.signal })
            : await renderSongStoryImage(story, story.startAt ?? 0);
        setBlob(b);
        setPreview(URL.createObjectURL(b));
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError((e as Error).message || "Não foi possível gerar. Tente a imagem.");
        }
      }
    })();
    return () => ctrl.abort();
    // roda uma vez só ao abrir (não reinicia a gravação a cada segundo do player)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const ext = kind === "video" ? "mp4" : "png";
  const fileName = `cafe-musica-e-cristo.${ext}`;

  const share = async () => {
    if (!blob) return;
    // o link também fica copiado, para colar se o app não levar a legenda
    try {
      await navigator.clipboard.writeText(story.url);
    } catch {
      /* sem permissão: segue */
    }
    const file = new File([blob], fileName, { type: blob.type || (kind === "video" ? "video/mp4" : "image/png") });
    const nav = navigator as Nav2;
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text: message });
        onDone();
      } catch {
        /* cancelado */
      }
      return;
    }
    downloadBlob(blob, fileName);
    setNote("Arquivo salvo. Poste no Status e cole o link (já está copiado).");
  };

  return (
    <div className="px-1">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={16} /> Voltar
      </button>
      <div className="mx-auto mb-4 aspect-[9/16] max-h-[52vh] overflow-hidden rounded-xl bg-black/40">
        {preview ? (
          kind === "video" ? (
            <video src={preview} className="h-full w-full object-contain" autoPlay loop playsInline controls />
          ) : (
            <img src={preview} alt="Prévia" className="h-full w-full object-contain" />
          )
        ) : error ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-[var(--text-muted)]">
            {error}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
            <Disc3 size={56} className="animate-spin text-[var(--brand)]" style={{ animationDuration: "1.8s" }} />
            <p className="font-semibold">{kind === "video" ? "Gravando seu vídeo…" : "Preparando a imagem…"}</p>
            {kind === "video" && (
              <>
                <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full bg-[var(--brand)] transition-[width]" style={{ width: `${progress * 100}%` }} />
                </div>
                <p className="text-xs text-[var(--text-muted)]">Leva uns 15 segundos. Não sai som, pode ficar tranquilo.</p>
              </>
            )}
          </div>
        )}
      </div>
      {note && <p className="mb-3 text-center text-sm text-[var(--brand)]">{note}</p>}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button type="button" disabled={!blob} onClick={share} className="btn btn-primary justify-center disabled:opacity-50">
          <Share2 size={18} /> Compartilhar
        </button>
        <button
          type="button"
          disabled={!blob}
          onClick={() => blob && downloadBlob(blob, fileName)}
          aria-label="Baixar"
          className="btn btn-outline disabled:opacity-50"
        >
          <Download size={18} />
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
        O link vai na legenda e fica clicável no Status. Ele também é copiado, caso precise colar.
      </p>
    </div>
  );
}

/** Botão pronto que abre a janela de compartilhar. */
export function ShareButton({
  payload,
  className = "",
  label,
  size = 18,
}: {
  payload: SharePayload;
  className?: string;
  label?: string;
  size?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label="Compartilhar"
        title="Compartilhar"
        className={className}
      >
        <Share2 size={size} />
        {label}
      </button>
      <ShareSheet open={open} onClose={() => setOpen(false)} payload={payload} />
    </>
  );
}
