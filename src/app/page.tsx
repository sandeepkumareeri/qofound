import Link from "next/link";
import { ArrowRight, Sparkles, Users, ShieldCheck, GraduationCap, Briefcase, Code2, GitBranch, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      <section className="bg-brand-forest text-brand-warm-white py-20 md:py-32 px-6 border-b border-brand-secondary/40">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center gap-2 text-sm font-medium text-brand-gold mb-6 tracking-wide uppercase">
            <Sparkles className="h-4 w-4" /> Belief Capital
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-[1.15] tracking-tight text-brand-warm-white mb-6">
            Every company has a beginning. Every believer deserves an{" "}
            <span className="text-brand-gold"> opportunity.</span>
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-brand-pale-green/90 mb-10 max-w-2xl">
            Qofound is building open infrastructure for discovering, documenting
            and understanding companies seeking their first external capital.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/companies"
              className="flex items-center justify-center gap-2 rounded-full bg-brand-warm-white text-brand-dark-text font-semibold px-8 py-3.5 text-base transition hover:bg-white"
            >
              Explore companies <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/dashboard/create"
              className="flex items-center justify-center gap-2 rounded-full border border-brand-warm-white/50 bg-transparent text-brand-warm-white font-semibold px-8 py-3.5 text-base transition hover:bg-brand-warm-white/10"
            >
              Create Company Passport
            </Link>
          </div>
          <p className="mt-8 text-xs text-brand-pale-green/70 max-w-md leading-relaxed">
            Early, non-transactional product: Qofound does not collect
            investment money, issue shares or execute securities transactions.
          </p>
        </div>
      </section>

      <section className="py-20 px-6 border-b border-border">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-bold text-brand-dark-text mb-10">The problem</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 border-border hover:border-brand-forest/50 transition">
              <CardHeader>
                <CardTitle className="text-brand-dark-text">Hard to discover</CardTitle>
                <CardDescription>
                  Millions of companies have never taken external equity. Finding
                  them at the earliest stage is difficult.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="p-6 border-border hover:border-brand-forest/50 transition">
              <CardHeader>
                <CardTitle className="text-brand-dark-text">No structured record</CardTitle>
                <CardDescription>
                              Progress, evidence and claims live in scattered documents and
              inbox threads.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="p-6 border-border hover:border-brand-forest/50 transition">
              <CardTitle className="text-brand-dark-text">No open infrastructure</CardTitle>
              <CardDescription>
                There is no community-owned place to document and follow
                "virgin companies" before their first round.
              </CardDescription>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-brand-pale-green">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-center gap-12">
            <div className="md:w-1/2">
              <h2 className="text-2xl font-bold text-brand-dark-text mb-6">What Qofound is building</h2>
              <ul className="space-y-4 text-brand-muted-text leading-relaxed">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-0.5 text-brand-forest shrink-0" />
                  Structured, evidence-backed company profiles — Company Passports.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-0.5 text-brand-forest shrink-0" />
                  Public discovery of companies seeking their first external capital.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-0.5 text-brand-forest shrink-0" />
                  Transparent funding-history declarations and milestone tracking.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 mt-0.5 text-brand-forest shrink-0" />
                  Open-source infrastructure any developer can improve.
                </li>
              </ul>
            </div>
            <div className="md:w-1/2">
              <div className="rounded-lg border border-border bg-brand-warm-white p-8 text-brand-dark-text">
                <p className="text-sm font-medium text-brand-muted-text uppercase tracking-wider mb-4">Core terms</p>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-brand-secondary/40 pb-2">
                    <dt className="font-medium">Virgin Companies</dt>
                    <dd>Companies that have never received external equity investment.</dd>
                  </div>
                  <div className="flex justify-between border-b border-brand-secondary/40 pb-2">
                    <dt className="font-medium">Virgin Investors</dt>
                    <dd>People exploring their first private-company investment.</dd>
                  </div>
                  <div className="flex justify-between border-b border-brand-secondary/40 pb-2">
                    <dt className="font-medium">First Believers</dt>
                    <dd>The first external equity investors and shareholders.</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 border-b border-border">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-bold text-brand-dark-text mb-10">The Company Passport</h2>
          <p className="text-brand-muted-text mb-10 max-w-2xl">
            A continuously updated, evidence-backed identity for an early-stage
            company — who is building, what problem it solves, what progress it
            has made, and what evidence supports its claims.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<GraduationCap className="h-6 w-6" />}
              title="Company identity"
              description="Name, industry, location, stage, founders and team."
            />
            <FeatureCard
              icon={<Briefcase className="h-6 w-6" />}
              title="Problem, solution, product"
              description="What is being built and for whom."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Evidence with labels"
              description="Founder submitted · Reviewed · Independently verified."
            />
            <FeatureCard
              icon={<CalendarIcon className="h-6 w-6" />}
              title="Progress & roadmap"
              description="Milestones, updates and future plans."
            />
            <FeatureCard
              icon={<Users className="h-6 w-6" />}
              title="Funding declaration"
              description="External equity investment history, transparently declared."
            />
            <FeatureCard
              icon={<Code2 className="h-6 w-6" />}
              title="Reusable infrastructure"
              description="Open data model for any company, anywhere."
            />
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-brand-forest text-brand-warm-white">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold mb-6">Belief Capital</h2>
          <p className="text-brand-pale-green/90 leading-relaxed mb-10 max-w-lg mx-auto text-lg">
            "The people who believe in a company at the beginning should have an
            opportunity to own a part of what they help make possible."
          </p>
          <p className="text-brand-pale-green/70 text-sm">
            Qofound explores a different approach to early-company discovery and
            access — it is not designed to attack venture capital.
          </p>
        </div>
      </section>

      <section className="py-20 px-6 border-b border-border">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-bold text-brand-dark-text mb-6">Open-source community</h2>
          <p className="text-brand-muted-text mb-10 max-w-2xl">
            Qofound is open source (Apache-2.0). The Company Passport is the
            foundational data layer, and the platform is built so developers
            around the world can inspect, challenge, improve and contribute.
          </p>
          <div className="grid md:grid-cols-4 gap-6">
            <ContribCard
              icon={<Rocket className="h-6 w-6" />}
              title="Improve Company Passport UI"
              label="good first issue · frontend"
            />
            <ContribCard
              icon={<Code2 className="h-6 w-6" />}
              title="Build company profile API"
              label="backend · good first issue"
            />
            <ContribCard
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Evidence upload system"
              label="frontend · security"
            />
            <ContribCard
              icon={<GitBranch className="h-6 w-6" />}
              title="Discovery filters & docs"
              label="frontend · documentation"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="p-6 border-border hover:border-brand-forest/50 transition">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="h-9 w-9 rounded bg-brand-pale-green flex items-center justify-center text-brand-forest">
          {icon}
        </div>
        <CardTitle className="text-brand-dark-text">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-brand-muted-text text-sm leading-relaxed">
          {description}
        </CardDescription>
      </CardContent>
    </Card>
  );
}

function ContribCard({ icon, title, label }: { icon: React.ReactNode; title: string; label: string }) {
  return (
    <Card className="p-5 border-border">
      <div className="h-9 w-9 rounded bg-brand-pale-green flex items-center justify-center text-brand-forest mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-brand-dark-text mb-1">{title}</h3>
      <p className="text-xs text-brand-muted-text">{label}</p>
    </Card>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="22" />
      <line x1="8" x2="8" y1="2" y2="22" />
    </svg>
  );
}
