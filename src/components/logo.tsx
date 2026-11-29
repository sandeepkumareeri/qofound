import Link from "next/link";

/**
 * Qofound mark: a "Q" whose tail is a sprouting seed — the beginning of a company.
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0E3B2C" />
      <circle cx="15" cy="15" r="7.25" fill="none" stroke="#FAF8F3" strokeWidth="2.5" />
      <path
        d="M19.2 19.2 L24 24"
        stroke="#FAF8F3"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M24 24 C 24.4 21.6, 26.2 20.6, 27 20.8 C 26.8 22.8, 25.6 24, 24 24 Z" fill="#B8862F" />
    </svg>
  );
}

export function Logo({
  href = "/",
  className = "",
  size = "md",
}: {
  href?: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Qofound home">
      <LogoMark className={size === "sm" ? "h-6 w-6" : "h-8 w-8"} />
      <span
        className={`font-semibold tracking-tight text-ink ${size === "sm" ? "text-base" : "text-[1.15rem]"}`}
      >
        Qofound
      </span>
    </Link>
  );
}
