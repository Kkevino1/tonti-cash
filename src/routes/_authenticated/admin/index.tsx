import { createFileRoute } from "@tanstack/react-router";
import { AdminRequests } from "@/components/tc/AdminRequests";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Administration des adhésions | TONTI CASH" }, { name: "description", content: "Demandes d’adhésion réservées aux administrateurs autorisés de TONTI CASH." }] }),
  component: AdminRequests,
});
