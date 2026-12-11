import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PublicShell } from "@/components/tc/PublicShell";
import { Prose } from "@/components/tc/Prose";

export const Route = createFileRoute("/risques")({
  head: () => ({
    meta: [
      { title: "Avertissement de risque | TONTI CASH" },
      { name: "description", content: "Les risques d'une tontine à connaître avant d'adhérer à un groupe TONTI CASH." },
      { property: "og:title", content: "Avertissement de risque — TONTI CASH" },
      { property: "og:description", content: "Défaut de cotisation, absence de garantie, absence de rendement." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <PublicShell>
      <PageHero title="Avertissement de risque" subtitle="À lire attentivement avant de rejoindre un groupe." />
      <Prose>
        <h2>Risque de défaut de cotisation</h2>
        <p>Si un ou plusieurs membres ne versent pas leur cotisation, le bénéficiaire du tour reçoit moins que le montant attendu. Les membres qui reçoivent tôt dans l'ordre dépendent moins de ce risque que ceux qui reçoivent tard.</p>
        <h2>Aucune garantie, aucun rendement</h2>
        <p>Une tontine n'est pas un placement. Elle ne génère aucun intérêt. Vous ne recevez au mieux que la somme des cotisations du tour qui vous est attribué.</p>
        <h2>Méfiez-vous des offres trop belles</h2>
        <ul><li>Promesse de gains fixes ou de « doublement » : signal d'alerte.</li><li>Paiements financés par l'arrivée de nouveaux membres : système pyramidal, interdit.</li><li>Demande de mot de passe, de code Mobile Money ou de phrase de récupération : ne jamais communiquer.</li></ul>
        <h2>Version démo</h2>
        <p>Aucun paiement réel n'est effectué dans cette version. N'envoyez aucune somme d'argent sur la base des informations affichées.</p>
      </Prose>
    </PublicShell>
  ),
});
