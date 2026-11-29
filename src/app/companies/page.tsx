import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { listPublishedCompanies } from "@/lib/actions/companies";
import { CompanyCard } from "@/components/companies/company-card";
import { SupabaseNotice } from "@/components/ui/supabase-notice";
import { INDUSTRIES, COUNTRIES, STAGES, PRODUCT_STATUSES } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Company directory",
  description:
    "Discover pre-funding companies documenting their journey on Qofound — evidence-labelled Company Passports from founders around the world.",
};

const selectClass =
  "rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink-soft transition hover:border-line-strong focus:border-brand-secondary focus:outline-none";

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
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  if (!configured) return <SupabaseNotice />;

  const { companies, error } = await listPublishedCompanies({
    industry: params.industry,
    country: params.country,
    stage: params.stage,
    productStatus: params.product_status,
    search: params.q,
  });

  const filtered = Boolean(
    params.industry || params.country || params.stage || params.product_status || params.q
  );

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b border-line">
        <div className="paper-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-10 md:px-8 md:pt-20">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-brand-secondary">The directory · Cohort 01</p>
              <h1 className="display mt-4 text-5xl text-ink md:text-7xl">
                Companies at <em className="text-brand-forest">the beginning.</em>
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ink-soft">
                Every company here is pre-funding and documented by its founders. Follow the ones
                you believe in.
              </p>
            </div>
            <Link href="/auth/signup?role=founder" className="btn-primary shrink-0 self-start md:self-auto">
              Add your company <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <form className="mt-12 flex flex-col gap-3 lg:flex-row lg:items-center" method="get">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-muted-text" />
              <input
                name="q"
                defaultValue={params.q || ""}
                placeholder="Search companies"
                aria-label="Search companies"
                className="w-full rounded-full border border-line bg-white py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-brand-muted-text focus:border-brand-secondary focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select name="industry" defaultValue={params.industry || ""} className={selectClass} aria-label="Industry">
                <option value="">All industries</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
              <select name="country" defaultValue={params.country || ""} className={selectClass} aria-label="Country">
                <option value="">All countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select name="stage" defaultValue={params.stage || ""} className={selectClass} aria-label="Stage">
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
                className={selectClass}
                aria-label="Product status"
              >
                <option value="">Any product status</option>
                {PRODUCT_STATUSES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-brand-forest">
                Apply
              </button>
              {filtered && (
                <Link
                  href="/companies"
                  className="rounded-full px-4 py-2.5 text-sm text-brand-muted-text underline-offset-4 hover:underline"
                >
                  Clear
                </Link>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="px-5 py-14 md:px-8">
        <div className="mx-auto max-w-7xl">
          {error ? (
            <div className="rounded-2xl border border-line bg-white p-12 text-center">
              <p className="text-lg font-medium text-ink">We couldn&rsquo;t load the directory.</p>
              <p className="mt-2 text-sm text-ink-soft">Please refresh the page in a moment.</p>
            </div>
          ) : companies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong p-14 text-center">
              <p className="display text-3xl text-ink">
                {filtered ? "No companies match those filters." : "The first passports are on their way."}
              </p>
              <p className="mx-auto mt-3 max-w-md text-ink-soft">
                {filtered
                  ? "Try broadening your search."
                  : "Be one of the first companies in Cohort 01."}
              </p>
              <Link href="/auth/signup?role=founder" className="btn-primary mt-8">
                Create a Company Passport <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-brand-muted-text">
                {companies.length} {companies.length === 1 ? "company" : "companies"}
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {companies.map((company) => {
                  const latest =
                    company.latestMilestone &&
                    typeof company.latestMilestone === "object" &&
                    "title" in company.latestMilestone
                      ? (company.latestMilestone as { title: string; date: string | null })
                      : null;
                  return <CompanyCard key={company.id} company={company} latestMilestone={latest} />;
                })}
              </div>
            </>
          )}
          <p className="mx-auto mt-14 max-w-2xl text-center text-xs leading-relaxed text-brand-muted-text">
            Company Passports are self-declared by founders and labelled accordingly. Qofound does
            not verify claims unless marked &ldquo;Independently verified&rdquo;.
          </p>
        </div>
      </section>
    </div>
  );
}
