/**
 * TONTI CASH — moteur métier P2P (prototype isolé).
 *
 * Important : fonctions pures de calcul/validation uniquement.
 * Elles ne déplacent pas d'argent et ne remplacent pas les transactions SQL,
 * les contrôles RLS ou la validation réglementaire.
 */

export type RequestStatus = "open" | "partially_matched" | "matched" | "cancelled";
export type MatchStatus = "proposed" | "accepted" | "payment_declared" | "received" | "disputed" | "closed" | "expired";

export interface P2PRequest {
  id: string;
  requesterId: string;
  amountFcfa: number;
  status: RequestStatus;
  createdAt: string;
  expiresAt: string;
}

export interface ContributionOffer {
  contributorId: string;
  amountFcfa: number;
}

export interface P2PMatch {
  id: string;
  requestId: string;
  contributorId: string;
  amountFcfa: number;
  status: MatchStatus;
  createdAt: string;
  paymentDeclaredAt?: string;
  receivedConfirmedAt?: string;
}

export interface MatchPlan {
  requestId: string;
  requestedAmountFcfa: number;
  plannedAmountFcfa: number;
  remainingAmountFcfa: number;
  offers: ContributionOffer[];
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const isPositiveSafeInteger = (value: number) =>
  Number.isSafeInteger(value) && value > 0;

export function validateRequest(input: {
  requesterId: string;
  amountFcfa: number;
  createdAt: string;
  expiresAt: string;
}): ValidationResult<P2PRequest> {
  if (!input.requesterId.trim()) return { ok: false, error: "Identifiant du demandeur obligatoire." };
  if (!isPositiveSafeInteger(input.amountFcfa)) return { ok: false, error: "Le montant doit être un entier positif en FCFA." };

  const created = Date.parse(input.createdAt);
  const expires = Date.parse(input.expiresAt);
  if (!Number.isFinite(created) || !Number.isFinite(expires) || expires <= created) {
    return { ok: false, error: "La date d'expiration doit être postérieure à la création." };
  }

  return {
    ok: true,
    value: {
      id: crypto.randomUUID(),
      requesterId: input.requesterId,
      amountFcfa: input.amountFcfa,
      status: "open",
      createdAt: new Date(created).toISOString(),
      expiresAt: new Date(expires).toISOString(),
    },
  };
}

/**
 * Construit une proposition de couverture partielle.
 * Un contributeur ne peut contribuer à sa propre demande.
 * Le total proposé ne dépasse jamais le montant demandé.
 * Cette fonction ne réserve aucun fonds : la réservation atomique doit être faite en base.
 */
export function buildMatchPlan(
  request: Pick<P2PRequest, "id" | "requesterId" | "amountFcfa" | "status">,
  existingMatches: Pick<P2PMatch, "contributorId" | "amountFcfa" | "status">[],
  candidateOffers: ContributionOffer[],
): ValidationResult<MatchPlan> {
  if (!isPositiveSafeInteger(request.amountFcfa)) return { ok: false, error: "Montant de demande invalide." };
  if (request.status === "cancelled" || request.status === "matched") {
    return { ok: false, error: "Cette demande n'accepte plus de contributions." };
  }

  const counted = existingMatches
    .filter(m => ["proposed", "accepted", "payment_declared", "received", "disputed", "closed"].includes(m.status))
    .reduce((sum, m) => sum + m.amountFcfa, 0);

  if (counted > request.amountFcfa) return { ok: false, error: "Les jumelages existants dépassent déjà la demande." };

  const alreadyMatched = new Set(existingMatches.map(m => m.contributorId));
  const offers: ContributionOffer[] = [];
  let remaining = request.amountFcfa - counted;

  for (const offer of candidateOffers) {
    if (remaining === 0) break;
    if (!offer.contributorId.trim() || offer.contributorId === request.requesterId) continue;
    if (alreadyMatched.has(offer.contributorId)) continue;
    if (!isPositiveSafeInteger(offer.amountFcfa)) continue;

    const acceptedAmount = Math.min(offer.amountFcfa, remaining);
    offers.push({ contributorId: offer.contributorId, amountFcfa: acceptedAmount });
    alreadyMatched.add(offer.contributorId);
    remaining -= acceptedAmount;
  }

  const planned = offers.reduce((sum, offer) => sum + offer.amountFcfa, 0);
  return {
    ok: true,
    value: {
      requestId: request.id,
      requestedAmountFcfa: request.amountFcfa,
      plannedAmountFcfa: planned,
      remainingAmountFcfa: remaining,
      offers,
    },
  };
}

/** Détermine le statut de la demande à partir des jumelages actifs. */
export function deriveRequestStatus(
  requestedAmountFcfa: number,
  matches: Pick<P2PMatch, "amountFcfa" | "status">[],
): RequestStatus {
  // Une proposition ou une déclaration de paiement ne constitue pas une réception confirmée.
  // Seuls les jumelages reçus et clôturés comptent dans la couverture effective.
  const confirmed = matches.filter(m => ["received", "closed"].includes(m.status));
  const total = confirmed.reduce((sum, m) => sum + m.amountFcfa, 0);
  if (total <= 0) return "open";
  if (total < requestedAmountFcfa) return "partially_matched";
  return "matched";
}

/** Le paiement n'est confirmé qu'après déclaration puis confirmation du bénéficiaire. */
export function confirmReceipt(match: P2PMatch, receiverId: string, requesterId: string, confirmedAt: string): ValidationResult<P2PMatch> {
  if (receiverId !== requesterId) return { ok: false, error: "Seul le bénéficiaire de la demande peut confirmer la réception." };
  if (match.status !== "payment_declared") return { ok: false, error: "Un paiement doit d'abord être déclaré." };
  const timestamp = Date.parse(confirmedAt);
  if (!Number.isFinite(timestamp)) return { ok: false, error: "Date de confirmation invalide." };

  return {
    ok: true,
    value: { ...match, status: "received", receivedConfirmedAt: new Date(timestamp).toISOString() },
  };
}

/** Un litige bloque la clôture automatique et demande une revue humaine. */
export function openDispute(match: P2PMatch): ValidationResult<P2PMatch> {
  if (!["accepted", "payment_declared", "received"].includes(match.status)) {
    return { ok: false, error: "Ce jumelage ne peut pas être contesté dans son état actuel." };
  }
  return { ok: true, value: { ...match, status: "disputed" } };
}

/** Contrôle de délai : aucun transfert ou pénalité n'est déclenché par cette fonction. */
export function isRequestExpired(request: Pick<P2PRequest, "expiresAt">, now: string): boolean {
  const expiry = Date.parse(request.expiresAt);
  const current = Date.parse(now);
  return Number.isFinite(expiry) && Number.isFinite(current) && current >= expiry;
}
