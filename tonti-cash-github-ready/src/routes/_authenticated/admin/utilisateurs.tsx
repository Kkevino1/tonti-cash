import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, ShieldOff, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmAction, EmptyState, LoadingBlock, PageTitle } from "@/components/tc/ui-bits";
import { errMsg } from "@/lib/db";
import { fmtDate } from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/admin/utilisateurs")({
  head: () => ({ meta: [{ title: "Utilisateurs | TONTI CASH" }, { name: "description", content: "Gestion des utilisateurs et des rôles." }] }),
  component: UsersPage,
});

function UsersPage() {
  const qc = useQueryClient();
  const { user } = useSession();
  const [q, setQ] = useState("");
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => { const r = await supabase.rpc("admin_list_users"); if (r.error) throw r.error; return r.data; },
  });
  const toggle = useMutation({
    mutationFn: async ({ id, makeAdmin }: { id: string; makeAdmin: boolean }) => {
      const { error } = makeAdmin
        ? await supabase.from("user_roles").insert({ user_id: id, role: "admin" })
        : await supabase.from("user_roles").delete().eq("user_id", id).eq("role", "admin");
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Rôle mis à jour"); qc.invalidateQueries(); }, onError: (e) => toast.error(errMsg(e)),
  });
  if (isLoading) return <LoadingBlock />;
  if (error) return <EmptyState icon={Users} title="Accès refusé" text={errMsg(error)} />;
  const list = (data ?? []).filter((u) => `${u.full_name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageTitle title="Utilisateurs" action={<Input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />} />
      {list.length === 0 ? <EmptyState icon={Users} title="Aucun utilisateur" /> : (
        <ul className="space-y-2">
          {list.map((u) => {
            const isAdmin = u.roles.includes("admin");
            return (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
                <div><p className="font-semibold">{u.full_name || "Sans nom"} {isAdmin && <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">ADMIN</span>}</p>
                  <p className="text-xs text-muted-foreground">{u.email} · inscrit le {fmtDate(u.created_at)}</p></div>
                {u.id !== user?.id && (isAdmin
                  ? <ConfirmAction destructive title="Retirer le rôle administrateur ?" description={`${u.email} n'aura plus accès à l'administration.`} confirmLabel="Retirer"
                      onConfirm={() => toggle.mutate({ id: u.id, makeAdmin: false })} trigger={<Button size="sm" variant="outline"><ShieldOff />Retirer admin</Button>} />
                  : <ConfirmAction title="Donner le rôle administrateur ?" description={`${u.email} pourra gérer tous les groupes, membres et paiements.`}
                      onConfirm={() => toggle.mutate({ id: u.id, makeAdmin: true })} trigger={<Button size="sm" variant="outline"><ShieldCheck />Rendre admin</Button>} />)}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
