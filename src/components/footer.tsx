"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-brand-pale-green mt-auto">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="md:flex md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-brand-forest flex items-center justify-center text-brand-warm-white font-bold text-[10px]">
              Q
            </div>
            <span className="font-bold text-brand-dark-text">Qofound</span>
          </div>
          <p className="text-sm text-brand-muted-text max-w-xs md:max-w-none">
            Open-source infrastructure for discovering, documenting and
            understanding early-stage companies. Early, non-transactional
            product — no investment money is collected or securities issued.
          </p>
        </div>
        <div className="mt-8 md:mt-0 md:flex md:items-center md:justify-between gap-4 text-xs text-brand-muted-text border-t border-brand-secondary/40 pt-6">
          <p>© {new Date().getFullYear()} Qofound contributors. Apache-2.0.</p>
          <div className="flex gap-4">
            <Link
              href="https://github.com/qofound/qofound"
              className="hover:text-brand-forest"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </Link>
            <Link href="/companies" className="hover:text-brand-forest">
              Companies
            </Link>
            <Link href="/believer" className="hover:text-brand-forest">
              Believer dashboard
            </Link>
            <Link href="#" className="hover:text-brand-forest">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
