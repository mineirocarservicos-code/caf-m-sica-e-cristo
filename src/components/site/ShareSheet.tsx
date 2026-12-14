import { Check, Download, Link2, Loader2, MessageCircle, Share2, Smartphone, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { downloadBlob } from "@/lib/verseImage";
import type { SongStoryData } from "@/lib/songStory";
import { WaitOverlay } from "@/components/site/WaitOverlay";
import { Portal } from "@/components/Portal";
import { StoryEditor } from "./StoryEditor";

export type SharePayload = {
  title: string;
  /** Texto da mensagem (vai junto no WhatsApp e no compartilhamento do celular). */
  text: string;
  url: string;
  /** Gera a imagem para compartilhar/baixar (opcional). */
  getImage?: () => Promise<Blob>;
  imageName?: string;
  /** Música: abre direto o "Compartilhar no Status" (vídeo com o disco e a letra). */
  story?: (SongStoryData & { startAt?: number | undefined }) | undefined;
  /** Guarda o último trecho e o vídeo pronto ao fechar (usado no Estúdio). */
  keepLast?: boolean;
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
  const [pre, setPre] = useState<Blob | null>(null);
  const [making, setMaking] = useState(false);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  // prepara a imagem assim que a janela abre, para o compartilhar responder na hora
  useEffect(() => {
    if (!open || !payload.getImage) return;
    let dead = false;
    void payload.getImage().then((b) => !dead && setPre(b)).catch(() => undefined);
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, payload.imageName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const message = `${payload.text}\n\n${payload.url}`;
  if (payload.story?.audioUrl) {
    return (
      <Portal>
        <StoryEditor story={payload.story} message={message} onClose={onClose} keepLast={payload.keepLast === true} />
      </Portal>
    );
  }

  const native = async () => {
    setBusy("native");
    // Instagram/Reels ignoram o texto enviado junto da imagem: deixa a legenda copiada para colar na descrição
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      /* sem permissão de área de transferência */
    }
    try {
      const nav = navigator as Nav;
      if (payload.getImage) {
        let blob = pre;
        if (!blob) {
          setMaking(true);
          try {
            blob = await payload.getImage();
          } finally {
            setMaking(false);
          }
        }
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

  // com imagem, o WhatsApp só recebe a figura pelo compartilhar do celular (o wa.me manda só texto)
  const sendsImage = !!payload.getImage && canNative;
  const whatsapp = () => {
    if (sendsImage) {
      void native();
      return;
    }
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
      await navigator.clipboard.writeText(message).catch(() => undefined);
      let blob = pre;
      if (!blob) {
        setMaking(true);
        try {
          blob = await payload.getImage();
        } finally {
          setMaking(false);
        }
      }
      downloadBlob(blob, payload.imageName ?? "cafe-musica-e-cristo.png");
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
      className="flex w-full items-center gap-4 rounded-xl p-3 text-left transition hover:bg-[var(--on)]/5 disabled:opacity-60"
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
    <Portal>
    <WaitOverlay open={making} title="Gerando a sua imagem…" />
    <div
      className="theme-dark fixed inset-0 z-[120] flex items-end justify-center sm:items-center"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-[var(--surface-2)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl animate-in slide-in-from-bottom duration-200 sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--on)]/25 sm:hidden" />
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-lg font-bold">Compartilhar</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-[var(--on)]/10">
            <X size={20} />
          </button>
        </div>
        {canNative && (
          <Option
            icon={<Smartphone size={22} />}
            label="Opções do celular"
            hint="WhatsApp, Status, Instagram, Reels… (a legenda já fica copiada para colar)"
            onClick={native}
            accent="var(--brand-strong)"
            loading={busy === "native"}
          />
        )}
        <Option
          icon={<MessageCircle size={22} />}
          label="WhatsApp"
          hint={sendsImage ? "Envia a imagem: escolha o WhatsApp, o contato ou o grupo" : "Enviar para um contato ou grupo"}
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
      </div>
    </div>
    </Portal>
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
