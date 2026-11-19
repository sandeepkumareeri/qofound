import { describe, expect, it } from "vitest";
import {
  structureCompanyInfo,
  organizeEvidence,
  draftUpdate,
} from "@/lib/ai";

describe("structureCompanyInfo (mock provider)", () => {
  it("extracts problem, solution, product, market sections from founder text", async () => {
    const result = await structureCompanyInfo(
      "Teachers have a problem: they lack access to digital tools. Our solution is a WhatsApp-based app that transcribes board photos. The product helps schools track lessons. The market is teachers in the Global South."
    );
    expect(result.source).toBe("ai-generated");
    expect(result.provider).toBe("mock");
    expect(result.data.sections.length).toBeGreaterThan(0);
    // Should find sections matching keywords
    const titles = result.data.sections.map((s) => s.title);
    expect(titles).toContain("Problem");
    expect(titles).toContain("Solution");
    expect(titles).toContain("Product");
    expect(titles).toContain("Market");
  });

  it("falls back to summary when no keywords match", async () => {
    const result = await structureCompanyInfo("xyzzy plugh frobnicate");
    expect(result.data.sections.length).toBe(1);
    expect(result.data.sections[0].title).toBe("Summary");
    expect(result.data.sections[0].content).toContain("xyzzy");
  });

  it("returns missing fields list", async () => {
    const result = await structureCompanyInfo("We build an app.");
    expect(Array.isArray(result.data.missing)).toBe(true);
    expect(result.data.missing.length).toBeGreaterThan(0);
  });
});

describe("organizeEvidence (mock provider)", () => {
  it("categorises evidence descriptions into categories", async () => {
    const result = await organizeEvidence([
      "Incorporation certificate from MCA",
      "Product prototype demo video",
      "Pilot school traction data",
      "Founding team resumes",
    ]);
    expect(result.source).toBe("ai-generated");
    expect(result.provider).toBe("mock");
    const catMap = new Map(
      result.data.categories.map((c) => [c.id, c.items.length])
    );
    expect(catMap.get("incorporation")).toBe(1);
    expect(catMap.get("product")).toBe(1);
    expect(catMap.get("traction")).toBe(1);
    expect(catMap.get("team")).toBe(1);
  });

  it("puts unmatched descriptions in other", async () => {
    const result = await organizeEvidence(["random document about nothing"]);
    const catMap = new Map(
      result.data.categories.map((c) => [c.id, c.items.length])
    );
    expect(catMap.get("other")).toBe(1);
  });
});

describe("draftUpdate (mock provider)", () => {
  it("creates a title and body from notes", async () => {
    const result = await draftUpdate(
      "Shipped v1.0\nAdded WhatsApp integration\nFixed login bug"
    );
    expect(result.source).toBe("ai-generated");
    expect(result.provider).toBe("mock");
    expect(result.data.title).toBe("Shipped v1.0");
    expect(result.data.body).toContain("Shipped v1.0");
    expect(result.data.body).toContain("Fixed login bug");
  });

  it("falls back to default title for empty notes", async () => {
    const result = await draftUpdate("");
    expect(result.data.title).toBe("Company update");
    expect(result.data.body).toBe("");
  });
});
