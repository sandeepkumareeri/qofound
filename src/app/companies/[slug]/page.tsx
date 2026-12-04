import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Circle, ExternalLink, FileText } from "lucide-react";
import { getCompanyBySlug, getCurrentUser } from "@/lib/actions/companies";
import { isFollowing } from "@/lib/actions/follows";
import { aiLabelText } from "@/lib/ai-helpers";
import { SupabaseNotice } from "@/components/ui/supabase-notice";
import { FollowButton } from "@/components/companies/follow-button";
import { LogoMark } from "@/components/logo";
import { CircleCard } from "@/components/circles/circle-card";
import { PRODUCT_STATUSES } from "@/lib/validations";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { company } = await getCompanyBySlug(slug);
  if (!company) return { title: "Company not found" };
  const description =
    company.one_line ?? `${company.name} — a Company Passport on Qofound.`;
  return {
    title: company.name,
    description,
    openGraph: { title: `${company.name} · Company Passport`, description },
    twitter: { title: `${company.name} · Company Passport`, description },
  };
}

const LABEL_STYLES: Record<string, string> = {
  founder_submitted: "border-line bg-paper-2 text-ink-soft",
  reviewed: "border-brand-secondary/30 bg-brand-pale-green text-brand-forest",
  independently_verified: "border-brand-forest bg-brand-forest text-paper",
};

export default async function CompanyPassportPage({ params }: Params) {
  const { slug } = await params;
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  if (!configured) return <SupabaseNotice />;

  const { company, error } = await getCompanyBySlug(slug);
  if (error || !company) notFound();

  const [{ following }, { user }] = await Promise.all([isFollowing(company.id), getCurrentUser()]);

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const c = company as any;
  const milestones: any[] = c.milestones ?? [];
  const evidence: any[] = c.evidence ?? [];
  const updates: any[] = (c.company_updates ?? [])
    .filter((u: any) => u.published_at)
    .sort((a: any, b: any) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  const roadmap: string[] = Array.isArray(c.roadmap) ? c.roadmap.map(String) : [];
  // team is founder-entered JSON: [{ name, role?, bio?, link? }]. Keep only well-formed
  // entries, and only http(s) links so a bad value can't become a javascript: URL.
  type TeamMember = { name: string; role?: string; bio?: string; link?: string };
  const team: TeamMember[] = (Array.isArray(c.team) ? c.team : [])
    .filter((t: unknown): t is TeamMember => !!t && typeof (t as TeamMember).name === "string" && (t as TeamMember).name.trim() !== "")
    .map((t: TeamMember) => ({
      name: t.name,
      role: typeof t.role === "string" ? t.role : undefined,
      bio: typeof t.bio === "string" ? t.bio : undefined,
      link: typeof t.link === "string" && /^https?:\/\//.test(t.link) ? t.link : undefined,
    }));
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const achieved = milestones.filter((m) => m.status === "achieved");
  const planned = milestones.filter((m) => m.status === "planned");

  const facts = [
    { k: "Industry", v: company.industry },
    { k: "Country", v: company.country },
    { k: "City", v: company.city },
    { k: "Stage", v: company.stage },
    {
      k: "Product",
      v: PRODUCT_STATUSES.find((p) => p.value === company.product_status)?.label ?? company.product_status,
    },
    { k: "Founded", v: company.founded_year ? String(company.founded_year) : null },
  ].filter((f) => f.v);

  const narrative = [
    { k: "Problem", v: company.problem },
    { k: "Solution", v: company.solution },
    { k: "Product", v: company.product },
    { k: "Market", v: company.market },
    { k: "Business model", v: company.business_model },
  ].filter((n) => n.v);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="paper-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pt-10 pb-14 md:px-8">
          <Link
            href="/companies"
            className="inline-flex items-center gap-1.5 text-sm text-brand-muted-text transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> All companies
          </Link>

          <div className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-brand-secondary">
                  <LogoMark className="h-4 w-4" /> Company Passport
                </span>
                {company.is_pilot && (
                  <span className="eyebrow rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1.5 text-brand-gold">
                    Qofound pilot
                  </span>
                )}
              </div>
              <div className="mt-7 flex items-center gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-pale-green font-display text-4xl text-brand-forest">
                  {company.name[0]}
                </div>
                <h1 className="display text-5xl text-ink md:text-7xl">{company.name}</h1>
              </div>
              {company.one_line && (
                <p className="mt-6 text-xl leading-relaxed text-ink-soft md:text-2xl">{company.one_line}</p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <FollowButton companyId={company.id} initialFollowing={following} signedIn={Boolean(user)} />
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  Website <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {facts.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:flex">
              {facts.map((f) => (
                <div key={f.k} className="bg-white px-5 py-4 lg:flex-1">
                  <dt className="eyebrow text-[10px] text-brand-muted-text">{f.k}</dt>
                  <dd className="mt-1.5 font-medium capitalize text-ink">{f.v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Body */}
      <section className="px-5 py-16 md:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[1fr_340px]">
          <div className="space-y-14">
            {company.description && (
              <Block title="Overview">
                <p className="text-lg leading-relaxed text-ink-soft">{company.description}</p>
              </Block>
            )}

            {narrative.length > 0 && (
              <div className="divide-y divide-line border-y border-line">
                {narrative.map((n) => (
                  <div key={n.k} className="grid gap-3 py-8 md:grid-cols-[180px_1fr]">
                    <h2 className="eyebrow pt-1 text-brand-secondary">{n.k}</h2>
                    <p className="leading-relaxed text-ink">{n.v}</p>
                  </div>
                ))}
              </div>
            )}

            <CircleCard
              companyId={company.id}
              companySlug={company.slug}
              companyName={company.name}
              viewerId={user?.id ?? null}
              isFounder={Boolean(user && company.founder_id === user.id)}
            />

            <Block title="Progress & milestones">
              {milestones.length === 0 ? (
                <Empty>No milestones yet.</Empty>
              ) : (
                <ol className="relative space-y-6 border-l border-line pl-7">
                  {[...achieved, ...planned].map((m) => (
                    <li key={m.id} className="relative">
                      <span
                        className={`absolute top-0.5 -left-[38px] flex h-5 w-5 items-center justify-center rounded-full ${
                          m.status === "achieved"
                            ? "bg-brand-forest text-paper"
                            : "border border-line-strong bg-paper text-brand-muted-text"
                        }`}
                      >
                        {m.status === "achieved" ? <Check className="h-3 w-3" /> : <Circle className="h-2 w-2" />}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-ink">{m.title}</p>
                        <span className="eyebrow text-[10px] text-brand-muted-text">
                          {m.status === "achieved" ? "Achieved" : "Planned"}
                          {m.date ? ` · ${new Date(m.date).toLocaleDateString()}` : ""}
                        </span>
                      </div>
                      {m.description && <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{m.description}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </Block>

            {updates.length > 0 && (
              <Block title="Company updates">
                <div className="space-y-4">
                  {updates.map((u, i) => (
                    <article key={`${u.title}-${i}`} className="rounded-2xl border border-line bg-white p-6">
                      <p className="eyebrow text-[10px] text-brand-muted-text">
                        {new Date(u.published_at).toLocaleDateString()}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink">{u.title}</h3>
                      {u.body && <p className="mt-2 leading-relaxed text-ink-soft">{u.body}</p>}
                    </article>
                  ))}
                </div>
              </Block>
            )}

            {roadmap.length > 0 && (
              <Block title="Roadmap">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {roadmap.map((item, i) => (
                    <li key={i} className="flex gap-3 rounded-xl border border-line bg-white p-4 text-sm text-ink">
                      <span className="font-mono text-brand-gold">{String(i + 1).padStart(2, "0")}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Block>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            {team.length > 0 && (
              <div className="rounded-2xl border border-line bg-white p-6">
                <p className="eyebrow text-brand-secondary">{team.length === 1 ? "Founder" : "Team"}</p>
                <ul className="mt-4 space-y-5">
                  {team.map((t) => (
                    <li key={t.name} className="flex gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-forest font-display text-lg text-paper">
                        {t.name[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{t.name}</p>
                        {t.role && <p className="text-sm text-ink-soft">{t.role}</p>}
                        {t.bio && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.bio}</p>}
                        {t.link && (
                          <a
                            href={t.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-forest underline-offset-4 hover:underline"
                          >
                            Profile <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="rounded-2xl border border-line bg-white p-6">
              <p className="eyebrow text-brand-secondary">Funding declaration</p>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                {company.funding_history_declaration ?? "No external equity investment has been received."}
              </p>
              {company.first_believer_round && (
                <div className="mt-5 rounded-xl border border-brand-gold/30 bg-brand-gold/5 p-4">
                  <p className="text-sm font-medium text-ink">First Believer Round intention</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    {company.first_believer_round_details ??
                      "The founder intends to make equity available to first believers on founder-defined terms, subject to applicable law."}
                  </p>
                  <p className="mt-3 text-xs italic leading-relaxed text-brand-muted-text">
                    Founder-declared and non-binding. Not an offer, reservation or promise of equity.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <p className="eyebrow text-brand-secondary">Evidence</p>
              {evidence.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">No supporting documents yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {evidence.map((e) => (
                    <li key={e.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
                      <div className="flex items-start gap-3">
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted-text" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">{e.title}</p>
                          {e.description && (
                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-soft">{e.description}</p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] ${LABEL_STYLES[e.label] ?? LABEL_STYLES.founder_submitted}`}
                            >
                              {aiLabelText(e.label)}
                            </span>
                            {e.file_url && (
                              <a
                                href={e.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-brand-forest underline-offset-4 hover:underline"
                              >
                                View <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-paper-2 p-6 text-xs leading-relaxed text-brand-muted-text">
              This passport is self-declared by its founders. Evidence is labelled{" "}
              <em>founder submitted</em>, <em>reviewed</em> or <em>independently verified</em>.
              Qofound does not offer securities or collect investment money.
            </div>

            <Link
              href="/auth/signup?role=founder"
              className="group flex items-center justify-between rounded-2xl bg-brand-forest p-6 text-paper"
            >
              <span>
                <span className="block font-medium">Building something?</span>
                <span className="mt-1 block text-sm text-paper/70">Create your own Company Passport.</span>
              </span>
              <ArrowUpRight className="h-5 w-5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="display text-3xl text-ink md:text-4xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line-strong p-6 text-sm text-ink-soft">{children}</p>;
}
