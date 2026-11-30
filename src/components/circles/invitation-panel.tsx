"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import {
  inviteSeat,
  declineSeat,
  confirmSeat,
} from "@/lib/actions/circles";

interface SeatRequestItem {
  id: string;
  circle_id: string;
  believer_id: string;
  message: string | null;
  status: string;
  show_publicly: boolean;
  created_at: string;
  profiles?: { full_name: string | null } | null;
}

function statusVariant(status: string) {
  switch (status) {
    case "invited":
      return "default";
    case "confirmed":
      return "default";
    case "declined":
      return "destructive";
    case "withdrawn":
      return "secondary";
    default:
      return "secondary";
  }
}

interface InvitationPanelProps {
  requests: SeatRequestItem[];
  onChange?: () => void;
}

export function InvitationPanel({ requests, onChange }: InvitationPanelProps) {
  const [pending, setPending] = useState<Set<string>>(new Set());

  const isPending = (id: string) => pending.has(id);

  const act = async (
    id: string,
    fn: () => Promise<{ error: unknown }>,
    successLabel: string,
  ) => {
    setPending((p) => new Set([...p, id]));
    let ok = false;
    try {
      const result = await fn();
      if (result.error) {
        toast.error(result.error instanceof Error ? result.error.message : "Failed");
      } else {
        toast.success(successLabel);
        ok = true;
        onChange?.();
      }
    } catch {
      toast.error("Unexpected error");
    } finally {
      setPending((p) => { const n = new Set(p); n.delete(id); return n; });
    }
    return ok;
  };

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong p-12 text-center text-ink-soft">
        No seat requests yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {requests.map((r) => (
        <Card key={r.id} className="border-border p-4">
          <CardHeader className="flex flex-row items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-ink">{r.profiles?.full_name ?? "Believer"}</span>
              <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
            </div>
            <div className="flex items-center gap-2">
              {r.status === "requested" && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => act(r.id, () => inviteSeat(r.id), "Believer invited")}
                    disabled={isPending(r.id)}
                  >
                    Invite
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => act(r.id, () => declineSeat(r.id), "Request declined")}
                    disabled={isPending(r.id)}
                    className="text-destructive"
                  >
                    Decline
                  </Button>
                </>
              )}
              {r.status === "invited" && (
                <Button
                  size="sm"
                  onClick={() => act(r.id, () => confirmSeat(r.id, { attested: true }), "Seat confirmed")}
                  disabled={isPending(r.id)}
                >
                  Confirm
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="pb-2">
            {r.message && (
              <p className="text-sm leading-relaxed text-ink-soft line-clamp-2">{r.message}</p>
            )}
            <div className="mt-2 flex items-center gap-2 text-[10px] text-brand-muted-text">
              <Clock className="h-3 w-3 shrink-0" />
              <span>{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
