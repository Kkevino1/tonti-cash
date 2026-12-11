import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PublicShell } from "@/components/tc/PublicShell";
import { ConfigNotice, Prose } from "@/components/tc/Prose";
import { notConfigured, siteConfig } from "@/config/site";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: "Politique de confidentialité | TONTI CASH" },
      { name: "description", content: "Comment TONTI CASH collecte, utilise et protège vos données personnelles." },
      { property: "og:title", content: "Politique de confidentialité — TONTI CASH" },
      { property: "og:description", content: "Données collectées, finalités, droits des utilisateurs." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <PublicShell>
      <PageHero title="Politique de confidentialité" />
      <Prose>
        <ConfigNotice />
        <h2>Données collectées</h2>
        <ul><li>Identité : nom complet, ville (facultative), adresse e-mail.</li><li>Activité : groupes rejoints, demandes d'adhésion, cotisations et distributions enregistrées.</li></ul>
        <p>Les mots de passe ne sont jamais stockés en clair : ils sont gérés par le service d'authentification sous forme chiffrée (hachage). TONTI CASH ne demande jamais de clé privée ni de phrase de récupération.</p>
        <h2>Finalités</h2>
        <p>Gestion des comptes, fonctionnement des groupes, traçabilité des opérations, sécurité et audit.</p>
        <h2>Qui voit vos données ?</h2>
        <ul><li>Vous : toutes vos données.</li><li>Les membres de vos groupes : votre nom, votre position et vos cotisations dans ce groupe.</li><li>Les administrateurs : les données nécessaires à la gestion de la plateforme.</li></ul>
        <h2>Vos droits</h2>
        <p>Accès, rectification, suppression et opposition. Contact données personnelles : {siteConfig.dataProtectionContact || notConfigured}. En Côte d'Ivoire, le traitement doit être conforme à la loi n° 2013-450 et déclaré auprès de l'ARTCI.</p>
      </Prose>
    </PublicShell>
  ),
});
