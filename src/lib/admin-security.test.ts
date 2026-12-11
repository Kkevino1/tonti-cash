import { describe, expect, it, vi } from "vitest";
import { decisionInput, runAsAdministrator } from "./admin-security";

describe("Server administrator authorization", () => {
  it("does not execute a decision for a member", async () => {
    const decision = vi.fn(async () => "saved");
    await expect(runAsAdministrator(async () => ({ data: false, error: null }), decision)).rejects.toThrow("Accès réservé");
    expect(decision).not.toHaveBeenCalled();
  });
  it("denies missing role results", async () => {
    const decision = vi.fn(async () => "saved");
    await expect(runAsAdministrator(async () => ({ data: null, error: null }), decision)).rejects.toThrow("Accès réservé");
    expect(decision).not.toHaveBeenCalled();
  });
  it("fails closed when the rights lookup fails", async () => {
    const decision = vi.fn(async () => "saved");
    await expect(runAsAdministrator(async () => ({ data: true, error: new Error("offline") }), decision)).rejects.toThrow("vérifier vos droits");
    expect(decision).not.toHaveBeenCalled();
  });
  it("executes a decision for a verified administrator", async () => {
    const decision = vi.fn(async () => ({ accepted: true }));
    await expect(runAsAdministrator(async () => ({ data: true, error: null }), decision)).resolves.toEqual({ accepted: true });
    expect(decision).toHaveBeenCalledTimes(1);
  });
  it("does not accept a caller-supplied administrator identity", () => {
    expect(decisionInput.safeParse({ requestId: "6d58086e-d770-4c93-80af-2bab6753c037", accept: true, userId: "admin" }).success).toBe(false);
  });
  it("requires a real boolean decision and a UUID", () => {
    expect(decisionInput.safeParse({ requestId: "invalid", accept: "true" }).success).toBe(false);
    expect(decisionInput.parse({ requestId: "6d58086e-d770-4c93-80af-2bab6753c037", accept: false }).accept).toBe(false);
  });
});