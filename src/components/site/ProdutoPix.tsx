import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, QrCode } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { formatPrice } from "@/lib/content";

/** Compra de um produto digital por Pix: gera o QR Code, espera o pagamento e libera o download. */
export function ProdutoPix({ productId, priceCents }: { productId: string; priceCents: number }) {
  const { session, openAuth } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pix, setPix] = useState<{ code: string; qr: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  const [paid, setPaid] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const token = session?.access_token ?? null;

  const conferir = useCallback(async (): Promise<boolean> => {
    if (!token) return false;
    try {
      const res = await fetch("/api/produto-acesso", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const d = (await res.json()) as { paid?: boolean; url?: string | null };
      if (d.paid) {
        setPaid(true);
        setUrl(d.url ?? null);
        setPix(null);
        void qc.invalidateQueries({ queryKey: ["my-purchases"] });
        return true;
      }
    } catch {
      /* tenta de novo */
    }
    return false;
  }, [token, productId, qc]);

  // quem já comprou vê o botão de baixar na hora
  useEffect(() => {
    void conferir();
  }, [conferir]);

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const pagar = async () => {
    if (!token) {
      openAuth("paid", "signup");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/produto-pix", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const d = (await res.json()) as { code?: string; qr?: string | null; paid?: boolean; error?: string };
      if (d.paid) {
        await conferir();
        return;
      }
      if (!res.ok || !d.code) throw new Error(d.error ?? "Não foi possível gerar o Pix.");
      setPix({ code: d.code, qr: d.qr ?? null });
      let n = 0;
      if (timer.current) window.clearInterval(timer.current);
      timer.current = window.setInterval(() => {
        void conferir().then((ok) => {
          if (ok && timer.current) window.clearInterval(timer.current);
        });
        if (++n >= 120 && timer.current) window.clearInterval(timer.current);
      }, 4000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível gerar o Pix.");
    } finally {
      setBusy(false);
    }
  };

  if (paid) {
    return (
      <div className="rounded-2xl bg-[var(--on)]/5 p-4">
        <p className="font-bold">✅ Pagamento confirmado!</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Seu arquivo está liberado. Se perder, volte nesta página e baixe de novo.</p>
        {url ? (
          <a href={url} className="btn btn-primary mt-3 w-full justify-center">
            <Download size={18} /> Baixar agora
          </a>
        ) : (
          <button type="button" onClick={() => void conferir()} className="btn btn-outline mt-3 w-full justify-center">
            Gerar link de download
          </button>
        )}
      </div>
    );
  }

  if (pix) {
    return (
      <div className="rounded-2xl bg-[var(--on)]/5 p-4 text-center">
        <p className="font-bold">Pague {formatPrice(priceCents)} por Pix</p>
        {pix.qr && <img alt="QR Code do Pix" src={`data:image/png;base64,${pix.qr}`} className="mx-auto mt-3 h-44 w-44 rounded-xl bg-white p-2" />}
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(pix.code).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2500);
            });
          }}
          className="btn btn-primary mt-3 w-full justify-center"
        >
          {copied ? "Código copiado!" : "Copiar código Pix (copia e cola)"}
        </button>
        <p className="mt-2 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <Loader2 size={14} className="animate-spin" /> Esperando o pagamento. Abra o app do banco, escolha Pix e cole o código. O download libera sozinho.
        </p>
      </div>
    );
  }

  return (
    <div>
      <button type="button" onClick={() => void pagar()} disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60 sm:w-auto">
        {busy ? <Loader2 size={18} className="animate-spin" /> : <QrCode size={18} />} Comprar por Pix · {formatPrice(priceCents)}
      </button>
      {!session && <p className="mt-2 text-xs text-[var(--text-muted)]">Primeiro crie sua conta grátis; depois é só pagar. O arquivo fica salvo na sua conta.</p>}
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
