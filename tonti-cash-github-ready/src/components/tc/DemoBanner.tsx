import { FlaskConical } from "lucide-react";

export function DemoBanner() {
  return (
    <div role="status" className="bg-gold-gradient px-4 py-1.5 text-center text-xs font-semibold text-gold-foreground sm:text-sm">
      <FlaskConical className="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />
      Version démo — aucun paiement réel n'est effectué
    </div>
  );
}
