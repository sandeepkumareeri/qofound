"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState<"checking" | "ok" | "expired">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // The reset link signs the user in via /auth/callback before landing here.
  useEffect(() => {
    createBrowserSupabaseClient()
      .auth.getUser()
      .then(({ data }) => setReady(data.user ? "ok" : "expired"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return void toast.error("Use at least 8 characters.");
    if (password !== confirm) return void toast.error("The two passwords don't match.");
    setLoading(true);
    const { error } = await createBrowserSupabaseClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return void toast.error(error.message);
    toast.success("Password updated");
    router.push("/dashboard");
    router.refresh();
  };

  if (ready === "checking") {
    return (
      <AuthShell title="One moment…" subtitle="Checking your reset link.">
        <div className="h-24" />
      </AuthShell>
    );
  }

  if (ready === "expired") {
    return (
      <AuthShell
        title="This link has expired."
        subtitle="Reset links work once, for a limited time, in the browser where you requested them."
      >
        <Link href="/auth/forgot-password" className="btn-primary w-full">
          Send a new reset link <ArrowRight className="h-4 w-4" />
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password." subtitle="You'll use it to sign in from now on.">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-ink">
            New password
          </label>
          <input
            id="password"
            type="password"
            className="field"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="confirm" className="text-sm font-medium text-ink">
            Confirm new password
          </label>
          <input
            id="confirm"
            type="password"
            className="field"
            autoComplete="new-password"
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Saving…" : (
            <>
              Save new password <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
