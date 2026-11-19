import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listFollowedCompanies } from "@/lib/actions/follows";
import { CompanyCard } from "@/components/companies/company-card";
import { SupabaseNotice } from "@/components/ui/supabase-notice";

export default async function BelieverPage() {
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

  const { companies } = await listFollowedCompanies();

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border bg-background py-8 px-6">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold text-brand-dark-text">Believer dashboard</h1>
          <p className="text-brand-muted-text mt-2">
            Follow companies and track their progress. Registering on Qofound
            does not make you an eligible investor or give access to securities
            — this is a discovery and information service, not an investment
            platform.
          </p>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-xl font-bold text-brand-dark-text mb-6">
            Companies you follow
          </h2>
          {companies.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-brand-muted-text">
                You haven&rsquo;t followed any companies yet. Browse{" "}
                <Link href="/companies" className="text-brand-forest font-medium">
                  all companies
                </Link>
                and follow the ones you believe in.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
              {companies.map((company: any) => (
                <CompanyCard
                  key={company.id}
                  company={{
                    id: company.id,
                    slug: company.slug,
                    name: company.name,
                    logo_url: company.logo_url,
                    one_line: company.one_line,
                    industry: company.industry,
                    country: company.country,
                    stage: company.stage,
                    product_status: company.product_status,
                    is_pilot: company.is_pilot,
                    published: company.published,
                    created_at: company.created_at,
                  }}
                  latestMilestone={null}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
