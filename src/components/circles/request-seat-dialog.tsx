"use client";

import { useState } from "react";
import { toast } from "sonner";
import { requestSeat } from "@/lib/actions/circles";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function RequestSeatDialog({ companyId }: { companyId: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [acks, setAcks] = useState({ ackNotOffer: false, ackRisk: false, ackDirect: false });
  const [submitting, setSubmitting] = useState(false);

  const allAcked = acks.ackNotOffer && acks.ackRisk && acks.ackDirect;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await requestSeat(companyId, {
      message,
      ackNotOffer: acks.ackNotOffer,
      ackRisk: acks.ackRisk,
      ackDirect: acks.ackDirect,
    });
    setSubmitting(false);
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Failed to request seat");
      return;
    }
    toast.success("Seat requested");
    setMessage("");
    setAcks({ ackNotOffer: false, ackRisk: false, ackDirect: false });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>Request a seat</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request a Believer Seat</DialogTitle>
          <DialogDescription>
            Your request is a non-binding expression of belief. Qofound does not collect money or
            issue securities. Any allotment happens off-platform through legally permitted structures.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="message">Message to the founder</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Why do you believe in this company?"
              className="h-32"
              maxLength={1000}
            />
          </div>
          <div className="space-y-3 pt-2">
            <p className="text-[10px] font-medium text-brand-muted-text uppercase tracking-wider">
              Acknowledgements
            </p>
            <div className="space-y-2">
              <Checkbox
                id="ack-not-offer"
                checked={acks.ackNotOffer}
                onCheckedChange={(v) => setAcks({ ...acks, ackNotOffer: v })}
              >
                This is not an offer of securities and Qofound does not collect investment money.
              </Checkbox>
              <Checkbox
                id="ack-risk"
                checked={acks.ackRisk}
                onCheckedChange={(v) => setAcks({ ...acks, ackRisk: v })}
              >
                Early-stage ownership involves risk; you may lose your entire contribution.
              </Checkbox>
              <Checkbox
                id="ack-direct"
                checked={acks.ackDirect}
                onCheckedChange={(v) => setAcks({ ...acks, ackDirect: v })}
              >
                Any allotment is arranged directly between you and the founder, off-platform.
              </Checkbox>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting || !allAcked}>
              {submitting ? "Sending…" : "Request seat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
