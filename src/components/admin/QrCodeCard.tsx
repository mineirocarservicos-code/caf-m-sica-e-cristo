import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";

/** Gera o QR Code (serviço gratuito api.qrserver.com) para o link permanente. */
function qrUrl(link: string, format: "png" | "svg", size = 1200) {
  const params = new URLSearchParams({
    data: link,
    size: `${size}x${size}`,
    format,
    margin: "16",
    ecc: "M",
    color: "4E2F18",
    bgcolor: "F4F0E8",
  });
  return `https://api.qrserver.com/v1/create-qr-code/?${params.toString()}`;
}

async function download(url: string, filename: string) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } catch {
    window.open(url, "_blank", "noopener");
  }
}

export function QrCodeCard({ link, name }: { link: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="rounded-xl bg-white/70 p-4">
      <p className="text-sm font-semibold">Link permanente (vai no QR Code do livro)</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded bg-[var(--sand)] px-2 py-1.5 text-sm">
          {link}
        </code>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--coffee)] px-3 py-1.5 text-sm font-semibold text-[var(--coffee)]"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <img
          src={qrUrl(link, "png", 400)}
          alt={`QR Code de ${name}`}
          className="h-40 w-40 rounded-lg bg-[var(--cream)]"
        />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void download(qrUrl(link, "png"), `qrcode-${name}.png`)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-4 py-2 text-sm font-semibold text-[var(--cream)]"
          >
            <Download size={14} /> Baixar PNG
          </button>
          <button
            type="button"
            onClick={() => void download(qrUrl(link, "svg"), `qrcode-${name}.svg`)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-4 py-2 text-sm font-semibold text-[var(--coffee)]"
          >
            <Download size={14} /> Baixar SVG (impressão)
          </button>
          <p className="max-w-xs text-xs text-[var(--muted-ink)]">
            Trocar o MP3, a capa ou o título não muda este link.
          </p>
        </div>
      </div>
    </div>
  );
}
