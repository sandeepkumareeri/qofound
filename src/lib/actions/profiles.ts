"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function ensureProfile({
  id,
  email,
  full_name,
  role = "believer",
}: {
  id: string;
  email: string | null;
  full_name: string | null;
  role?: "founder" | "believer" | "admin";
}) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .upsert(
      { id, email, full_name, role },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error) return { profile: null, error };
  revalidatePath("/dashboard");
  return { profile: data, error: null };
}

export async function getProfile(userId: string) {
  const supabase = await createServerClientFromImport();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) return { profile: null, error };
  return { profile: data, error: null };
}

import { createServerClient } from "@/lib/supabase/server";
function createServerClientFromImport() {
  return createServerClient();
}
