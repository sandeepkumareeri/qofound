import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenText,
  Compass,
  FileCheck2,
  GitBranch,
  Eye,
  Scale,
  Users,
} from "lucide-react";
import { listPublishedCompanies } from "@/lib/actions/companies";
import { BeliefCapitalBadge, LogoMark } from "@/components/logo";

type FeaturedCompany = {
  id: string;
  slug: string;
  name: string;
  one_line: string | null;
  industry: string | null;
  country: string | null;
  stage: string | null;
  product_status: string | null;
  is_pilot: boolean | null;
  latestMilestone?: { title?: string } | null;
};

async function getFeatured(): Promise<FeaturedCompany[]> {
  try {
    const { companies } = await listPublishedCompanies();
    return (companies as FeaturedCompany[]).slice(0, 3);
  } catch {
    return [];
  }
}

export default async function Home() {
  const featured = await getFeatured();
  const spotlight = featured[0] ?? null;

  return (
    <div className="flex flex-col">
      <Hero spotlight={spotlight} />
      <Marquee />
      <HowItWorks />
      <Audiences />
      <CircleOf10 />
      <Directory featured={featured} />
      <Principles />
      <Manifesto />
      <Faq />
      <FinalCta />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero({ spotlight }: { spotlight: FeaturedCompany | null }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="paper-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 pt-16 pb-20 md:px-8 md:pt-24 md:pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="animate-fade-up">
          <p className="eyebrow inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[10px] text-brand-secondary sm:text-xs">
            <BeliefCapitalBadge className="h-4 w-4 shrink-0" /> Belief Capital · Cohort 01
          </p>
          <h1 className="display mt-7 text-[3.4rem] text-ink sm:text-8xl lg:text-[7rem]">
            Believe First.
            <br />
            <em className="text-brand-forest">Own First.</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">
            Discover promising companies early. Give early believers a chance to participate in
            their journeys through legally permitted ownership structures.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/auth/signup?role=founder" className="btn-primary">
              Apply as a founder <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/auth/signup?role=believer" className="btn-secondary">
              Join as an early believer
            </Link>
          </div>
          <p className="mt-6 text-sm text-brand-muted-text">
            Free to join · Open source · Nothing on Qofound is an offer of securities
          </p>
        </div>

        <div className="animate-fade-up [animation-delay:150ms]">
          <PassportPreview company={spotlight} />
        </div>
      </div>
    </section>
  );
}

function PassportPreview({ company }: { company: FeaturedCompany | null }) {
  const name = company?.name ?? "Your company";
  const line =
    company?.one_line ?? "Your one-line pitch, problem, product and progress — in one verifiable place.";
  const facts = [
    { k: "Industry", v: company?.industry ?? "—" },
    { k: "Country", v: company?.country ?? "—" },
    { k: "Stage", v: company?.stage ?? "Idea" },
    { k: "Product", v: company?.product_status ?? "Prototype" },
  ];
  const href = company ? `/companies/${company.slug}` : "/auth/signup?role=founder";

  return (
    <Link
      href={href}
      className="group relative block rotate-[1.2deg] transition duration-500 hover:rotate-0"
    >
      <div className="absolute -inset-3 -z-10 rounded-[28px] bg-brand-forest/5" aria-hidden="true" />
      <div className="overflow-hidden rounded-2xl border border-line-strong bg-white shadow-[0_30px_80px_-30px_rgba(14,59,44,0.35)]">
        <div className="flex items-center justify-between bg-brand-forest px-6 py-4 text-paper">
          <div className="flex items-center gap-2.5">
            <LogoMark tone="dark" className="h-7 w-7" />
            <span className="eyebrow text-paper/80">Company Passport</span>
          </div>
          <span className="eyebrow text-brand-gold">
            {company?.is_pilot ? "Pilot · 001" : "Example"}
          </span>
        </div>

        <div className="px-6 pt-6 pb-5">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-pale-green font-display text-3xl text-brand-forest">
              {name[0]}
            </div>
            <div className="min-w-0">
              <p className="display text-3xl text-ink">{name}</p>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">{line}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
            {facts.map((f) => (
              <div key={f.k} className="bg-paper px-4 py-3">
                <dt className="eyebrow text-[10px] text-brand-muted-text">{f.k}</dt>
                <dd className="mt-1 text-sm font-medium capitalize text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 space-y-2.5">
            <Row icon={<FileCheck2 className="h-4 w-4" />} label="Funding declaration" value="No external equity raised" />
            <Row
              icon={<BadgeCheck className="h-4 w-4" />}
              label="Latest milestone"
              value={company?.latestMilestone?.title ?? "Shipped first prototype"}
            />
            <Row icon={<Eye className="h-4 w-4" />} label="Evidence" value="Founder submitted" />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line bg-paper px-6 py-3.5 text-sm">
          <span className="text-brand-muted-text">
            {company ? "View live passport" : "Create yours in minutes"}
          </span>
          <ArrowUpRight className="h-4 w-4 text-brand-forest transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-pale-green text-brand-forest">
        {icon}
      </span>
      <span className="text-brand-muted-text">{label}</span>
      <span className="ml-auto truncate pl-2 text-right font-medium text-ink">{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Marquee strip                                                       */
/* ------------------------------------------------------------------ */

function Marquee() {
  const items = [
    "Pre-seed founders",
    "First believers",
    "Evidence over hype",
    "Open source",
    "Built in public",
    "Global by default",
    "Founder-owned data",
  ];
  return (
    <div className="border-b border-line bg-white/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 md:px-8">
        {items.map((t, i) => (
          <span key={t} className="flex items-center gap-8 text-sm text-ink-soft">
            {t}
            {i < items.length - 1 && <span className="hidden h-1 w-1 rounded-full bg-line-strong sm:inline-block" />}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

function SectionHeader({
  eyebrow,
  title,
  body,
  center = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="eyebrow text-brand-secondary">{eyebrow}</p>
      <h2 className="display mt-4 text-4xl text-ink md:text-6xl">{title}</h2>
      {body && <p className="mt-5 text-lg leading-relaxed text-ink-soft">{body}</p>}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Create your Company Passport",
      body: "One structured, public identity for your company: problem, solution, product, market, team and an honest funding declaration.",
    },
    {
      n: "02",
      title: "Build your record in public",
      body: "Log milestones, publish updates and attach evidence. Every claim carries a label — founder submitted, reviewed or independently verified.",
    },
    {
      n: "03",
      title: "Get found by first believers",
      body: "Believers discover you in the directory, follow your progress and are there from the start — long before the first round.",
    },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-28 border-b border-line">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeader
          eyebrow="How it works"
          title={
            <>
              From day one to <em>discoverable</em> in three steps.
            </>
          }
        />
        <ol className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="flex flex-col bg-paper p-8 md:p-10">
              <span className="font-mono text-sm text-brand-gold">{s.n}</span>
              <h3 className="mt-8 text-xl font-semibold tracking-tight text-ink">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Audiences: founders / believers                                     */
/* ------------------------------------------------------------------ */

function Audiences() {
  return (
    <section className="border-b border-line bg-paper-2">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-2">
        <AudienceCard
          id="founders"
          dark
          eyebrow="For founders"
          title="You haven't raised. That's the point."
          body="Qofound is built for companies at the very beginning — before the term sheets, before the warm intros. Show what you're building and who it's for."
          points={[
            "A shareable Company Passport you control",
            "Milestones and evidence that build trust over time",
            "A place in a curated, global directory",
            "Visibility with people who back founders early",
          ]}
          cta={{ href: "/auth/signup?role=founder", label: "Apply as a founder" }}
        />
        <AudienceCard
          id="believers"
          eyebrow="For early believers"
          title="Be there before everyone else."
          body="Operators, angels, mentors, future customers — anyone who wants to discover remarkable companies early and follow them as they grow."
          points={[
            "Discover pre-funding companies across the world",
            "Follow companies and track real progress",
            "See evidence labels, not just pitch-deck claims",
            "Join the founding community of first believers",
          ]}
          cta={{ href: "/auth/signup?role=believer", label: "Join as a believer" }}
        />
      </div>
    </section>
  );
}

function AudienceCard({
  id,
  dark = false,
  eyebrow,
  title,
  body,
  points,
  cta,
}: {
  id: string;
  dark?: boolean;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  cta: { href: string; label: string };
}) {
  return (
    <div
      id={id}
      className={`scroll-mt-28 flex flex-col rounded-3xl p-8 md:p-12 ${
        dark ? "bg-brand-forest text-paper" : "border border-line bg-white text-ink"
      }`}
    >
      <p className={`eyebrow ${dark ? "text-brand-gold" : "text-brand-secondary"}`}>{eyebrow}</p>
      <h3 className="display mt-5 text-4xl md:text-5xl">{title}</h3>
      <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-paper/75" : "text-ink-soft"}`}>{body}</p>
      <ul className="mt-8 space-y-3.5">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-3">
            <BadgeCheck className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? "text-brand-gold" : "text-brand-forest"}`} />
            <span className={dark ? "text-paper/90" : "text-ink"}>{p}</span>
          </li>
        ))}
      </ul>
      <div className="mt-10 pt-2">
        <Link
          href={cta.href}
          className={
            dark
              ? "inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3 text-[0.95rem] font-medium text-brand-forest transition hover:bg-white"
              : "btn-primary"
          }
        >
          {cta.label} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function CircleOf10() {
  const steps = [
    {
      n: "01",
      title: "A founder opens a circle",
      body: "Up to 10 Believer Seats, with a small share of the company reserved for the people who believe first.",
    },
    {
      n: "02",
      title: "Believers request a seat",
      body: "You tell the founder why you believe and how you can help. The founder personally chooses their circle.",
    },
    {
      n: "03",
      title: "Everything legal happens privately",
      body: "Invited believers and the founder complete the paperwork directly, under the law. Money never moves through Qofound.",
    },
  ];
  return (
    <section id="circle-of-10" className="scroll-mt-28 border-b border-line bg-paper-2">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-brand-secondary">Circle of First Believers</p>
          <h2 className="display mt-4 text-4xl text-ink md:text-6xl">
            Every great company deserves <em className="text-brand-forest">10 first believers.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
            The first few lakhs are the hardest money a founder will ever raise. The Circle of 10
            lets the people who believe first stand beside a company from day one.
          </p>
        </div>
        <ol className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="bg-paper p-8">
              <span className="font-mono text-sm text-brand-gold">{s.n}</span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/auth/signup?role=founder" className="btn-primary">
            Start your circle as a founder <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/companies" className="btn-secondary">
            Find a circle to believe in
          </Link>
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-brand-muted-text">
          Circles are founder-declared and non-binding. Nothing on Qofound is an offer of securities,
          and Qofound does not collect or hold money.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Directory preview (live data)                                       */
/* ------------------------------------------------------------------ */

function Directory({ featured }: { featured: FeaturedCompany[] }) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="The directory"
            title={
              <>
                Meet the <em>first cohort.</em>
              </>
            }
            body="Every company here is pre-funding and documented by its founders. Cohort 01 is forming now — yours could be next."
          />
          <Link href="/companies" className="btn-secondary shrink-0 self-start md:self-auto">
            Browse all companies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <Link
              key={c.id}
              href={`/companies/${c.slug}`}
              className="group flex flex-col rounded-2xl border border-line bg-white p-7 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_20px_50px_-30px_rgba(17,20,16,0.35)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-pale-green font-display text-2xl text-brand-forest">
                  {c.name[0]}
                </div>
                {c.is_pilot && (
                  <span className="eyebrow rounded-full border border-brand-gold/40 bg-brand-gold/10 px-2.5 py-1 text-[10px] text-brand-gold">
                    Pilot
                  </span>
                )}
              </div>
              <p className="mt-6 text-xl font-semibold tracking-tight text-ink">{c.name}</p>
              <p className="mt-2 line-clamp-2 leading-relaxed text-ink-soft">{c.one_line}</p>
              <div className="mt-6 flex flex-wrap gap-2 pt-1 text-xs">
                {[c.industry, c.country, c.stage].filter(Boolean).map((t) => (
                  <span key={t} className="rounded-full bg-paper-2 px-2.5 py-1 capitalize text-ink-soft">
                    {t}
                  </span>
                ))}
              </div>
            </Link>
          ))}

          <Link
            href="/auth/signup?role=founder"
            className="group flex flex-col justify-between rounded-2xl border border-dashed border-line-strong p-7 transition hover:border-brand-forest hover:bg-white"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-line-strong text-2xl text-brand-muted-text transition group-hover:border-brand-forest group-hover:text-brand-forest">
              +
            </div>
            <div className="mt-10">
              <p className="text-xl font-semibold tracking-tight text-ink">Your company here</p>
              <p className="mt-2 leading-relaxed text-ink-soft">
                Create your Company Passport and join Cohort 01.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-forest">
                Apply now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Principles                                                          */
/* ------------------------------------------------------------------ */

function Principles() {
  const items = [
    {
      icon: <Eye className="h-5 w-5" />,
      title: "Evidence over hype",
      body: "Claims carry visible labels. Nothing is marked verified unless it actually was.",
    },
    {
      icon: <Scale className="h-5 w-5" />,
      title: "Legally permitted, always",
      body: "Qofound doesn't sell securities, hold money or broker deals. Any ownership opportunity must use a structure that is permitted by law where the company and believer are.",
    },
    {
      icon: <GitBranch className="h-5 w-5" />,
      title: "Open source",
      body: "Apache-2.0. Anyone can inspect, challenge and improve the infrastructure.",
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: "Founder-owned",
      body: "Founders control their passport, what's published and when.",
    },
    {
      icon: <Compass className="h-5 w-5" />,
      title: "Global by default",
      body: "Great companies start everywhere — not only in a handful of postcodes.",
    },
    {
      icon: <BookOpenText className="h-5 w-5" />,
      title: "Honest by design",
      body: "Every passport includes a plain funding declaration. No fabricated traction, ever.",
    },
  ];
  return (
    <section id="principles" className="scroll-mt-28 border-b border-line bg-paper-2">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeader
          eyebrow="Principles"
          title={
            <>
              Built on trust, <em>not hype.</em>
            </>
          }
        />
        <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <div key={i.title} className="border-t border-line-strong pt-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-forest ring-1 ring-line">
                {i.icon}
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">{i.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{i.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Manifesto                                                           */
/* ------------------------------------------------------------------ */

function Manifesto() {
  return (
    <section className="relative overflow-hidden bg-brand-forest text-paper">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,#FAF8F3_1px,transparent_0)] [background-size:28px_28px]" />
      <div className="relative mx-auto max-w-5xl px-5 py-28 text-center md:px-8 md:py-36">
        <p className="eyebrow text-brand-gold">Belief Capital</p>
        <blockquote className="display mt-8 text-4xl leading-[1.1] md:text-6xl">
          &ldquo;The people who believe in a company at the beginning deserve a way to{" "}
          <em className="text-brand-gold">find it</em> — and the company deserves a way to be found.&rdquo;
        </blockquote>
        <p className="mx-auto mt-10 max-w-2xl text-paper/70">
          Most companies never get a first chance to be seen. Qofound gives every early company a
          credible, public beginning — and every believer a place to start.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

function Faq() {
  const items = [
    {
      q: "What is Qofound?",
      a: "Qofound is open infrastructure for companies that haven't taken external investment yet. Founders create a Company Passport — a structured, evidence-labelled profile — and believers discover and follow them.",
    },
    {
      q: "Who should apply as a founder?",
      a: "Any founder building a company that has not yet received external equity investment, at any stage from idea to early revenue, anywhere in the world.",
    },
    {
      q: "Who are 'early believers'?",
      a: "Anyone who wants to discover and support companies early: operators, mentors, angels, domain experts and future customers.",
    },
    {
      q: "Can I actually own part of a company through Qofound?",
      a: "Not today. Qofound is where believers discover companies early and follow their journeys. Our aim is to give early believers a chance to participate through ownership structures that are legally permitted in their country — but Qofound does not currently offer, sell or issue securities, collect money or facilitate investments. Any “First Believer Round” shown on a passport is a founder-declared, non-binding intention.",
    },
    {
      q: "What does it cost?",
      a: "Nothing. Qofound is free for founders and believers, and the platform is open source under Apache-2.0.",
    },
    {
      q: "Who can see my Company Passport?",
      a: "Your passport stays private as a draft until you publish it. Once published it appears in the public directory. You can edit it at any time.",
    },
  ];
  return (
    <section id="faq" className="scroll-mt-28 border-b border-line">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeader
          eyebrow="FAQ"
          title={
            <>
              Questions, <em>answered.</em>
            </>
          }
        />
        <div className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <details key={i.q} className="group py-6 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-ink">
                {i.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-brand-forest transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-ink-soft">{i.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final CTA                                                           */
/* ------------------------------------------------------------------ */

function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <div className="paper-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="relative mx-auto max-w-4xl px-5 py-28 text-center md:px-8 md:py-36">
        <p className="eyebrow text-brand-secondary">Cohort 01 · Now forming</p>
        <h2 className="display mt-6 text-5xl text-ink md:text-7xl">
          Every company has a beginning. <em className="text-brand-forest">Make yours visible.</em>
        </h2>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/auth/signup?role=founder" className="btn-primary">
            Apply as a founder <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/auth/signup?role=believer" className="btn-secondary">
            Join as an early believer
          </Link>
        </div>
      </div>
    </section>
  );
}
