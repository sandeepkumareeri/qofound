"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { followCompany } from "@/lib/actions/follows";
import { believerSignupHref } from "@/lib/safe-next";

export function FollowButton({
  companyId,
  initialFollowing,
  signedIn,
}: {
  companyId: string;
  initialFollowing: boolean;
  signedIn: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  const onClick = () => {
    if (!signedIn) {
      router.push(believerSignupHref(pathname));
      return;
    }
    startTransition(async () => {
      const result = await followCompany(companyId);
      if (result.error) {
        toast.error("Couldn't update follow. Please try again.");
        return;
      }
      const next = Boolean(result.followed);
      setFollowing(next);
      toast.success(next ? "You're following this company" : "Unfollowed");
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className={following ? "btn-secondary" : "btn-primary"}
    >
      {following ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {pending ? "Saving…" : following ? "Following" : "Follow as a believer"}
    </button>
  );
}
