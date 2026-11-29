"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/companies", label: "Companies" },
  { href: "/#founders", label: "For founders" },
  { href: "/#believers", label: "For believers" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  const signOut = async () => {
    await createBrowserSupabaseClient().auth.signOut();
    setSignedIn(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-brand-forest text-paper">
        <Link
          href="/auth/signup"
          className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[13px]"
        >
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />
          <span>
            <strong className="font-medium">Cohort 01 is open.</strong>{" "}
            <span className="text-paper/75">Founders and early believers can join today.</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-paper/75" />
        </Link>
      </div>

      <div className="border-b border-line bg-paper/85 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-10">
            <Logo />
            <ul className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink",
                      pathname === link.href && "text-ink"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {signedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="rounded-full px-3.5 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full px-3.5 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="rounded-full px-3.5 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                >
                  Sign in
                </Link>
                <Link href="/auth/signup" className="btn-primary !px-5 !py-2 !text-sm">
                  Join Qofound
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {open && (
          <div className="border-t border-line bg-paper md:hidden">
            <ul className="mx-auto flex max-w-7xl flex-col px-5 py-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-2 py-3 text-base text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2 flex flex-col gap-2 border-t border-line pt-4 pb-2">
                {signedIn ? (
                  <>
                    <Link href="/dashboard" className="btn-secondary">
                      Dashboard
                    </Link>
                    <button type="button" onClick={signOut} className="btn-secondary">
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/signup" className="btn-primary">
                      Join Qofound
                    </Link>
                    <Link href="/auth/login" className="btn-secondary">
                      Sign in
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
