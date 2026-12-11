import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-secondary p-3 text-primary"><Icon className="size-6" /></div>
      <p className="font-display font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const tones: Record<string, string> = {
  success: "bg-success/15 text-success",
  warning: "bg-warning/20 text-gold-foreground",
  danger: "bg-destructive/12 text-destructive",
  info: "bg-accent/15 text-primary",
  neutral: "bg-muted text-muted-foreground",
  gold: "bg-gold/25 text-gold-foreground",
};
const statusTone: Record<string, string> = {
  confirme: "success", effectuee: "success", acceptee: "success", en_cours: "info", ouvert: "success",
  en_attente: "warning", prevue: "info", simule: "gold",
  rejete: "danger", refusee: "danger", annulee: "danger", suspendu: "danger", termine: "neutral",
};
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[statusTone[status] ?? "neutral"])}>
      {label}
    </span>
  );
}
export function DemoTag() {
  return <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold-foreground">Démo</span>;
}

export function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4 text-accent" />{label}</div>
      <p className="mt-2 font-display text-xl font-bold md:text-2xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-4 shadow-card md:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Action sensible : toujours confirmée avant exécution (et journalisée côté base). */
export function ConfirmAction({ trigger, title, description, confirmLabel = "Confirmer", onConfirm, destructive }: {
  trigger: ReactNode; title: string; description: string; confirmLabel?: string; onConfirm: () => void | Promise<void>; destructive?: boolean;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description} Cette action sera enregistrée dans le journal d'audit.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction onClick={() => onConfirm()} className={destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : undefined}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingBlock() {
  return <div className="h-32 animate-pulse rounded-2xl bg-muted" />;
}
