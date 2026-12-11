import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, Eye, FileCheck2, ListOrdered, Lock, ScrollText, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/tc/PublicShell";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import communaute from "@/assets/communaute.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TONTI CASH — La tontine digitale, claire et transparente" },
      { name: "description", content: "Rejoignez des groupes de tontine aux règles explicites : cotisations, calendrier et ordre des bénéficiaires consultables. Suivi traçable en FCFA." },
      { property: "og:title", content: "TONTI CASH — La tontine digitale transparente" },
      { property: "og:description", content: "Des groupes d'épargne communautaire aux règles claires, sans promesse de rendement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const steps = [
  { icon: ScrollText, title: "Consultez les règles", text: "Montant, fréquence, durée, calendrier et ordre des bénéficiaires sont affichés avant toute adhésion." },
  { icon: Users, title: "Rejoignez un groupe", text: "Envoyez une demande d'adhésion. Un administrateur la valide et vous attribue votre position dans l'ordre." },
  { icon: CalendarCheck, title: "Cotisez et suivez", text: "Chaque cotisation et chaque distribution est enregistrée, datée et visible par les membres du groupe." },
];
const perks = [
  { icon: Eye, title: "Transparence totale", text: "Progression des cotisations et journal d'activité visibles par tous les membres." },
  { icon: ListOrdered, title: "Ordre connu d'avance", text: "Chacun sait quand il sera bénéficiaire. Pas de surprise, pas de passe-droit." },
  { icon: FileCheck2, title: "Traçabilité", text: "Référence, date, montant et statut pour chaque opération enregistrée." },
  { icon: Lock, title: "Données protégées", text: "Vous ne voyez que vos données et celles des groupes auxquels vous appartenez." },
];
const faq = [
  { q: "TONTI CASH promet-il un rendement ?", a: "Non. TONTI CASH n'est pas un placement. Le montant reçu par un bénéficiaire correspond uniquement aux cotisations effectivement versées par les membres pour le cycle concerné, selon les règles du groupe." },
  { q: "Dois-je recruter d'autres personnes ?", a: "Non. Aucun paiement ne dépend du recrutement de nouveaux membres. Il n'y a ni parrainage rémunéré, ni commission sur les adhésions." },
  { q: "Que se passe-t-il si un membre ne cotise pas ?", a: "Le retard est visible dans le groupe. La distribution du cycle porte seulement sur les sommes reçues : le bénéficiaire peut donc recevoir moins que le montant attendu. C'est un risque à connaître avant d'adhérer." },
  { q: "Puis-je payer en ligne aujourd'hui ?", a: "Pas encore. Cette version est une démonstration : aucun paiement réel n'est effectué. Les cotisations sont enregistrées avec un statut simulé. Un prestataire Mobile Money autorisé pourra être connecté après vérification réglementaire." },
  { q: "Qui gère les groupes ?", a: "Des administrateurs identifiés valident les adhésions et enregistrent les opérations. Toutes leurs actions sensibles sont confirmées et inscrites dans un journal d'audit." },
];

function Home() {
  return (
    <PublicShell>
      <section className="bg-hero pattern-dots text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-3 py-1 text-xs font-medium">
              <ShieldCheck className="size-3.5 text-gold" /> Épargne communautaire, règles explicites
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] md:text-6xl">
              La tontine, <span className="text-gold">en toute clarté.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-primary-foreground/80">
              Organisez et suivez vos groupes d'épargne : qui cotise, combien, quand, et qui reçoit à chaque tour. Tout est écrit, daté et consultable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="hero" size="lg" asChild>
                <Link to="/auth" search={{ mode: "inscription" }}>Créer mon compte <ArrowRight /></Link>
              </Button>
              <Button variant="outline-light" size="lg" asChild>
                <Link to="/groupes-tontine">Comment ça marche</Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-primary-foreground/60">Aucun rendement promis. Les distributions dépendent des cotisations reçues.</p>
          </div>
          <div className="relative">
            <img src={communaute} alt="Membres d'un groupe de tontine réunis autour d'une table" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift" width={1280} height={960} />
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl bg-card p-4 text-card-foreground shadow-lift md:left-auto md:right-6 md:w-72">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Exemple illustratif</p>
              <p className="mt-1 font-display font-bold">10 membres × 25 000 FCFA</p>
              <p className="text-sm text-muted-foreground">= jusqu'à 250 000 FCFA par tour, si toutes les cotisations sont reçues.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Comment ça marche</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">Trois étapes, des règles écrites à l'avance.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="relative rounded-2xl border border-border bg-card p-6 shadow-card">
              <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-secondary">{i + 1}</span>
              <div className="mb-4 inline-flex rounded-xl bg-primary p-3 text-primary-foreground"><s.icon className="size-5" /></div>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold md:text-4xl">Pensé pour la confiance</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {perks.map((p) => (
              <div key={p.title} className="rounded-2xl bg-card p-5 shadow-card">
                <p.icon className="size-6 text-accent" />
                <h3 className="mt-3 font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-8 rounded-3xl bg-primary p-8 text-primary-foreground md:grid-cols-2 md:p-12">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Sécurité et transparence</h2>
            <p className="mt-3 text-primary-foreground/80">Ce que TONTI CASH ne fera jamais :</p>
          </div>
          <ul className="space-y-3 text-sm">
            {["Promettre un gain ou un rendement fixe", "Financer des paiements par le recrutement de nouveaux membres", "Vous demander un mot de passe, une clé privée ou une phrase de récupération", "Masquer l'ordre des bénéficiaires ou l'historique des opérations"].map((t) => (
              <li key={t} className="flex gap-3"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        <h2 className="text-center text-3xl font-bold">Questions fréquentes</h2>
        <Accordion type="single" collapsible className="mt-8">
          {faq.map((f, i) => (
            <AccordionItem key={i} value={String(i)}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-12 rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <h3 className="text-xl font-bold">Prêt à découvrir la démo ?</h3>
          <p className="mt-2 text-sm text-muted-foreground">Créez un compte, explorez les groupes de démonstration et consultez leurs règles.</p>
          <Button className="mt-5" size="lg" asChild><Link to="/auth" search={{ mode: "inscription" }}>Commencer</Link></Button>
        </div>
      </section>
    </PublicShell>
  );
}
