import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Layers, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, LoadingBlock, PageTitle } from "@/components/tc/ui-bits";
import { GroupCard } from "@/components/tc/GroupCard";
import { GroupForm, type GroupInput } from "@/components/tc/GroupForm";
import { errMsg } from "@/lib/db";

export const Route = createFileRoute("/_authenticated/admin/groupes/")({
  head: () => ({ meta: [{ title: "Gestion des groupes | TONTI CASH" }, { name: "description", content: "Créer et gérer les groupes." }] }),
  component: AdminGroups,
});

function AdminGroups() {
  const qc = useQueryClient();
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-groups"],
    queryFn: async () => {
      const [g, m] = await Promise.all([supabase.from("tontine_groups").select("*").order("created_at", { ascending: false }), supabase.from("group_members").select("group_id")]);
      return { groups: g.data ?? [], counts: (m.data ?? []).reduce<Record<string, number>>((a, x) => ({ ...a, [x.group_id]: (a[x.group_id] ?? 0) + 1 }), {}) };
    },
  });
  const create = useMutation({
    mutationFn: async (v: GroupInput) => { const { error } = await supabase.from("tontine_groups").insert({ ...v, created_by: user!.id }); if (error) throw error; },
    onSuccess: () => { toast.success("Groupe créé"); setOpen(false); qc.invalidateQueries(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  if (isLoading || !data) return <LoadingBlock />;
  return (
    <div>
      <PageTitle title="Groupes" action={<Button onClick={() => setOpen(true)}><Plus />Nouveau groupe</Button>} />
      {data.groups.length === 0 ? <EmptyState icon={Layers} title="Aucun groupe" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.groups.map((g) => <GroupCard key={g.id} g={g} memberCount={data.counts[g.id] ?? 0} footer={<Button size="sm" asChild><Link to="/admin/groupes/$id" params={{ id: g.id }}>Gérer</Link></Button>} />)}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>Nouveau groupe</DialogTitle></DialogHeader>
          <GroupForm onSubmit={(v) => create.mutate(v)} pending={create.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
