import type { Database } from "@/integrations/supabase/types";
type T = Database["public"]["Tables"];
export type Group = T["tontine_groups"]["Row"];
export type Member = T["group_members"]["Row"];
export type Payment = T["payments"]["Row"];
export type Distribution = T["distributions"]["Row"];
export type JoinRequest = T["join_requests"]["Row"];
export type Profile = T["profiles"]["Row"];

export function errMsg(e: unknown) {
  const m = (e as { message?: string })?.message ?? "Erreur inconnue";
  if (m.includes("row-level security")) return "Action non autorisée.";
  if (m.includes("duplicate key")) return "Cet enregistrement existe déjà.";
  return m;
}
