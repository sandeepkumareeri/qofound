import { createServerClient } from "@/lib/supabase/server";
import { listPublishedCompanies } from "@/lib/actions/companies";
import { CompanyCard } from "@/components/companies/company-card";
import { SupabaseNotice } from "@/components/ui/supabase-notice";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  INDUSTRIES,
  COUNTRIES,
  STAGES,
  PRODUCT_STATUSES,
} from "@/lib/validations";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{
    industry?: string;
    country?: string;
    stage?: string;
    product_status?: string;
    q?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = createServerClient();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!configured) {
    return <SupabaseNotice />;
  }

  const { companies, error } = await listPublishedCompanies({
    industry: params.industry,
    country: params.country,
    stage: params.stage,
    productStatus: params.product_status,
    search: params.q,
  });

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-brand-dark-text mb-2">
          Something went wrong
        </h2>
        <p className="text-brand-muted-text">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border bg-background py-8 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-brand-dark-text">
                Discover companies
              </h1>
              <p className="text-brand-muted-text mt-2">
                Public Company Passports — early-stage companies that have not
                yet received external equity investment.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/create"
                className="flex items-center gap-2 text-brand-dark-text font-semibold hover:text-brand-forest"
              >
                Create Company Passport
              </Link>
            </div>
          </div>

          <form className="mt-8 flex flex-col sm:flex-row gap-4" method="get">
            <label className="text-xs font-semibold text-brand-muted-text uppercase tracking-wider">
              Filter
            </label>
            <select
              name="industry"
              defaultValue={params.industry || ""}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm text-brand-muted-text focus:outline-none focus:ring-2 focus:ring-brand-forest"
            >
              <option value="">All industries</option>
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
            <select
              name="country"
              defaultValue={params.country || ""}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm text-brand-muted-text focus:outline-none focus:ring-2 focus:ring-brand-forest"
            >
              <option value="">All countries</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              name="stage"
              defaultValue={params.stage || ""}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm text-brand-muted-text focus:outline-none focus:ring-2 focus:ring-brand-forest"
            >
              <option value="">All stages</option>
              {STAGES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <select
              name="product_status"
              defaultValue={params.product_status || ""}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm text-brand-muted-text focus:outline-none focus:ring-2 focus:ring-brand-forest"
            >
              <option value="">All product statuses</option>
              {PRODUCT_STATUSES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              name="q"
              defaultValue={params.q || ""}
              placeholder="Search companies…"
              className="flex-1 border border-input bg-background rounded-lg px-3 py-2 text-sm text-brand-muted-text focus:outline-none focus:ring-2 focus:ring-brand-forest"
            />
            <button
              className="rounded-lg bg-brand-forest px-4 py-2 text-sm text-brand-warm-white hover:bg-brand-secondary"
            >
              Apply
            </button>
          </form>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="mx-auto max-w-7xl">
          {companies.length === 0 ? (
            <div className="text-center py-20">
              <h2 className="text-xl font-bold text-brand-dark-text mb-3">
                No companies match your filters
              </h2>
              <p className="text-brand-muted-text">
                Be the first to add a Company Passport, or broaden your filters.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
              {companies.map((company) => {
                const latest =
                  company.latestMilestone &&
                  typeof company.latestMilestone === "object" && "title" in company.latestMilestone
                    ? (company.latestMilestone as { title: string; date: string | null })
                    : null;
                return (
                  <CompanyCard
                    key={company.id}
                    company={company}
                    latestMilestone={latest}
                  />
                );
              })}
            </div>
          )}
          <div className="mt-8 text-xs text-brand-muted-text text-center">
            Data shown is founder-submitted and labelled accordingly. Company
            Passports are self-declared — Qofound does not verify claims unless
            marked &apos;Independently verified&apos;.
          </div>
        </div>
      </section>
    </div>
  );
}
