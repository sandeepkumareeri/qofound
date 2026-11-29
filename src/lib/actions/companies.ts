"use server";

import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { companyFormSchema, type CompanyFormValues } from "@/lib/validations";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Database } from "@/lib/database.types";

type CompanyRow = Database["public"]["Tables"]["companies"]["Row"];

export async function getCurrentUser() {
  const supabase = await createServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { user: null, error };
  return { user, error: null };
}

export async function listPublishedCompanies(filters?: {
  industry?: string;
  country?: string;
  stage?: string;
  productStatus?: string;
  search?: string;
}) {
  const supabase = await createServerClient();
  let query = supabase
    .from("companies")
    .select(`
      *,
      milestones (title, date, status, created_at)
    `)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (filters?.industry) query = query.eq("industry", filters.industry);
  if (filters?.country) query = query.eq("country", filters.country);
  if (filters?.stage) query = query.eq("stage", filters.stage);
  if (filters?.productStatus)
    query = query.eq("product_status", filters.productStatus);
  if (filters?.search) {
    // Strip characters that have meaning in PostgREST filter strings.
    const s = filters.search.replace(/[,()%*\\]/g, " ").trim().slice(0, 80);
    if (s) {
      query = query.or(
        `name.ilike.%${s}%,one_line.ilike.%${s}%,description.ilike.%${s}%`
      );
    }
  }

  const { data, error } = await query;
  if (error) return { companies: [] as CompanyRow[], error };

  const companies = (data ?? []).map((company) => {
    const milestones = (company as any).milestones ?? [];
    const achieved = milestones
      .filter((m: any) => m.status === "achieved")
      .sort((a: any, b: any) =>
        new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime()
      );
    return {
      ...company,
      latestMilestone:
        achieved[0] ?? milestones[milestones.length - 1] ?? null,
    };
  });
  return { companies, error: null };
}

export async function getCompanyBySlug(slug: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("*, company_members(role), milestones(*), evidence(*), company_updates!left(title, body, published_at, created_at, created_by)")
    .eq("slug", slug)
    .single();
  if (error) return { company: null as CompanyRow | null, error };
  return { company: data as CompanyRow, error: null };
}

export async function getCompanyForFounder(slug: string, userId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("slug", slug)
    .eq("founder_id", userId)
    .single();
  if (error) return { company: null as CompanyRow | null, error };
  return { company: data, error: null };
}

export async function createCompany(values: CompanyFormValues) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const parsed = companyFormSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const data = parsed.data;
  let slug = data.slug;

  const supabase = await createServerClient();

  // Ensure slug uniqueness.
  let attempt = 0;
  while (true) {
    const { data: existing } = await supabase
      .from("companies")
      .select("id")
      .eq("slug", slug)
      .single();
    if (!existing) break;
    attempt++;
    slug = `${data.slug}-${attempt}`;
    if (attempt > 10) {
      return { error: new Error("Could not generate a unique slug") };
    }
  }

  const team: any[] = [];
  const foundedYear = data.founded_year ? Number(data.founded_year) : null;

  const { data: company, error: insertError } = await supabase
    .from("companies")
    .insert({
      slug,
      name: data.name,
      one_line: data.one_line || null,
      description: data.description || null,
      industry: data.industry || null,
      country: data.country || null,
      city: data.city || null,
      stage: data.stage || null,
      product_status: data.product_status || null,
      website: data.website || null,
      founded_year: foundedYear,
      founder_id: user.id,
      team,
      problem: data.problem || null,
      solution: data.solution || null,
      product: data.product || null,
      market: data.market || null,
      business_model: data.business_model || null,
      funding_history_declaration:
        data.funding_history_declaration ||
        "No external equity investment has been received.",
      first_believer_round: !!data.first_believer_round,
      first_believer_round_details: data.first_believer_round_details || null,
      roadmap: [],
      published: false,
    })
    .select()
    .single();

  if (insertError) return { error: insertError };

  // Audit log.
  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "company.create",
    target_type: "company",
    target_id: company.id,
    metadata: { slug: company.slug, name: company.name },
  });

  revalidatePath("/companies");
  revalidatePath("/dashboard");
  return { company, error: null };
}

export async function updateCompany(
  slug: string,
  userId: string,
  values: Partial<CompanyFormValues> & { publish?: boolean }
) {
  const supabase = await createServerClient();

  const { company } = await getCompanyForFounder(slug, userId);
  if (!company) {
    return { error: new Error("Company not found or you are not the founder") };
  }

  const parsed = companyFormSchema.partial().safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const data = parsed.data;
  const foundedYear = data.founded_year != null && data.founded_year !== ""
    ? Number(data.founded_year)
    : company.founded_year;

  const { data: updated, error } = await supabase
    .from("companies")
    .update({
      name: data.name ?? company.name,
      one_line: data.one_line ?? undefined,
      description: data.description ?? undefined,
      industry: data.industry ?? undefined,
      country: data.country ?? undefined,
      city: data.city ?? undefined,
      stage: data.stage ?? undefined,
      product_status: data.product_status ?? undefined,
      website: data.website ?? undefined,
      founded_year: foundedYear,
      problem: data.problem ?? undefined,
      solution: data.solution ?? undefined,
      product: data.product ?? undefined,
      market: data.market ?? undefined,
      business_model: data.business_model ?? undefined,
      funding_history_declaration:
        data.funding_history_declaration ?? undefined,
      first_believer_round:
        data.first_believer_round ?? company.first_believer_round,
      first_believer_round_details:
        data.first_believer_round_details ?? undefined,
      published:
        values.publish ?? company.published ?? false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", company.id)
    .select()
    .single();

  if (error) return { error };

  await supabase.from("audit_log").insert({
    actor_id: userId,
    action: "company.update",
    target_type: "company",
    target_id: company.id,
    metadata: { published: values.publish ?? false },
  });

  revalidatePath(`/companies/${slug}`);
  revalidatePath("/dashboard");
  return { company: updated, error: null };
}

export async function togglePublish(slug: string, userId: string, publish: boolean) {
  return updateCompany(slug, userId, { publish });
}

export type { CompanyRow };
