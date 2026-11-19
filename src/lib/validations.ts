"use server";

import { z } from "zod";

export const companyFormSchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters").max(120),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Use lowercase letters, numbers and hyphens only",
    }),
  one_line: z.string().max(200).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  industry: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  stage: z.enum(["idea", "building", "beta", "launched", "growing"]).optional(),
  product_status: z
    .enum(["prototype", "beta", "launched"])
    .optional(),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  founded_year: z
    .coerce
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear())
    .optional()
    .or(z.literal("")),
  problem: z.string().optional().or(z.literal("")),
  solution: z.string().optional().or(z.literal("")),
  product: z.string().optional().or(z.literal("")),
  market: z.string().optional().or(z.literal("")),
  business_model: z.string().optional().or(z.literal("")),
  funding_history_declaration: z.string().optional().or(z.literal("")),
  first_believer_round: z.boolean().optional(),
  first_believer_round_details: z.string().optional().or(z.literal("")),
});

export const milestoneFormSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().optional().or(z.literal("")),
  date: z.string().optional().or(z.literal("")),
  status: z.enum(["planned", "achieved"]).default("planned"),
});

export const evidenceFormSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().optional().or(z.literal("")),
  label: z.enum([
    "founder_submitted",
    "reviewed",
    "independently_verified",
  ]),
});

export const companyUpdateSchema = z.object({
  title: z.string().min(2).max(160),
  body: z.string().min(5),
});

export type CompanyFormValues = z.infer<typeof companyFormSchema>;
export type MilestoneFormValues = z.infer<typeof milestoneFormSchema>;
export type EvidenceFormValues = z.infer<typeof evidenceFormSchema>;
export type CompanyUpdateValues = z.infer<typeof companyUpdateSchema>;

export const STAGES = [
  { value: "idea", label: "Idea" },
  { value: "building", label: "Building" },
  { value: "beta", label: "Beta" },
  { value: "launched", label: "Launched" },
  { value: "growing", label: "Growing" },
] as const;

export const PRODUCT_STATUSES = [
  { value: "prototype", label: "Prototype" },
  { value: "beta", label: "Beta" },
  { value: "launched", label: "Launched" },
] as const;

export const EVIDENCE_LABELS = [
  { value: "founder_submitted", label: "Founder submitted" },
  { value: "reviewed", label: "Reviewed" },
  { value: "independently_verified", label: "Independently verified" },
] as const;

export const INDUSTRIES = [
  "EdTech",
  "Healthcare",
  "Climate",
  "Fintech",
  "AI",
  "Consumer",
  "B2B",
  "Other",
] as const;

export const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Nigeria",
  "Kenya",
  "Brazil",
  "Indonesia",
  "Other",
] as const;
