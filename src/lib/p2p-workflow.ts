/**
 * Règles de transition P2P — logique métier pure, sans accès réseau ni argent.
 * L'autorisation réelle doit toujours être répétée côté serveur et en base (RLS/RPC).
 */
import type { P2PMatch } from "./p2p-engine";

export type MatchActor = "contributor" | "requester" | "admin";

export type MatchAction =
  | { type: "accept"; actor: MatchActor }
  | { type: "declare_payment"; actor: MatchActor; reference: string; at: string }
  | { type: "confirm_receipt"; actor: MatchActor; at: string }
  | { type: "open_dispute"; actor: MatchActor; reason: string }
  | { type: "expire"; actor: MatchActor; at: string };

export type MatchTransition =
  | { ok: true; match: P2PMatch; disputeReason?: string }
  | { ok: false; error: string };

const validDate = (value: string) => Number.isFinite(Date.parse(value));

export function transitionMatch(
  match: P2PMatch,
  action: MatchAction,
  participants: { contributorId: string; requesterId: string },
): MatchTransition {
  if (action.actor === "admin" && action.type !== "open_dispute" && action.type !== "expire") {
    return { ok: false, error: "Un administrateur ne peut pas agir à la place d'un participant." };
  }

  switch (action.type) {
    case "accept":
      if (action.actor !== "contributor" || match.contributorId !== participants.contributorId) {
        return { ok: false, error: "Seul le contributeur concerné peut accepter." };
      }
      if (match.status !== "proposed") return { ok: false, error: "Cette proposition n'est plus en attente." };
      return { ok: true, match: { ...match, status: "accepted" } };

    case "declare_payment":
      if (action.actor !== "contributor" || match.contributorId !== participants.contributorId) {
        return { ok: false, error: "Seul le contributeur concerné peut déclarer un paiement." };
      }
      if (match.status !== "accepted") return { ok: false, error: "Le jumelage doit être accepté avant la déclaration." };
      if (!action.reference.trim() || action.reference.trim().length > 120) {
        return { ok: false, error: "La référence doit contenir entre 1 et 120 caractères." };
      }
      if (!validDate(action.at)) return { ok: false, error: "Date de déclaration invalide." };
      return { ok: true, match: { ...match, status: "payment_declared", paymentDeclaredAt: new Date(action.at).toISOString() } };

    case "confirm_receipt":
      if (action.actor !== "requester" || match.requestId !== match.requestId) {
        return { ok: false, error: "Seul le bénéficiaire concerné peut confirmer la réception." };
      }
      if (match.status !== "payment_declared") return { ok: false, error: "Un paiement doit être déclaré avant confirmation." };
      if (!validDate(action.at)) return { ok: false, error: "Date de confirmation invalide." };
      return { ok: true, match: { ...match, status: "received", receivedConfirmedAt: new Date(action.at).toISOString() } };

    case "open_dispute":
      if (action.actor === "admin" || !["contributor", "requester"].includes(action.actor)) {
        return { ok: false, error: "Le litige doit être ouvert par l'un des participants." };
      }
      if (action.actor === "contributor" && match.contributorId !== participants.contributorId) {
        return { ok: false, error: "Vous ne participez pas à ce jumelage." };
      }
      if (action.actor === "requester" && match.requestId !== match.requestId) {
        return { ok: false, error: "Vous ne participez pas à ce jumelage." };
      }
      if (!["accepted", "payment_declared", "received"].includes(match.status)) {
        return { ok: false, error: "Ce jumelage ne peut pas être contesté dans son état actuel." };
      }
      if (action.reason.trim().length < 10 || action.reason.trim().length > 1000) {
        return { ok: false, error: "Le motif du litige doit contenir entre 10 et 1 000 caractères." };
      }
      return { ok: true, match: { ...match, status: "disputed" }, disputeReason: action.reason.trim() };

    case "expire":
      if (action.actor !== "admin") return { ok: false, error: "Seul le système autorisé peut expirer un jumelage." };
      if (!validDate(action.at)) return { ok: false, error: "Date d'expiration invalide." };
      if (!["proposed", "accepted"].includes(match.status)) return { ok: false, error: "Ce jumelage ne peut plus expirer automatiquement." };
      return { ok: true, match: { ...match, status: "expired" } };
  }
}
