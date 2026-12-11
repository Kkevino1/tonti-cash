import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-auth";

const nav = [
  { to: "/", label: "Accueil" },
  { to: "/groupes-tontine", label: "Groupes de tontine" },
  { to: "/risques", label: "Risques" },
  { to: "/contact", label: "Contact" },
] as const;

export function PublicShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { session } = useSession();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-sm font-medium text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {session ? (
              <Button asChild><Link to="/tableau-de-bord">Mon espace</Link></Button>
            ) : (
              <>
                <Button variant="ghost" asChild><Link to="/auth" search={{ mode: "connexion" }}>Connexion</Link></Button>
                <Button asChild><Link to="/auth" search={{ mode: "inscription" }}>Créer un compte</Link></Button>
              </>
            )}
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div className="border-t border-border bg-background px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {nav.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="font-medium">{n.label}</Link>
              ))}
              {session ? (
                <Button asChild><Link to="/tableau-de-bord">Mon espace</Link></Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" asChild><Link to="/auth" search={{ mode: "connexion" }}>Connexion</Link></Button>
                  <Button asChild><Link to="/auth" search={{ mode: "inscription" }}>S'inscrire</Link></Button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo light />
            <p className="mt-3 max-w-sm text-sm text-primary-foreground/75">
              Outil de gestion de groupes d'épargne communautaire. Aucun rendement n'est promis : les distributions dépendent uniquement des cotisations reçues et des règles de chaque groupe.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold">Plateforme</span>
            <Link to="/groupes-tontine" className="text-primary-foreground/75 hover:text-primary-foreground">Fonctionnement des groupes</Link>
            <Link to="/auth" search={{ mode: "inscription" }} className="text-primary-foreground/75 hover:text-primary-foreground">Créer un compte</Link>
            <Link to="/contact" className="text-primary-foreground/75 hover:text-primary-foreground">Contact</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold">Informations légales</span>
            <Link to="/conditions" className="text-primary-foreground/75 hover:text-primary-foreground">Conditions d'utilisation</Link>
            <Link to="/confidentialite" className="text-primary-foreground/75 hover:text-primary-foreground">Politique de confidentialité</Link>
            <Link to="/risques" className="text-primary-foreground/75 hover:text-primary-foreground">Avertissement de risque</Link>
          </div>
        </div>
        <div className="border-t border-primary-foreground/15 py-4 text-center text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} TONTI CASH — Version de démonstration, aucun paiement réel.
        </div>
      </footer>
    </div>
  );
}

export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="bg-hero pattern-dots text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-primary-foreground/80 md:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}
