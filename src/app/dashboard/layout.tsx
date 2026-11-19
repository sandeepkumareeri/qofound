import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex flex-1 bg-background">
      <aside className="hidden w-64 border-r border-border bg-brand-pale-green/40 flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="h-7 w-7 rounded bg-brand-forest flex items-center justify-center text-brand-warm-white font-bold text-[11px]">
              Q
            </div>
            <span className="font-bold text-brand-dark-text text-sm">Qofound</span>
          </Link>
          <nav className="space-y-1">
            <DashboardNavItem href="/dashboard" icon="compass" label="Dashboard" />
            <DashboardNavItem
              href="/dashboard/create"
              icon="plus"
              label="Create Company Passport"
            />
            <DashboardNavItem href="/dashboard" icon="building" label="My passports" />
            <DashboardNavItem
              href="/believer"
              icon="users"
              label="Believer network"
            />
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 px-6 py-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

function DashboardNavItem({
  href,
  icon,
  label,
}: {
  href: string;
  icon: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-brand-muted-text transition-colors hover:bg-brand-pale-green hover:text-brand-forest"
    >
      <div className="h-4 w-4 rounded flex items-center justify-center border border-current">
        <span className="[0.6em]">{icon[0].toUpperCase()}</span>
      </div>
      {label}
    </Link>
  );
}
