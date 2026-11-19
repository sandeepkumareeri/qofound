import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Briefcase, Building2, Calendar, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CompanyCardProps {
  company: {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    one_line: string | null;
    industry: string | null;
    country: string | null;
    stage: string | null;
    product_status: string | null;
    is_pilot: boolean | null;
    published: boolean | null;
    created_at: string | null;
  };
  latestMilestone?: { title: string; date: string | null } | null;
  followerCount?: number;
}

export function CompanyCard({ company, latestMilestone, followerCount }: CompanyCardProps) {
  return (
    <Card className="overflow-hidden border-brand-secondary/30 transition hover:border-brand-forest/50">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        {company.logo_url ? (
          <Avatar className="h-10 w-10">
            <AvatarImage src={company.logo_url} alt={`${company.name} logo`} />
            <AvatarFallback>{company.name[0]}</AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-10 w-10 rounded bg-brand-pale-green flex items-center justify-center text-brand-forest font-semibold">
            {company.name[0]}
          </div>
        )}
        <div className="flex flex-col leading-tight min-w-0">
          <Link
            href={`/companies/${company.slug}`}
            className={cn(
              "text-brand-dark-text font-semibold leading-none",
              company.is_pilot ? "text-brand-forest" : "",
            )}
            title={company.name}
          >
            {company.name}
          </Link>
          {company.is_pilot && (
            <Badge variant="outline" className="text-[10px] border-brand-forest/50 bg-brand-pale-green text-brand-forest">
              Pilot
            </Badge>
          )}
          <CardDescription className="text-sm text-brand-muted-text line-clamp-1">
            {company.one_line ?? "No description yet."}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 p-3 text-xs">
        <div className="flex items-center gap-1.5 text-brand-muted-text">
          <Building2 className="h-3 w-3" /> {company.industry ?? "—"}
        </div>
        <div className="flex items-center gap-1.5 text-brand-muted-text">
          <Calendar className="h-3 w-3" /> {company.country ?? "—"}
        </div>
        <div className="flex items-center gap-1.5 text-brand-muted-text">
          <Briefcase className="h-3 w-3" /> {company.stage ?? "—"}
        </div>
        <div className="flex items-center gap-1.5 text-brand-muted-text">
          <TrendingUp className="h-3 w-3" /> {company.product_status ?? "—"}
        </div>
      </CardContent>
      {latestMilestone && (
        <CardFooter className="border-t border-brand-secondary/20 p-3 gap-2">
          <div className="flex items-center gap-2 text-xs text-brand-muted-text">
            <Calendar className="h-3 w-3 shrink-0" />
            <span className="font-medium text-brand-dark-text">Latest milestone:</span>{" "}
            <span className="line-clamp-1">{latestMilestone.title}</span>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
