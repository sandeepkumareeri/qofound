"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

export function SupabaseNotice() {
  return (
    <Alert className="bg-brand-pale-green border-brand-forest/40">
      <AlertTriangle className="text-brand-forest" />
      <AlertTitle>Supabase not configured</AlertTitle>
      <AlertDescription>
        Set <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in
        <code className="font-mono text-xs">.env.local</code> (copy from
        <code className="font-mono text-xs">.env.example</code>), then restart the dev server.{" "}
        See <a href="/docs/deployment" className="text-brand-forest underline">the deployment guide</a>.
      </AlertDescription>
    </Alert>
  );
}
