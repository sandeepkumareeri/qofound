import type { AILabel } from "./ai";

/**
 * Presentational helpers for labelling AI output.
 * These are pure UI helpers (not Server Actions) so they can be called
 * synchronously during rendering.
 */

export function aiLabelBadge(label: AILabel): string {
  const variants: Record<AILabel, string> = {
    "ai-generated": "bg-accent text-accent-foreground border border-accent/50",
    founder_submitted: "bg-brand-pale-green text-brand-dark-text border border-brand-secondary/40",
    reviewed: "bg-brand-pale-green text-brand-dark-text border border-brand-secondary/40",
    independently_verified: "bg-brand-forest text-brand-warm-white border border-brand-forest",
  };
  return variants[label];
}

export function aiLabelText(label: AILabel): string {
  return {
    "ai-generated": "AI-generated suggestion",
    founder_submitted: "Founder submitted",
    reviewed: "Reviewed",
    independently_verified: "Independently verified",
  }[label];
}
