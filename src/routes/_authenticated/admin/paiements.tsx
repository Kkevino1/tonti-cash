import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Banknote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { EmptyState, LoadingBlock, PageTitle, Panel, StatusBadge } from "@/components/tc/ui-bits";
import { errMsg } from "@/lib/db";
import { fcfa, fmtDate, paymentStatusLabel } from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/admin/paiements")({
  head: () => ({ meta: [{ title: "Paiements | TONTI CASH" }, { name: "description", content: "Enregistrement manuel des cotisations (démo)." }] }),
  component: Payments,
});

const empty = { group_id: "", user_id: "", cycle_number: "1", amount: "", payment_date: new Date().toISOString().slice(0, 10), reference: "", status: "simule", proof_note: "" };

function Payments() {
  const qc = useQueryClient();
  const { user } = useSession();
  const [f, setF] = useState(empty);
  const [err, setErr] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const [g, m, p] = await Promise.all([
        supabase.from("tontine_groups").select("id, name, contribution_amount, max_members"),
        supabase.from("group_members").select("group_id, user_id, profile:profiles(full_name)"),
        supabase.from("payments").select("*, profile:profiles(full_name), group:tontine_groups(name)").order("created_at", { ascending: false }).limit(200),
      ]);
      if (g.error) throw g.error;
      if (m.error) throw m.error;
      if (p.error) throw p.error;
      return { groups: g.data ?? [], members: m.data ?? [], payments: p.data ?? [] };
    },
  });
  const group = data?.groups.find((g) => g.id === f.group_id);
  const groupMembers = useMemo(() => data?.members.filter((m) => m.group_id === f.group_id) ?? [], [data, f.group_id]);

  const record = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("payments").insert({
        group_id: f.group_id, user_id: f.user_id, cycle_number: Number(f.cycle_number), amount: Number(f.amount),
        payment_date: f.payment_date, reference: f.reference.trim(), status: f.status, proof_note: f.proof_note.trim(), method: "demo", is_demo: true, recorded_by: user!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Paiement enregistré (démo)"); setF({ ...empty, group_id: f.group_id }); qc.invalidateQueries(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => { const { error } = await supabase.from("payments").update({ status }).eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Statut mis à jour"); qc.invalidateQueries(); }, onError: (e) => toast.error(errMsg(e)),
  });
  const [pendingStatus, setPendingStatus] = useState<{ id: string; status: string } | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!f.group_id || !f.user_id) return setErr("Choisissez un groupe et un membre.");
    const amt = Number(f.amount);
    if (!Number.isInteger(amt) || amt <= 0) return setErr("Montant invalide.");
    const c = Number(f.cycle_number);
    if (!group || c < 1 || c > group.max_members) return setErr(`Tour entre 1 et ${group?.max_members ?? "?"}.`);
    if (f.reference.trim().length < 3) return setErr("Référence obligatoire (3 caractères min.).");
    setErr(null); setConfirmOpen(true);
  }

  if (isLoading) return <LoadingBlock />;
  if (isError) return <p className="text-sm text-destructive">Impossible de charger les paiements : {errMsg(error)}</p>;
  if (!data) return <LoadingBlock />;
  return (
    <div className="space-y-6">
      <PageTitle title="Paiements" subtitle="Enregistrement manuel — mode démo, aucun paiement réel n'est exécuté." />
      <Panel title="Enregistrer un paiement">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1"><Label>Groupe</Label>
            <Select value={f.group_id} onValueChange={(v) => { const g = data.groups.find((x) => x.id === v); setF({ ...f, group_id: v, user_id: "", amount: String(g?.contribution_amount ?? "") }); }}>
              <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
              <SelectContent>{data.groups.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1"><Label>Membre</Label>
            <Select value={f.user_id} onValueChange={(v) => setF({ ...f, user_id: v })} disabled={!f.group_id}>
              <SelectTrigger><SelectValue placeholder={groupMembers.length ? "Choisir" : "Aucun membre"} /></SelectTrigger>
              <SelectContent>{groupMembers.map((m) => <SelectItem key={m.user_id} value={m.user_id}>{m.profile?.full_name || m.user_id.slice(0, 8)}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1"><Label>Tour</Label><Input type="number" min={1} value={f.cycle_number} onChange={(e) => setF({ ...f, cycle_number: e.target.value })} /></div>
          <div className="space-y-1"><Label>Montant (FCFA)</Label><Input type="number" min={1} value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>
          <div className="space-y-1"><Label>Date</Label><Input type="date" value={f.payment_date} onChange={(e) => setF({ ...f, payment_date: e.target.value })} /></div>
          <div className="space-y-1"><Label>Référence</Label><Input value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} placeholder="ex. DEMO-0001" maxLength={60} /></div>
          <div className="space-y-1"><Label>Statut</Label>
            <Select value={f.status} onValueChange={(v) => setF({ ...f, status: v })}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(paymentStatusLabel).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-4"><Label>Justificatif (description / référence du reçu — démo)</Label><Textarea value={f.proof_note} onChange={(e) => setF({ ...f, proof_note: e.target.value })} maxLength={500} /></div>
          {err && <p className="text-sm text-destructive sm:col-span-2 lg:col-span-4">{err}</p>}
          <div><Button type="submit" disabled={record.isPending}>Enregistrer</Button></div>
        </form>
      </Panel>

      <Panel title="Paiements enregistrés">
        {data.payments.length === 0 ? <EmptyState icon={Banknote} title="Aucun paiement enregistré" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2">Date</th><th>Membre</th><th>Groupe</th><th>Tour</th><th>Montant</th><th>Réf.</th><th>Statut</th></tr></thead>
              <tbody>{data.payments.map((p) => (
                <tr key={p.id} className="border-b border-border/60">
                  <td className="py-2">{fmtDate(p.payment_date)}</td><td>{p.profile?.full_name}</td><td>{p.group?.name}</td><td>{p.cycle_number}</td>
                  <td className="font-semibold">{fcfa(p.amount)}</td><td className="font-mono text-xs" title={p.proof_note}>{p.reference}</td>
                  <td>
                    <Select value={p.status} onValueChange={(v) => setPendingStatus({ id: p.id, status: v })}>
                      <SelectTrigger className="h-8 w-40"><StatusBadge status={p.status} label={paymentStatusLabel[p.status] ?? p.status} /></SelectTrigger>
                      <SelectContent>{Object.entries(paymentStatusLabel).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                    </Select>
                  </td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmer l'enregistrement ?</AlertDialogTitle>
            <AlertDialogDescription>{fcfa(Number(f.amount))} · tour {f.cycle_number} · statut « {paymentStatusLabel[f.status]} » · réf. {f.reference}. Mode démo : aucun argent n'est transféré. L'action sera journalisée.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => record.mutate()}>Confirmer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!pendingStatus} onOpenChange={(o) => !o && setPendingStatus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Changer le statut ?</AlertDialogTitle>
            <AlertDialogDescription>Nouveau statut : « {pendingStatus ? paymentStatusLabel[pendingStatus.status] : ""} ». Le membre sera notifié et l'action journalisée.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => { if (pendingStatus) setStatus.mutate(pendingStatus); setPendingStatus(null); }}>Confirmer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
