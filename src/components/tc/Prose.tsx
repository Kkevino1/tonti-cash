import type { ReactNode } from "react";
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-[15px] leading-relaxed [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted-foreground [&_li]:text-muted-foreground">
      {children}
    </div>
  );
}
export function ConfigNotice() {
  return (
    <div className="rounded-xl border border-gold/50 bg-gold/10 p-4 text-sm text-gold-foreground">
      Document modèle de démonstration. Il doit être relu et complété par un conseil juridique avant toute mise en production.
    </div>
  );
}
