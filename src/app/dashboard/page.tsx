import { createServerClient } from "@/lib/supabase/server";
import { listPublishedCompanies } from "@/lib/actions/companies";
import { CompanyCard } from "@/components/companies/company-card";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { companies } = await listPublishedCompanies();

  const myCompanies = companies.filter(
    (c: any) => c.founder_id === user?.id
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-dark-text">Dashboard</h1>
        <p className="text-brand-muted-text">
          Manage your Company Passports and see how believers discover you.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <CardStat title="Company Passports" value={myCompanies.length} />
        <CardStat title="Published" value={myCompanies.filter((c: any) => c.published).length} />
        <CardStat title="Drafts" value={myCompanies.filter((c: any) => !c.published).length} />
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
        {myCompanies.length > 0 ? (
          myCompanies.map((company: any) => (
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
          ))
        ) : (
          <div className="col-span-full border-dashed border-2 border-border rounded-lg p-12 text-center text-brand-muted-text">
            You haven’t created a Company Passport yet.
            <br />
            <Link
              href="/dashboard/create"
              className="text-brand-forest font-medium hover:underline"
            >
              Create your first passport
            </Link>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-6">
        <h2 className="text-sm font-semibold text-brand-dark-text mb-4 uppercase tracking-wider">
          All public companies
        </h2>
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {companies
            .filter((c: any) => c.founder_id !== user?.id)
            .slice(0, 8)
            .map((company: any) => (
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
      </div>
    </div>
  );
}

function CardStat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-lg border border-border p-5">
      <p className="text-sm font-semibold text-brand-dark-text">{value}</p>
      <p className="text-xs text-brand-muted-text">{title}</p>
    </div>
  );
}
