/**
 * Règles de transition P2P — logique métier pure, sans accès réseau ni argent.
 * L'autorisation réelle doit toujours être répétée côté serveur et en base (RLS/RPC).
 */
import type { P2PMatch } from "./p2p-engine";

export type MatchAction =
  | { type: "accept"; actorId: string; isAdmin?: false }
  | { type: "declare_payment"; actorId: string; reference: string; at: string; isAdmin?: false }
  | { type: "confirm_receipt"; actorId: string; at: string; isAdmin?: false }
  | { type: "open_dispute"; actorId: string; reason: string; isAdmin?: false }
  | { type: "expire"; actorId: string; at: string; isAdmin: true };

export type MatchTransition =
  | { ok: true; match: P2PMatch; disputeReason?: string }
  | { ok: false; error: string };

const validDate = (value: string) => Number.isFinite(Date.parse(value));

export function transitionMatch(match: P2PMatch, action: MatchAction, requesterId: string): MatchTransition {
  switch (action.type) {
    case "accept":
      if (action.actorId !== match.contributorId) return { ok: false, error: "Seul le contributeur concerné peut accepter." };
      if (match.status !== "proposed") return { ok: false, error: "Cette proposition n'est plus en attente." };
      return { ok: true, match: { ...match, status: "accepted" } };

    case "declare_payment":
      if (action.actorId !== match.contributorId) return { ok: false, error: "Seul le contributeur concerné peut déclarer un paiement." };
      if (match.status !== "accepted") return { ok: false, error: "Le jumelage doit être accepté avant la déclaration." };
      if (!action.reference.trim() || action.reference.trim().length > 120) return { ok: false, error: "La référence doit contenir entre 1 et 120 caractères." };
      if (!validDate(action.at)) return { ok: false, error: "Date de déclaration invalide." };
      return { ok: true, match: { ...match, status: "payment_declared", paymentDeclaredAt: new Date(action.at).toISOString() } };

    case "confirm_receipt":
      if (action.actorId !== requesterId) return { ok: false, error: "Seul le bénéficiaire concerné peut confirmer la réception." };
      if (match.status !== "payment_declared") return { ok: false, error: "Un paiement doit être déclaré avant confirmation." };
      if (!validDate(action.at)) return { ok: false, error: "Date de confirmation invalide." };
      return { ok: true, match: { ...match, status: "received", receivedConfirmedAt: new Date(action.at).toISOString() } };

    case "open_dispute":
      if (![match.contributorId, requesterId].includes(action.actorId)) return { ok: false, error: "Seul un participant peut ouvrir un litige." };
      if (!["accepted", "payment_declared", "received"].includes(match.status)) return { ok: false, error: "Ce jumelage ne peut pas être contesté dans son état actuel." };
      if (action.reason.trim().length < 10 || action.reason.trim().length > 1000) return { ok: false, error: "Le motif du litige doit contenir entre 10 et 1 000 caractères." };
      return { ok: true, match: { ...match, status: "disputed" }, disputeReason: action.reason.trim() };

    case "expire":
      if (!action.isAdmin) return { ok: false, error: "Action réservée au traitement système autorisé." };
      if (!validDate(action.at)) return { ok: false, error: "Date d'expiration invalide." };
      if (!["proposed", "accepted"].includes(match.status)) return { ok: false, error: "Ce jumelage ne peut plus expirer automatiquement." };
      return { ok: true, match: { ...match, status: "expired" } };
  }
}
