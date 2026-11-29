import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface CompanyCardProps {
  company: {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    one_line: string | null;
    industry: string | null;
    country: string | null;
    stage: string | null;
    product_status: string | null;
    is_pilot: boolean | null;
    published: boolean | null;
    created_at: string | null;
  };
  latestMilestone?: { title: string; date: string | null } | null;
  followerCount?: number;
  /** Override the link target (e.g. the founder's edit page). */
  href?: string;
}

export function CompanyCard({ company, latestMilestone, href }: CompanyCardProps) {
  const tags = [company.industry, company.country, company.stage].filter(Boolean) as string[];
  return (
    <Link
      href={href ?? `/companies/${company.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_20px_50px_-30px_rgba(17,20,16,0.35)]"
    >
      <div className="flex items-start justify-between gap-3">
        {company.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={company.logo_url}
            alt={`${company.name} logo`}
            className="h-12 w-12 rounded-xl border border-line object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-pale-green font-display text-2xl text-brand-forest">
            {company.name[0]}
          </div>
        )}
        <div className="flex items-center gap-2">
          {company.is_pilot && (
            <span className="eyebrow rounded-full border border-brand-gold/40 bg-brand-gold/10 px-2.5 py-1 text-[10px] text-brand-gold">
              Pilot
            </span>
          )}
          {company.published === false && (
            <span className="eyebrow rounded-full border border-line bg-paper-2 px-2.5 py-1 text-[10px] text-brand-muted-text">
              Draft
            </span>
          )}
          <ArrowUpRight className="h-4 w-4 text-brand-muted-text transition group-hover:text-brand-forest" />
        </div>
      </div>

      <p className="mt-5 text-lg font-semibold tracking-tight text-ink">{company.name}</p>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
        {company.one_line ?? "No description yet."}
      </p>

      {tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="rounded-full bg-paper-2 px-2.5 py-1 text-xs capitalize text-ink-soft">
              {t}
            </span>
          ))}
        </div>
      )}

      {latestMilestone && (
        <div className="mt-auto pt-5">
          <div className="border-t border-line pt-4 text-xs">
            <span className="eyebrow text-[10px] text-brand-muted-text">Latest milestone</span>
            <p className="mt-1 line-clamp-1 text-sm text-ink">{latestMilestone.title}</p>
          </div>
        </div>
      )}
    </Link>
  );
}
