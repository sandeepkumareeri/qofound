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
    .enum(["prototype", "mvp", "beta", "launched"])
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
  { value: "mvp", label: "MVP" },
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

// ------------------------------------------------------------------
// Circle of First Believers validations
// ------------------------------------------------------------------

export const circleSettingsSchema = z
  .object({
    seatsTotal: z.coerce.number().int().min(1).max(10).default(10),
    poolPercent: z.coerce.number().min(2).max(10).default(5),
    minSeats: z.coerce.number().int().min(1).default(6),
    perks: z.array(z.string().max(120)).max(8).default([]),
    founderNote: z.string().max(1000).optional().or(z.literal("")).default(""),
  })
  .refine((data) => data.minSeats <= data.seatsTotal, {
    message: "Minimum seats cannot exceed total seats",
    path: ["minSeats"],
  });

export const circleTermsSchema = z.object({
  seatAmountInr: z.coerce.number().int().min(10000).max(500000).default(50000),
  instrument: z.enum(["ccps", "equity"]).default("ccps"),
  discountPercent: z.coerce.number().int().min(0).max(50).default(20),
});

export const seatRequestSchema = z
  .object({
    message: z.string().max(1000).optional().or(z.literal("")).default(""),
    ackNotOffer: z.boolean().default(false),
    ackRisk: z.boolean().default(false),
    ackDirect: z.boolean().default(false),
  })
  .refine(
    (data) => data.ackNotOffer && data.ackRisk && data.ackDirect,
    {
      message: "You must acknowledge all three statements before requesting a seat.",
      path: ["ackDirect"],
    },
  );

export type CircleSettingsValues = z.infer<typeof circleSettingsSchema>;
export type CircleTermsValues = z.infer<typeof circleTermsSchema>;
export type SeatRequestValues = z.infer<typeof seatRequestSchema>;

export const CHECKLIST_STEPS = [
  {
    id: "valuation",
    label: "Valuation report",
    help: "From a registered valuer (needed to issue new shares in an unlisted company).",
  },
  {
    id: "approvals",
    label: "Board + shareholder approvals",
    help: "Board resolution and shareholders' special resolution for the private placement; MGT-14 filed within 30 days.",
  },
  {
    id: "bank_account",
    label: "Separate bank account",
    help: "Opened only for share application money. The company can't use this money until allotment.",
  },
  {
    id: "offer_letters",
    label: "Private offer letters (PAS-4)",
    help: "Sent only to invited believers, by name, with an application form. Never posted publicly.",
  },
  {
    id: "payments",
    label: "Payments received",
    help: "From each believer's own bank account by NEFT/RTGS/IMPS/cheque. No cash, no third-party payments.",
  },
  {
    id: "allotment",
    label: "Shares/CCPS allotted",
    help: "Board allots within 60 days of receiving money. If not, refund within 15 days.",
  },
  {
    id: "pas3",
    label: "Return of allotment (PAS-3)",
    help: "Filed with the Registrar within 15 days of allotment.",
  },
  {
    id: "certificates",
    label: "Certificates / demat issued",
    help: "Physical certificate within 2 months (small companies) or demat credit.",
  },
  {
    id: "agreement",
    label: "Believer Agreement signed",
    help: "Conversion terms (cap + discount), information rights, pro-rata, tag-along. No control rights.",
  },
] as const;

export type ChecklistStepId = (typeof CHECKLIST_STEPS)[number]["id"];
