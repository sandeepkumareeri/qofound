import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCompanyBySlug } from "@/lib/actions/companies";
import { isFollowing, followCompany } from "@/lib/actions/follows";
import { aiLabelBadge, aiLabelText } from "@/lib/ai-helpers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Plus, Share2, ExternalLink, Check, Clock, Mail } from "lucide-react";
import { SupabaseNotice } from "@/components/ui/supabase-notice";

export default async function CompanyPassportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerClient();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!configured) {
    return <SupabaseNotice />;
  }

  const { company, error } = await getCompanyBySlug(slug);
  if (error || !company) {
    notFound();
  }

  const { following } = await isFollowing(company.id);

  const members = (company as any).company_members ?? [];
  const milestones = (company as any).milestones ?? [];
  const evidence = (company as any).evidence ?? [];
  const updates = ((company as any).company_updates ?? [])
    .filter((u: any) => u.published_at)
    .sort(
      (a: { published_at: string | null }, b: { published_at: string | null }) =>
        new Date(b.published_at ?? 0).getTime() -
        new Date(a.published_at ?? 0).getTime()
    );

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border bg-background py-8 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex flex-col gap-2 lg:w-3/5">
              <div className="flex items-center gap-2">
                {company.logo_url ? (
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={company.logo_url} alt={`${company.name} logo`} />
                    <AvatarFallback>{company.name[0]}</AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="h-10 w-10 rounded bg-brand-pale-green flex items-center justify-center text-brand-forest font-semibold text-xl">
                    {company.name[0]}
                  </div>
                )}
                {company.is_pilot && (
                  <Badge variant="outline" className="text-[10px] border-brand-forest/50 bg-brand-pale-green text-brand-forest">
                    Qofound pilot
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold text-brand-dark-text">{company.name}</h1>
              <p className="text-brand-muted-text text-sm">
                {company.industry} · {company.country} · {company.stage}
              </p>
              <p className="mt-3 text-brand-dark-text leading-relaxed">
                {company.one_line}
              </p>
            </div>
            <div className="lg:w-2/5 flex flex-col lg:flex-row lg:items-end gap-4">
              <Button
                onClick={() => {
                  followCompany(company.id).then(() => window.location.reload());
                }}
                className="w-full lg:w-auto"
              >
                {following ? "Following" : "Follow company"}
              </Button>
              <Link
                href="/dashboard/create"
                className="w-full lg:w-auto flex items-center justify-center gap-2 text-sm font-medium text-brand-dark-text border border-border rounded-lg px-4 py-2 hover:bg-accent"
              >
                <Plus className="h-4 w-4" /> Create your own Passport
              </Link>
            </div>
          </div>

          <p className="mt-6 text-brand-muted-text leading-relaxed">
            {company.description}
          </p>

          <div className="mt-8 flex gap-4 text-xs font-semibold text-brand-muted-text uppercase tracking-wider">
            {[
              { label: "Industry", value: company.industry },
              { label: "Country", value: company.country },
              { label: "City", value: company.city },
              { label: "Stage", value: company.stage },
              { label: "Product", value: company.product_status },
              { label: "Founded", value: company.founded_year ? String(company.founded_year) : null },
            ]
              .filter((item) => item.value)
              .map((item) => (
                <Badge key={item.label} variant="outline">
                  {item.label}: {item.value}
                </Badge>
              ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="mx-auto max-w-4xl">
          <PassportSection title="Team" icon={<div className="h-5 w-5"><div className="w-4 h-4 rounded-full bg-border"></div></div>}>
            {members.length > 0 ? (
              <div className="flex gap-2">
                {members.slice(0, 6).map((m: any) => (
                  <Avatar key={m.id} className="h-8 w-8 border border-background" style={{ marginLeft: -8, zIndex: 0 }}>
                    <AvatarFallback>{(m.profile as any)?.full_name?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>
                ))}
                {members.length > 6 && (
                  <Badge variant="secondary">+{members.length - 6}</Badge>
                )}
              </div>
            ) : (
              <p className="text-brand-muted-text text-sm">No team members listed.</p>
            )}
          </PassportSection>

          <PassportSection title="Problem" icon={<Clock className="h-5 w-5" />}>
            <p className="text-brand-muted-text text-sm leading-relaxed">
              {company.problem ?? "Not yet described."}
            </p>
          </PassportSection>

          <PassportSection title="Solution" icon={<div className="h-5 w-5 rounded bg-brand-forest/10 text-brand-forest flex items-center justify-center">S</div>}>
            <p className="text-brand-muted-text text-sm leading-relaxed">
              {company.solution ?? "Not yet described."}
            </p>
          </PassportSection>

          <PassportSection title="Product" icon={<div className="h-5 w-5 rounded bg-brand-gold/10 text-brand-gold flex items-center justify-center">P</div>}>
            <p className="text-brand-muted-text text-sm leading-relaxed">
              {company.product ?? "Not yet described."}
            </p>
          </PassportSection>

          <PassportSection title="Market" icon={<div className="h-5 w-5 rounded bg-brand-secondary/20 text-brand-secondary flex items-center justify-center">M</div>}>
            <p className="text-brand-muted-text text-sm leading-relaxed">
              {company.market ?? "Not yet described."}
            </p>
          </PassportSection>

          <PassportSection title="Business model" icon={<Mail className="h-5 w-5" />}>
            <p className="text-brand-muted-text text-sm leading-relaxed">
              {company.business_model ?? "Not yet described."}
            </p>
          </PassportSection>

          <FundingDeclaration company={company} />

          <MilestonesSection milestones={milestones} />

          <EvidenceSection evidence={evidence} companySlug={company.slug} companyId={company.id} />

          <UpdatesSection updates={updates} />

          <RoadmapSection roadmap={company.roadmap} />
        </div>
      </section>

      <section className="py-12 px-6 border-t border-border">
        <div className="mx-auto max-w-4xl">
          <Card className="p-6 border-brand-secondary/20 bg-brand-pale-green/50">
            <CardHeader>
              <CardTitle className="text-brand-dark-text">About this passport</CardTitle>
              <CardDescription className="text-brand-muted-text">
                Company Passports are self-declared by founders. Evidence labels:
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4 items-center text-sm">
              <span className={`flex items-center gap-1.5 ${aiLabelBadge("founder_submitted")} text-[10px]`}>
                Founder submitted
              </span>
              <span className={`flex items-center gap-1.5 ${aiLabelBadge("reviewed")} text-[10px]`}>
                Reviewed
              </span>
              <span className={`flex items-center gap-1.5 ${aiLabelBadge("independently_verified")} text-[10px]`}>
                Independently verified
              </span>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function PassportSection({
  children,
  title,
  icon,
}: {
  children: React.ReactNode;
  title: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="border-border overflow-hidden" key={title}>
      <CardHeader className="flex flex-row items-center gap-3 py-4">
        <div className="h-8 w-8 rounded flex items-center justify-center border border-border/60">
          {icon}
        </div>
        <CardTitle className="text-brand-dark-text">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pb-4">{children}</CardContent>
    </Card>
  );
}

function FundingDeclaration({ company }: { company: any }) {
  return (
    <PassportSection title="Funding history declaration" icon={<Share2 className="h-5 w-5" />}>
      <p className="text-brand-muted-text text-sm leading-relaxed">
        {company.funding_history_declaration ?? "No external equity investment has been received."}
      </p>
      {company.first_believer_round && (
        <div className="mt-4 p-4 rounded bg-brand-pale-green border border-brand-secondary/40">
          <p className="text-brand-dark-text text-sm font-medium">First Believer Round intention (founder-declared, non-binding)</p>
          <p className="text-brand-muted-text text-sm mt-1">
            {company.first_believer_round_details ?? "The founder intends to make equity available to first believers on founder-defined terms, subject to applicable law."}
          </p>
          <p className="text-xs text-brand-muted-text mt-2 italic">
            This is not a reservation, issue or promise of equity. Any future
            securities offering requires separate legal design.
          </p>
        </div>
      )}
    </PassportSection>
  );
}

function MilestonesSection({ milestones }: { milestones: any[] }) {
  const achieved = milestones.filter((m) => m.status === "achieved");
  const planned = milestones.filter((m) => m.status === "planned");
  return (
    <PassportSection title="Progress & milestones" icon={<Check className="h-5 w-5" />}>
      <div className="space-y-4">
        {achieved.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-brand-forest mb-2 uppercase tracking-wider">Achieved</h3>
            <div className="space-y-2">
              {achieved.map((m) => (
                <div key={m.id} className="flex items-start gap-3 text-sm">
                  <div className="flex h-2 w-2 items-center">
                    <Check className="h-2 w-2 text-brand-forest" />
                  </div>
                  <div>
                    <p className="text-brand-dark-text font-medium leading-none">{m.title}</p>
                    {m.description && <p className="text-brand-muted-text text-xs leading-relaxed">{m.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {planned.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-brand-muted-text mb-2 uppercase tracking-wider">Planned</h3>
            <div className="space-y-2">
              {planned.map((m) => (
                <div key={m.id} className="flex items-start gap-3 text-sm">
                  <div className="flex h-2 w-2 items-center">
                    <div className="h-2 w-2 rounded-full border border-brand-muted-text/40" />
                  </div>
                  <div>
                    <p className="text-brand-dark-text font-medium leading-none">{m.title}</p>
                    {m.description && <p className="text-brand-muted-text text-xs leading-relaxed">{m.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {milestones.length === 0 && (
          <p className="text-brand-muted-text text-sm">No milestones yet.</p>
        )}
      </div>
    </PassportSection>
  );
}

function EvidenceSection({
  evidence,
  companySlug,
  companyId,
}: {
  evidence: any[];
  companySlug: string;
  companyId: string;
}) {
  return (
    <PassportSection title="Evidence & supporting documents" icon={<ExternalLink className="h-5 w-5" />}>
      {evidence.length > 0 ? (
        <div className="space-y-3">
          {evidence.map((e) => (
            <Card key={e.id} className="border-border p-4">
              <CardHeader className="flex flex-row items-center justify-between py-2">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-brand-dark-text text-sm">{e.title}</CardTitle>
                  {e.description && (
                    <CardDescription className="text-[11px] text-brand-muted-text">{e.description}</CardDescription>
                  )}
                </div>
                <span className={`text-[10px] ${aiLabelBadge(e.label)}`}>
                  {aiLabelText(e.label)}
                </span>
              </CardHeader>
              <CardFooter className="pt-2">
                {e.file_url ? (
                  <a
                    href={e.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-forest text-xs underline"
                  >
                    View document
                  </a>
                ) : (
                  <p className="text-xs text-brand-muted-text">No file attached.</p>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-brand-muted-text text-sm">No supporting documents yet.</p>
      )}
    </PassportSection>
  );
}

function UpdatesSection({ updates }: { updates: any[] }) {
  if (updates.length === 0) return null;
  return (
    <PassportSection title="Company updates" icon={<div className="h-5 w-5 rounded bg-brand-gold/10 text-brand-gold flex items-center justify-center">U</div>}>
      <div className="space-y-4">
        {updates.map((u) => (
          <Card key={u.id} className="border-border p-4">
            <CardHeader className="py-2">
              <CardTitle className="text-brand-dark-text text-sm">{u.title}</CardTitle>
              <CardDescription className="text-[11px] text-brand-muted-text">
                {new Date(u.published_at!).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-2">
              <p className="text-brand-muted-text text-sm leading-relaxed">{u.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </PassportSection>
  );
}

function RoadmapSection({ roadmap }: { roadmap: any }) {
  const items = Array.isArray(roadmap) ? roadmap : [];
  if (items.length === 0) return null;
  return (
    <PassportSection title="Roadmap" icon={<div className="h-5 w-5 rounded bg-brand-forest/10 text-brand-forest flex items-center justify-center">R</div>}>
      <ul className="list-disc list-inside space-y-2 text-sm text-brand-muted-text">
        {items.map((item: any, i: number) => (
          <li key={i}>{typeof item === "string" ? item : String(item)}</li>
        ))}
      </ul>
    </PassportSection>
  );
}
