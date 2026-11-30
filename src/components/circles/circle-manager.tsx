"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getFounderCircle,
  upsertCircle,
  setCircleStatus,
  setChecklistStep,
} from "@/lib/actions/circles";
import { formatInr } from "@/lib/circle-math";
import { CHECKLIST_STEPS } from "@/lib/validations";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { InvitationPanel } from "./invitation-panel";
import { ShieldAlert } from "lucide-react";

interface CircleData {
  circle: any;
  terms: any;
  requests: any[];
}

interface CircleManagerProps {
  companyId: string;
}

export function CircleManager({ companyId }: CircleManagerProps) {
  const [data, setData] = useState<CircleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"settings" | "terms" | "checklist" | "requests">("settings");
  const [statusPending, setStatusPending] = useState(false);
  const [checklistPending, setChecklistPending] = useState<Set<string>>(new Set());
  const [settingsPending, setSettingsPending] = useState(false);

  const [settings, setSettings] = useState({
    seatsTotal: "10",
    poolPercent: "5",
    minSeats: "6",
    perks: "",
    founderNote: "",
  });
  const [termsForm, setTermsForm] = useState({
    seatAmountInr: "50000",
    instrument: "ccps",
    discountPercent: "20",
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getFounderCircle(companyId);
      if (cancelled) return;
      if (result.error) {
        toast.error(result.error instanceof Error ? result.error.message : "Failed to load circle");
        setLoading(false);
        return;
      }
      const circle = result.circle;
      setData(result as CircleData);
      setSettings({
        seatsTotal: String(circle?.seats_total ?? 10),
        poolPercent: String(circle?.pool_percent ?? 5),
        minSeats: String(circle?.min_seats ?? 6),
        perks: Array.isArray(circle?.perks) ? (circle.perks as string[]).join(", ") : "",
        founderNote: circle?.founder_note ?? "",
      });
      setTermsForm({
        seatAmountInr: String(result.terms?.seat_amount_inr ?? 50000),
        instrument: result.terms?.instrument ?? "ccps",
        discountPercent: String(result.terms?.discount_percent ?? 20),
      });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const circle = data?.circle;
  const requests = data?.requests ?? [];

  if (loading) return <div className="h-64 flex items-center justify-center">Loading circle…</div>;
  if (!data) return <div className="py-10 px-6">Unable to load circle.</div>;

  const saveBoth = async () => {
    const result = await upsertCircle(companyId, {
      seatsTotal: Number(settings.seatsTotal) || undefined,
      poolPercent: Number(settings.poolPercent) || undefined,
      minSeats: Number(settings.minSeats) || undefined,
      perks: settings.perks.split(",").map((s) => s.trim()).filter(Boolean),
      founderNote: settings.founderNote || undefined,
    }, {
      seatAmountInr: Number(termsForm.seatAmountInr) || undefined,
      instrument: termsForm.instrument as "ccps" | "equity",
      discountPercent: Number(termsForm.discountPercent) || undefined,
    });
    return result;
  };

  const onSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsPending(true);
    const result = await saveBoth();
    setSettingsPending(false);
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Failed to save settings");
      return;
    }
    toast.success("Circle settings saved");
  };

  const onSaveTerms = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await saveBoth();
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Failed to save terms");
      return;
    }
    toast.success("Circle terms saved");
  };

  const onToggleStatus = async () => {
    const next = circle.status === "open" ? "closed" : "open";
    setStatusPending(true);
    const result = await setCircleStatus(circle.id, next);
    setStatusPending(false);
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Failed to update status");
      return;
    }
    toast.success(`Circle ${next}`);
  };

  const onToggleChecklist = async (stepId: string, done: boolean) => {
    setChecklistPending((p) => new Set([...p, stepId]));
    const result = await setChecklistStep(circle.id, stepId as any, done);
    setChecklistPending((p) => { const n = new Set(p); n.delete(stepId); return n; });
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Failed to update checklist");
      return;
    }
  };

  const isStepDone = (stepId: string) => Boolean(circle?.checklist?.[stepId]);

  const totalSeats = Number(settings.seatsTotal) || 0;
  const seatAmount = Number(termsForm.seatAmountInr) || 0;
  const poolPercent = Number(settings.poolPercent) || 0;
  const totalRaise = totalSeats * seatAmount;
  const valuationCap = poolPercent > 0 ? Math.round(totalRaise / (poolPercent / 100)) : 0;

  const statusLabel = (s: string) => (s === "open" ? "Open" : s === "closed" ? "Closed" : "Draft");

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-dark-text">Believer Circle</h2>
          <p className="text-brand-muted-text text-sm">
            Manage your Circle of First Believers. Any ownership allotment happens off-platform through
            legally permitted structures. Qofound does not collect money, issue securities or broker deals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={circle.status === "open" ? "default" : "secondary"}>
            {statusLabel(circle.status)}
          </Badge>
          <Button
            size="sm"
            onClick={onToggleStatus}
            disabled={statusPending || !circle.id}
          >
            {statusPending ? "Updating…" : circle.status === "open" ? "Close circle" : "Open circle"}
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="terms">Terms</TabsTrigger>
          <TabsTrigger value="checklist">Legal checklist</TabsTrigger>
          <TabsTrigger value="requests">Seat requests</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="w-full space-y-6">
          <form onSubmit={onSaveSettings} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Circle settings</CardTitle>
                <CardDescription>
                  How many seats, what share of equity is in the pool, and perks for believers.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2">
                    <Label>Total seats</Label>
                    <Input
                      value={settings.seatsTotal}
                      onChange={(e) => setSettings({ ...settings, seatsTotal: e.target.value })}
                    />
                    <p className="text-[10px] text-brand-muted-text">1 to 10 seats (Circle of 10).</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Pool percent</Label>
                    <Input
                      value={settings.poolPercent}
                      onChange={(e) => setSettings({ ...settings, poolPercent: e.target.value })}
                    />
                    <p className="text-[10px] text-brand-muted-text">Percent of equity offered to the pool.</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Minimum seats</Label>
                    <Input
                      value={settings.minSeats}
                      onChange={(e) => setSettings({ ...settings, minSeats: e.target.value })}
                    />
                    <p className="text-[10px] text-brand-muted-text">Minimum seats to be filled at close.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Perks (comma separated)</Label>
                  <Input
                    value={settings.perks}
                    onChange={(e) => setSettings({ ...settings, perks: e.target.value })}
                  />
                  <p className="text-[10px] text-brand-muted-text">
                    e.g. quarterly updates, founder office hours
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Founder note</Label>
                  <Textarea
                    value={settings.founderNote}
                    onChange={(e) => setSettings({ ...settings, founderNote: e.target.value })}
                    rows={3}
                  />
                  <p className="text-[10px] text-brand-muted-text">Shown publicly to believers.</p>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button type="submit" disabled={settingsPending}>
                  {settingsPending ? "Saving…" : "Save settings"}
                </Button>
              </CardFooter>
            </Card>
          </form>

          <Card>
            <CardHeader>
              <CardTitle>Estimated raise</CardTitle>
              <CardDescription>Founder-declared figures only; Qofound does not collect or hold money.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-soft">Total raise (seats × amount)</span>
                <span className="font-mono text-ink">{formatInr(totalRaise)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-soft">Valuation cap</span>
                <span className="font-mono text-ink">{formatInr(valuationCap)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="terms" className="w-full space-y-6">
          <form onSubmit={onSaveTerms} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Seat terms</CardTitle>
                <CardDescription>
                  Price per seat, instrument and discount. Kept private until a believer is invited.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2">
                    <Label>Seat amount (INR)</Label>
                    <Input
                      value={termsForm.seatAmountInr}
                      onChange={(e) => setTermsForm({ ...termsForm, seatAmountInr: e.target.value })}
                    />
                    <p className="text-[10px] text-brand-muted-text">₹10,000 to ₹5,00,000 per seat.</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Instrument</Label>
                    <Select
                      value={termsForm.instrument as string}
                      onValueChange={(v) => setTermsForm({ ...termsForm, instrument: v as string })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ccps">CCPS (Compulsory Convertible Preference Shares)</SelectItem>
                        <SelectItem value="equity">Equity shares</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Discount percent</Label>
                    <Input
                      value={termsForm.discountPercent}
                      onChange={(e) => setTermsForm({ ...termsForm, discountPercent: e.target.value })}
                    />
                    <p className="text-[10px] text-brand-muted-text">Discount on the next priced round.</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button type="submit">Save terms</Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="checklist" className="w-full space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Legal checklist</CardTitle>
              <CardDescription>
                Allotment can only be confirmed once the allotment and certificates steps are ticked.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {CHECKLIST_STEPS.map((step) => (
                <div key={step.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-line bg-white">
                  <div>
                    <div className="text-sm font-medium text-ink">{step.label}</div>
                    <div className="text-[10px] text-brand-muted-text">{step.help}</div>
                  </div>
                  <Checkbox
                    checked={isStepDone(step.id)}
                    onCheckedChange={(done) => onToggleChecklist(step.id, done)}
                    disabled={checklistPending.has(step.id)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border border-dashed border-line bg-paper p-4">
            <CardContent>
              <ShieldAlert className="h-4 w-4 shrink-0 text-brand-muted-text" />
              <span className="ml-2 text-[11px] text-brand-muted-text">
                Ticking these attests that the required legal steps have been completed off-platform.
                Qofound does not verify, hold, or mediate any allotment.
              </span>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="w-full space-y-6">
          <InvitationPanel requests={requests} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
