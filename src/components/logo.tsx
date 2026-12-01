import Link from "next/link";

/*
 * Brand marks — geometry matches /brand/logos (Brand Guidelines v1.0).
 * Qofound: a "Q" whose tail grows a single seed leaf.
 * Belief Capital: a sprout breaking ground; its gold leaf is the same seed leaf.
 */

const FOREST = "#0E3B2C";
const PAPER = "#FAF8F3";
const GOLD = "#B8862F";
const GOLD_LIGHT = "#D6A852";
const LEAF = "M76 76 C77 66.5 83 61.5 91 60.5 C90 68.5 84.5 75 76 76 Z";

function QSymbol({ ring, leaf }: { ring: string; leaf: string }) {
  return (
    <>
      <circle cx="45" cy="45" r="26" fill="none" stroke={ring} strokeWidth="10.5" />
      <path d="M63.4 63.4 L76 76" stroke={ring} strokeWidth="10.5" strokeLinecap="round" />
      <path d={LEAF} fill={leaf} />
    </>
  );
}

/**
 * The Qofound mark.
 * - variant "symbol" (default): the mark alone — Forest + Gold on light, Paper + Gold Light on dark.
 * - variant "icon": the app-icon tile (Forest square), for avatars and tight spaces.
 */
export function LogoMark({
  className = "h-8 w-8",
  variant = "symbol",
  tone = "light",
}: {
  className?: string;
  variant?: "symbol" | "icon";
  tone?: "light" | "dark";
}) {
  if (variant === "icon") {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <rect width="100" height="100" rx="24" fill={FOREST} />
        <g transform="translate(12 12) scale(0.76)">
          <QSymbol ring={PAPER} leaf={GOLD_LIGHT} />
        </g>
      </svg>
    );
  }
  const dark = tone === "dark";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <QSymbol ring={dark ? PAPER : FOREST} leaf={dark ? GOLD_LIGHT : GOLD} />
    </svg>
  );
}

/** Belief Capital badge: a sprout in a circle. Use tone "dark" on Forest backgrounds. */
export function BeliefCapitalBadge({
  className = "h-6 w-6",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const bg = dark ? PAPER : FOREST;
  const fg = dark ? FOREST : PAPER;
  const leaf = dark ? GOLD : GOLD_LIGHT;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={bg} />
      <g transform="translate(7.2 5.1) scale(0.84)">
        <path d="M28 80 H72" stroke={fg} strokeWidth="7" strokeLinecap="round" />
        <path d="M50 80 V50" stroke={fg} strokeWidth="7" strokeLinecap="round" />
        <path d="M50 62 C47 53 40 48 30 47 C31 56 38 62 50 62 Z" fill={fg} />
        <path d="M50 52 C51 39 59 30 74 27 C73 41 64 51 50 52 Z" fill={leaf} />
      </g>
    </svg>
  );
}

/** The Qofound horizontal logo: symbol + Geist SemiBold wordmark (−3% tracking). */
export function Logo({
  href = "/",
  className = "",
  size = "md",
  tone = "light",
}: {
  href?: string;
  className?: string;
  size?: "sm" | "md";
  tone?: "light" | "dark";
}) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 ${className}`} aria-label="Qofound home">
      <LogoMark tone={tone} className={size === "sm" ? "h-7 w-7" : "h-9 w-9"} />
      <span
        className={`font-semibold tracking-[-0.03em] ${tone === "dark" ? "text-paper" : "text-ink"} ${
          size === "sm" ? "text-lg" : "text-[1.35rem]"
        }`}
      >
        Qofound
      </span>
    </Link>
  );
}
