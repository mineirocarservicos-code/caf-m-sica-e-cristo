import { ShareButton, type SharePayload } from "@/components/site/ShareSheet";
import { makeChallengeCard } from "@/lib/gameCard";

/** "Desafiar um amigo": manda um cartão convidando a pessoa a estudar e fazer o quiz. */
export function ChallengeButton({ kind = "devocional", score, className = "", label = " 🎯 Desafiar um amigo" }: { kind?: "devocional" | "quiz"; score?: string; className?: string; label?: string }) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://cafemusicaecristo.com.br";
  const url = kind === "devocional" ? `${origin}/devocional-do-dia?quiz=1` : `${origin}/quiz`;
  const payload: SharePayload = {
    title: "Eu te desafio! — Café, Música e Cristo",
    text: kind === "devocional"
      ? `🎯 Eu te desafio! Leia o devocional de hoje e responda o quiz de 10 perguntas.${score ? ` Eu fiz ${score}.` : ""} Será que você acerta mais que eu? É grátis:`
      : `🎯 Eu te desafio! Escolha um tema da Bíblia e responda o quiz.${score ? ` Eu fiz ${score}.` : ""} Será que você me vence? É grátis:`,
    url,
    getImage: () => makeChallengeCard({ kind, url, ...(score ? { score } : {}) }),
    imageName: "desafio.png",
  };
  return <ShareButton payload={payload} label={label} size={17} className={className || "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-strong)]"} />;
}
