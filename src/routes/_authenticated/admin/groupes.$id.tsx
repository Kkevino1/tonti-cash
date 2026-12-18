import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Trash2, UserMinus, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmAction, EmptyState, LoadingBlock, PageTitle, Panel, StatusBadge } from "@/components/tc/ui-bits";
import { GroupForm, type GroupInput } from "@/components/tc/GroupForm";
import { errMsg } from "@/lib/db";
import { cycleDate, distributableForCycle, distributionStatusLabel, fcfa, fmtDate, groupStatusLabel, type Frequency } from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/admin/groupes/$id")({
  head: () => ({ meta: [{ title: "Gérer un groupe | TONTI CASH" }, { name: "description", content: "Membres, calendrier et distributions du groupe." }] }),
  component: AdminGroup,
});

function AdminGroup() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const { user } = useSession();
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [addUser, setAddUser] = useState(""); const [addPos, setAddPos] = useState("");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-group", id],
    queryFn: async () => {
      const [g, m, p, d, u] = await Promise.all([
        supabase.from("tontine_groups").select("*").eq("id", id).single(),
        supabase.from("group_members").select("*, profile:profiles(full_name)").eq("group_id", id).order("payout_position"),
        supabase.from("payments").select("*").eq("group_id", id),
        supabase.from("distributions").select("*").eq("group_id", id).order("cycle_number"),
        supabase.rpc("admin_list_users"),
      ]);
      if (g.error) throw g.error;
      if (m.error) throw m.error;
      if (p.error) throw p.error;
      if (d.error) throw d.error;
      if (u.error) throw u.error;
      return { g: g.data, members: m.data ?? [], payments: p.data ?? [], dists: d.data ?? [], users: u.data ?? [] };
    },
  });
  const done = (msg: string) => () => { toast.success(msg); qc.invalidateQueries(); };
  const update = useMutation({
    mutationFn: async (v: GroupInput) => { const { error } = await supabase.from("tontine_groups").update({ ...v, updated_at: new Date().toISOString() }).eq("id", id); if (error) throw error; },
    onSuccess: () => { setEdit(false); done("Groupe mis à jour")(); }, onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("tontine_groups").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Groupe supprimé"); navigate({ to: "/admin/groupes" }); }, onError: (e) => toast.error(errMsg(e)),
  });
  const addMember = useMutation({
    mutationFn: async () => {
      if (!addUser || !addPos) throw new Error("Choisissez un utilisateur et une position.");
      const { error } = await supabase.from("group_members").insert({ group_id: id, user_id: addUser, payout_position: Number(addPos) }); if (error) throw error;
    },
    onSuccess: () => { setAddUser(""); setAddPos(""); done("Membre ajouté")(); }, onError: (e) => toast.error(errMsg(e)),
  });
  const removeMember = useMutation({
    mutationFn: async (mid: string) => { const { error } = await supabase.from("group_members").delete().eq("id", mid); if (error) throw error; },
    onSuccess: done("Membre retiré"), onError: (e) => toast.error(errMsg(e)),
  });
  const recordDist = useMutation({
    mutationFn: async ({ n, benef, amount }: { n: number; benef: string; amount: number }) => {
      const { error } = await supabase.from("distributions").insert({ group_id: id, beneficiary_id: benef, cycle_number: n, amount, distribution_date: new Date().toISOString().slice(0, 10), status: "effectuee", reference: `DEMO-DIST-${n}-${Date.now().toString(36).toUpperCase()}`, recorded_by: user!.id });
      if (error) throw error;
    },
    onSuccess: done("Distribution enregistrée (démo)"), onError: (e) => toast.error(errMsg(e)),
  });

  if (isLoading) return <LoadingBlock />;
  if (isError) return <p className="text-sm text-destructive">Impossible de charger le groupe : {errMsg(error)}</p>;
  if (!data) return <LoadingBlock />;
  const { g, members, payments, dists, users } = data;
  const usedPos = new Set(members.map((m) => m.payout_position));
  const freePos = Array.from({ length: g.max_members }, (_, i) => i + 1).filter((n) => !usedPos.has(n));
  const candidates = users.filter((u) => !members.some((m) => m.user_id === u.id));

  return (
    <div className="space-y-6">
      <Link to="/admin/groupes" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Groupes</Link>
      <PageTitle title={g.name} subtitle={`${fcfa(g.contribution_amount)} · ${g.frequency} · ${members.length}/${g.max_members} membres`}
        action={<div className="flex gap-2">
          <StatusBadge status={g.status} label={groupStatusLabel[g.status] ?? g.status} />
          <Button size="sm" variant="outline" onClick={() => setEdit(true)}><Pencil />Modifier règles / calendrier</Button>
          <ConfirmAction destructive title="Supprimer ce groupe ?" description="Toutes les adhésions, cotisations et distributions associées seront supprimées." confirmLabel="Supprimer"
            onConfirm={() => remove.mutate()} trigger={<Button size="sm" variant="destructive"><Trash2 /></Button>} />
        </div>} />

      <Panel title="Membres et ordre des bénéficiaires">
        {members.length === 0 ? <EmptyState icon={UserPlus} title="Aucun membre" text="Acceptez des demandes ou ajoutez un membre manuellement." /> : (
          <ul className="divide-y divide-border">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2 text-sm">
                <span><b className="mr-2 inline-flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">{m.payout_position}</b>{m.profile?.full_name || m.user_id.slice(0, 8)}</span>
                <ConfirmAction destructive title="Retirer ce membre ?" description="Le membre perdra l'accès au groupe. Ses cotisations enregistrées restent dans l'historique." confirmLabel="Retirer"
                  onConfirm={() => removeMember.mutate(m.id)} trigger={<Button size="sm" variant="ghost"><UserMinus />Retirer</Button>} />
              </li>
            ))}
          </ul>
        )}
        {freePos.length > 0 && (
          <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-[1fr_140px_auto]">
            <Select value={addUser} onValueChange={setAddUser}><SelectTrigger><SelectValue placeholder="Utilisateur" /></SelectTrigger>
              <SelectContent>{candidates.map((u) => <SelectItem key={u.id} value={u.id}>{u.full_name || u.email}</SelectItem>)}</SelectContent></Select>
            <Select value={addPos} onValueChange={setAddPos}><SelectTrigger><SelectValue placeholder="Position" /></SelectTrigger>
              <SelectContent>{freePos.map((n) => <SelectItem key={n} value={String(n)}>Position {n}</SelectItem>)}</SelectContent></Select>
            <ConfirmAction title="Ajouter ce membre ?" description="Le membre sera ajouté avec la position choisie dans l'ordre des bénéficiaires." onConfirm={() => addMember.mutate()}
              trigger={<Button disabled={!addUser || !addPos}><UserPlus />Ajouter</Button>} />
          </div>
        )}
      </Panel>

      <Panel title="Calendrier et distributions">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2">Tour</th><th>Date</th><th>Bénéficiaire</th><th>Reçu</th><th>Distribution</th></tr></thead>
            <tbody>
              {Array.from({ length: g.max_members }, (_, i) => i + 1).map((n) => {
                const b = members.find((m) => m.payout_position === n);
                const got = distributableForCycle(payments, n);
                const d = dists.find((x) => x.cycle_number === n);
                return (
                  <tr key={n} className="border-b border-border/60">
                    <td className="py-2">{n}</td><td>{fmtDate(cycleDate(g.start_date, g.frequency as Frequency, n))}</td>
                    <td>{b?.profile?.full_name || "—"}</td><td>{fcfa(got)}</td>
                    <td>{d ? <StatusBadge status={d.status} label={`${fcfa(d.amount)} · ${distributionStatusLabel[d.status]}`} /> : b && got > 0 ? (
                      <ConfirmAction title={`Enregistrer la distribution du tour ${n} ?`} description={`${fcfa(got)} (cotisations reçues) seront enregistrés comme distribués à ${b.profile?.full_name || "ce membre"}. Mode démo : aucun transfert réel.`}
                        onConfirm={() => recordDist.mutate({ n, benef: b.user_id, amount: got })} trigger={<Button size="sm" variant="outline">Enregistrer</Button>} />
                    ) : <span className="text-xs text-muted-foreground">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Le montant distribuable est limité aux cotisations confirmées ou simulées du tour.</p>
      </Panel>

      <Dialog open={edit} onOpenChange={setEdit}>
        <DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>Modifier le groupe</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">Toute modification est inscrite au journal d'activité du groupe et au journal d'audit.</p>
          <GroupForm initial={g} onSubmit={(v) => update.mutate(v)} pending={update.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
