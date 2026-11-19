"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[calc(100vh-144px)] items-center justify-center px-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Page not found</CardTitle>
          <CardDescription>
            The page at <code className="font-mono">{pathname}</code> doesn't exist.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-brand-muted-text text-sm mb-6">
            Check the URL or head back to explore companies.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/companies"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-lg bg-brand-forest px-4 py-2 text-sm text-brand-warm-white hover:bg-brand-secondary transition-colors"
            >
              <ArrowRight className="h-4 w-4" /> Explore companies
            </Link>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Refresh
            </Button>
          </div>
        </CardContent>
        <CardFooter>
          <Link href="/" className="text-xs text-brand-muted-text underline underline-offset-4">
            Back to home
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
