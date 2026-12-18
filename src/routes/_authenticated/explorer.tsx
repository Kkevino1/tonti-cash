import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Compass } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { GroupCard } from "@/components/tc/GroupCard";
import { EmptyState, LoadingBlock, PageTitle, StatusBadge } from "@/components/tc/ui-bits";
import { Button } from "@/components/ui/button";
import { requestStatusLabel } from "@/lib/tontine";
import { errMsg } from "@/lib/db";

export const Route = createFileRoute("/_authenticated/explorer")({
  head: () => ({ meta: [{ title: "Explorer les groupes | TONTI CASH" }, { name: "description", content: "Consultez les groupes de tontine et leurs règles." }] }),
  component: Explorer,
});

function Explorer() {
  const { user } = useSession();
  const [filter, setFilter] = useState<"tous" | "hebdomadaire" | "mensuelle">("tous");
  const { data, isLoading, error } = useQuery({
    queryKey: ["explorer", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [g, mine, reqs] = await Promise.all([
        supabase.from("tontine_groups").select("*").order("created_at", { ascending: false }),
        supabase.from("group_members").select("group_id").eq("user_id", user!.id),
        supabase.from("join_requests").select("group_id,status,created_at").eq("user_id", user!.id).order("created_at", { ascending: false }),
      ]);
      for (const result of [g, mine, reqs]) {
        if (result.error) throw result.error;
      }
      return { groups: g.data ?? [], mine: new Set(mine.data?.map((m) => m.group_id) ?? []), reqs: reqs.data ?? [] };
    },
  });
  if (isLoading) return <LoadingBlock />;
  if (error) return <EmptyState icon={Compass} title="Impossible de charger les groupes" text={errMsg(error)} />;
  if (!data) return <LoadingBlock />;
  const groups = data.groups.filter((g) => filter === "tous" || g.frequency === filter);
  return (
    <div>
      <PageTitle title="Explorer les groupes" subtitle="Lisez toutes les règles avant de demander à rejoindre un groupe." />
      <div className="mb-5 flex gap-2">
        {(["tous", "hebdomadaire", "mensuelle"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{f === "tous" ? "Tous" : f === "hebdomadaire" ? "Hebdomadaires" : "Mensuels"}</Button>
        ))}
      </div>
      {groups.length === 0 ? <EmptyState icon={Compass} title="Aucun groupe disponible" text="Revenez plus tard : les administrateurs publient les nouveaux groupes ici." /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const req = data.reqs.find((r) => r.group_id === g.id);
            return (
              <GroupCard key={g.id} g={g} footer={
                data.mine.has(g.id) ? <Button size="sm" asChild><Link to="/groupes/$id" params={{ id: g.id }}>Mon groupe</Link></Button>
                : <div className="flex items-center gap-2">
                    {req && <StatusBadge status={req.status} label={requestStatusLabel[req.status] ?? req.status} />}
                    <Button size="sm" variant="outline" asChild><Link to="/groupes/$id" params={{ id: g.id }}>Voir les règles</Link></Button>
                  </div>
              } />
            );
          })}
        </div>
      )}
    </div>
  );
}

