import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { DEFAULT_SETTINGS, getSettings, saveSettings, type SiteSettings } from "@/lib/content";

export const Route = createFileRoute("/admin/configuracoes")({
  component: Settings,
});

type TextKey = Exclude<keyof SiteSettings, "push_daily_enabled" | "push_daily_hour" | "push_daily_minute">;

const GROUPS: { title: string; fields: { key: TextKey; label: string; help?: string; long?: boolean; placeholder?: string }[] }[] = [
  {
    title: "Endereço do site",
    fields: [
      {
        key: "site_url",
        label: "Endereço oficial (domínio)",
        placeholder: "https://cafemusicaecristo.com.br",
        help: "Os links permanentes e os QR Codes usam este endereço. Preencha antes de imprimir o livro.",
      },
    ],
  },
  {
    title: "Banner padrão da página inicial",
    fields: [
      { key: "hero_title", label: "Título" },
      { key: "hero_tagline", label: "Frase (lema)" },
      { key: "hero_subtitle", label: "Texto de apoio", long: true },
    ],
  },
  {
    title: "Textos",
    fields: [
      { key: "about_short", label: "Resumo do projeto (página inicial)", long: true },
      { key: "footer_text", label: "Frase do rodapé" },
    ],
  },
  {
    title: "Redes e contato (aparecem no rodapé)",
    fields: [
      { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
      { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@..." },
      { key: "spotify", label: "Spotify", placeholder: "https://open.spotify.com/artist/..." },
      { key: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/5511999999999" },
      { key: "email", label: "E-mail", placeholder: "contato@..." },
    ],
  },
];

function Settings() {
  const queryClient = useQueryClient();
  const { data, error: loadError } = useQuery({ queryKey: ["site-settings"], queryFn: getSettings });
  const [values, setValues] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (data) setValues(data);
  }, [data]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await saveSettings({ ...values, site_url: values.site_url.trim().replace(/\/+$/, "") });
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      setMsg({ ok: true, text: "Configurações salvas!" });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Não foi possível salvar." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Configurações do site</h1>
      {loadError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          Não foi possível carregar. As tabelas do banco já foram criadas?
        </p>
      )}
      {GROUPS.map((g) => (
        <section key={g.title} className="rounded-2xl bg-white/70 p-5">
          <h2 className="mb-4 text-lg font-bold">{g.title}</h2>
          <div className="space-y-4">
            {g.fields.map((f) => (
              <div key={f.key}>
                <label className="mb-1 block text-sm font-semibold">{f.label}</label>
                {f.long ? (
                  <textarea
                    rows={3}
                    value={values[f.key]}
                    onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    className="input"
                  />
                ) : (
                  <input
                    value={values[f.key]}
                    placeholder={f.placeholder}
                    onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    className="input"
                  />
                )}
                {f.help && <p className="mt-1 text-xs text-[var(--muted-ink)]">{f.help}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}
      {msg && (
        <p className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
          {msg.text}
        </p>
      )}
      <div className="sticky bottom-0 -mx-4 border-t border-[var(--line)] bg-[var(--cream)] px-4 py-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          <Save size={16} /> {busy ? "Salvando…" : "Salvar configurações"}
        </button>
      </div>
    </form>
  );
}
