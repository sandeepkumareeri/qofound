"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck, Rocket, Telescope } from "lucide-react";
import { toast } from "sonner";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { cn } from "@/lib/utils";
import { safeNext } from "@/lib/safe-next";

type Role = "founder" | "believer";

const ROLES: { value: Role; title: string; body: string; icon: React.ReactNode }[] = [
  {
    value: "founder",
    title: "Founder",
    body: "I'm building a company and want a Company Passport.",
    icon: <Rocket className="h-5 w-5" />,
  },
  {
    value: "believer",
    title: "Early believer",
    body: "I want to discover and follow companies early.",
    icon: <Telescope className="h-5 w-5" />,
  },
];

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<Role>("founder");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  // Where to go after signup, e.g. back to the circle the visitor came from.
  const [nextPath, setNextPath] = useState<string | null>(null);
  const router = useRouter();

  // Preselect the role from ?role=founder|believer (landing-page CTAs).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get("role");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (r === "founder" || r === "believer") setRole(r);
    setNextPath(safeNext(params.get("next")));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const next = nextPath ?? (role === "founder" ? "/dashboard/create" : "/companies");
    const { data, error } = await createBrowserSupabaseClient().auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data.user) {
      toast.error("Sign up failed. Please try again.");
      return;
    }

    // The profile row is created by a database trigger on auth.users.
    if (!data.session) {
      // Email confirmation is enabled: no session until the link is clicked.
      setSentTo(email);
      return;
    }

    toast.success("Welcome to Qofound");
    router.push(next);
    router.refresh();
  };

  if (sentTo) {
    return (
      <AuthShell
        title="Check your inbox."
        subtitle="One last step to join Cohort 01."
        footer={
          <>
            Wrong address?{" "}
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className="font-medium text-brand-forest underline underline-offset-4"
            >
              Start again
            </button>
          </>
        }
      >
        <div className="rounded-2xl border border-line bg-white p-6">
          <MailCheck className="h-8 w-8 text-brand-forest" />
          <p className="mt-4 text-ink">
            We sent a confirmation link to <strong className="font-medium">{sentTo}</strong>.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Click the link to activate your account. It can take a minute to arrive — check your
            spam or promotions folder if you don&rsquo;t see it.
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Join Qofound."
      subtitle="Create your account. It takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={nextPath ? `/auth/login?next=${encodeURIComponent(nextPath)}` : "/auth/login"}
            className="font-medium text-brand-forest underline underline-offset-4"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset>
          <legend className="mb-3 text-sm font-medium text-ink">I&rsquo;m joining as</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label
                key={r.value}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-xl border bg-white p-4 transition",
                  role === r.value
                    ? "border-brand-forest ring-3 ring-brand-forest/10"
                    : "border-line hover:border-line-strong"
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={role === r.value}
                  onChange={() => setRole(r.value)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full",
                    role === r.value ? "bg-brand-forest text-paper" : "bg-paper-2 text-ink-soft"
                  )}
                >
                  {r.icon}
                </span>
                <span className="mt-3 font-medium text-ink">{r.title}</span>
                <span className="mt-1 text-xs leading-relaxed text-ink-soft">{r.body}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="full_name" className="text-sm font-medium text-ink">
            Full name
          </label>
          <input
            id="full_name"
            className="field"
            placeholder="Ada Lovelace"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>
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
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-ink">
            Password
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

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Creating your account…" : (
            <>
              {role === "founder" ? "Apply as a founder" : "Join as an early believer"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="text-xs leading-relaxed text-brand-muted-text">
          By joining you agree that Qofound is a non-transactional platform: it does not offer
          securities, collect investment money or give investment advice.
        </p>
      </form>
    </AuthShell>
  );
}
