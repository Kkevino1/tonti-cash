import type { ReactNode } from "react";
import { CalendarDays, Repeat, Users } from "lucide-react";
import type { Group } from "@/lib/db";
import { fcfa, fmtDate, groupStatusLabel } from "@/lib/tontine";
import { DemoTag, StatusBadge } from "./ui-bits";

export function GroupCard({ g, footer, memberCount }: { g: Group; footer?: ReactNode; memberCount?: number }) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition hover:shadow-lift">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug">{g.name.replace("[DÉMO] ", "")}</h3>
        {g.is_demo && <DemoTag />}
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.description}</p>
      <p className="mt-4 font-display text-2xl font-bold text-primary">{fcfa(g.contribution_amount)}</p>
      <p className="text-xs text-muted-foreground">par membre, {g.frequency === "mensuelle" ? "chaque mois" : "chaque semaine"}</p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><Users className="size-3.5" />{memberCount !== undefined ? `${memberCount}/` : ""}{g.max_members} membres</span>
        <span className="flex items-center gap-1"><Repeat className="size-3.5" />{g.max_members} tours</span>
        <span className="flex items-center gap-1"><CalendarDays className="size-3.5" />{fmtDate(g.start_date)}</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
        <StatusBadge status={g.status} label={groupStatusLabel[g.status] ?? g.status} />
        {footer}
      </div>
    </div>
  );
}
