"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getFounderCircle,
  setChecklistStep,
  setCircleStatus,
  upsertCircle,
} from "@/lib/actions/circles";
import { CHECKLIST_STEPS, type ChecklistStepId } from "@/lib/validations";
import {
  circleWarnings,
  formatInr,
  minRaise,
  percentPerSeat,
  totalRaise,
  valuationCap,
} from "@/lib/circle-math";
import { SeatRequestsPanel, type SeatRequestItem } from "./seat-requests-panel";

type Status = "draft" | "open" | "closed";

interface FounderCircle {
  circle: {
    id: string;
    status: Status;
    seats_total: number;
    pool_percent: number;
    min_seats: number;
    perks: string[] | null;
    founder_note: string | null;
    checklist: Record<string, string> | null;
  } | null;
  terms: { seat_amount_inr: number; instrument: string; discount_percent: number } | null;
  requests: SeatRequestItem[];
}

const DEFAULTS = {
  seatsTotal: 10,
  minSeats: 6,
  poolPercent: 5,
  seatAmountInr: 50000,
  instrument: "ccps" as "ccps" | "equity",
  discountPercent: 20,
  perks: "",
  founderNote: "",
};

function errorText(e: unknown, fallback: string) {
  if (e instanceof Error) return e.message;
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  if (e && typeof e === "object" && "formErrors" in e) return "Please check the values you entered.";
  return fallback;
}

export function CircleManager({ companyId }: { companyId: string }) {
  const [data, setData] = useState<FounderCircle | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [statusPending, setStatusPending] = useState(false);
  const [stepPending, setStepPending] = useState<string | null>(null);

  const reload = useCallback(async (syncForm: boolean) => {
    const result = await getFounderCircle(companyId);
    if ("error" in result && result.error) {
      toast.error(errorText(result.error, "Couldn't load your circle."));
      setLoading(false);
      return;
    }
    const next = result as unknown as FounderCircle;
    setData(next);
    if (syncForm && next.circle) {
      setForm({
        seatsTotal: next.circle.seats_total,
        minSeats: next.circle.min_seats,
        poolPercent: Number(next.circle.pool_percent),
        seatAmountInr: next.terms?.seat_amount_inr ?? DEFAULTS.seatAmountInr,
        instrument: (next.terms?.instrument as "ccps" | "equity") ?? "ccps",
        discountPercent: next.terms?.discount_percent ?? DEFAULTS.discountPercent,
        perks: (next.circle.perks ?? []).join("\n"),
        founderNote: next.circle.founder_note ?? "",
      });
    }
    setLoading(false);
  }, [companyId]);

  useEffect(() => {
    // Initial load; setState happens after the awaited fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload(true);
  }, [reload]);

  if (loading) {
    return <div className="flex h-48 items-center justify-center text-ink-soft">Loading your circle…</div>;
  }

  const circle = data?.circle ?? null;
  const requests = data?.requests ?? [];
  const checklist = circle?.checklist ?? {};
  const doneSteps = CHECKLIST_STEPS.filter((s) => checklist[s.id]).length;
  const checklistReady = Boolean(checklist.allotment && checklist.certificates);
  const confirmedCount = requests.filter((r) => r.status === "confirmed").length;

  const raise = totalRaise(form.seatsTotal, form.seatAmountInr);
  const warnings = circleWarnings(form.poolPercent);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const result = await upsertCircle(
      companyId,
      {
        seatsTotal: form.seatsTotal,
        minSeats: form.minSeats,
        poolPercent: form.poolPercent,
        perks: form.perks.split("\n").map((p) => p.trim()).filter(Boolean),
        founderNote: form.founderNote,
      },
      {
        seatAmountInr: form.seatAmountInr,
        instrument: form.instrument,
        discountPercent: form.discountPercent,
      },
    );
    setSaving(false);
    if (result.error) return void toast.error(errorText(result.error, "Couldn't save."));
    toast.success(circle ? "Circle saved" : "Circle created as a draft");
    await reload(true);
  };

  const changeStatus = async (next: Status) => {
    if (!circle) return;
    setStatusPending(true);
    const result = await setCircleStatus(circle.id, next);
    setStatusPending(false);
    if (result.error) {
      return void toast.error(
        errorText(result.error, "Couldn't change status.").includes("published")
          ? "Publish your Company Passport before opening the circle."
          : errorText(result.error, "Couldn't change status."),
      );
    }
    toast.success(next === "open" ? "Circle is open to requests" : next === "closed" ? "Circle closed" : "Circle moved to draft");
    await reload(false);
  };

  const toggleStep = async (id: ChecklistStepId, done: boolean) => {
    if (!circle) return;
    setStepPending(id);
    const result = await setChecklistStep(circle.id, id, done);
    setStepPending(null);
    if (result.error) return void toast.error(errorText(result.error, "Couldn't update the checklist."));
    await reload(false);
  };

  const num = (v: string) => (v === "" ? 0 : Number(v));

  return (
    <div className="space-y-10">
      {/* Header + status */}
      <div className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <p className="eyebrow text-brand-secondary">Circle of First Believers</p>
          <h2 className="display mt-2 text-4xl text-ink">Your Circle of {form.seatsTotal}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Believers request seats from your public passport. You choose who to invite. Any investment
            happens privately with your company secretary — Qofound never collects or holds money.
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
          <span className="eyebrow rounded-full border border-line bg-paper-2 px-3 py-1 text-[10px] text-ink-soft">
            {circle ? `Status: ${circle.status}` : "Not created yet"}
          </span>
          {circle && (
            <div className="flex flex-wrap gap-2">
              {circle.status !== "open" && (
                <button type="button" className="btn-primary !px-5 !py-2 !text-sm" disabled={statusPending} onClick={() => changeStatus("open")}>
                  {circle.status === "closed" ? "Reopen circle" : "Open circle"}
                </button>
              )}
              {circle.status === "open" && (
                <button type="button" className="btn-secondary !px-5 !py-2 !text-sm" disabled={statusPending} onClick={() => changeStatus("closed")}>
                  Close circle
                </button>
              )}
              {circle.status !== "draft" && (
                <button type="button" className="btn-secondary !px-5 !py-2 !text-sm" disabled={statusPending} onClick={() => changeStatus("draft")}>
                  Back to draft
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Settings + private terms */}
      <form onSubmit={onSave} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 rounded-3xl border border-line bg-white p-6 md:p-8">
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-ink">Circle settings</h3>
            <p className="mt-1 text-sm text-ink-soft">Shown publicly once the circle is open.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block text-sm font-medium text-ink">
              Seats (max 10)
              <input type="number" min={1} max={10} className="field mt-2" value={form.seatsTotal}
                onChange={(e) => setForm({ ...form, seatsTotal: num(e.target.value) })} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Minimum to close
              <input type="number" min={1} max={form.seatsTotal} className="field mt-2" value={form.minSeats}
                onChange={(e) => setForm({ ...form, minSeats: num(e.target.value) })} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Reserved for believers (%)
              <input type="number" min={2} max={10} step={0.5} className="field mt-2" value={form.poolPercent}
                onChange={(e) => setForm({ ...form, poolPercent: num(e.target.value) })} />
            </label>
          </div>
          <label className="block text-sm font-medium text-ink">
            Believer perks <span className="font-normal text-brand-muted-text">(one per line, up to 8)</span>
            <textarea rows={3} className="field mt-2" value={form.perks}
              placeholder={"First Believer badge\nQuarterly founder letter\nLifetime access to the product"}
              onChange={(e) => setForm({ ...form, perks: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-ink">
            Why you&rsquo;re forming this circle
            <textarea rows={3} maxLength={1000} className="field mt-2" value={form.founderNote}
              placeholder="A short, honest note to the people who believe first."
              onChange={(e) => setForm({ ...form, founderNote: e.target.value })} />
          </label>

          <div className="border-t border-line pt-6">
            <h3 className="text-lg font-semibold tracking-tight text-ink">Private seat terms</h3>
            <p className="mt-1 text-sm text-ink-soft">Never shown publicly — only to believers you invite.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block text-sm font-medium text-ink">
                Seat amount (₹)
                <input type="number" min={10000} max={500000} step={1000} className="field mt-2" value={form.seatAmountInr}
                  onChange={(e) => setForm({ ...form, seatAmountInr: num(e.target.value) })} />
              </label>
              <label className="block text-sm font-medium text-ink">
                Instrument
                <select className="field mt-2" value={form.instrument}
                  onChange={(e) => setForm({ ...form, instrument: e.target.value as "ccps" | "equity" })}>
                  <option value="ccps">CCPS (converts later)</option>
                  <option value="equity">Equity shares</option>
                </select>
              </label>
              {form.instrument === "ccps" && (
                <label className="block text-sm font-medium text-ink">
                  Discount (%)
                  <input type="number" min={0} max={50} className="field mt-2" value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: num(e.target.value) })} />
                </label>
              )}
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving…" : circle ? "Save changes" : "Create circle (draft)"}
          </button>
        </div>

        {/* Live summary */}
        <aside className="h-fit space-y-4 rounded-3xl bg-brand-forest p-6 text-paper lg:sticky lg:top-32">
          <p className="eyebrow text-brand-gold">Summary</p>
          <dl className="space-y-3 text-sm">
            {[
              ["Total raise", formatInr(raise)],
              ["Minimum to close", formatInr(minRaise(form.minSeats, form.seatAmountInr))],
              ["Each seat converts to", `at least ${percentPerSeat(form.poolPercent, form.seatsTotal).toFixed(2).replace(/\.?0+$/, "")}%`],
              ["Valuation cap", formatInr(valuationCap(raise, form.poolPercent))],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-paper/15 pb-3">
                <dt className="text-paper/70">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {warnings.map((w) => (
            <p key={w} className="rounded-xl bg-brand-gold/20 p-3 text-xs leading-relaxed text-paper">{w}</p>
          ))}
          <p className="text-xs leading-relaxed text-paper/60">
            Founder-declared figures. Qofound does not collect or hold money.
          </p>
        </aside>
      </form>

      {circle && (
        <>
          {/* Requests */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold tracking-tight text-ink">Seat requests</h3>
              <p className="text-sm text-ink-soft">
                {confirmedCount} of {circle.seats_total} seats confirmed
              </p>
            </div>
            <div className="mt-4">
              <SeatRequestsPanel
                requests={requests}
                checklistReady={checklistReady}
                seatsLeft={circle.seats_total - confirmedCount}
                onChange={() => void reload(false)}
              />
            </div>
          </section>

          {/* Legal checklist */}
          <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold tracking-tight text-ink">Legal checklist</h3>
              <p className="text-sm text-ink-soft">{doneSteps} of {CHECKLIST_STEPS.length} done</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Confirm each step with your company secretary — this is guidance, not legal advice.
              Circle 001 is for resident Indians only (NRI/foreign money triggers FEMA filings).
              Seats can be confirmed only after &ldquo;Shares/CCPS allotted&rdquo; and &ldquo;Certificates / demat
              issued&rdquo; are ticked.
            </p>
            <ol className="mt-6 space-y-3">
              {CHECKLIST_STEPS.map((step, i) => {
                const done = Boolean(checklist[step.id]);
                return (
                  <li key={step.id}>
                    <label className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${done ? "border-brand-forest/30 bg-brand-pale-green/50" : "border-line bg-paper"}`}>
                      <input
                        type="checkbox"
                        checked={done}
                        disabled={stepPending === step.id}
                        onChange={(e) => toggleStep(step.id, e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-brand-forest"
                      />
                      <span>
                        <span className="flex items-center gap-2 text-sm font-medium text-ink">
                          <span className="font-mono text-brand-gold">{String(i + 1).padStart(2, "0")}</span>
                          {step.label}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-ink-soft">{step.help}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
