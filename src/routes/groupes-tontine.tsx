import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Calculator } from "lucide-react";
import { PageHero, PublicShell } from "@/components/tc/PublicShell";
import { Button } from "@/components/ui/button";
import { fcfa } from "@/lib/tontine";

export const Route = createFileRoute("/groupes-tontine")({
  head: () => ({
    meta: [
      { title: "Groupes de tontine — Fonctionnement | TONTI CASH" },
      { name: "description", content: "Comprendre un groupe de tontine TONTI CASH : cotisation, fréquence, ordre des bénéficiaires et exemples chiffrés en FCFA." },
      { property: "og:title", content: "Comment fonctionnent les groupes TONTI CASH" },
      { property: "og:description", content: "Règles explicites, calendrier connu, distributions limitées aux cotisations reçues." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GroupsInfo,
});

const rows = [1, 2, 3, 4, 5].map((n) => ({ n, name: `Membre ${String.fromCharCode(64 + n)}` }));

function GroupsInfo() {
  return (
    <PublicShell>
      <PageHero title="Les groupes de tontine" subtitle="Un groupe réunit des membres qui cotisent un même montant à une fréquence fixe. À chaque tour, un membre — selon un ordre établi à l'avance — reçoit les cotisations du tour." />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-14">
        <div className="flex gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-5">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-gold-foreground" />
          <p className="text-sm text-gold-foreground">
            <strong>Important :</strong> les fonds disponibles et les distributions dépendent uniquement des cotisations effectivement reçues et des règles du groupe. TONTI CASH ne garantit aucun montant et ne promet aucun rendement.
          </p>
        </div>

        <section className="grid gap-6 md:grid-cols-3">
          {[
            ["Les règles d'un groupe", "Montant de cotisation, fréquence (hebdomadaire ou mensuelle), nombre de membres, date de démarrage, politique en cas de retard."],
            ["L'ordre des bénéficiaires", "Chaque membre reçoit une position. Le membre en position 1 reçoit au tour 1, etc. L'ordre est consultable par tous les membres."],
            ["La durée", "Un groupe dure autant de tours qu'il a de membres : chacun reçoit une fois et cotise à chaque tour."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold">{t}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
          <div className="flex items-center gap-2"><Calculator className="size-5 text-accent" /><h2 className="text-xl font-semibold">Exemple illustratif : 5 membres, 20 000 FCFA par mois</h2></div>
          <p className="mt-2 text-sm text-muted-foreground">Chiffres fictifs à but pédagogique.</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2">Tour</th><th>Bénéficiaire</th><th>Attendu</th><th>Scénario : 1 retard au tour 3</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.n} className="border-b border-border/60">
                    <td className="py-2.5 font-medium">Mois {r.n}</td><td>{r.name}</td><td>{fcfa(100000)}</td>
                    <td className={r.n === 3 ? "font-semibold text-destructive" : ""}>{r.n === 3 ? `${fcfa(80000)} reçus` : fcfa(100000)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Au tour 3, un membre n'a pas cotisé : le bénéficiaire reçoit seulement les 80 000 FCFA effectivement versés. Sur la durée totale, chaque membre verse 100 000 FCFA et reçoit au plus 100 000 FCFA : il n'y a pas de gain, c'est un outil d'épargne et d'entraide.
          </p>
        </section>

        <div className="text-center">
          <Button size="lg" asChild><Link to="/auth" search={{ mode: "inscription" }}>Explorer les groupes de démonstration</Link></Button>
        </div>
      </div>
    </PublicShell>
  );
}
