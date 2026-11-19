"use server";

import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { companyUpdateSchema } from "@/lib/validations";
import { getCurrentUser } from "./companies";

export async function addCompanyUpdate(
  companyId: string,
  values: { title: string; body: string; publish?: boolean }
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const parsed = companyUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const supabase = await createServerClient();

  const { data: company } = await supabase
    .from("companies")
    .select("founder_id, slug")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: insertError } = await supabase
    .from("company_updates")
    .insert({
      company_id: companyId,
      title: values.title,
      body: values.body,
      published_at: values.publish ? new Date().toISOString() : null,
      created_by: user.id,
    })
    .select()
    .single();

  if (insertError) return { error: insertError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "company.update.create",
    target_type: "company_update",
    target_id: data.id,
    metadata: { company_id: companyId, published: !!values.publish },
  });

  revalidatePath(`/dashboard/${company.slug}/edit`);
  revalidatePath(`/companies/${company.slug}`);
  return { update: data, error: null };
}

export async function listUpdates(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) return { updates: [] as any[], error };

  const supabase = await createServerClient();
  const { data, error: listError } = await supabase
    .from("company_updates")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (listError) return { updates: [], error: listError };
  return { updates: data ?? [], error: null };
}
