import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PublicShell } from "@/components/tc/PublicShell";
import { ConfigNotice, Prose } from "@/components/tc/Prose";
import { notConfigured, siteConfig } from "@/config/site";

export const Route = createFileRoute("/conditions")({
  head: () => ({
    meta: [
      { title: "Conditions d'utilisation | TONTI CASH" },
      { name: "description", content: "Conditions d'utilisation de la plateforme de démonstration TONTI CASH." },
      { property: "og:title", content: "Conditions d'utilisation — TONTI CASH" },
      { property: "og:description", content: "Règles d'utilisation de la plateforme TONTI CASH." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <PublicShell>
      <PageHero title="Conditions d'utilisation" />
      <Prose>
        <ConfigNotice />
        <h2>1. Objet</h2>
        <p>TONTI CASH est un outil de gestion de groupes d'épargne communautaire (tontines). Il permet d'enregistrer les règles d'un groupe, ses membres, ses cotisations et ses distributions. Exploitant : {siteConfig.legalEntity || notConfigured}.</p>
        <h2>2. Version de démonstration</h2>
        <p>Dans cette version, aucun paiement réel n'est effectué. Les statuts de paiement sont simulés. Aucune somme d'argent n'est collectée, détenue ou transférée par la plateforme.</p>
        <h2>3. Absence de rendement</h2>
        <p>TONTI CASH n'est ni un produit d'investissement, ni un produit d'épargne rémunérée. Aucun rendement, gain ou intérêt n'est promis. Aucune rémunération n'est liée au recrutement de nouveaux membres.</p>
        <h2>4. Engagements du membre</h2>
        <ul><li>Fournir des informations exactes.</li><li>Lire et accepter les règles d'un groupe avant d'y adhérer.</li><li>Respecter le calendrier de cotisation du groupe.</li><li>Ne jamais partager son mot de passe.</li></ul>
        <h2>5. Rôle des administrateurs</h2>
        <p>Les administrateurs valident les adhésions, enregistrent les opérations et peuvent suspendre un groupe. Leurs actions sensibles sont confirmées et journalisées.</p>
        <h2>6. Responsabilité</h2>
        <p>Les distributions dépendent des cotisations effectivement reçues. La plateforme ne garantit pas le paiement des cotisations par les autres membres.</p>
        <h2>7. Droit applicable</h2>
        <p>À compléter avec un conseil juridique ({siteConfig.country}).</p>
      </Prose>
    </PublicShell>
  ),
});
