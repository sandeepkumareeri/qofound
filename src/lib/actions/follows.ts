"use server";

import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./companies";

export async function followCompany(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  const { data: existing } = await supabase
    .from("follows")
    .select("id")
    .eq("believer_id", user.id)
    .eq("company_id", companyId)
    .single();

  if (existing) {
    const { error: deleteError } = await supabase
      .from("follows")
      .delete()
      .eq("id", existing.id);
    if (deleteError) return { error: deleteError };
    revalidatePath(`/companies`);
    revalidatePath(`/believer`);
    return { followed: false, error: null };
  }

  const { data, error: insertError } = await supabase
    .from("follows")
    .insert({ believer_id: user.id, company_id: companyId })
    .select()
    .single();

  if (insertError) return { error: insertError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "follow.create",
    target_type: "company",
    target_id: companyId,
  });

  revalidatePath(`/companies`);
  revalidatePath(`/believer`);
  return { followed: true, follow: data, error: null };
}

export async function isFollowing(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) return { following: false };

  const supabase = await createServerClient();
  const { data } = await supabase
    .from("follows")
    .select("id")
    .eq("believer_id", user.id)
    .eq("company_id", companyId)
    .single();
  return { following: Boolean(data) };
}

export async function listFollowedCompanies() {
  const { user, error } = await getCurrentUser();
  if (error || !user) return { companies: [] as any[], error };

  const supabase = await createServerClient();
  const { data, error: followsError } = await supabase
    .from("follows")
    .select("company:companies(*)")
    .eq("believer_id", user.id);

  if (followsError) return { companies: [], error: followsError };
  return {
    companies: (data ?? []).map((row: any) => row.company).filter(Boolean),
    error: null,
  };
}
