"use server";

import { createServerClient } from "@/lib/supabase/server";

export async function getProfile(userId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) return { profile: null, error };
  return { profile: data, error: null };
}
