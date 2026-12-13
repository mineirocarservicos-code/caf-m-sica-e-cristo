import { ShareButton } from "@/components/site/ShareSheet";
import { makeLembreiCard } from "@/lib/lembreiCard";
import { siteOrigin } from "@/lib/db";
import type { MensagemAmor } from "@/lib/mensagensAmor";

/** Versículo + missão do jogo. Quando é para mandar a alguém, já traz o botão de compartilhar com o cartão "lembrei de você". */
export function MensagemJogo({ m }: { m: MensagemAmor }) {
  const url = (typeof window !== "undefined" ? siteOrigin() || window.location.origin : "") || "";
  return (
    <div className="flex w-full flex-col items-center gap-2 [overflow-wrap:anywhere]">
      <p className="text-base font-bold leading-snug text-white">“{m.verse}”</p>
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">{m.ref}</p>
      <p className="max-w-[18rem] rounded-2xl bg-white/10 p-3 text-sm leading-snug text-white/90">{m.tipo === "mandar" ? "📲" : "🙏"} {m.tip}</p>
      {m.tipo === "mandar" && m.msg && (
        <>
          <p className="max-w-[18rem] rounded-2xl border border-[#e0a94a]/50 bg-[#e0a94a]/10 p-3 text-sm italic leading-snug text-white">“{m.msg}”</p>
          <div onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <ShareButton
              label=" Mandar no WhatsApp"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#25d366] px-6 text-sm font-extrabold text-[#06361a] shadow-lg"
              payload={{
                title: "Lembrei de você",
                text: `${m.msg}\n\n“${m.verse}” (${m.ref})\n\n☕ Café, Música e Cristo. Quer saber mais? Acesse:`,
                url,
                getImage: () => makeLembreiCard({ msg: m.msg!, verse: m.verse, ref: m.ref, url }),
                imageName: "lembrei-de-voce.png",
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
