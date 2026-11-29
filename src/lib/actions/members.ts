"use server";

import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./companies";

export async function listCompanyMembers(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { members: [] as any[], error };
  }

  const supabase = await createServerClient();
  const { data, error: listError } = await supabase
    .from("company_members")
    .select("*, profile:profiles(id, full_name)")
    .eq("company_id", companyId)
    .order("created_at", { ascending: true });

  if (listError) return { members: [], error: listError };
  return {
    members: (data ?? []).map((row: any) => ({
      id: row.id,
      role: row.role,
      created_at: row.created_at,
      profile: row.profile
        ? {
            id: row.profile.id,
            full_name: row.profile.full_name,
            email: row.profile.email,
          }
        : null,
    })),
    error: null,
  };
}

export async function addCompanyMember(
  companyId: string,
  values: { profile_id: string; role?: string }
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Verify ownership of the company.
  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: insertError } = await supabase
    .from("company_members")
    .insert({
      company_id: companyId,
      profile_id: values.profile_id,
      role: values.role ?? "member",
    })
    .select()
    .single();

  if (insertError) return { error: insertError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "company_member.create",
    target_type: "company_member",
    target_id: data.id,
    metadata: { company_id: companyId, profile_id: values.profile_id, role: data.role },
  });

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { member: data, error: null };
}

export async function removeCompanyMember(companyId: string, memberId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Verify ownership of the company.
  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  // Prevent removing the founder themselves as a member (founder is implicit).
  const { data: member } = await supabase
    .from("company_members")
    .select("profile_id")
    .eq("id", memberId)
    .eq("company_id", companyId)
    .single();
  if (member && member.profile_id === user.id) {
    return { error: new Error("Cannot remove the founder from the team") };
  }

  const { error: deleteError } = await supabase
    .from("company_members")
    .delete()
    .eq("id", memberId)
    .eq("company_id", companyId);

  if (deleteError) return { error: deleteError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "company_member.delete",
    target_type: "company_member",
    target_id: memberId,
    metadata: { company_id: companyId },
  });

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { error: null };
}

export async function updateCompanyMemberRole(
  companyId: string,
  memberId: string,
  role: string
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Verify ownership of the company.
  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: updateError } = await supabase
    .from("company_members")
    .update({ role })
    .eq("id", memberId)
    .eq("company_id", companyId)
    .select()
    .single();

  if (updateError) return { error: updateError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "company_member.role.update",
    target_type: "company_member",
    target_id: memberId,
    metadata: { company_id: companyId, role },
  });

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { member: data, error: null };
}

export async function findProfileByEmail(email: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { profile: null, error };
  }

  // Emails are not readable by other users (column-level grants), so the
  // lookup runs server-side with the service-role client after the auth check
  // above, and only returns non-sensitive fields.
  const normalized = email.trim().toLowerCase();
  if (!normalized) return { profile: null, error: null };
  const { data, error: listError } = await createAdminClient()
    .from("profiles")
    .select("id, full_name, role")
    .ilike("email", normalized)
    .maybeSingle();

  if (listError || !data) return { profile: null, error: null };
  return { profile: { ...data, email: normalized }, error: null };
}
