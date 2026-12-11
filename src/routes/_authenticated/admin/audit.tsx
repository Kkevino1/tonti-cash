import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, LoadingBlock, PageTitle } from "@/components/tc/ui-bits";
import { fmtDateTime } from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/admin/audit")({
  head: () => ({ meta: [{ title: "Journal d'audit | TONTI CASH" }, { name: "description", content: "Historique des actions administratives." }] }),
  component: Audit,
});

const ops: Record<string, string> = { INSERT: "Création", UPDATE: "Modification", DELETE: "Suppression" };
const entities: Record<string, string> = { tontine_groups: "Groupe", group_members: "Membre de groupe", join_requests: "Demande d'adhésion", payments: "Paiement", distributions: "Distribution", user_roles: "Rôle" };

function Audit() {
  const { data, isLoading } = useQuery({
    queryKey: ["audit"],
    queryFn: async () => {
      const [a, p] = await Promise.all([supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(300), supabase.rpc("admin_list_users")]);
      const names = new Map((p.data ?? []).map((u) => [u.id, u.full_name || u.email]));
      return (a.data ?? []).map((x) => ({ ...x, actor: x.actor_id ? names.get(x.actor_id) ?? x.actor_id.slice(0, 8) : "Système" }));
    },
  });
  if (isLoading) return <LoadingBlock />;
  return (
    <div>
      <PageTitle title="Journal d'audit" subtitle="Enregistré automatiquement par la base de données ; non modifiable depuis l'application." />
      {!data?.length ? <EmptyState icon={ScrollText} title="Aucune action enregistrée" /> : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="p-3">Date</th><th>Auteur</th><th>Action</th><th>Objet</th><th>Détails</th></tr></thead>
            <tbody>{data.map((a) => (
              <tr key={a.id} className="border-b border-border/60 align-top">
                <td className="p-3 whitespace-nowrap">{fmtDateTime(a.created_at)}</td><td>{a.actor}</td><td>{ops[a.action] ?? a.action}</td><td>{entities[a.entity] ?? a.entity}</td>
                <td><details><summary className="cursor-pointer text-primary">Voir</summary><pre className="max-w-md overflow-x-auto whitespace-pre-wrap text-[11px] text-muted-foreground">{JSON.stringify(a.details, null, 1)}</pre></details></td>
              </tr>))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
