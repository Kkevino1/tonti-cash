import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { decisionError, decisionInput, runAsAdministrator } from "./admin-security";

export const getAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error) throw new Error("Impossible de vérifier vos droits. Réessayez.");
    return data === true;
  });

export const getAdminJoinRequests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => runAsAdministrator(
    () => context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    async () => {
      const { data, error } = await context.supabase.from("join_requests")
        .select("id, group_id, user_id, created_at, message, rules_accepted, profile:profiles(full_name), group:tontine_groups(name)")
        .eq("status", "en_attente").order("created_at", { ascending: true });
      if (error) throw new Error("Impossible de charger les demandes. Réessayez.");
      return data ?? [];
    },
  ));

export const decideAdminJoinRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => decisionInput.parse(input))
  .handler(async ({ data, context }) => runAsAdministrator(
    () => context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    async () => {
      const result = await context.supabase.rpc("decide_join_request", { _request_id: data.requestId, _accept: data.accept });
      if (result.error) throw decisionError(result.error);
      return { requestId: data.requestId, accepted: data.accept };
    },
  ));