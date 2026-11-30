"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { confirmSeat, declineSeat, inviteSeat } from "@/lib/actions/circles";

export interface SeatRequestItem {
  id: string;
  status: string;
  message: string | null;
  seat_number: number | null;
  show_publicly: boolean;
  created_at: string;
  profiles?: { full_name: string | null } | null;
}

const STATUS_STYLE: Record<string, string> = {
  requested: "border-line bg-paper-2 text-ink-soft",
  invited: "border-brand-gold/40 bg-brand-gold/10 text-brand-gold",
  confirmed: "border-brand-forest/30 bg-brand-pale-green text-brand-forest",
  declined: "border-line bg-white text-brand-muted-text",
  withdrawn: "border-line bg-white text-brand-muted-text",
};

const ATTESTATION =
  "Shares/CCPS have been allotted to this believer and their share certificate or demat credit has been issued.";

/** Founder's list of seat requests with Invite / Decline / Confirm. */
export function SeatRequestsPanel({
  requests,
  checklistReady,
  seatsLeft,
  onChange,
}: {
  requests: SeatRequestItem[];
  /** True when the `allotment` and `certificates` checklist steps are ticked. */
  checklistReady: boolean;
  seatsLeft: number;
  onChange: () => void;
}) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<SeatRequestItem | null>(null);
  const [attested, setAttested] = useState(false);

  const run = async (id: string, fn: () => Promise<{ error: unknown }>, ok: string) => {
    setPendingId(id);
    const result = await fn();
    setPendingId(null);
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Something went wrong.");
      return false;
    }
    toast.success(ok);
    onChange();
    return true;
  };

  const doConfirm = async () => {
    if (!confirming || !attested) return;
    const ok = await run(confirming.id, () => confirmSeat(confirming.id, { attested: true }), "Seat confirmed");
    if (ok) {
      setConfirming(null);
      setAttested(false);
    }
  };

  if (requests.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-sm text-ink-soft">
        No seat requests yet. Share your passport — believers request seats from it.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {requests.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-medium text-ink">{r.profiles?.full_name ?? "Believer"}</span>
                <span className={`eyebrow rounded-full border px-2.5 py-0.5 text-[10px] ${STATUS_STYLE[r.status] ?? STATUS_STYLE.requested}`}>
                  {r.status}
                  {r.status === "confirmed" && r.seat_number ? ` · #${r.seat_number}` : ""}
                </span>
              </div>
              <span className="text-xs text-brand-muted-text">{new Date(r.created_at).toLocaleDateString()}</span>
            </div>

            {r.message && <p className="mt-3 text-sm leading-relaxed text-ink-soft">{r.message}</p>}

            {r.status === "requested" && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-primary !px-5 !py-2 !text-sm"
                  disabled={pendingId === r.id}
                  onClick={() => run(r.id, () => inviteSeat(r.id), "Believer invited")}
                >
                  Invite
                </button>
                <button
                  type="button"
                  className="btn-secondary !px-5 !py-2 !text-sm"
                  disabled={pendingId === r.id}
                  onClick={() => run(r.id, () => declineSeat(r.id), "Request declined")}
                >
                  Decline
                </button>
              </div>
            )}

            {r.status === "invited" && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="btn-primary !px-5 !py-2 !text-sm disabled:opacity-50"
                  disabled={!checklistReady || seatsLeft <= 0 || pendingId === r.id}
                  onClick={() => {
                    setAttested(false);
                    setConfirming(r);
                  }}
                >
                  Confirm seat
                </button>
                <button
                  type="button"
                  className="btn-secondary !px-5 !py-2 !text-sm"
                  disabled={pendingId === r.id}
                  onClick={() => run(r.id, () => declineSeat(r.id), "Invitation withdrawn")}
                >
                  Decline
                </button>
                {!checklistReady && (
                  <span className="text-xs text-brand-muted-text">
                    Tick &ldquo;Shares/CCPS allotted&rdquo; and &ldquo;Certificates / demat issued&rdquo; in the legal
                    checklist first.
                  </span>
                )}
                {checklistReady && seatsLeft <= 0 && (
                  <span className="text-xs text-brand-muted-text">All seats are confirmed.</span>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      {confirming && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-seat-title"
          onClick={(e) => e.target === e.currentTarget && setConfirming(null)}
        >
          <div className="w-full rounded-t-3xl bg-paper p-6 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="confirm-seat-title" className="display text-3xl text-ink">
                Confirm {confirming.profiles?.full_name ?? "this believer"}&rsquo;s seat
              </h2>
              <button
                type="button"
                onClick={() => setConfirming(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Confirming makes this believer a First Believer on your public passport. Only confirm
              after the legal allotment is complete. This can&rsquo;t be undone.
            </p>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-sm text-ink">
              <input
                type="checkbox"
                checked={attested}
                onChange={(e) => setAttested(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand-forest"
              />
              <span className="leading-relaxed">{ATTESTATION}</span>
            </label>
            <button
              type="button"
              onClick={doConfirm}
              disabled={!attested || pendingId === confirming.id}
              className="btn-primary mt-5 w-full disabled:opacity-50"
            >
              {pendingId === confirming.id ? "Confirming…" : "Confirm seat"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
