import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listFollowedCompanies } from "@/lib/actions/follows";
import {
  listWatchlists,
  createWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  deleteWatchlist,
} from "@/lib/actions/watchlists";
import { CompanyCard } from "@/components/companies/company-card";
import { SupabaseNotice } from "@/components/ui/supabase-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
  const { watchlists } = await listWatchlists();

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

      <section className="py-12 px-6 border-t border-border">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
            <div>
              <h2 className="text-xl font-bold text-brand-dark-text">
                Your watchlists
              </h2>
              <p className="text-brand-muted-text text-sm">
                Organise followed companies into lists.
              </p>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const name = formData.get("name") as string;
                const result = await createWatchlist(name);
                if (result.error) {
                  toast.error("Failed to create watchlist");
                  return;
                }
                toast.success("Watchlist created");
                e.currentTarget.reset();
              }}
              className="flex gap-2"
            >
              <Input
                name="name"
                placeholder="New watchlist name…"
                className="flex-1"
                required
              />
              <Button type="submit">Create</Button>
            </form>
          </div>

          {watchlists.length === 0 ? (
            <div className="text-center py-20 text-brand-muted-text">
              <p>No watchlists yet. Create one above to organise your followed companies.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {watchlists.map((wl) => (
                <Card key={wl.id} className="border-border overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-brand-dark-text">{wl.name}</CardTitle>
                      <span className="text-xs text-brand-muted-text">
                        {wl.items.length} company{wl.items.length !== 1 ? "ies" : ""}
                      </span>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete watchlist "${wl.name}"? This cannot be undone.`
                          )
                        ) {
                          void deleteWatchlist(wl.id).then(() => {
                            toast.success("Watchlist deleted");
                          });
                        }
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </CardHeader>
                  <CardContent className="pb-4">
                    {wl.items.length === 0 ? (
                      <p className="text-brand-muted-text text-sm">
                        No companies in this watchlist yet.
                      </p>
                    ) : (
                      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {wl.items.map((company: any) => (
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
                            followerCount={undefined}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex items-center justify-between pt-2">
                    <Button
                      onClick={() => {
                        const companyId = window.prompt(
                          "Enter the company ID to add to this watchlist"
                        );
                        if (companyId) {
                          void addToWatchlist(wl.id, companyId).then((r) => {
                            if (r.error) {
                              toast.error("Failed to add company");
                            } else {
                              toast.success("Company added to watchlist");
                            }
                          });
                        }
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add company by ID
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
