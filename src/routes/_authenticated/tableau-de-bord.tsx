import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownToLine, ArrowUpFromLine, CalendarClock, Compass, History, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingBlock, PageTitle, Panel, StatCard, StatusBadge, DemoTag } from "@/components/tc/ui-bits";
import { cycleDate, distributionStatusLabel, fcfa, fmtDate, isReceived, paymentStatusLabel, type Frequency } from "@/lib/tontine";

export const Route = createFileRoute("/_authenticated/tableau-de-bord")({
  head: () => ({ meta: [{ title: "Tableau de bord | TONTI CASH" }, { name: "description", content: "Votre espace membre TONTI CASH." }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useSession();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const uid = user!.id;
      const [profile, memberships, payments, distributions] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", uid).maybeSingle(),
        supabase.from("group_members").select("payout_position, group:tontine_groups(*)").eq("user_id", uid),
        supabase.from("payments").select("*, group:tontine_groups(name)").eq("user_id", uid).order("payment_date", { ascending: false }),
        supabase.from("distributions").select("*, group:tontine_groups(name)").eq("beneficiary_id", uid).order("distribution_date", { ascending: false }),
      ]);
      for (const r of [profile, memberships, payments, distributions]) {
        if (r.error) throw r.error;
      }
      return { name: profile.data?.full_name ?? "", memberships: memberships.data ?? [], payments: payments.data ?? [], distributions: distributions.data ?? [] };
    },
  });

  if (isLoading || !data) return <div className="space-y-4"><LoadingBlock /><LoadingBlock /></div>;

  const paid = data.payments.filter((p) => isReceived(p.status)).reduce((s, p) => s + p.amount, 0);
  const received = data.distributions.filter((d) => d.status === "effectuee").reduce((s, d) => s + d.amount, 0);
  const today = new Date().toISOString().slice(0, 10);

  const upcoming = data.memberships.flatMap((m) => {
    const g = m.group!;
    if (g.status === "termine" || g.status === "suspendu") return [];
    for (let n = 1; n <= g.max_members; n++) {
      const date = cycleDate(g.start_date, g.frequency as Frequency, n);
      const done = data.payments.some((p) => p.group_id === g.id && p.cycle_number === n && p.status !== "rejete");
      if (!done && date >= today) return [{ g, n, date, me: m.payout_position === n }];
    }
    return [];
  }).sort((a, b) => a.date.localeCompare(b.date));

  const history = [
    ...data.payments.map((p) => ({ id: p.id, kind: "Cotisation" as const, group: p.group?.name ?? "", date: p.payment_date, amount: p.amount, status: p.status, label: paymentStatusLabel[p.status] ?? p.status })),
    ...data.distributions.map((d) => ({ id: d.id, kind: "Distribution" as const, group: d.group?.name ?? "", date: d.distribution_date, amount: d.amount, status: d.status, label: distributionStatusLabel[d.status] ?? d.status })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);

  return (
    <div className="space-y-6">
      <PageTitle title={`Bonjour${data.name ? ", " + data.name.split(" ")[0] : ""}`} subtitle="État informatif de votre activité. Les montants reflètent les opérations enregistrées (démo)." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={Users} label="Groupes rejoints" value={String(data.memberships.length)} />
        <StatCard icon={ArrowUpFromLine} label="Total cotisé" value={fcfa(paid)} hint="Confirmé ou simulé" />
        <StatCard icon={ArrowDownToLine} label="Total reçu" value={fcfa(received)} hint="Distributions effectuées" />
        <StatCard icon={CalendarClock} label="Prochaine échéance" value={upcoming[0] ? fmtDate(upcoming[0].date) : "—"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Mes groupes" action={<Button size="sm" variant="outline" asChild><Link to="/explorer">Explorer</Link></Button>}>
          {data.memberships.length === 0 ? (
            <EmptyState icon={Compass} title="Aucun groupe pour l'instant" text="Consultez les groupes disponibles et leurs règles avant de demander à rejoindre." action={<Button asChild><Link to="/explorer">Explorer les groupes</Link></Button>} />
          ) : (
            <ul className="divide-y divide-border">
              {data.memberships.map((m) => (
                <li key={m.group!.id}>
                  <Link to="/groupes/$id" params={{ id: m.group!.id }} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                    <div><p className="font-medium">{m.group!.name}</p><p className="text-xs text-muted-foreground">Vous recevez au tour {m.payout_position} · {fcfa(m.group!.contribution_amount)} / {m.group!.frequency === "mensuelle" ? "mois" : "semaine"}</p></div>
                    <span className="text-sm text-accent">Voir →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Prochaines cotisations">
          {upcoming.length === 0 ? <EmptyState icon={CalendarClock} title="Aucune échéance à venir" /> : (
            <ul className="divide-y divide-border">
              {upcoming.map((u) => (
                <li key={u.g.id} className="flex items-center justify-between py-3">
                  <div><p className="font-medium">{u.g.name}</p><p className="text-xs text-muted-foreground">Tour {u.n} · {fmtDate(u.date)}{u.me && " · vous êtes bénéficiaire"}</p></div>
                  <span className="font-semibold">{fcfa(u.g.contribution_amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Progression des tours TONTI CASH">
        <p className="mb-4 text-sm text-muted-foreground">
          Les tours sont illimités. Chaque tour comprend exactement quatre cycles ; après le cycle 4, le parcours reprend au cycle 1 du tour suivant.
        </p>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((cycle) => (
            <div key={cycle} className="rounded-xl border border-border bg-secondary/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Cycle</p>
              <p className="text-2xl font-bold">{cycle}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{cycle === 4 ? "Fin du tour" : "Progression"}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <p><strong>Recontribution :</strong> au moins 50 % du montant dû est requis pour valider le passage au cycle suivant.</p>
          <p><strong>Ticket :</strong> obligatoire aux cycles impairs (1 et 3), avant le retour correspondant.</p>
          <p className="text-xs text-muted-foreground">Règles affichées à titre de démonstration. Aucun paiement, blocage de fonds ou retour financier n'est exécuté par cet écran.</p>
        </div>
      </Panel>

      <Panel title="Historique des cotisations et distributions">
        {history.length === 0 ? <EmptyState icon={History} title="Aucune opération enregistrée" text="Les cotisations et distributions apparaîtront ici dès qu'un administrateur les enregistre." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2">Type</th><th>Groupe</th><th>Date</th><th>Montant</th><th>Statut</th></tr></thead>
              <tbody>{history.map((h) => (
                <tr key={h.id} className="border-b border-border/60">
                  <td className="py-2.5">{h.kind} <DemoTag /></td><td>{h.group}</td><td>{fmtDate(h.date)}</td>
                  <td className={h.kind === "Distribution" ? "font-semibold text-success" : "font-semibold"}>{h.kind === "Distribution" ? "+" : "−"}{fcfa(h.amount)}</td>
                  <td><StatusBadge status={h.status} label={h.label} /></td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
