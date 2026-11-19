"use client";

import { useEffect, useState, type ReactNode, createContext, useContext } from "react";
import { Toaster } from "@/components/ui/toast";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const SupabaseContext = createContext<
  ReturnType<typeof createBrowserSupabaseClient> | null
>(null);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [supabase, setSupabase] = useState<
    ReturnType<typeof createBrowserSupabaseClient> | null
  >(null);

  useEffect(() => {
    const client = createBrowserSupabaseClient();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupabase(client);
    const { data } = client.auth.onAuthStateChange(() => {
      // Session changes are reflected via cookies; keep the client alive.
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  if (!supabase) return null;
  return (
    <SupabaseContext.Provider value={supabase}>
      {children}
      <Toaster />
    </SupabaseContext.Provider>
  );
}

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error("useSupabase must be used within a SupabaseProvider");
  }
  return context;
}
