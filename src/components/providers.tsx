"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

type BrowserClient = ReturnType<typeof createBrowserSupabaseClient>;

const SupabaseContext = createContext<BrowserClient | null>(null);

/**
 * Provides a lazily-created browser Supabase client.
 *
 * Children always render (including on the server). Previously this returned
 * null until mount, which shipped an empty HTML document for every page.
 */
export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [client] = useState<BrowserClient | null>(() =>
    typeof window === "undefined" ? null : createBrowserSupabaseClient()
  );
  return <SupabaseContext.Provider value={client}>{children}</SupabaseContext.Provider>;
}

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error("useSupabase must be used in the browser within a SupabaseProvider");
  }
  return context;
}
