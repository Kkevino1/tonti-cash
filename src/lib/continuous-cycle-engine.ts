/**
 * TONTI CASH — progression des tours continus (prototype métier).
 *
 * Règles de parcours : tours sans limite, exactement 4 cycles par tour.
 * Une avance de cycle exige une recontribution d'au moins 50 % du montant dû.
 * Le ticket est requis aux cycles impairs (1 et 3), conformément au cahier des charges.
 *
 * Ce module ne collecte, ne réserve et ne transfère aucun fonds. Il ne calcule
 * aucun rendement et ne remplace pas une validation comptable, juridique ou SQL.
 */

export const CYCLES_PER_TOUR = 4 as const;
export const RECONTRIBUTION_RATE = 0.5 as const;

export interface CyclePosition {
  tourNumber: number;
  cycleNumber: 1 | 2 | 3 | 4;
}

export interface CycleAdvanceInput {
  position: CyclePosition;
  amountDueFcfa: number;
  recontributedFcfa: number;
  ticketPaid: boolean;
}

export interface CycleAdvanceResult {
  ok: boolean;
  nextPosition?: CyclePosition;
  requiredRecontributionFcfa: number;
  ticketRequired: boolean;
  tourCompleted: boolean;
  error?: string;
}

const isPositiveSafeInteger = (value: number) =>
  Number.isSafeInteger(value) && value > 0;

export function isValidCyclePosition(position: CyclePosition): boolean {
  return (
    typeof position === "object" &&
    position !== null &&
    Number.isSafeInteger(position.tourNumber) &&
    position.tourNumber >= 1 &&
    Number.isSafeInteger(position.cycleNumber) &&
    position.cycleNumber >= 1 &&
    position.cycleNumber <= CYCLES_PER_TOUR
  );
}

/** Les cycles 1 à 3 avancent dans le tour ; le cycle 4 clôture le tour. */
export function getNextCycle(position: CyclePosition): CyclePosition {
  if (!isValidCyclePosition(position)) {
    throw new Error("Position de cycle invalide.");
  }

  if (position.cycleNumber === CYCLES_PER_TOUR) {
    if (position.tourNumber === Number.MAX_SAFE_INTEGER) {
      throw new Error("Limite maximale des tours atteinte.");
    }
    return { tourNumber: position.tourNumber + 1, cycleNumber: 1 };
  }

  return {
    tourNumber: position.tourNumber,
    cycleNumber: (position.cycleNumber + 1) as CyclePosition["cycleNumber"],
  };
}

export function isTourComplete(position: CyclePosition): boolean {
  return isValidCyclePosition(position) && position.cycleNumber === CYCLES_PER_TOUR;
}

/** Montant minimal en FCFA, arrondi à l'entier supérieur pour ne pas sous-couvrir 50 %. */
export function requiredRecontribution(amountDueFcfa: number): number {
  if (!Number.isSafeInteger(amountDueFcfa) || amountDueFcfa < 0) {
    throw new Error("Le montant dû doit être un entier positif ou nul en FCFA.");
  }
  return Math.ceil(amountDueFcfa * RECONTRIBUTION_RATE);
}

/**
 * Vérifie les conditions métier de passage. Le ticket est demandé aux cycles
 * impairs (1 et 3). Le cycle 4 clôt le tour et prépare le cycle 1 du tour suivant.
 */
export function validateCycleAdvance(input: CycleAdvanceInput): CycleAdvanceResult {
  const { position, amountDueFcfa, recontributedFcfa, ticketPaid } = input;

  if (!isValidCyclePosition(position)) {
    return { ok: false, requiredRecontributionFcfa: 0, ticketRequired: false, tourCompleted: false, error: "Position de cycle invalide." };
  }
  if (!Number.isSafeInteger(amountDueFcfa) || amountDueFcfa < 0) {
    return { ok: false, requiredRecontributionFcfa: 0, ticketRequired: position.cycleNumber % 2 === 1, tourCompleted: false, error: "Montant dû invalide." };
  }
  if (!Number.isSafeInteger(recontributedFcfa) || recontributedFcfa < 0) {
    return { ok: false, requiredRecontributionFcfa: requiredRecontribution(amountDueFcfa), ticketRequired: position.cycleNumber % 2 === 1, tourCompleted: false, error: "Montant recontribué invalide." };
  }
  if (typeof ticketPaid !== "boolean") {
    return { ok: false, requiredRecontributionFcfa: requiredRecontribution(amountDueFcfa), ticketRequired: position.cycleNumber % 2 === 1, tourCompleted: false, error: "État du ticket invalide." };
  }
  if (position.cycleNumber === CYCLES_PER_TOUR && position.tourNumber === Number.MAX_SAFE_INTEGER) {
    return { ok: false, requiredRecontributionFcfa: requiredRecontribution(amountDueFcfa), ticketRequired: false, tourCompleted: true, error: "Limite maximale des tours atteinte." };
  }

  const required = requiredRecontribution(amountDueFcfa);
  const ticketRequired = position.cycleNumber % 2 === 1;
  const tourCompleted = isTourComplete(position);

  if (recontributedFcfa < required) {
    return { ok: false, requiredRecontributionFcfa: required, ticketRequired, tourCompleted, error: "Recontribution obligatoire de 50 % non atteinte." };
  }
  if (ticketRequired && !ticketPaid) {
    return { ok: false, requiredRecontributionFcfa: required, ticketRequired, tourCompleted, error: "Ticket obligatoire pour ce cycle impair." };
  }

  return {
    ok: true,
    nextPosition: getNextCycle(position),
    requiredRecontributionFcfa: required,
    ticketRequired,
    tourCompleted,
  };
}
