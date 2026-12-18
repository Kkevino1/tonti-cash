import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeftRight, Bot, Handshake, ShieldAlert, Wallet } from "lucide-react";
import { PageTitle } from "@/components/tc/ui-bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/jumelage")({
  head: () => ({ meta: [{ title: "Jumelage | TONTI CASH" }, { name: "description", content: "Espace de préparation du jumelage communautaire TONTI CASH." }] }),
  component: JumelagePage,
});

function JumelagePage() {
  const [mode, setMode] = useState<"automatique" | "manuel">("automatique");

  return (
    <div className="space-y-6">
      <PageTitle
        title="Espace Jumelage"
        subtitle="Préparez une mise en relation entre membres dans le cadre des règles de TONTI CASH."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <button type="button" onClick={() => setMode("automatique")} className="text-left">
          <Card className={cn("h-full transition-colors", mode === "automatique" && "border-primary ring-1 ring-primary")}>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot className="size-5" /></div>
              <CardTitle>Jumelage automatique</CardTitle>
              <CardDescription>Le système proposera des partenaires compatibles selon les règles validées.</CardDescription>
            </CardHeader>
          </Card>
        </button>
        <button type="button" onClick={() => setMode("manuel")} className="text-left">
          <Card className={cn("h-full transition-colors", mode === "manuel" && "border-primary ring-1 ring-primary")}>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Handshake className="size-5" /></div>
              <CardTitle>Jumelage manuel</CardTitle>
              <CardDescription>Les membres et l’administration pourront organiser une mise en relation contrôlée.</CardDescription>
            </CardHeader>
          </Card>
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ArrowLeftRight className="size-5 text-primary" />Mode sélectionné : {mode === "automatique" ? "Automatique" : "Manuel"}</CardTitle>
          <CardDescription>
            {mode === "automatique"
              ? "Le futur moteur devra vérifier les montants, la disponibilité des membres et les validations avant toute progression."
              : "Le futur espace permettra de consulter les propositions, vérifier les partenaires et suivre les validations."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="mb-1 flex items-center gap-2 text-sm font-medium"><Wallet className="size-4 text-muted-foreground" />Fourchette prévue</div>
              <p className="text-lg font-semibold">5 000 à 1 000 000 FCFA</p>
              <p className="text-xs text-muted-foreground">Paramètre de référence du projet, à confirmer dans les règles définitives.</p>
            </div>
            <div className="rounded-lg border p-4">
              <div className="mb-1 flex items-center gap-2 text-sm font-medium"><ShieldAlert className="size-4 text-muted-foreground" />État du service</div>
              <p className="text-lg font-semibold">Préparation</p>
              <p className="text-xs text-muted-foreground">Aucune mise en relation réelle n’est encore exécutée depuis cette page.</p>
            </div>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
            <p className="font-semibold">Version de préparation — pas encore opérationnelle</p>
            <p className="mt-1 text-muted-foreground">Cette page rend les modes de jumelage visibles et pose leur interface. Le moteur de mise en relation, l’enregistrement des demandes, les validations et les contrôles de sécurité nécessitent encore leur intégration à la base de données. Aucun paiement ni transfert d’argent n’est effectué ici.</p>
          </div>
          <Button variant="outline" onClick={() => setMode(mode === "automatique" ? "manuel" : "automatique")}>
            Voir le mode {mode === "automatique" ? "manuel" : "automatique"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
