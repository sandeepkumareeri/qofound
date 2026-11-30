"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await createBrowserSupabaseClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`,
    });
    setLoading(false);
    // Rate limits are the only error worth surfacing; never reveal whether an account exists.
    if (error && /rate|limit|seconds/i.test(error.message)) {
      toast.error("Too many requests. Please wait a few minutes and try again.");
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <AuthShell
        title="Check your inbox."
        subtitle="We've sent you a link to choose a new password."
        footer={
          <>
            Remembered it?{" "}
            <Link href="/auth/login" className="font-medium text-brand-forest underline underline-offset-4">
              Back to sign in
            </Link>
          </>
        }
      >
        <div className="rounded-2xl border border-line bg-white p-6">
          <MailCheck className="h-8 w-8 text-brand-forest" />
          <p className="mt-4 text-ink">
            If an account exists for <strong className="font-medium">{email}</strong>, a reset link is on its way.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Open the link in <strong className="font-medium">this same browser</strong>. It can take a minute to
            arrive — check your spam or promotions folder too.
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/auth/login" className="font-medium text-brand-forest underline underline-offset-4">
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-ink">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="field"
            placeholder="you@company.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Sending…" : (
            <>
              Send reset link <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
