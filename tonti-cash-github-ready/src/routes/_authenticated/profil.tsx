import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingBlock, PageTitle, Panel } from "@/components/tc/ui-bits";
import { errMsg } from "@/lib/db";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [{ title: "Profil et paramètres | TONTI CASH" }, { name: "description", content: "Gérez votre profil TONTI CASH." }] }),
  component: Profile,
});

function Profile() {
  const { user } = useSession();
  const { data: isAdmin } = useIsAdmin();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["profile", user?.id], enabled: !!user,
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", user!.id).single()).data,
  });
  const [name, setName] = useState(""); const [city, setCity] = useState("");
  useEffect(() => { if (data) { setName(data.full_name); setCity(data.city ?? ""); } }, [data]);
  const save = useMutation({
    mutationFn: async () => {
      if (name.trim().length < 2) throw new Error("Le nom doit contenir au moins 2 caractères.");
      const { error } = await supabase.from("profiles").update({ full_name: name.trim().slice(0, 100), city: city.trim().slice(0, 100) || null, updated_at: new Date().toISOString() }).eq("id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Profil mis à jour"); qc.invalidateQueries(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const [cur, setCur] = useState(""); const [pw, setPw] = useState("");
  const changePw = useMutation({
    mutationFn: async () => {
      if (pw.length < 8) throw new Error("8 caractères minimum.");
      const { error } = await supabase.auth.updateUser({ password: pw, current_password: cur } as { password: string });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Mot de passe modifié"); setPw(""); setCur(""); },
    onError: (e) => toast.error(errMsg(e)),
  });
  if (isLoading) return <LoadingBlock />;
  return (
    <div className="space-y-6">
      <PageTitle title="Profil et paramètres" subtitle={`${user?.email ?? ""} · ${isAdmin ? "Administrateur" : "Membre"}`} />
      <Panel title="Informations personnelles">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <div className="space-y-1.5"><Label htmlFor="n">Nom complet</Label><Input id="n" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} /></div>
          <div className="space-y-1.5"><Label htmlFor="c">Ville</Label><Input id="c" value={city} onChange={(e) => setCity(e.target.value)} maxLength={100} /></div>
          <div><Button type="submit" disabled={save.isPending}>Enregistrer</Button></div>
        </form>
      </Panel>
      <Panel title="Sécurité">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); changePw.mutate(); }}>
          <div className="space-y-1.5"><Label htmlFor="cur">Mot de passe actuel</Label><Input id="cur" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></div>
          <div className="space-y-1.5"><Label htmlFor="pw">Nouveau mot de passe</Label><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></div>
          <div><Button type="submit" variant="outline" disabled={changePw.isPending}>Changer le mot de passe</Button></div>
        </form>
        <p className="mt-4 text-xs text-muted-foreground">TONTI CASH ne vous demandera jamais votre mot de passe, un code Mobile Money ou une phrase de récupération.</p>
      </Panel>
    </div>
  );
}
