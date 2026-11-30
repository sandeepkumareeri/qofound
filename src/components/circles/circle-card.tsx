import { getCirclePublic } from "@/lib/actions/circles";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RequestSeatDialog } from "./request-seat-dialog";

interface CircleCardProps {
  companyId: string;
  /** Hide the "request a seat" CTA (e.g. when the viewer is the founder). */
  hideRequest?: boolean;
}

/** Public-facing Circle of First Believers card shown on a company passport. */
export async function CircleCard({ companyId, hideRequest = false }: CircleCardProps) {
  const { circle, error } = await getCirclePublic(companyId);

  if (error || !circle) {
    return (
      <Card className="rounded-2xl border border-line bg-white p-6">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Believer Circle</CardTitle>
          <CardDescription>
            This company has not opened a Circle of First Believers yet.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const c = circle as Record<string, unknown>;
  const circleData = (c.circle ?? {}) as Record<string, unknown>;
  const confirmedCount = Number(c.confirmed_count ?? 0);
  const seats = (c.seats ?? []) as Array<{
    seat_number?: number | null;
    display_name?: string | null;
  }>;

  const status = (circleData.status ?? "draft") as string;
  const isOpen = status === "open";
  const seatsTotal = Number(circleData.seats_total ?? 0);
  const poolPercent = Number(circleData.pool_percent ?? 0);

  return (
    <Card className="rounded-2xl border border-line bg-white p-6">
      <CardHeader className="grid grid-cols-2 items-center gap-4 pb-2">
        <div>
          <CardTitle className="text-sm font-semibold">Believer Circle</CardTitle>
          <CardDescription>
            {status === "open"
              ? "Open to first believers"
              : status === "closed"
              ? "This circle is closed"
              : "Circle is in draft — not yet open to requests"}.
          </CardDescription>
        </div>
        <Badge variant={isOpen ? "default" : "secondary"}>
          {isOpen ? "Open" : status === "closed" ? "Closed" : "Draft"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-paper p-4">
            <div className="text-[10px] font-medium text-brand-muted-text uppercase tracking-wider">
              Confirmed seats
            </div>
            <div className="mt-1 text-2xl font-semibold text-ink">
              {confirmedCount} / {seatsTotal}
            </div>
          </div>
          <div className="rounded-xl bg-paper p-4">
            <div className="text-[10px] font-medium text-brand-muted-text uppercase tracking-wider">
              Equity pool
            </div>
            <div className="mt-1 text-2xl font-semibold text-ink">{poolPercent}%</div>
          </div>
        </div>
        {(circleData.founder_note as string | undefined) && (
          <div className="rounded-lg border border-line bg-paper-2 p-4">
            <p className="text-sm leading-relaxed text-ink-soft">
              {circleData.founder_note as string}
            </p>
          </div>
        )}
        {seats.length > 0 && (
          <section>
            <h3 className="text-[10px] font-medium text-brand-muted-text uppercase tracking-wider mb-3">
              First believers
            </h3>
            <div className="flex flex-wrap gap-2">
              {seats.map((s) => (
                <span
                  key={String(s.seat_number)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink"
                >
                  {`${s.seat_number}. ${s.display_name ?? "Believer"}`}
                </span>
              ))}
            </div>
          </section>
        )}
      </CardContent>
      {!hideRequest && isOpen && (
        <CardFooter className="pt-4">
          <RequestSeatDialog companyId={companyId} />
        </CardFooter>
      )}
    </Card>
  );
}
