import { createFileRoute } from "@tanstack/react-router";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { PageHero, PublicShell } from "@/components/tc/PublicShell";
import { notConfigured, siteConfig } from "@/config/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | TONTI CASH" },
      { name: "description", content: "Coordonnées de l'équipe TONTI CASH." },
      { property: "og:title", content: "Contacter TONTI CASH" },
      { property: "og:description", content: "Coordonnées de l'exploitant de la plateforme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const items = [
    { icon: Building2, label: "Exploitant", value: siteConfig.legalEntity },
    { icon: Mail, label: "E-mail", value: siteConfig.email },
    { icon: Phone, label: "Téléphone", value: siteConfig.phone },
    { icon: MapPin, label: "Adresse", value: siteConfig.address },
  ];
  return (
    <PublicShell>
      <PageHero title="Contact" subtitle="Les coordonnées officielles seront publiées ici une fois configurées par l'exploitant." />
      <div className="mx-auto grid max-w-3xl gap-4 px-4 py-12 sm:grid-cols-2">
        {items.map((i) => (
          <div key={i.label} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <i.icon className="size-5 text-accent" />
            <p className="mt-2 text-sm text-muted-foreground">{i.label}</p>
            <p className={i.value ? "font-semibold" : "font-semibold text-muted-foreground italic"}>{i.value || notConfigured}</p>
          </div>
        ))}
      </div>
    </PublicShell>
  );
}
