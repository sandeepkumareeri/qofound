import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCirclePublic, getMySeatForCircle } from "@/lib/actions/circles";
import { percentPerSeat } from "@/lib/circle-math";
import { RequestSeatDialog } from "./request-seat-dialog";
import { BelieverSeatPanel } from "./believer-seat-panel";

type PublicCircle = {
  circle: {
    id: string;
    status: "open" | "closed";
    seats_total: number;
    pool_percent: number;
    min_seats: number;
    perks: string[] | null;
    founder_note: string | null;
  };
  confirmed_count: number;
  seats: { seat_number: number; display_name: string | null }[];
};

const NOTICE =
  "Founder-declared, non-binding. This is not an offer of securities. Qofound does not collect or hold money. Any investment happens directly with the founder under applicable law.";

/** Circle of First Believers card on a company passport (server component). */
export async function CircleCard({
  companyId,
  companySlug,
  companyName,
  viewerId,
  isFounder,
}: {
  companyId: string;
  companySlug: string;
  companyName: string;
  viewerId: string | null;
  isFounder: boolean;
}) {
  const { circle: raw } = await getCirclePublic(companyId);
  const data = raw as PublicCircle | null;

  // No public circle: only the founder sees a prompt; everyone else sees nothing.
  if (!data?.circle) {
    if (!isFounder) return null;
    return (
      <Link
        href={`/dashboard/${companySlug}/edit`}
        className="group flex items-center justify-between rounded-2xl border border-dashed border-line-strong bg-white p-6 transition hover:border-brand-forest"
      >
        <span>
          <span className="eyebrow block text-brand-secondary">Circle of First Believers</span>
          <span className="mt-2 block font-medium text-ink">Set up your Circle of 10</span>
          <span className="mt-1 block text-sm text-ink-soft">
            Open the Believer Circle tab in your dashboard. It stays private until you open it.
          </span>
        </span>
        <ArrowUpRight className="h-5 w-5 shrink-0 text-brand-muted-text transition group-hover:text-brand-forest" />
      </Link>
    );
  }

  const { circle, confirmed_count: confirmed, seats } = data;
  const isOpen = circle.status === "open";
  const perSeat = percentPerSeat(Number(circle.pool_percent), circle.seats_total);
  const perks = (circle.perks ?? []).filter(Boolean);
  const named = seats.filter((s) => s.display_name);

  // Viewer-specific state (signed-in, non-founder believers only).
  let mySeat: Awaited<ReturnType<typeof getMySeatForCircle>> | null = null;
  if (viewerId && !isFounder) {
    mySeat = await getMySeatForCircle(circle.id);
  }
  const myRequest = mySeat && "request" in mySeat ? mySeat.request : null;
  const myTerms = (mySeat && "terms" in mySeat ? mySeat.terms : null) ?? null;

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className="border-b border-line bg-paper-2/60 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow text-brand-secondary">Circle of First Believers</p>
          <span
            className={`eyebrow rounded-full px-3 py-1 text-[10px] ${
              isOpen
                ? "border border-brand-forest/30 bg-brand-pale-green text-brand-forest"
                : "border border-line bg-white text-brand-muted-text"
            }`}
          >
            {isOpen ? "Open to requests" : "Circle closed"}
          </span>
        </div>
        <h2 className="display mt-4 text-3xl text-ink md:text-4xl">
          {circle.seats_total} seats for the people who believe first.
        </h2>

        {/* Seat dots */}
        <div className="mt-6 flex flex-wrap gap-2" aria-label={`${confirmed} of ${circle.seats_total} seats confirmed`}>
          {Array.from({ length: circle.seats_total }, (_, i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full ${
                i < confirmed ? "bg-brand-forest" : "border border-line-strong bg-white"
              }`}
            />
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          <strong className="font-medium text-ink">{confirmed}</strong> of {circle.seats_total} seats
          confirmed
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
          <div className="bg-white p-4">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Reserved for believers</dt>
            <dd className="mt-1 text-xl font-semibold text-ink">{Number(circle.pool_percent)}%</dd>
          </div>
          <div className="bg-white p-4">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Each seat</dt>
            <dd className="mt-1 text-xl font-semibold text-ink">
              at least {perSeat.toFixed(2).replace(/\.?0+$/, "")}%
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-6 p-6 md:p-8">
        {circle.founder_note && (
          <blockquote className="border-l-2 border-brand-gold pl-4 leading-relaxed text-ink">
            {circle.founder_note}
            <span className="mt-2 block text-xs text-brand-muted-text">— Founder, {companyName}</span>
          </blockquote>
        )}

        {perks.length > 0 && (
          <div>
            <p className="eyebrow text-[10px] text-brand-muted-text">Believer perks</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {perks.map((p) => (
                <li key={p} className="rounded-full bg-paper-2 px-3 py-1.5 text-sm text-ink-soft">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        )}

        {seats.length > 0 && (
          <div>
            <p className="eyebrow text-[10px] text-brand-muted-text">First believers</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {seats.map((s) => (
                <li
                  key={s.seat_number}
                  className="rounded-full border border-line px-3 py-1.5 text-sm text-ink"
                >
                  <span className="font-mono text-brand-gold">#{s.seat_number}</span>{" "}
                  {s.display_name ?? "Anonymous believer"}
                </li>
              ))}
            </ul>
            {named.length < seats.length && (
              <p className="mt-2 text-xs text-brand-muted-text">Some believers choose to stay anonymous.</p>
            )}
          </div>
        )}

        {/* Viewer state */}
        {isFounder ? (
          <Link href={`/dashboard/${companySlug}/edit`} className="btn-secondary w-full">
            Manage your circle and requests
          </Link>
        ) : myRequest ? (
          <BelieverSeatPanel
            request={myRequest}
            terms={myTerms}
            poolPercent={Number(circle.pool_percent)}
            seatsTotal={circle.seats_total}
          />
        ) : isOpen ? (
          <RequestSeatDialog circleId={circle.id} signedIn={Boolean(viewerId)} companyName={companyName} />
        ) : null}

        <p className="text-xs leading-relaxed text-brand-muted-text">{NOTICE}</p>
      </div>
    </section>
  );
}
