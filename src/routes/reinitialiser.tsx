import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/tc/Logo";

export const Route = createFileRoute("/reinitialiser")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe | TONTI CASH" },
      { name: "description", content: "Définissez un nouveau mot de passe pour votre compte TONTI CASH." },
      { property: "og:title", content: "Réinitialiser le mot de passe — TONTI CASH" },
      { property: "og:description", content: "Choisissez un nouveau mot de passe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("8 caractères minimum.");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) return setErr("Lien invalide ou expiré. Recommencez la procédure.");
    toast.success("Mot de passe mis à jour");
    navigate({ to: "/tableau-de-bord" });
  }
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <Logo />
        <h1 className="text-2xl font-bold">Nouveau mot de passe</h1>
        <div className="space-y-1.5"><Label htmlFor="pw">Mot de passe</Label><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button className="w-full" type="submit">Enregistrer</Button>
      </form>
    </div>
  );
}
