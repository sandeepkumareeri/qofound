"use server";

import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./companies";

export async function listWatchlists() {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { watchlists: [] as any[], error };
  }

  const supabase = await createServerClient();
  const { data, error: listError } = await supabase
    .from("watchlists")
    .select("*, watchlist_items(company_id, companies:company_id(*))")
    .eq("believer_id", user.id)
    .order("created_at", { ascending: false });

  if (listError) return { watchlists: [], error: listError };
  return {
    watchlists: (data ?? []).map((wl: any) => ({
      id: wl.id,
      name: wl.name,
      created_at: wl.created_at,
      items: (wl.watchlist_items ?? []).map((item: any) => item.companies).filter(Boolean),
    })),
    error: null,
  };
}

export async function createWatchlist(name: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();
  const { data, error: insertError } = await supabase
    .from("watchlists")
    .insert({ believer_id: user.id, name })
    .select()
    .single();

  if (insertError) return { error: insertError };

  await supabase.from("audit_log").insert({
    actor_id: user.id,
    action: "watchlist.create",
    target_type: "watchlist",
    target_id: data.id,
    metadata: { name },
  });

  revalidatePath("/believer");
  return { watchlist: data, error: null };
}

export async function addToWatchlist(watchlistId: string, companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Verify ownership of the watchlist.
  const { data: watchlist } = await supabase
    .from("watchlists")
    .select("believer_id")
    .eq("id", watchlistId)
    .single();
  if (!watchlist || watchlist.believer_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { data, error: insertError } = await supabase
    .from("watchlist_items")
    .insert({ watchlist_id: watchlistId, company_id: companyId })
    .select()
    .single();

  if (insertError) return { error: insertError };

  revalidatePath("/believer");
  return { item: data, error: null };
}

export async function removeFromWatchlist(watchlistId: string, companyId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  // Verify ownership of the watchlist.
  const { data: watchlist } = await supabase
    .from("watchlists")
    .select("believer_id")
    .eq("id", watchlistId)
    .single();
  if (!watchlist || watchlist.believer_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { error: deleteError } = await supabase
    .from("watchlist_items")
    .delete()
    .eq("watchlist_id", watchlistId)
    .eq("company_id", companyId);

  if (deleteError) return { error: deleteError };

  revalidatePath("/believer");
  return { error: null };
}

export async function deleteWatchlist(watchlistId: string) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return { error: error ?? new Error("Not authenticated") };
  }

  const supabase = await createServerClient();

  const { data: watchlist } = await supabase
    .from("watchlists")
    .select("believer_id")
    .eq("id", watchlistId)
    .single();
  if (!watchlist || watchlist.believer_id !== user.id) {
    return { error: new Error("Not authorised") };
  }

  const { error: deleteError } = await supabase
    .from("watchlists")
    .delete()
    .eq("id", watchlistId);

  if (deleteError) return { error: deleteError };

  revalidatePath("/believer");
  return { error: null };
}
