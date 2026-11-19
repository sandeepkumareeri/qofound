"use server";

import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { milestoneFormSchema, type MilestoneFormValues } from "@/lib/validations";
import { getCurrentUser } from "./companies";

export async function addMilestone(companyId: string, values: MilestoneFormValues) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const parsed = milestoneFormSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const supabase = await createServerClient();

  // Verify ownership.
  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: insertError } = await supabase
    .from("milestones")
    .insert({
      company_id: companyId,
      title: values.title,
      description: values.description || null,
      date: values.date || null,
      status: values.status,
      evidence_links: [],
    })
    .select()
    .single();

  if (insertError) return { error: insertError };
  if (!data) return { error: new Error("Failed to create milestone") };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "milestone.create",
    target_type: "milestone",
    target_id: data.id,
    metadata: { company_id: companyId },
  });

  revalidatePath(`/dashboard/${companyId}/edit`);
  revalidatePath(`/companies`);
  return { milestone: data, error: null };
}

export async function updateMilestone(
  milestoneId: string,
  companyId: string,
  values: Partial<MilestoneFormValues>
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: updateError } = await supabase
    .from("milestones")
    .update(values)
    .eq("id", milestoneId)
    .eq("company_id", companyId)
    .select()
    .single();

  if (updateError) return { error: updateError };

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { milestone: data, error: null };
}

export async function deleteMilestone(milestoneId: string, companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { error: deleteError } = await supabase
    .from("milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("company_id", companyId);

  if (deleteError) return { error: deleteError };

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { error: null };
}

export async function listMilestones(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) return { milestones: [] as any[], error };

  const supabase = await createServerClient();
  const { data, error: listError } = await supabase
    .from("milestones")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: true });

  if (listError) return { milestones: [], error: listError };
  return { milestones: data ?? [], error: null };
}
