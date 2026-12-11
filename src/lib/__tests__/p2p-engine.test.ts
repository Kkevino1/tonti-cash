import { describe, expect, it } from "vitest";
import {
  buildMatchPlan,
  confirmReceipt,
  deriveRequestStatus,
  isRequestExpired,
  openDispute,
  validateRequest,
  type P2PMatch,
} from "../p2p-engine";

describe("TONTI CASH P2P prototype", () => {
  it("valide une demande et refuse les montants invalides", () => {
    expect(validateRequest({
      requesterId: "member-1",
      amountFcfa: 100000,
      createdAt: "2026-12-11T10:00:00Z",
      expiresAt: "2026-12-12T10:00:00Z",
    }).ok).toBe(true);
    expect(validateRequest({
      requesterId: "member-1",
      amountFcfa: -1,
      createdAt: "2026-12-11T10:00:00Z",
      expiresAt: "2026-12-12T10:00:00Z",
    }).ok).toBe(false);
  });

  it("permet de couvrir une demande avec plusieurs contributeurs sans dépasser le total", () => {
    const result = buildMatchPlan(
      { id: "req-1", requesterId: "receiver", amountFcfa: 100000, status: "open" },
      [],
      [
        { contributorId: "a", amountFcfa: 25000 },
        { contributorId: "b", amountFcfa: 25000 },
        { contributorId: "c", amountFcfa: 60000 },
      ],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.plannedAmountFcfa).toBe(100000);
    expect(result.value.remainingAmountFcfa).toBe(0);
    expect(result.value.offers[2]?.amountFcfa).toBe(50000);
  });

  it("ignore le demandeur et les contributeurs déjà présents", () => {
    const result = buildMatchPlan(
      { id: "req-1", requesterId: "receiver", amountFcfa: 50000, status: "open" },
      [{ contributorId: "a", amountFcfa: 10000, status: "accepted" }],
      [
        { contributorId: "receiver", amountFcfa: 20000 },
        { contributorId: "a", amountFcfa: 20000 },
        { contributorId: "b", amountFcfa: 20000 },
      ],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.offers).toEqual([{ contributorId: "b", amountFcfa: 20000 }]);
    expect(result.value.remainingAmountFcfa).toBe(20000);
  });

  it("ne compte pas les jumelages expirés dans le statut", () => {
    const matches = [
      { amountFcfa: 50000, status: "received" },
      { amountFcfa: 50000, status: "expired" },
    ] as P2PMatch[];
    expect(deriveRequestStatus(100000, matches)).toBe("partially_matched");
  });

  it("ne considère pas une proposition ou un paiement déclaré comme une couverture confirmée", () => {
    const matches = [
      { amountFcfa: 40000, status: "proposed" },
      { amountFcfa: 30000, status: "payment_declared" },
      { amountFcfa: 30000, status: "received" },
    ] as P2PMatch[];
    expect(deriveRequestStatus(100000, matches)).toBe("partially_matched");
  });

  it("réserve la confirmation de réception au bénéficiaire", () => {
    const match = {
      id: "m1", requestId: "r1", contributorId: "giver", amountFcfa: 10000,
      status: "payment_declared", createdAt: "2026-12-11T10:00:00Z",
    } as P2PMatch;
    expect(confirmReceipt(match, "wrong-user", "receiver", "2026-12-11T11:00:00Z").ok).toBe(false);
    expect(confirmReceipt(match, "receiver", "receiver", "2026-12-11T11:00:00Z").ok).toBe(true);
  });

  it("place un jumelage contesté en revue", () => {
    const match = {
      id: "m1", requestId: "r1", contributorId: "giver", amountFcfa: 10000,
      status: "payment_declared", createdAt: "2026-12-11T10:00:00Z",
    } as P2PMatch;
    const result = openDispute(match);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.status).toBe("disputed");
  });

  it("détecte une échéance dépassée sans déclencher de pénalité", () => {
    expect(isRequestExpired(
      { expiresAt: "2026-12-11T12:00:00Z" },
      "2026-12-11T12:00:01Z",
    )).toBe(true);
  });
});
