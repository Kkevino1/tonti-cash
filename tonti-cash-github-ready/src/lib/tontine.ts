export type Frequency = "hebdomadaire" | "mensuelle";

export function fcfa(n: number | null | undefined) {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(n ?? 0))} FCFA`;
}

export function fmtDate(d: string | Date | null | undefined) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d.length === 10 ? d + "T00:00:00" : d) : d;
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function fmtDateTime(d: string) {
  return new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

/** Date d'échéance du cycle n (1-based) à partir de la date de démarrage. */
export function cycleDate(startDate: string, frequency: Frequency, n: number): string {
  const [y = 1970, m = 1, d = 1] = startDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (frequency === "hebdomadaire") {
    date.setUTCDate(date.getUTCDate() + 7 * (n - 1));
  } else {
    const target = new Date(Date.UTC(y, m - 1 + (n - 1), 1));
    const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    target.setUTCDate(Math.min(d, lastDay));
    return target.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

/** Statuts de cotisation pris en compte comme « reçus » (le statut simulé est la démo). */
export const RECEIVED_STATUSES = ["confirme", "simule"] as const;

export function isReceived(status: string) {
  return (RECEIVED_STATUSES as readonly string[]).includes(status);
}

/** Montant distribuable d'un cycle = somme des cotisations effectivement reçues pour ce cycle. Jamais plus. */
export function distributableForCycle(
  payments: { cycle_number: number; amount: number; status: string }[],
  cycle: number,
) {
  return payments
    .filter((p) => p.cycle_number === cycle && isReceived(p.status))
    .reduce((s, p) => s + p.amount, 0);
}

export function expectedForCycle(contribution: number, memberCount: number) {
  return contribution * memberCount;
}

export const paymentStatusLabel: Record<string, string> = {
  en_attente: "En attente",
  confirme: "Confirmé",
  rejete: "Rejeté",
  simule: "Simulé (démo)",
};
export const groupStatusLabel: Record<string, string> = {
  ouvert: "Ouvert aux adhésions",
  en_cours: "En cours",
  termine: "Terminé",
  suspendu: "Suspendu",
};
export const requestStatusLabel: Record<string, string> = {
  en_attente: "En attente",
  acceptee: "Acceptée",
  refusee: "Refusée",
};
export const distributionStatusLabel: Record<string, string> = {
  prevue: "Prévue",
  effectuee: "Effectuée (démo)",
  annulee: "Annulée",
};
