import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlertCircle, Check, Inbox, LoaderCircle, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmAction, EmptyState, PageTitle, StatusBadge } from "./ui-bits";
import { decideAdminJoinRequest, getAdminJoinRequests } from "@/lib/admin-requests.functions";
import { fmtDateTime } from "@/lib/tontine";

export function AdminRequests() {
  const fetchRequests = useServerFn(getAdminJoinRequests);
  const decideRequest = useServerFn(decideAdminJoinRequest);
  const qc = useQueryClient();
  const [notice, setNotice] = useState("");
  const requests = useQuery({ queryKey: ["admin-requests"], queryFn: () => fetchRequests(), retry: false });
  const decide = useMutation({
    mutationFn: (input: { requestId: string; accept: boolean }) => decideRequest({ data: input }),
    onMutate: () => setNotice(""),
    onSuccess: async (_result, input) => {
      setNotice(input.accept ? "Demande approuvée. Le membre a rejoint le groupe." : "Demande refusée. Le demandeur sera notifié.");
      await qc.invalidateQueries();
    },
    onError: () => { void qc.invalidateQueries({ queryKey: ["admin-requests"] }); },
  });

  return (
    <div className="space-y-4">
      <PageTitle title="Demandes d’adhésion" subtitle="Version pilote en Côte d’Ivoire · Aucun rendement garanti." action={
        <Button variant="outline" size="icon" aria-label="Actualiser les demandes" title="Actualiser les demandes" disabled={requests.isFetching || decide.isPending} onClick={() => { void requests.refetch(); }}><RefreshCw className={requests.isFetching ? "animate-spin" : ""} /></Button>
      } />
      {notice && <p role="status" className="flex items-start gap-2 rounded-lg bg-success/15 p-3 text-sm text-success"><Check className="size-5 shrink-0" />{notice}</p>}
      {decide.error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{decide.error.message}</p>}
      {requests.isPending ? <p role="status" className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin" />Chargement des demandes…</p>
        : requests.isError ? <div role="alert"><EmptyState icon={AlertCircle} title="Demandes indisponibles" text={requests.error.message} action={<Button variant="outline" onClick={() => { void requests.refetch(); }}><RefreshCw />Réessayer</Button>} /></div>
        : !requests.data.length ? <EmptyState icon={Inbox} title="Aucune demande en attente" text="Toutes les demandes ont été traitées." />
        : <ul className="grid gap-3 lg:grid-cols-2">
          {requests.data.map((r) => <li key={r.id} className="min-w-0 rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="min-w-0 break-words font-semibold">{r.group?.name || "Groupe indisponible"}</h2><StatusBadge status="en_attente" label="En attente" /></div>
            <p className="mt-3 break-words text-sm font-medium">{r.profile?.full_name || "Membre sans nom"}</p>
            <p className="mt-1 break-all text-xs text-muted-foreground">Identifiant membre : {r.user_id}</p>
            <p className="mt-1 text-xs text-muted-foreground">Reçue le {fmtDateTime(r.created_at)}</p>
            {r.message && <p className="mt-3 whitespace-pre-wrap break-words border-l-2 border-border pl-3 text-sm">{r.message}</p>}
            {!r.rules_accepted && <p className="mt-2 text-sm text-destructive">Règles non acceptées : approbation impossible.</p>}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <ConfirmAction title="Approuver cette demande ?" description={`${r.profile?.full_name || "Ce membre"} rejoindra ${r.group?.name || "ce groupe"} à la prochaine position libre.`} confirmLabel="Approuver" onConfirm={() => decide.mutate({ requestId: r.id, accept: true })} trigger={<Button className="min-h-11" disabled={decide.isPending || !r.rules_accepted}><Check />Approuver</Button>} />
              <ConfirmAction destructive title="Refuser cette demande ?" description="Le demandeur sera informé du refus. Aucune adhésion ne sera créée." confirmLabel="Refuser" onConfirm={() => decide.mutate({ requestId: r.id, accept: false })} trigger={<Button variant="outline" className="min-h-11" disabled={decide.isPending}><X />Refuser</Button>} />
            </div>
          </li>)}
        </ul>}
      {decide.isPending && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Enregistrement de la décision…</p>}
    </div>
  );
}