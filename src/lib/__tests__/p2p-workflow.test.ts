import { describe, expect, it } from "vitest";
import { transitionMatch } from "../p2p-workflow";
import type { P2PMatch } from "../p2p-engine";

const match = (status: P2PMatch["status"] = "proposed"): P2PMatch => ({
  id: "match-1",
  requestId: "request-1",
  contributorId: "contributor-1",
  amountFcfa: 25000,
  status,
  createdAt: "2026-12-11T10:00:00.000Z",
});

const requesterId = "requester-1";

describe("TONTI CASH P2P workflow transitions", () => {
  it("allows only the assigned contributor to accept a proposal", () => {
    expect(transitionMatch(match(), { type: "accept", actorId: "other-user" }, requesterId).ok).toBe(false);
    const result = transitionMatch(match(), { type: "accept", actorId: "contributor-1" }, requesterId);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.match.status).toBe("accepted");
  });

  it("requires acceptance and a valid reference before payment declaration", () => {
    expect(transitionMatch(match(), {
      type: "declare_payment", actorId: "contributor-1", reference: "TX-1", at: "2026-12-11T11:00:00Z",
    }, requesterId).ok).toBe(false);
    expect(transitionMatch(match("accepted"), {
      type: "declare_payment", actorId: "contributor-1", reference: " ", at: "2026-12-11T11:00:00Z",
    }, requesterId).ok).toBe(false);
    const result = transitionMatch(match("accepted"), {
      type: "declare_payment", actorId: "contributor-1", reference: "TX-1", at: "2026-12-11T11:00:00Z",
    }, requesterId);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.match.status).toBe("payment_declared");
  });

  it("allows only the requester to confirm receipt after payment declaration", () => {
    const declared = match("payment_declared");
    expect(transitionMatch(declared, {
      type: "confirm_receipt", actorId: "contributor-1", at: "2026-12-11T12:00:00Z",
    }, requesterId).ok).toBe(false);
    const result = transitionMatch(declared, {
      type: "confirm_receipt", actorId: requesterId, at: "2026-12-11T12:00:00Z",
    }, requesterId);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.match.status).toBe("received");
  });

  it("allows only a participant to open a reasoned dispute", () => {
    expect(transitionMatch(match("accepted"), {
      type: "open_dispute", actorId: "stranger", reason: "Payment not received",
    }, requesterId).ok).toBe(false);
    expect(transitionMatch(match("accepted"), {
      type: "open_dispute", actorId: requesterId, reason: "short",
    }, requesterId).ok).toBe(false);
    const result = transitionMatch(match("accepted"), {
      type: "open_dispute", actorId: requesterId, reason: "Le paiement annoncé n'est pas reçu.",
    }, requesterId);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.match.status).toBe("disputed");
      expect(result.disputeReason).toBe("Le paiement annoncé n'est pas reçu.");
    }
  });

  it("does not allow a member to trigger system expiration", () => {
    expect(transitionMatch(match(), {
      type: "expire", actorId: "contributor-1", at: "2026-12-12T00:00:00Z", isAdmin: false as never,
    }, requesterId).ok).toBe(false);
    const result = transitionMatch(match(), {
      type: "expire", actorId: "system", at: "2026-12-12T00:00:00Z", isAdmin: true,
    }, requesterId);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.match.status).toBe("expired");
  });
});
