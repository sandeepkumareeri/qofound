import { describe, expect, it } from "vitest";
import { companyFormSchema, milestoneFormSchema, evidenceFormSchema } from "@/lib/validations";

describe("companyFormSchema", () => {
  it("accepts a valid company form", () => {
    const result = companyFormSchema.safeParse({
      name: "TeacherDox",
      slug: "teacherdox",
      one_line: "A tool for teachers",
      description: "Helps teachers manage classrooms",
      industry: "EdTech",
      country: "India",
      city: "Kochi",
      stage: "idea",
      product_status: "prototype",
      website: "https://example.com",
      founded_year: 2025,
      problem: "Teachers lack tools",
      solution: "A digital tool",
      product: "Web app",
      market: "Schools",
      business_model: "Subscription",
      funding_history_declaration: "No external equity investment has been received.",
      first_believer_round: false,
      first_believer_round_details: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a name shorter than 2 characters", () => {
    const result = companyFormSchema.safeParse({
      name: "T",
      slug: "t",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid slug", () => {
    const result = companyFormSchema.safeParse({
      name: "TeacherDox",
      slug: "TeacherDox",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid URL", () => {
    const result = companyFormSchema.safeParse({
      name: "TeacherDox",
      slug: "teacherdox",
      website: "not-a-url",
    });
    expect(result.success).toBe(false);
  });
});

describe("milestoneFormSchema", () => {
  it("accepts a valid milestone", () => {
    const result = milestoneFormSchema.safeParse({
      title: "Launch MVP",
      description: "Ship the first version",
      date: "2026-12-01",
      status: "planned",
    });
    expect(result.success).toBe(true);
  });

  it("defaults status to planned", () => {
    const result = milestoneFormSchema.safeParse({
      title: "Launch MVP",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("planned");
    }
  });

  it("rejects invalid status", () => {
    const result = milestoneFormSchema.safeParse({
      title: "Launch MVP",
      status: "unknown",
    });
    expect(result.success).toBe(false);
  });
});

describe("evidenceFormSchema", () => {
  it("accepts valid evidence labels", () => {
    for (const label of ["founder_submitted", "reviewed", "independently_verified"]) {
      const result = evidenceFormSchema.safeParse({
        title: "Pitch deck",
        label,
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid evidence label", () => {
    const result = evidenceFormSchema.safeParse({
      title: "Pitch deck",
      label: "unverified",
    });
    expect(result.success).toBe(false);
  });
});
