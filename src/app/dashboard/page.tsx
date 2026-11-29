import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { CompanyCard } from "@/components/companies/company-card";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // The layout already redirects signed-out users; this is a safety net.
  if (!user) return null;

  const [{ data: profile }, { data: myCompanies }, { count: followingCount }] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user.id).single(),
    // RLS lets founders read their own companies, including unpublished drafts.
    supabase
      .from("companies")
      .select("id, slug, name, logo_url, one_line, industry, country, stage, product_status, is_pilot, published, created_at")
      .eq("founder_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("follows").select("id", { count: "exact", head: true }).eq("believer_id", user.id),
  ]);

  const companies = myCompanies ?? [];
  const published = companies.filter((c) => c.published).length;
  const firstName = profile?.full_name?.split(" ")[0];
  const isFounder = profile?.role !== "believer";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-brand-secondary">
            {profile?.role === "admin" ? "Admin" : isFounder ? "Founder" : "Early believer"} · Cohort 01
          </p>
          <h1 className="display mt-3 text-5xl text-ink">
            {firstName ? `Welcome, ${firstName}.` : "Welcome."}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {profile?.role === "admin" && (
            <Link href="/admin" className="btn-secondary">
              Admin
            </Link>
          )}
          <Link href="/companies" className="btn-secondary">
            Explore companies
          </Link>
          <Link href="/dashboard/create" className="btn-primary">
            <Plus className="h-4 w-4" /> New passport
          </Link>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {[
          { k: "Passports", v: companies.length },
          { k: "Published", v: published },
          { k: "Following", v: followingCount ?? 0 },
        ].map((s) => (
          <div key={s.k} className="bg-white px-6 py-5">
            <dt className="eyebrow text-[10px] text-brand-muted-text">{s.k}</dt>
            <dd className="display mt-2 text-4xl text-ink">{s.v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Your Company Passports</h2>
        {companies.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line-strong p-12 text-center">
            <p className="display text-3xl text-ink">
              {isFounder ? "Start your Company Passport." : "Building something too?"}
            </p>
            <p className="mx-auto mt-3 max-w-md text-ink-soft">
              {isFounder
                ? "Add your company's story, progress and evidence. It stays private until you publish."
                : "Believers can create a passport for their own company at any time."}
            </p>
            <Link href="/dashboard/create" className="btn-primary mt-8">
              Create a passport <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} href={`/dashboard/${company.slug}/edit`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
