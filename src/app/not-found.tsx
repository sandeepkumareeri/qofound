import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="paper-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="relative mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 py-24 text-center">
        <p className="eyebrow text-brand-secondary">404</p>
        <h1 className="display mt-5 text-5xl text-ink md:text-7xl">
          This page hasn&rsquo;t <em className="text-brand-forest">been founded</em> yet.
        </h1>
        <p className="mt-5 text-lg text-ink-soft">The link may be broken, or the page may have moved.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-primary">
            Back home <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/companies" className="btn-secondary">
            Browse companies
          </Link>
        </div>
      </div>
    </section>
  );
}
