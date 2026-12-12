import { RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

/** Bloco cinza animado no lugar do conteúdo enquanto carrega. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-[var(--on)]/[0.06] ${className}`} />;
}

/** Lista de músicas carregando (mesmo formato das linhas reais). */
export function SongListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Carregando músicas" className="space-y-1">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-2 py-2">
          <Skeleton className="h-11 w-11 shrink-0 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-3 w-8" />
        </div>
      ))}
    </div>
  );
}

/** Fileira de cartões carregando. */
export function CardRowSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Carregando" className="flex gap-3 overflow-hidden">
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="w-[42%] shrink-0 p-2.5 sm:w-[190px]">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="mt-3 h-3.5 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Grade de cartões carregando. */
export function CardGridSkeleton({ cards = 8 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Carregando" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: cards }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="mt-3 h-3.5 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Página inteira carregando (cabeçalho + linhas). */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Carregando" className="px-4 py-8 sm:px-8">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
        <Skeleton className="aspect-square w-56 rounded-md sm:w-60" />
        <div className="w-full space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
      <div className="mt-8">
        <SongListSkeleton />
      </div>
    </div>
  );
}

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

/** Mensagem de erro compreensível, com botão para tentar de novo. */
export function ErrorState({
  title = "Não foi possível carregar",
  text,
  onRetry,
}: {
  title?: string;
  text?: string;
  onRetry?: () => void;
}) {
  const online = useOnline();
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl bg-[var(--surface-2)] px-6 py-10 text-center">
      <WifiOff size={28} className="text-[var(--text-muted)]" />
      <p className="mt-3 font-bold">{online ? title : "Você está sem internet"}</p>
      <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
        {online
          ? (text ?? "Verifique sua conexão e tente de novo em alguns instantes.")
          : "Assim que a conexão voltar, toque em tentar de novo."}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-5">
          <RefreshCw size={15} /> Tentar de novo
        </button>
      )}
    </div>
  );
}

/** Quando não há nada para mostrar. */
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-[var(--on)]/10 px-6 py-10 text-center">
      {icon && <span className="text-[var(--text-muted)]">{icon}</span>}
      <p className="mt-3 font-bold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Carregamento genérico de uma página de conteúdo (título + parágrafos). */
export function PageLoading() {
  return (
    <div role="status" aria-label="Carregando" className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-9 w-2/3" />
      <Skeleton className="mt-8 h-4 w-full" />
      <Skeleton className="mt-3 h-4 w-11/12" />
      <Skeleton className="mt-3 h-4 w-4/5" />
      <Skeleton className="mt-3 h-4 w-3/5" />
    </div>
  );
}
