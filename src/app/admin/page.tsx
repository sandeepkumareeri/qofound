import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SupabaseNotice } from "@/components/ui/supabase-notice";

export default async function AdminPage() {
  const supabase = await createServerClient();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  if (!configured) return <SupabaseNotice />;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: companies } = await supabase
    .from("companies")
    .select("id, slug, name, stage, published, is_pilot, created_at")
    .order("created_at", { ascending: false });

  const { data: auditLog } = await supabase
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(25);

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border bg-background py-8 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-brand-dark-text">
                Admin dashboard
              </h1>
              <p className="text-brand-muted-text mt-1">
                Moderate company submissions and review evidence labels.
              </p>
            </div>
            <Link
              href="/companies"
              className="text-sm text-brand-forest underline underline-offset-4 hover:text-brand-secondary"
            >
              Back to companies
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-8 space-y-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-xl font-bold text-brand-dark-text">Company submissions</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead className="text-center">Published</TableHead>
                <TableHead className="text-center">Pilot</TableHead>
                <TableHead className="text-right">Created</TableHead>
                <TableHead className="text-right">Passport</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(companies ?? []).map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium text-brand-dark-text">
                    {company.name}
                  </TableCell>
                  <TableCell className="text-brand-muted-text text-sm">
                    {company.stage}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <Badge variant={company.published ? "default" : "secondary"}>
                      {company.published ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <Badge variant="outline" className="text-[10px] border-brand-forest/50 bg-brand-pale-green text-brand-forest">
                      {company.is_pilot ? "Pilot" : "—"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-brand-muted-text text-sm">
                    {new Date(company.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/companies/${company.slug}`}
                      className="text-sm text-brand-forest underline underline-offset-4 hover:text-brand-secondary"
                    >
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mx-auto max-w-5xl">
          <h2 className="text-xl font-bold text-brand-dark-text mb-4">
            Recent audit log
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(auditLog ?? []).map((entry: any) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-brand-muted-text text-sm">
                    {entry.actor?.full_name ?? entry.actor?.email ?? "(system)"}
                  </TableCell>
                  <TableCell className="text-brand-dark-text text-sm font-medium">
                    {entry.action}
                  </TableCell>
                  <TableCell className="text-brand-muted-text text-sm">
                    {entry.target_type} {entry.target_id}
                  </TableCell>
                  <TableCell className="text-right text-brand-muted-text text-sm">
                    {new Date(entry.created_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
