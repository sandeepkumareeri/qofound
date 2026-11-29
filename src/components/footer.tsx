import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Program",
    links: [
      { href: "/#founders", label: "For founders" },
      { href: "/#believers", label: "For believers" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/companies", label: "Company directory" },
      { href: "/auth/signup", label: "Create a Company Passport" },
      { href: "/auth/login", label: "Sign in" },
    ],
  },
  {
    title: "Open source",
    links: [
      { href: "https://github.com/sandeepkumareeri/qofound", label: "GitHub", external: true },
      { href: "/#principles", label: "Principles" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-paper-2">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-sm leading-relaxed text-brand-muted-text">
              Open infrastructure where pre-funding companies document their journey — and meet the
              people who believe in them first.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-brand-muted-text">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-soft transition hover:text-ink"
                      {...("external" in link && link.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-line pt-6">
          <p className="max-w-4xl text-xs leading-relaxed text-brand-muted-text">
            Qofound is an early, non-transactional platform. It does not offer, sell or issue
            securities, collect investment money, or provide investment advice. Company information
            is submitted by founders and labelled accordingly; it is not verified unless marked
            &ldquo;Independently verified&rdquo;.
          </p>
          <p className="mt-4 text-xs text-brand-muted-text">
            © {new Date().getFullYear()} Qofound contributors · Apache-2.0
          </p>
        </div>
      </div>
    </footer>
  );
}
