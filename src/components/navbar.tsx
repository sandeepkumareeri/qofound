"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowRight, LogOut, Users, LogIn } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/companies", label: "Companies" },
  { href: "/believer", label: "Believers" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ email: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ? { email: data.user.email ?? null } : null);
      setLoading(false);
    });
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setOpen(false);
    router.push("/");
  };

  return (
    <div className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger>
          <Button
            variant="outline"
            size="sm"
            className="md:hidden h-auto px-3 py-2 text-brand-dark-text"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="md:hidden border-brand-forest/20 bg-brand-warm-white">
          <SheetClose className="mb-4">
            <Button variant="ghost" className="w-auto h-8 p-2 text-brand-muted-text">
              <X className="h-5 w-5" />
            </Button>
          </SheetClose>
          <nav className="grid gap-1 px-6 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "bg-brand-pale-green text-brand-forest"
                    : "text-brand-muted-text hover:bg-brand-pale-green hover:text-brand-forest",
                )}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <nav className="hidden md:flex items-center justify-between px-6 py-4 border-b border-border bg-background">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded bg-brand-forest flex items-center justify-center text-brand-warm-white font-bold text-sm">
              Q
            </div>
            <span className="font-bold text-xl text-brand-dark-text tracking-tight">Qofound</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-brand-muted-text">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 transition-colors rounded-md",
                  pathname === link.href
                    ? "text-brand-forest bg-brand-pale-green"
                    : "hover:text-brand-forest hover:bg-brand-pale-green/50",
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm" className="text-brand-dark-text hidden sm:block">
                <Users className="mr-2 h-4 w-4" /> Community
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="text-brand-muted-text">GitHub organisation</DropdownMenuItem>
              <DropdownMenuItem className="text-brand-muted-text">Discussions</DropdownMenuItem>
              <DropdownMenuItem className="text-brand-muted-text">Contributing</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {loading ? null : user ? (
            <>
              <Link href="/companies" className="text-sm font-medium text-brand-muted-text hover:text-brand-forest">
                Explore <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
              <Button
                size="sm"
                onClick={signOut}
                className="text-brand-muted-text hidden sm:block"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/companies" className="text-sm font-medium text-brand-muted-text hover:text-brand-forest">
                Explore <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
              <Link href="/auth/login">
                <Button size="sm" className="text-brand-dark-text hidden sm:block">
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign in
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
