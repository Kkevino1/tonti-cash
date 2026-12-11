import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { getAdminAccess } from "@/lib/admin-requests.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    if (!await getAdminAccess()) throw redirect({ to: "/tableau-de-bord" });
  },
  component: AdminLayout,
});

const tabs = [
  { to: "/admin", label: "Adhésions", exact: true },
  { to: "/admin/groupes", label: "Groupes" },
  { to: "/admin/paiements", label: "Paiements" },
  { to: "/admin/utilisateurs", label: "Utilisateurs" },
  { to: "/admin/audit", label: "Journal d'audit" },
] as const;

function AdminLayout() {
  return (
    <div>
      <div className="-mx-4 mb-6 overflow-x-auto px-4">
        <div className="flex w-max gap-1 rounded-xl bg-muted p-1">
          {tabs.map((t) => (
            <Link key={t.to} to={t.to} activeOptions={{ exact: "exact" in t }}
              className={cn("rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground")}
              activeProps={{ className: "bg-card text-primary shadow-card" }}>
              {t.label}
            </Link>
          ))}
        </div>
      </div>
      <Outlet />
    </div>
  );
}
