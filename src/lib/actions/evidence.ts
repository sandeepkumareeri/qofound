"use server";

import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { evidenceFormSchema, type EvidenceFormValues } from "@/lib/validations";
import { getCurrentUser } from "./companies";

const EVIDENCE_BUCKET = "evidence";

export async function addEvidence(
  companyId: string,
  values: EvidenceFormValues,
  file?: File
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const parsed = evidenceFormSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const supabase = await createServerClient();

  // Verify ownership of the company.
  const { data: company } = await supabase
    .from("companies")
    .select("founder_id, slug")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  let fileUrl: string | null = null;
  let fileType: string | null = null;

  if (file) {
    const admin = createAdminClient();
    const ext = file.name.split(".").pop() ?? "bin";
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const filePath = `evidence/${companyId}/${fileName}`;

    const { error: uploadError } = await admin.storage
      .from(EVIDENCE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
      });

    if (uploadError) return { error: uploadError };

    const { data: urlData } = await admin.storage
      .from(EVIDENCE_BUCKET)
      .createSignedUrl(filePath, 60 * 60 * 24 * 365);

    fileUrl = urlData?.signedUrl ?? null;
    fileType = file.type || null;
  }

  const { data, error: insertError } = await supabase
    .from("evidence")
    .insert({
      company_id: companyId,
      title: values.title,
      description: values.description || null,
      file_url: fileUrl,
      file_type: fileType,
      label: "founder_submitted", // reviewed/verified are admin-only
      uploaded_by: user.id,
    })
    .select()
    .single();

  if (insertError) return { error: insertError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "evidence.create",
    target_type: "evidence",
    target_id: data.id,
    metadata: { company_id: companyId, label: data.label },
  });

  revalidatePath(`/dashboard/${company.slug}/edit`);
  return { evidence: data, error: null };
}

export async function getEvidenceUrl(evidenceId: string, companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated"), url: null };
  }

  const supabase = await createServerClient();

  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", companyId)
    .single();
  if (!company || company.founder_id !== user.id) {
    return { error: new Error("Not authorised"), url: null };
  }

  const { data: evidence } = await supabase
    .from("evidence")
    .select("file_url")
    .eq("id", evidenceId)
    .eq("company_id", companyId)
    .single();

  if (!evidence?.file_url) {
    return { error: new Error("No file"), url: null };
  }

  // The stored file_url is a signed URL; for private storage we regenerate a
  // short-lived signed URL from the object path. Here we keep it simple and
  // return the stored URL if it is already a full URL.
  return { url: evidence.file_url, error: null };
}

export async function updateEvidenceLabel(
  evidenceId: string,
  companyId: string,
  label: "founder_submitted" | "reviewed" | "independently_verified",
  verifierId: string | null
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Only admins may apply "reviewed" / "independently_verified". Founders can
  // never grade their own evidence (also enforced by a DB trigger).
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return { error: new Error("Only an admin can change evidence labels") };
  }
  verifierId = user.id;

  // Admins are not covered by the founder RLS policy, so write with the
  // service-role client (authorisation was checked above).
  const { data, error: updateError } = await createAdminClient()
    .from("evidence")
    .update({
      label,
      verified_by: label === "independently_verified" ? verifierId : null,
      verified_at:
        label === "independently_verified" ? new Date().toISOString() : null,
    })
    .eq("id", evidenceId)
    .eq("company_id", companyId)
    .select()
    .single();

  if (updateError) return { error: updateError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "evidence.label.update",
    target_type: "evidence",
    target_id: evidenceId,
    metadata: { label },
  });

  revalidatePath(`/dashboard/${companyId}/edit`);
  return { evidence: data, error: null };
}

export async function listEvidence(companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) return { evidence: [] as any[], error };

  const supabase = await createServerClient();
  const { data, error: listError } = await supabase
    .from("evidence")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: true });

  if (listError) return { evidence: [], error: listError };
  return { evidence: data ?? [], error: null };
}
