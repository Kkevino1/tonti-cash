import { createFileRoute } from "@tanstack/react-router";
import { AdminRequests } from "@/components/tc/AdminRequests";

export const Route = createFileRoute("/_authenticated/admin/demandes")({
  head: () => ({ meta: [{ title: "Demandes d'adhésion | TONTI CASH" }, { name: "description", content: "Valider ou refuser les demandes d'adhésion." }] }),
  component: AdminRequests,
});
