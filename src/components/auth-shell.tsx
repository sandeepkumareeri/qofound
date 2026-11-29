import { BadgeCheck } from "lucide-react";
import { Logo } from "@/components/logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-6.5rem)] lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-forest text-paper lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,#FAF8F3_1px,transparent_0)] [background-size:28px_28px]" />
        <p className="eyebrow relative text-brand-gold">The Belief Capital program · Cohort 01</p>
        <div className="relative">
          <p className="display text-5xl leading-[1.05] xl:text-6xl">
            Every company has a beginning. <em className="text-brand-gold">Make yours visible.</em>
          </p>
          <ul className="mt-10 space-y-4 text-paper/85">
            {[
              "An evidence-backed Company Passport",
              "Discovery by early believers worldwide",
              "Free, open source, non-transactional",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <BadgeCheck className="h-5 w-5 text-brand-gold" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-paper/50">
          Qofound does not offer securities or collect investment money.
        </p>
      </aside>

      <div className="flex items-center justify-center px-5 py-14 md:px-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="display mt-8 text-5xl text-ink lg:mt-0">{title}</h1>
          <p className="mt-3 text-ink-soft">{subtitle}</p>
          <div className="mt-10">{children}</div>
          {footer && <div className="mt-8 text-sm text-brand-muted-text">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
