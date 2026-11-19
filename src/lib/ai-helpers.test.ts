import { describe, expect, it } from "vitest";
import { aiLabelBadge, aiLabelText } from "@/lib/ai-helpers";

describe("aiLabelBadge", () => {
  it("returns a badge class for founder_submitted", () => {
    expect(aiLabelBadge("founder_submitted")).toBe(
      "bg-brand-pale-green text-brand-dark-text border border-brand-secondary/40"
    );
  });

  it("returns a badge class for reviewed", () => {
    expect(aiLabelBadge("reviewed")).toBe(
      "bg-brand-pale-green text-brand-dark-text border border-brand-secondary/40"
    );
  });

  it("returns a badge class for independently_verified", () => {
    expect(aiLabelBadge("independently_verified")).toBe(
      "bg-brand-forest text-brand-warm-white border border-brand-forest"
    );
  });
});

describe("aiLabelText", () => {
  it("returns the label text for founder_submitted", () => {
    expect(aiLabelText("founder_submitted")).toBe("Founder submitted");
  });

  it("returns the label text for reviewed", () => {
    expect(aiLabelText("reviewed")).toBe("Reviewed");
  });

  it("returns the label text for independently_verified", () => {
    expect(aiLabelText("independently_verified")).toBe("Independently verified");
  });
});
