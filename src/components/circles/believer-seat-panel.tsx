"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setSeatVisibility, withdrawSeat } from "@/lib/actions/circles";
import { formatInr, percentPerSeat, totalRaise, valuationCap } from "@/lib/circle-math";

type SeatStatus = "requested" | "invited" | "declined" | "confirmed" | "withdrawn";

const STATUS_COPY: Record<SeatStatus, { label: string; body: string }> = {
  requested: {
    label: "Request sent",
    body: "The founder is reviewing requests. You'll see the seat terms here if you're invited.",
  },
  invited: {
    label: "You're invited",
    body: "The founder has invited you to take a Believer Seat. The terms below are private to you.",
  },
  declined: {
    label: "Not selected this time",
    body: "The founder chose other believers for this circle. You can still follow the company.",
  },
  withdrawn: { label: "Request withdrawn", body: "You withdrew your request for this circle." },
  confirmed: {
    label: "Confirmed First Believer",
    body: "Your seat is confirmed. Thank you for believing first.",
  },
};

const NEXT_STEPS = [
  "The founder will send you a private offer letter (PAS-4) and an application form, by name.",
  "You'll share your PAN, address proof and bank details (and demat details if required).",
  "You pay the seat amount from your own bank account into the company's separate share application account — never cash, never via Qofound.",
  "The company allots your shares/CCPS within 60 days, or refunds you within 15 days after that.",
  "You receive your offer letter and signed application, a payment acknowledgement, an allotment letter, a share certificate or demat credit, and your entry in the Register of Members.",
  "You sign a short Believer Agreement (conversion terms, information rights, pro-rata, tag-along).",
  "The founder confirms your seat on Qofound, and you can choose to show your First Believer badge.",
];

export function BelieverSeatPanel({
  request,
  terms,
  poolPercent,
  seatsTotal,
}: {
  request: { id: string; status: string; show_publicly: boolean; seat_number: number | null };
  terms: { seat_amount_inr: number; instrument: string; discount_percent: number } | null;
  poolPercent: number;
  seatsTotal: number;
}) {
  const status = (request.status as SeatStatus) ?? "requested";
  const copy = STATUS_COPY[status] ?? STATUS_COPY.requested;
  const [showPublicly, setShowPublicly] = useState(request.show_publicly);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const withdraw = () =>
    startTransition(async () => {
      const r = await withdrawSeat(request.id);
      if (r.error) return void toast.error("Couldn't withdraw. Please try again.");
      toast.success("Request withdrawn");
      router.refresh();
    });

  const toggleVisibility = (next: boolean) =>
    startTransition(async () => {
      const r = await setSeatVisibility(request.id, next);
      if (r.error) return void toast.error("Couldn't update. Please try again.");
      setShowPublicly(next);
      toast.success(next ? "Your name is now shown on the circle" : "Your name is hidden");
      router.refresh();
    });

  const showTerms = terms && (status === "invited" || status === "confirmed");
  const raise = terms ? totalRaise(seatsTotal, terms.seat_amount_inr) : 0;
  const cap = valuationCap(raise, poolPercent);
  const perSeat = percentPerSeat(poolPercent, seatsTotal);

  return (
    <div className="rounded-2xl border border-brand-forest/25 bg-brand-pale-green/50 p-5">
      <p className="eyebrow text-brand-secondary">Your seat</p>
      <p className="mt-2 text-lg font-semibold tracking-tight text-ink">
        {copy.label}
        {status === "confirmed" && request.seat_number ? ` · Seat #${request.seat_number}` : ""}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{copy.body}</p>

      {showTerms && terms && (
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-sm">
          <div className="bg-white p-3">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Seat amount</dt>
            <dd className="mt-1 font-medium text-ink">{formatInr(terms.seat_amount_inr)}</dd>
          </div>
          <div className="bg-white p-3">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Instrument</dt>
            <dd className="mt-1 font-medium text-ink">
              {terms.instrument === "ccps" ? "CCPS (converts later)" : "Equity shares"}
            </dd>
          </div>
          <div className="bg-white p-3">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Each seat converts to</dt>
            <dd className="mt-1 font-medium text-ink">at least {perSeat.toFixed(2).replace(/\.?0+$/, "")}%</dd>
          </div>
          <div className="bg-white p-3">
            <dt className="eyebrow text-[10px] text-brand-muted-text">Valuation cap</dt>
            <dd className="mt-1 font-medium text-ink">{formatInr(cap)}</dd>
          </div>
          {terms.instrument === "ccps" && (
            <div className="col-span-2 bg-white p-3">
              <dt className="eyebrow text-[10px] text-brand-muted-text">Discount to next round</dt>
              <dd className="mt-1 font-medium text-ink">{terms.discount_percent}%</dd>
            </div>
          )}
        </dl>
      )}

      {status === "invited" && (
        <div className="mt-5">
          <p className="text-sm font-medium text-ink">What happens next</p>
          <ol className="mt-3 space-y-2.5">
            {NEXT_STEPS.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                <span className="font-mono text-brand-gold">{String(i + 1).padStart(2, "0")}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {status === "confirmed" && (
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={showPublicly}
            disabled={pending}
            onChange={(e) => toggleVisibility(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-forest"
          />
          <span>Show my name publicly as a First Believer of this company</span>
        </label>
      )}

      {(status === "requested" || status === "invited") && (
        <button type="button" onClick={withdraw} disabled={pending} className="btn-secondary mt-5 w-full">
          {pending ? "Withdrawing…" : "Withdraw my request"}
        </button>
      )}

      {showTerms && (
        <p className="mt-5 text-xs leading-relaxed text-brand-muted-text">
          Your share certificate or demat credit is your legal proof of ownership. Your Qofound
          badge is recognition only.
        </p>
      )}
    </div>
  );
}
