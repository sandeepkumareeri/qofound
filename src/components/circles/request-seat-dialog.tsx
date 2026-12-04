"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";
import { requestSeat } from "@/lib/actions/circles";
import { believerSignupHref } from "@/lib/safe-next";

const ACKS = [
  {
    key: "ackNotOffer",
    text: "This is not an offer of securities, and no money moves through Qofound.",
  },
  {
    key: "ackRisk",
    text: "Early-stage investments can go to zero; I will only commit what I can afford to lose completely.",
  },
  {
    key: "ackDirect",
    text: "Any investment happens directly with the founder, under the law, after a private invitation.",
  },
] as const;

type AckKey = (typeof ACKS)[number]["key"];

export function RequestSeatDialog({
  circleId,
  signedIn,
  companyName,
}: {
  circleId: string;
  signedIn: boolean;
  companyName: string;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [acks, setAcks] = useState<Record<AckKey, boolean>>({
    ackNotOffer: false,
    ackRisk: false,
    ackDirect: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  if (!signedIn) {
    return (
      <Link href={believerSignupHref(pathname)} className="btn-primary w-full">
        I believe — request a seat
      </Link>
    );
  }

  const allAcked = acks.ackNotOffer && acks.ackRisk && acks.ackDirect;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAcked) return;
    setSubmitting(true);
    const result = await requestSeat(circleId, { message, ...acks });
    setSubmitting(false);
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Couldn't send your request.");
      return;
    }
    toast.success("Request sent. The founder will review it.");
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary w-full">
        I believe — request a seat
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-seat-title"
          onClick={(e) => e.target === e.currentTarget && !submitting && setOpen(false)}
        >
          <form
            onSubmit={onSubmit}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper p-6 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-brand-secondary">Circle of First Believers</p>
                <h2 id="request-seat-title" className="display mt-2 text-3xl text-ink">
                  Request a Believer Seat
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{companyName}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label htmlFor="seat-message" className="mt-6 block text-sm font-medium text-ink">
              Why do you believe in this company? How could you help?
            </label>
            <textarea
              id="seat-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              rows={4}
              className="field mt-2 resize-y"
              placeholder="A few honest lines for the founder."
            />
            <p className="mt-1 text-right text-xs text-brand-muted-text">{message.length}/1000</p>

            <fieldset className="mt-4 space-y-3">
              <legend className="text-sm font-medium text-ink">Please confirm</legend>
              {ACKS.map((a) => (
                <label key={a.key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={acks[a.key]}
                    onChange={(e) => setAcks({ ...acks, [a.key]: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-forest"
                  />
                  <span className="leading-relaxed">{a.text}</span>
                </label>
              ))}
            </fieldset>

            <p className="mt-5 text-xs leading-relaxed text-brand-muted-text">
              A request is non-binding. If the founder invites you, you&rsquo;ll see the seat
              terms privately and any next steps happen directly with them.
            </p>

            <button type="submit" disabled={!allAcked || submitting} className="btn-primary mt-5 w-full disabled:opacity-50">
              {submitting ? "Sending…" : "Send my request"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
