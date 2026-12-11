import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingBlock, PageTitle } from "@/components/tc/ui-bits";
import { fmtDateTime } from "@/lib/tontine";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "Notifications | TONTI CASH" }, { name: "description", content: "Vos alertes TONTI CASH." }] }),
  component: Notifications,
});

function Notifications() {
  const { user } = useSession();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifs", user?.id], enabled: !!user,
    queryFn: async () => (await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100)).data ?? [],
  });
  const markAll = useMutation({
    mutationFn: async () => { await supabase.from("notifications").update({ read: true }).eq("read", false); },
    onSuccess: () => qc.invalidateQueries(),
  });
  if (isLoading) return <LoadingBlock />;
  return (
    <div>
      <PageTitle title="Notifications" action={data && data.some((n) => !n.read) ? <Button variant="outline" size="sm" onClick={() => markAll.mutate()}><CheckCheck />Tout marquer comme lu</Button> : undefined} />
      {!data?.length ? <EmptyState icon={Bell} title="Aucune notification" text="Vous serez alerté ici des décisions d'adhésion, cotisations et distributions." /> : (
        <ul className="space-y-2">
          {data.map((n) => (
            <li key={n.id} className={cn("rounded-2xl border border-border bg-card p-4 shadow-card", !n.read && "border-l-4 border-l-accent")}>
              <div className="flex justify-between gap-2"><p className="font-semibold">{n.title}</p><span className="text-xs text-muted-foreground">{fmtDateTime(n.created_at)}</span></div>
              <p className="text-sm text-muted-foreground">{n.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
