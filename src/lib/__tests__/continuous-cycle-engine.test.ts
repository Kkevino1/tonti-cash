import { describe, expect, it } from "vitest";
import {
  getNextCycle,
  isTourComplete,
  requiredRecontribution,
  validateCycleAdvance,
} from "../continuous-cycle-engine";

describe("TONTI CASH — tours continus", () => {
  it("limite chaque tour à quatre cycles et reprend au cycle 1 du tour suivant", () => {
    expect(getNextCycle({ tourNumber: 1, cycleNumber: 1 })).toEqual({ tourNumber: 1, cycleNumber: 2 });
    expect(getNextCycle({ tourNumber: 1, cycleNumber: 3 })).toEqual({ tourNumber: 1, cycleNumber: 4 });
    expect(getNextCycle({ tourNumber: 1, cycleNumber: 4 })).toEqual({ tourNumber: 2, cycleNumber: 1 });
    expect(isTourComplete({ tourNumber: 1, cycleNumber: 4 })).toBe(true);
    expect(isTourComplete({ tourNumber: 2, cycleNumber: 3 })).toBe(false);
  });

  it("rejette les positions mal formées et empêche le dépassement de la limite sûre", () => {
    expect(() => getNextCycle({ tourNumber: 0, cycleNumber: 1 })).toThrow("Position de cycle invalide");
    expect(() => getNextCycle({ tourNumber: Number.MAX_SAFE_INTEGER, cycleNumber: 4 })).toThrow("Limite maximale");
    const result = validateCycleAdvance({
      position: { tourNumber: Number.MAX_SAFE_INTEGER, cycleNumber: 4 },
      amountDueFcfa: 100,
      recontributedFcfa: 50,
      ticketPaid: false,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("Limite maximale");
  });

  it("refuse un état de ticket qui n'est pas booléen", () => {
    const result = validateCycleAdvance({
      position: { tourNumber: 1, cycleNumber: 2 },
      amountDueFcfa: 100,
      recontributedFcfa: 50,
      ticketPaid: "oui" as unknown as boolean,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("ticket invalide");
  });

  it("calcule 50 % du montant dû en FCFA, arrondi à l'entier supérieur", () => {
    expect(requiredRecontribution(200_000)).toBe(100_000);
    expect(requiredRecontribution(101)).toBe(51);
  });

  it("bloque le passage si la recontribution de 50 % n'est pas atteinte", () => {
    const result = validateCycleAdvance({
      position: { tourNumber: 1, cycleNumber: 2 },
      amountDueFcfa: 200_000,
      recontributedFcfa: 99_999,
      ticketPaid: false,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("50 %");
  });

  it("exige le ticket aux cycles impairs", () => {
    const result = validateCycleAdvance({
      position: { tourNumber: 1, cycleNumber: 3 },
      amountDueFcfa: 200_000,
      recontributedFcfa: 100_000,
      ticketPaid: false,
    });
    expect(result.ok).toBe(false);
    expect(result.ticketRequired).toBe(true);
    expect(result.error).toContain("Ticket obligatoire");
  });

  it("autorise la transition du cycle 4 au cycle 1 du tour suivant si les conditions sont remplies", () => {
    const result = validateCycleAdvance({
      position: { tourNumber: 1, cycleNumber: 4 },
      amountDueFcfa: 200_000,
      recontributedFcfa: 100_000,
      ticketPaid: false,
    });
    expect(result.ok).toBe(true);
    expect(result.tourCompleted).toBe(true);
    expect(result.nextPosition).toEqual({ tourNumber: 2, cycleNumber: 1 });
    expect(result.ticketRequired).toBe(false);
  });
});
