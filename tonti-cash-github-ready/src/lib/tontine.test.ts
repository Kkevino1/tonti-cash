import { describe, expect, it } from "vitest";
import { cycleDate, distributableForCycle, expectedForCycle, fcfa } from "./tontine";

describe("règles de tontine", () => {
  it("le montant distribuable ne compte que les cotisations reçues du cycle", () => {
    const payments = [
      { cycle_number: 1, amount: 25000, status: "confirme" },
      { cycle_number: 1, amount: 25000, status: "simule" },
      { cycle_number: 1, amount: 25000, status: "en_attente" },
      { cycle_number: 1, amount: 25000, status: "rejete" },
      { cycle_number: 2, amount: 25000, status: "confirme" },
    ];
    expect(distributableForCycle(payments, 1)).toBe(50000);
  });
  it("le montant attendu est cotisation × nombre de membres", () => {
    expect(expectedForCycle(25000, 10)).toBe(250000);
  });
  it("calendrier hebdomadaire : +7 jours par cycle", () => {
    expect(cycleDate("2026-01-05", "hebdomadaire", 3)).toBe("2026-01-19");
  });
  it("calendrier mensuel : même jour, borné à la fin du mois", () => {
    expect(cycleDate("2026-01-31", "mensuelle", 2)).toBe("2026-02-28");
    expect(cycleDate("2026-01-15", "mensuelle", 4)).toBe("2026-04-15");
  });
  it("affiche la devise FCFA", () => {
    expect(fcfa(25000).replace(/\s/g, " ")).toBe("25 000 FCFA");
  });
});
