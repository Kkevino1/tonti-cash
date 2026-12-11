import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type { Group } from "@/lib/db";

export type GroupInput = Pick<Group, "name" | "description" | "contribution_amount" | "frequency" | "max_members" | "start_date" | "status" | "rules" | "late_policy" | "is_demo">;

export function GroupForm({ initial, onSubmit, pending }: { initial?: Partial<GroupInput>; onSubmit: (v: GroupInput) => void; pending?: boolean }) {
  const [v, setV] = useState<GroupInput>({
    name: "", description: "", contribution_amount: 10000, frequency: "mensuelle", max_members: 10,
    start_date: new Date().toISOString().slice(0, 10), status: "ouvert", rules: "", late_policy: "", is_demo: true, ...initial,
  });
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof GroupInput>(k: K, val: GroupInput[K]) => setV((p) => ({ ...p, [k]: val }));
  function submit(e: FormEvent) {
    e.preventDefault();
    if (v.name.trim().length < 3) return setErr("Nom trop court.");
    if (!Number.isInteger(v.contribution_amount) || v.contribution_amount < 500) return setErr("La cotisation doit être un entier d'au moins 500 FCFA.");
    if (v.max_members < 2 || v.max_members > 50) return setErr("Entre 2 et 50 membres.");
    if (v.rules.trim().length < 20) return setErr("Décrivez les règles (20 caractères minimum).");
    setErr(null);
    onSubmit({ ...v, name: v.name.trim(), rules: v.rules.trim() });
  }
  return (
    <form onSubmit={submit} className="grid max-h-[70vh] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
      <div className="space-y-1 sm:col-span-2"><Label>Nom</Label><Input value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={120} /></div>
      <div className="space-y-1 sm:col-span-2"><Label>Description</Label><Textarea value={v.description} onChange={(e) => set("description", e.target.value)} maxLength={500} /></div>
      <div className="space-y-1"><Label>Cotisation (FCFA)</Label><Input type="number" min={500} step={500} value={v.contribution_amount} onChange={(e) => set("contribution_amount", Number(e.target.value))} /></div>
      <div className="space-y-1"><Label>Fréquence</Label>
        <Select value={v.frequency} onValueChange={(x) => set("frequency", x)}><SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="hebdomadaire">Hebdomadaire</SelectItem><SelectItem value="mensuelle">Mensuelle</SelectItem></SelectContent></Select>
      </div>
      <div className="space-y-1"><Label>Nombre de membres (= nombre de tours)</Label><Input type="number" min={2} max={50} value={v.max_members} onChange={(e) => set("max_members", Number(e.target.value))} /></div>
      <div className="space-y-1"><Label>Date de démarrage</Label><Input type="date" value={v.start_date} onChange={(e) => set("start_date", e.target.value)} /></div>
      <div className="space-y-1"><Label>Statut</Label>
        <Select value={v.status} onValueChange={(x) => set("status", x)}><SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="ouvert">Ouvert</SelectItem><SelectItem value="en_cours">En cours</SelectItem><SelectItem value="suspendu">Suspendu</SelectItem><SelectItem value="termine">Terminé</SelectItem></SelectContent></Select>
      </div>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><Checkbox checked={v.is_demo} onCheckedChange={(x) => set("is_demo", x === true)} />Groupe de démonstration</label>
      <div className="space-y-1 sm:col-span-2"><Label>Règles complètes</Label><Textarea rows={4} value={v.rules} onChange={(e) => set("rules", e.target.value)} maxLength={3000} /></div>
      <div className="space-y-1 sm:col-span-2"><Label>Politique en cas de retard</Label><Textarea value={v.late_policy} onChange={(e) => set("late_policy", e.target.value)} maxLength={1000} /></div>
      {err && <p className="text-sm text-destructive sm:col-span-2">{err}</p>}
      <div className="sm:col-span-2"><Button type="submit" disabled={pending}>Enregistrer</Button></div>
    </form>
  );
}
