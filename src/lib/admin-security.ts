import { z } from "zod";

export const decisionInput = z.object({ requestId: z.string().uuid(), accept: z.boolean() }).strict();

/** The lookup must use the server-verified caller's database client. */
export async function runAsAdministrator<T>(
  lookup: () => PromiseLike<{ data: boolean | null; error: unknown }>,
  operation: () => Promise<T>,
): Promise<T> {
  const { data, error } = await lookup();
  if (error) throw new Error("Impossible de vérifier vos droits. Réessayez.");
  if (data !== true) throw new Error("Accès réservé aux administrateurs.");
  return operation();
}

export function decisionError(error: { message: string }): Error {
  const known = ["Accès réservé", "Demande introuvable", "Groupe introuvable", "déjà été traitée", "accepter les règles", "n’accepte pas", "groupe est complet", "Décision invalide"];
  return new Error(known.some((text) => error.message.includes(text)) ? error.message : "La décision n’a pas été enregistrée. Actualisez la liste et réessayez.");
}