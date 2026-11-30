import { describe, expect, it } from "vitest";
import {
  companyFormSchema,
  milestoneFormSchema,
  evidenceFormSchema,
  circleSettingsSchema,
  circleTermsSchema,
  seatRequestSchema,
} from "@/lib/validations";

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

describe("circleSettingsSchema", () => {
  it("applies defaults", () => {
    const result = circleSettingsSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.seatsTotal).toBe(10);
      expect(result.data.poolPercent).toBe(5);
      expect(result.data.minSeats).toBe(6);
      expect(result.data.perks).toEqual([]);
      expect(result.data.founderNote).toBe("");
    }
  });

  it("rejects seats above 10", () => {
    expect(circleSettingsSchema.safeParse({ seatsTotal: 11 }).success).toBe(false);
  });

  it("rejects pool below 2 or above 10", () => {
    expect(circleSettingsSchema.safeParse({ poolPercent: 1 }).success).toBe(false);
    expect(circleSettingsSchema.safeParse({ poolPercent: 11 }).success).toBe(false);
  });

  it("rejects min_seats above seats_total", () => {
    expect(circleSettingsSchema.safeParse({ seatsTotal: 5, minSeats: 6 }).success).toBe(false);
  });

  it("accepts up to 8 short perks and rejects more", () => {
    expect(circleSettingsSchema.safeParse({ perks: ["Intro", "Updates"] }).success).toBe(true);
    expect(circleSettingsSchema.safeParse({ perks: Array(9).fill("x") }).success).toBe(false);
  });

  it("rejects a founder note over 1000 chars", () => {
    expect(circleSettingsSchema.safeParse({ founderNote: "x".repeat(1001) }).success).toBe(false);
  });
});

describe("circleTermsSchema", () => {
  it("applies defaults", () => {
    const result = circleTermsSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.seatAmountInr).toBe(50000);
      expect(result.data.instrument).toBe("ccps");
      expect(result.data.discountPercent).toBe(20);
    }
  });

  it("rejects seat amount outside 10,000-5,00,000", () => {
    expect(circleTermsSchema.safeParse({ seatAmountInr: 9999 }).success).toBe(false);
    expect(circleTermsSchema.safeParse({ seatAmountInr: 500001 }).success).toBe(false);
  });

  it("rejects invalid instrument", () => {
    expect(circleTermsSchema.safeParse({ instrument: "safe" as any }).success).toBe(false);
  });

  it("rejects discount outside 0-50", () => {
    expect(circleTermsSchema.safeParse({ discountPercent: -1 }).success).toBe(false);
    expect(circleTermsSchema.safeParse({ discountPercent: 51 }).success).toBe(false);
  });
});

describe("seatRequestSchema", () => {
  it("accepts when all three acknowledgements are true", () => {
    const result = seatRequestSchema.safeParse({
      message: "I believe in TeacherDox.",
      ackNotOffer: true,
      ackRisk: true,
      ackDirect: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing acknowledgements", () => {
    expect(
      seatRequestSchema.safeParse({
        message: "I believe.",
        ackNotOffer: true,
        ackRisk: true,
        ackDirect: false,
      }).success,
    ).toBe(false);
    expect(
      seatRequestSchema.safeParse({
        message: "I believe.",
        ackNotOffer: false,
        ackRisk: false,
        ackDirect: false,
      }).success,
    ).toBe(false);
    expect(seatRequestSchema.safeParse({ message: "I believe." }).success).toBe(false);
  });

  it("rejects a message over 1000 chars", () => {
    const result = seatRequestSchema.safeParse({
      message: "x".repeat(1001),
      ackNotOffer: true,
      ackRisk: true,
      ackDirect: true,
    });
    expect(result.success).toBe(false);
  });
});

