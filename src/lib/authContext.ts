// Conta do leitor: quem está logado, qual o plano e os avisos de convite.
import { createContext, useContext } from "react";
import type { Session } from "@supabase/supabase-js";

export type Plan = "visitor" | "free" | "pro";

export type Profile = {
  user_id: string;
  email: string | null;
  name: string;
  photo: string | null;
  interests: string[];
  city: string | null;
  state: string | null;
  birthday: string | null;
  whatsapp: string | null;
  bio?: string | null;
  music_styles?: string[] | null;
  book_styles?: string[] | null;
  created_at?: string | null;
  plan: "free" | "pro";
  plan_until: string | null;
};

/** O que a pessoa tentou fazer (muda o texto do convite). */
export type GateReason =
  | "comment"
  | "favorite"
  | "bookmark"
  | "book"
  | "book-pro"
  | "playlist"
  | "kids"
  | "studio"
  | "leave"
  | "invite"
  | "jejum"
  | "friend"
  | "welcome"
  | "paid"
  | "generic";

export type Gate = { kind: "account" | "plans"; reason: GateReason; mode?: "signup" | "login" } | null;

export type AuthValue = {
  /** false até saber se há alguém logado */
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  /** true enquanto busca o perfil; profileError = texto do problema (se houver) */
  profileLoading: boolean;
  profileError: string | null;
  plan: Plan;
  isAdmin: boolean;
  gate: Gate;
  /** true se já tem conta; senão abre o convite "crie sua conta grátis" e devolve false */
  needAccount: (reason: GateReason) => boolean;
  /** true se é Pro; senão abre o convite (conta grátis ou planos) e devolve false */
  needPro: (reason: GateReason) => boolean;
  openAuth: (reason?: GateReason, mode?: "signup" | "login") => void;
  openPlans: (reason?: GateReason) => void;
  closeGate: () => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);

const FALLBACK: AuthValue = {
  ready: false,
  session: null,
  profile: null,
  profileLoading: false,
  profileError: null,
  plan: "visitor",
  isAdmin: false,
  gate: null,
  needAccount: () => false,
  needPro: () => false,
  openAuth: () => undefined,
  openPlans: () => undefined,
  closeGate: () => undefined,
  refreshProfile: async () => undefined,
  signOut: async () => undefined,
};

export function useAuth(): AuthValue {
  return useContext(AuthContext) ?? FALLBACK;
}

export const INTERESTS = ["Música", "Leitura", "História", "Administração"] as const;

export const MUSIC_STYLES = [
  "Louvor", "Adoração", "Gospel", "Ministração", "Hinos", "Pop", "Rock", "MPB", "Sertanejo", "Samba", "Pagode", "Forró", "Instrumental",
] as const;
export const BOOK_STYLES = [
  "Devocional", "Histórias", "Aventura", "Autoajuda", "Cura", "Poemas", "Infantil", "Estudo bíblico", "Testemunhos",
] as const;

export const STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export function firstName(p: Profile | null, fallback = "Amigo"): string {
  const n = p?.name?.trim();
  return n ? n.split(/\s+/)[0]! : fallback;
}
