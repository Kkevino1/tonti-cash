import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Activity, ArrowLeft, CalendarDays, Crown, Info, ListOrdered, ScrollText, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { DemoTag, EmptyState, LoadingBlock, Panel, StatusBadge } from "@/components/tc/ui-bits";
import { errMsg } from "@/lib/db";
import {
  cycleDate, distributableForCycle, expectedForCycle, fcfa, fmtDate, fmtDateTime, groupStatusLabel,
  requestStatusLabel, type Frequency,
} from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/groupes/$id")({
  head: () => ({ meta: [{ title: "Détail du groupe | TONTI CASH" }, { name: "description", content: "Règles, membres, calendrier et activité du groupe." }] }),
  component: GroupDetail,
});

function GroupDetail() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const { data, isLoading, error } = useQuery({
    queryKey: ["group", id, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const g = await supabase.from("tontine_groups").select("*").eq("id", id).maybeSingle();
      if (g.error) throw g.error;
      if (!g.data) return null;
      const [members, payments, dists, activity, reqs] = await Promise.all([
        supabase.from("group_members").select("*, profile:profiles(full_name)").eq("group_id", id).order("payout_position"),
        supabase.from("payments").select("*").eq("group_id", id),
        supabase.from("distributions").select("*").eq("group_id", id),
        supabase.from("activity_log").select("*").eq("group_id", id).order("created_at", { ascending: false }).limit(30),
        supabase.from("join_requests").select("*").eq("group_id", id).eq("user_id", user!.id).order("created_at", { ascending: false }),
      ]);
      for (const result of [members, payments, dists, activity, reqs]) {
        if (result.error) throw result.error;
      }
      const ms = members.data ?? [];
      return { g: g.data, members: ms, payments: payments.data ?? [], dists: dists.data ?? [], activity: activity.data ?? [], req: reqs.data?.[0], isMember: ms.some((m) => m.user_id === user!.id) };
    },
  });

  if (isLoading) return <LoadingBlock />;
  if (error) return <EmptyState icon={Info} title="Erreur de chargement" text={errMsg(error)} />;
  if (!data) return <EmptyState icon={Info} title="Groupe introuvable" action={<Button asChild><Link to="/explorer">Retour</Link></Button>} />;
  const { g, members, payments, dists, activity, isMember, req } = data;
  const cycles = Array.from({ length: g.max_members }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <Link to="/explorer" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Groupes</Link>
      <div className="rounded-3xl bg-hero pattern-dots p-6 text-primary-foreground md:p-8">
        <div className="flex flex-wrap items-center gap-2">{g.is_demo && <DemoTag />}<StatusBadge status={g.status} label={groupStatusLabel[g.status] ?? g.status} /></div>
        <h1 className="mt-3 text-2xl font-bold md:text-3xl">{g.name}</h1>
        <p className="mt-2 max-w-2xl text-primary-foreground/80">{g.description}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["Cotisation", fcfa(g.contribution_amount)], ["Fréquence", g.frequency === "mensuelle" ? "Mensuelle" : "Hebdomadaire"], ["Durée", `${g.max_members} tours`], ["Démarrage", fmtDate(g.start_date)]].map(([k, v]) => (
            <div key={k}><p className="text-xs uppercase tracking-wide text-primary-foreground/60">{k}</p><p className="font-display text-lg font-bold">{v}</p></div>
          ))}
        </div>
      </div>

      <Panel title="Règles du groupe" action={<ScrollText className="size-5 text-accent" />}>
        <p className="whitespace-pre-line text-sm">{g.rules || "Aucune règle détaillée."}</p>
        {g.late_policy && <><h3 className="mt-4 text-sm font-semibold">En cas de retard</h3><p className="text-sm text-muted-foreground">{g.late_policy}</p></>}
        <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">Le montant reçu à chaque tour correspond uniquement aux cotisations effectivement reçues pour ce tour. Aucun rendement n'est promis.</p>
      </Panel>

      {!isMember ? <JoinPanel groupId={g.id} open={g.status === "ouvert"} req={req} /> : (
        <>
          <Panel title="Progression des cotisations" action={<Activity className="size-5 text-accent" />}>
            <div className="space-y-4">
              {cycles.map((n) => {
                const expected = expectedForCycle(g.contribution_amount, members.length);
                const got = distributableForCycle(payments, n);
                const benef = members.find((m) => m.payout_position === n);
                const dist = dists.find((d) => d.cycle_number === n);
                return (
                  <div key={n}>
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-medium">Tour {n} · {fmtDate(cycleDate(g.start_date, g.frequency as Frequency, n))}</span>
                      <span className="text-muted-foreground">{fcfa(got)} / {fcfa(expected)}</span>
                    </div>
                    <Progress value={expected ? (got / expected) * 100 : 0} />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Bénéficiaire : {benef ? (benef.user_id === user?.id ? "vous" : benef.profile?.full_name || "Membre") : "position non attribuée"}
                      {dist && <> · Distribution : {fcfa(dist.amount)} ({dist.status === "effectuee" ? "effectuée, démo" : dist.status})</>}
                    </p>
                  </div>
                );
              })}
            </div>
          </Panel>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Membres et ordre des bénéficiaires" action={<ListOrdered className="size-5 text-accent" />}>
              {members.length === 0 ? <EmptyState icon={Users} title="Aucun membre" /> : (
                <ol className="space-y-2">
                  {members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2">
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">{m.payout_position}</span>
                      <span className="flex-1 text-sm font-medium">{m.profile?.full_name || "Membre"}{m.user_id === user?.id && " (vous)"}</span>
                      {m.payout_position === 1 && <Crown className="size-4 text-gold" />}
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
            <Panel title="Calendrier" action={<CalendarDays className="size-5 text-accent" />}>
              <ul className="divide-y divide-border text-sm">
                {cycles.map((n) => {
                  const mine = payments.find((p) => p.cycle_number === n && p.user_id === user?.id);
                  return (
                    <li key={n} className="flex items-center justify-between py-2">
                      <span>Tour {n} — {fmtDate(cycleDate(g.start_date, g.frequency as Frequency, n))}</span>
                      {mine ? <StatusBadge status={mine.status} label={mine.status === "simule" ? "Payé (démo)" : mine.status === "confirme" ? "Payé" : mine.status === "rejete" ? "Rejeté" : "En attente"} /> : <span className="text-xs text-muted-foreground">À venir</span>}
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
          <Panel title="Journal d'activité">
            {activity.length === 0 ? <EmptyState icon={Activity} title="Aucune activité" /> : (
              <ul className="space-y-3">
                {activity.map((a) => (
                  <li key={a.id} className="flex gap-3 text-sm">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />
                    <div><p className="font-medium">{a.action}</p><p className="text-muted-foreground">{a.details}</p><p className="text-xs text-muted-foreground">{fmtDateTime(a.created_at)}</p></div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

function JoinPanel({ groupId, open, req }: { groupId: string; open: boolean; req: { status: string; created_at: string } | undefined }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [accept, setAccept] = useState(false);
  const [msg, setMsg] = useState("");
  const join = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("join_requests").insert({ group_id: groupId, user_id: user!.id, message: msg.trim().slice(0, 500), rules_accepted: true });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Demande envoyée. Un administrateur va l'examiner."); qc.invalidateQueries(); },
    onError: (e) => toast.error(errMsg(e).includes("existe") ? "Vous avez déjà une demande en attente." : errMsg(e)),
  });
  if (req?.status === "en_attente") return (
    <Panel title="Votre demande d'adhésion"><p className="text-sm">Statut : <StatusBadge status="en_attente" label={"En attente"} /> — envoyée le {fmtDate(req.created_at)}.</p></Panel>
  );
  if (!open) return <Panel title="Adhésion"><p className="text-sm text-muted-foreground">Ce groupe n'accepte pas de nouvelles adhésions.</p></Panel>;
  return (
    <Panel title="Demander à rejoindre">
      {req?.status === "refusee" && <p className="mb-3 text-sm text-destructive">Votre précédente demande a été refusée. Vous pouvez en envoyer une nouvelle.</p>}
      <Textarea placeholder="Message pour l'administrateur (facultatif)" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} />
      <label className="mt-3 flex items-start gap-2 text-sm">
        <Checkbox checked={accept} onCheckedChange={(v) => setAccept(v === true)} className="mt-0.5" />
        <span>J'ai lu les règles ci-dessus. Je comprends que les distributions dépendent des cotisations reçues et qu'aucun rendement n'est promis.</span>
      </label>
      <Button className="mt-4" disabled={!accept || join.isPending} onClick={() => join.mutate()}>{join.isPending ? "Envoi…" : "Envoyer ma demande"}</Button>
    </Panel>
  );
}
