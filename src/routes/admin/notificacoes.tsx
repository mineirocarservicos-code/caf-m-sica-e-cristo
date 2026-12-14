import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarClock, Loader2, Send, Users } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { adminListSongs, listPlaylists } from "@/lib/api";
import { listBooks, listSections } from "@/lib/books";
import { getSettings, saveSettings } from "@/lib/content";
import { db } from "@/lib/db";

export const Route = createFileRoute("/admin/notificacoes")({
  component: Notificacoes,
});

type Message = {
  id: string;
  kind: "manual" | "daily";
  title: string;
  body: string;
  url: string;
  send_at: string;
  status: "scheduled" | "sending" | "sent" | "failed" | "canceled";
  sent_count: number;
  failed_count: number;
};

async function api(method: "GET" | "POST", body?: unknown) {
  const { data } = await db().auth.getSession();
  const res = await fetch("/api/push-admin", {
    method,
    headers: {
      authorization: `Bearer ${data.session?.access_token ?? ""}`,
      "content-type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as {
    error?: string;
    subscribers?: number;
    messages?: Message[];
    sent?: number;
    failed?: number;
    scheduled?: boolean;
  };
  if (!res.ok && !json.error) json.error = `Erro ${res.status}`;
  return json;
}

const LINKS = [
  { value: "/", label: "Página inicial" },
  { value: "/versiculo-do-dia", label: "Versículo do dia" },
  { value: "/musicas", label: "Músicas" },
  { value: "/playlists", label: "Playlists" },
  { value: "/biblia", label: "Bíblia Online" },
  { value: "/devocional", label: "Devocional" },
  { value: "/recomendo", label: "Recomendo" },
];

type ContentKind = "page" | "song" | "book" | "playlist";
const KIND_LABEL: Record<ContentKind, string> = {
  page: "Uma página do site",
  song: "Música",
  book: "Livro ou atividade",
  playlist: "Playlist",
};

const STATUS: Record<Message["status"], string> = {
  scheduled: "Agendada",
  sending: "Enviando",
  sent: "Enviada",
  failed: "Falhou",
  canceled: "Cancelada",
};

function Notificacoes() {
  const queryClient = useQueryClient();
  const overview = useQuery({ queryKey: ["push-admin"], queryFn: () => api("GET") });
  const settings = useQuery({ queryKey: ["site-settings"], queryFn: getSettings });
  const songs = useQuery({ queryKey: ["admin-songs"], queryFn: adminListSongs });
  const books = useQuery({ queryKey: ["books"], queryFn: () => listBooks() });
  const sections = useQuery({ queryKey: ["book-sections"], queryFn: listSections });
  const playlists = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  const [kind, setKind] = useState<ContentKind>("page");
  const [itemId, setItemId] = useState("");
  // sugestão de texto: só troca o que ainda não foi editado por você
  const auto = useRef({ title: "", body: "" });

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/");
  const [when, setWhen] = useState<"now" | "later">("now");
  const [sendAt, setSendAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [dailyOn, setDailyOn] = useState(true);
  const [dailyHour, setDailyHour] = useState(7);
  const [dailyMinute, setDailyMinute] = useState(0);
  const [savingDaily, setSavingDaily] = useState(false);

  useEffect(() => {
    if (settings.data) {
      setDailyOn(settings.data.push_daily_enabled !== false);
      setDailyHour(Number.isFinite(settings.data.push_daily_hour) ? settings.data.push_daily_hour : 7);
      setDailyMinute(Number.isFinite(settings.data.push_daily_minute) ? settings.data.push_daily_minute : 0);
    }
  }, [settings.data]);

  /** Escolhe o que a notificação abre e já sugere o texto (você pode mudar). */
  const choose = (nextKind: ContentKind, nextId: string) => {
    setKind(nextKind);
    setItemId(nextId);
    let nextUrl = "/";
    let sug = { title: "", body: "" };
    if (nextKind === "page") {
      nextUrl = nextId || "/";
    } else if (nextKind === "song") {
      const s = (songs.data ?? []).find((x) => x.id === nextId);
      if (s) {
        nextUrl = `/m/${s.slug}`;
        sug = { title: "🎧 Escute essa canção", body: `Olha só, essa é para você: ${s.title}` };
      }
    } else if (nextKind === "book") {
      const b = (books.data ?? []).find((x) => x.id === nextId);
      if (b) {
        nextUrl = `/ler/${b.slug}`;
        const sec = (sections.data ?? []).find((x) => x.id === b.section_id);
        const activity = sec?.slug === "kids" || sec?.slug === "atividades-para-imprimir";
        sug = activity
          ? { title: "🎨 Atividade para você", body: `Olha só essa atividade: ${b.title}` }
          : { title: "📖 Leia no Café", body: `Olha só esse livro: ${b.title}` };
      }
    } else {
      const p = (playlists.data ?? []).find((x) => x.id === nextId);
      if (p) {
        nextUrl = `/p/${p.slug}`;
        sug = { title: "🎶 Playlist para você", body: `Olha só essa playlist: ${p.title}` };
      }
    }
    setUrl(nextUrl);
    if (sug.title) {
      if (!title.trim() || title === auto.current.title) setTitle(sug.title);
      if (!body.trim() || body === auto.current.body) setBody(sug.body);
      auto.current = sug;
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!title.trim()) return setMsg({ ok: false, text: "Escreva o título." });
    if (when === "later" && !sendAt) return setMsg({ ok: false, text: "Escolha a data e a hora." });
    if (when === "now" && !window.confirm(`Enviar agora para ${overview.data?.subscribers ?? 0} aparelho(s)?`)) return;
    setBusy(true);
    const r = await api("POST", {
      action: "send",
      title,
      body,
      url,
      send_at: when === "later" ? new Date(sendAt).toISOString() : null,
    });
    setBusy(false);
    if (r.error) return setMsg({ ok: false, text: r.error });
    setMsg({
      ok: true,
      text: r.scheduled ? "Notificação agendada!" : `Enviada para ${r.sent ?? 0} aparelho(s).`,
    });
    setTitle("");
    setBody("");
    void queryClient.invalidateQueries({ queryKey: ["push-admin"] });
  };

  const saveDaily = async () => {
    if (!settings.data) return;
    setSavingDaily(true);
    await saveSettings({ ...settings.data, push_daily_enabled: dailyOn, push_daily_hour: dailyHour, push_daily_minute: dailyMinute });
    await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
    setSavingDaily(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 font-hand text-4xl text-[var(--coffee)]">
          <Bell /> Notificações
        </h1>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold">
          <Users size={16} /> {overview.data?.subscribers ?? "–"} aparelho(s) inscrito(s)
        </span>
      </div>
      {overview.data?.error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{overview.data.error}</p>
      )}

      {/* Nova notificação */}
      <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white/70 p-5">
        <h2 className="text-lg font-bold">Enviar notificação</h2>
        <div>
          <label className="mb-1 block text-sm font-semibold">Título</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="Ex.: 🎧 Música nova no ar!"
            className="input"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">Mensagem</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={240}
            rows={3}
            placeholder="Ex.: Ouça agora “Ida sem volta”, capítulo 24 do livro."
            className="input"
          />
          <p className="mt-1 text-right text-xs text-[var(--muted-ink)]">{body.length}/240</p>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold">Conteúdo que a notificação abre</label>
          <select value={kind} onChange={(e) => choose(e.target.value as ContentKind, "")} className="input">
            {(Object.keys(KIND_LABEL) as ContentKind[]).map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
          <select value={itemId} onChange={(e) => choose(kind, e.target.value)} className="input">
            {kind === "page" ? (
              LINKS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))
            ) : (
              <>
                <option value="">Escolha…</option>
                {kind === "song" &&
                  (songs.data ?? [])
                    .filter((s) => s.is_published)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                {kind === "book" &&
                  (books.data ?? []).map((b) => {
                    const sec = (sections.data ?? []).find((x) => x.id === b.section_id);
                    return (
                      <option key={b.id} value={b.id}>
                        {b.title}
                        {sec ? ` (${sec.title})` : ""}
                      </option>
                    );
                  })}
                {kind === "playlist" &&
                  (playlists.data ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
              </>
            )}
          </select>
          <p className="text-xs text-[var(--muted-ink)]">
            Ao escolher, o título e a mensagem já vêm sugeridos. Você pode mudar o texto como quiser.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" checked={when === "now"} onChange={() => setWhen("now")} className="accent-[var(--coffee)]" />
            Enviar agora
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={when === "later"} onChange={() => setWhen("later")} className="accent-[var(--coffee)]" />
            Agendar
          </label>
          {when === "later" && (
            <input
              type="datetime-local"
              value={sendAt}
              onChange={(e) => setSendAt(e.target.value)}
              className="input max-w-xs"
            />
          )}
        </div>

        {/* prévia */}
        <div className="flex items-start gap-3 rounded-xl bg-[#1f1f1f] p-3 text-white">
          <img src="/icons/icon-192.png" alt="" className="h-9 w-9 rounded-lg" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{title || "Título da notificação"}</p>
            <p className="line-clamp-2 text-sm text-white/75">{body || "Mensagem da notificação"}</p>
          </div>
        </div>

        {msg && (
          <p className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
            {msg.text}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : when === "later" ? <CalendarClock size={16} /> : <Send size={16} />}
          {when === "later" ? "Agendar" : "Enviar agora"}
        </button>
      </form>

      {/* Automático */}
      <section className="space-y-3 rounded-2xl bg-white/70 p-5">
        <h2 className="text-lg font-bold">Automático: versículo do dia</h2>
        <p className="text-sm text-[var(--muted-ink)]">
          Todo dia, no horário escolhido, quem ativou as notificações recebe o título e a mensagem do versículo do
          dia. Se houver um Devocional publicado para a data, ele é usado.
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={dailyOn}
            onChange={(e) => setDailyOn(e.target.checked)}
            className="h-5 w-5 accent-[var(--coffee)]"
          />
          Enviar o versículo do dia automaticamente
        </label>
        <label className="flex items-center gap-2 text-sm">
          Horário (Brasília):
          <select value={dailyHour} onChange={(e) => setDailyHour(Number(e.target.value))} className="input w-24">
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")}
              </option>
            ))}
          </select>
          :
          <select value={dailyMinute} onChange={(e) => setDailyMinute(Number(e.target.value))} className="input w-24">
            {[0, 15, 30, 45].map((m) => (
              <option key={m} value={m}>
                {String(m).padStart(2, "0")}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-[var(--muted-ink)]">
          O envio é conferido a cada 15 minutos, então a notificação chega no horário escolhido ou poucos minutos depois.
        </p>
        <button
          type="button"
          onClick={saveDaily}
          disabled={savingDaily}
          className="rounded-full bg-[var(--coffee)] px-5 py-2 text-sm font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          {savingDaily ? "Salvando…" : "Salvar"}
        </button>
      </section>

      {/* Histórico */}
      <section>
        <h2 className="mb-2 text-lg font-bold">Histórico</h2>
        <ul className="divide-y divide-[var(--line)] rounded-xl bg-white/70">
          {(overview.data?.messages ?? []).length === 0 && (
            <li className="p-4 text-sm text-[var(--muted-ink)]">Nenhuma notificação ainda.</li>
          )}
          {(overview.data?.messages ?? []).map((m) => (
            <li key={m.id} className="flex items-start gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {m.kind === "daily" && <span className="mr-1 text-xs text-[var(--muted-ink)]">[automática]</span>}
                  {m.title}
                </p>
                {m.body && <p className="line-clamp-2 text-sm text-[var(--muted-ink)]">{m.body}</p>}
                <p className="mt-1 text-xs text-[var(--muted-ink)]">
                  {new Date(m.send_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} ·{" "}
                  {STATUS[m.status]}
                  {m.status === "sent" ? ` · ${m.sent_count} entregue(s)` : ""}
                </p>
              </div>
              {m.status === "scheduled" && (
                <button
                  type="button"
                  onClick={async () => {
                    await api("POST", { action: "cancel", id: m.id });
                    void queryClient.invalidateQueries({ queryKey: ["push-admin"] });
                  }}
                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Cancelar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
