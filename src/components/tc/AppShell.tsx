import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight, Bell, Compass, LayoutDashboard, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AppShell() {
  const { user } = useSession();
  const { data: isAdmin } = useIsAdmin();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: unread = 0 } = useQuery({
    queryKey: ["notif-unread", user?.id],
    enabled: !!user,
    refetchInterval: 30000,
    queryFn: async () => {
      const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("read", false);
      return count ?? 0;
    },
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "connexion" }, replace: true });
  }

  const items = [
    { to: "/tableau-de-bord", label: "Accueil", icon: LayoutDashboard },
    { to: "/explorer", label: "Explorer", icon: Compass },
    { to: "/jumelage", label: "Jumelage", icon: ArrowLeftRight },
    { to: "/notifications", label: "Alertes", icon: Bell, badge: unread },
    { to: "/profil", label: "Profil", icon: UserRound },
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ] as const;

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {items.map((i) => (
              <Link key={i.to} to={i.to} className="relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
                activeProps={{ className: "bg-secondary text-primary" }}>
                <i.icon className="size-4" />{i.label}
                {"badge" in i && i.badge > 0 && <span className="rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground">{i.badge}</span>}
              </Link>
            ))}
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut />Déconnexion</Button>
          </nav>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={signOut} aria-label="Déconnexion"><LogOut /></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-10"><Outlet /></main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden">
        <div className={cn("grid", items.length === 6 ? "grid-cols-6" : items.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
          {items.map((i) => (
            <Link key={i.to} to={i.to} className="relative flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground"
              activeProps={{ className: "text-primary font-semibold" }}>
              <i.icon className="size-5" />{i.label}
              {"badge" in i && i.badge > 0 && <span className="absolute right-[28%] top-1 size-2 rounded-full bg-accent" />}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
