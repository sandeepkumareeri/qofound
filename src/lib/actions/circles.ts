"use server";

import { createServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/companies";
import { revalidatePath } from "next/cache";
import {
  circleSettingsSchema,
  circleTermsSchema,
  seatRequestSchema,
  type ChecklistStepId,
} from "@/lib/validations";
import type { Database } from "@/lib/database.types";
import type { Json } from "@/lib/helpers";

type CircleRow = Database["public"]["Tables"]["believer_circles"]["Row"];
type SeatRequestRow = Database["public"]["Tables"]["seat_requests"]["Row"];
type ServerClient = Awaited<ReturnType<typeof createServerClient>>;

/** Founder-only helper: verify the user owns the company. */
async function founderCompany(
  supabase: ServerClient,
  userId: string,
  companyId: string,
) {
  const { data: company } = await supabase
    .from("companies")
    .select("id, slug, founder_id")
    .eq("id", companyId)
    .eq("founder_id", userId)
    .single();
  return company;
}

async function audit(
  supabase: ServerClient,
  actorId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  metadata: Json | null = null,
) {
  await supabase.from("audit_log").insert({
    actor_id: actorId,
    action,
    target_type: targetType,
    target_id: targetId,
    metadata,
  });
}

/* ------------------------------------------------------------------ */
/* Public read                                                        */
/* ------------------------------------------------------------------ */

export async function getCirclePublic(companyId: string) {
  const supabase = await createServerClient();
  const { data, error } = await (supabase as any).rpc("circle_public_view", {
    p_company_id: companyId,
  });
  if (error) return { circle: null, error };
  return { circle: data, error: null };
}

/* ------------------------------------------------------------------ */
/* Founder: read a circle (circle + terms + all seat requests)        */
/* ------------------------------------------------------------------ */

export async function getFounderCircle(companyId: string) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const company = await founderCompany(supabase, user.id, companyId);
  if (!company) {
    return { error: new Error("Company not found or you are not the founder") };
  }

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("*")
    .eq("company_id", companyId)
    .maybeSingle<CircleRow>();

  let terms = null;
  let requests: SeatRequestRow[] = [];
  if (circle) {
    const { data: t } = await supabase
      .from("circle_terms")
      .select("*")
      .eq("circle_id", circle.id)
      .maybeSingle();
    terms = t;

    const { data: r } = await supabase
      .from("seat_requests")
      .select("*, profiles(full_name)")
      .eq("circle_id", circle.id)
      .order("created_at", { ascending: true });
    requests = (r ?? []) as SeatRequestRow[];
  }

  return { circle, terms, requests, error: null };
}

/* ------------------------------------------------------------------ */
/* Founder: create / update circle settings + terms                   */
/* ------------------------------------------------------------------ */

export async function upsertCircle(
  companyId: string,
  settings: { seatsTotal?: number; poolPercent?: number; minSeats?: number; perks?: string[]; founderNote?: string },
  terms: { seatAmountInr?: number; instrument?: "ccps" | "equity"; discountPercent?: number },
) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const company = await founderCompany(supabase, user.id, companyId);
  if (!company) {
    return { error: new Error("Company not found or you are not the founder") };
  }

  const parsedSettings = circleSettingsSchema.safeParse(settings);
  const parsedTerms = circleTermsSchema.safeParse(terms);
  if (!parsedSettings.success) return { error: parsedSettings.error.flatten() };
  if (!parsedTerms.success) return { error: parsedTerms.error.flatten() };

  const data = parsedSettings.data;
  const t = parsedTerms.data;

  // Note: status is NOT part of the payload — saving settings must never
  // reset an open circle to draft. New circles start as draft (column default).
  const circlePayload: Database["public"]["Tables"]["believer_circles"]["Insert"] = {
    company_id: companyId,
    seats_total: data.seatsTotal,
    pool_percent: data.poolPercent,
    min_seats: data.minSeats,
    perks: data.perks,
    founder_note: data.founderNote || null,
    updated_at: new Date().toISOString(),
  };

  const termsPayload = {
    seat_amount_inr: t.seatAmountInr,
    instrument: t.instrument,
    discount_percent: t.discountPercent,
    updated_at: new Date().toISOString(),
  };

  const { data: existing } = await supabase
    .from("believer_circles")
    .select("id")
    .eq("company_id", companyId)
    .maybeSingle();

  if (existing) {
    const { error: circleError } = await supabase
      .from("believer_circles")
      .update(circlePayload)
      .eq("id", existing.id);
    if (circleError) return { error: circleError };
    const { error: termsError } = await supabase
      .from("circle_terms")
      .upsert({ ...termsPayload, circle_id: existing.id });
    if (termsError) return { error: termsError };
    await audit(supabase, user.id, "circle.update", "believer_circle", existing.id, {
      company_id: companyId,
    });
  } else {
    const { data: circle, error: insertError } = await supabase
      .from("believer_circles")
      .insert(circlePayload)
      .select()
      .single<CircleRow>();
    if (insertError) return { error: insertError };
    const { error: termsError } = await supabase
      .from("circle_terms")
      .insert({ ...termsPayload, circle_id: circle.id });
    if (termsError) return { error: termsError };
    await audit(supabase, user.id, "circle.create", "believer_circle", circle.id, {
      company_id: companyId,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

/* ------------------------------------------------------------------ */
/* Founder: circle status                                             */
/* ------------------------------------------------------------------ */

export async function setCircleStatus(
  circleId: string,
  status: "draft" | "open" | "closed",
) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("company_id")
    .eq("id", circleId)
    .single();
  if (!circle) return { error: new Error("Circle not found") };

  const company = await founderCompany(supabase, user.id, circle.company_id);
  if (!company) {
    return { error: new Error("You are not the founder of this circle") };
  }

  const { error: updateError } = await supabase
    .from("believer_circles")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", circleId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, "circle.status", "believer_circle", circleId, { status });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

/* ------------------------------------------------------------------ */
/* Founder: legal checklist                                           */
/* ------------------------------------------------------------------ */

export async function setChecklistStep(circleId: string, stepId: ChecklistStepId, done: boolean) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("company_id, checklist")
    .eq("id", circleId)
    .single();
  if (!circle) return { error: new Error("Circle not found") };

  const company = await founderCompany(supabase, user.id, circle.company_id);
  if (!company) {
    return { error: new Error("You are not the founder of this circle") };
  }

  const checklist: Record<string, unknown> =
    typeof circle.checklist === "object" && circle.checklist !== null
      ? ({ ...circle.checklist } as Record<string, unknown>)
      : {};
  if (done) checklist[stepId] = new Date().toISOString();
  else delete checklist[stepId];

  const { error: updateError } = await supabase
    .from("believer_circles")
    .update({ checklist: checklist as unknown as Json, updated_at: new Date().toISOString() })
    .eq("id", circleId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, "checklist.update", "believer_circle", circleId, {
    step_id: stepId,
    done,
  });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

/* ------------------------------------------------------------------ */
/* Believer: request a seat                                           */
/* ------------------------------------------------------------------ */

export async function requestSeat(
  circleId: string,
  values: { message: string; ackNotOffer: boolean; ackRisk: boolean; ackDirect: boolean },
) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const parsed = seatRequestSchema.safeParse({
    message: values.message,
    ackNotOffer: values.ackNotOffer,
    ackRisk: values.ackRisk,
    ackDirect: values.ackDirect,
  });
  if (!parsed.success) return { error: parsed.error.flatten() };

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("id, company_id, status")
    .eq("id", circleId)
    .single();
  if (!circle || circle.status !== "open") {
    return { error: new Error("This circle is not accepting requests") };
  }

  const { data: company } = await supabase
    .from("companies")
    .select("founder_id")
    .eq("id", circle.company_id)
    .single();
  if (company?.founder_id === user.id) {
    return { error: new Error("Founders cannot request a seat in their own circle") };
  }

  const { data: request, error: insertError } = await supabase
    .from("seat_requests")
    .insert({
      circle_id: circleId,
      believer_id: user.id,
      message: parsed.data.message,
      acknowledged_at: new Date().toISOString(),
      status: "requested",
    })
    .select()
    .single<SeatRequestRow>();
  if (insertError) return { error: insertError };

  await audit(supabase, user.id, "seat.request", "seat_request", request.id, {
    circle_id: circleId,
  });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { request, error: null };
}

/* ------------------------------------------------------------------ */
/* Believer: withdraw / visibility                                    */
/* ------------------------------------------------------------------ */

export async function withdrawSeat(requestId: string) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: request } = await supabase
    .from("seat_requests")
    .select("id, believer_id, status")
    .eq("id", requestId)
    .single();
  if (!request || request.believer_id !== user.id) {
    return { error: new Error("Seat request not found") };
  }
  if (request.status !== "requested" && request.status !== "invited") {
    return { error: new Error("Only requested or invited seats can be withdrawn") };
  }

  const { error: updateError } = await supabase
    .from("seat_requests")
    .update({ status: "withdrawn", updated_at: new Date().toISOString() })
    .eq("id", requestId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, "seat.withdraw", "seat_request", requestId, {});
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

export async function setSeatVisibility(requestId: string, show: boolean) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: request } = await supabase
    .from("seat_requests")
    .select("id, believer_id")
    .eq("id", requestId)
    .single();
  if (!request || request.believer_id !== user.id) {
    return { error: new Error("Seat request not found") };
  }

  const { error: updateError } = await supabase
    .from("seat_requests")
    .update({ show_publicly: show, updated_at: new Date().toISOString() })
    .eq("id", requestId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, "seat.visibility", "seat_request", requestId, { show });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

/* ------------------------------------------------------------------ */
/* Founder: invite / decline / confirm                                */
/* ------------------------------------------------------------------ */

export async function inviteSeat(requestId: string) {
  return updateSeatStatus(requestId, "invited");
}

export async function declineSeat(requestId: string) {
  return updateSeatStatus(requestId, "declined");
}

export async function confirmSeat(requestId: string, { attested }: { attested: boolean }) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: request } = await supabase
    .from("seat_requests")
    .select("id, circle_id, status, believer_id")
    .eq("id", requestId)
    .single();
  if (!request) return { error: new Error("Seat request not found") };

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("company_id")
    .eq("id", request.circle_id)
    .single();
  if (!circle) return { error: new Error("Circle not found") };

  const company = await founderCompany(supabase, user.id, circle.company_id);
  if (!company) {
    return { error: new Error("You are not the founder of this circle") };
  }
  if (request.status !== "invited") {
    return { error: new Error("Only invited seats can be confirmed") };
  }

  const { error: updateError } = await supabase
    .from("seat_requests")
    .update({
      status: "confirmed",
      allotment_attested_at: attested ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, "seat.confirm", "seat_request", requestId, {
    circle_id: request.circle_id,
    attested,
  });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

async function updateSeatStatus(requestId: string, status: "invited" | "declined") {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: request } = await supabase
    .from("seat_requests")
    .select("id, circle_id, status, believer_id")
    .eq("id", requestId)
    .single();
  if (!request) return { error: new Error("Seat request not found") };

  const { data: circle } = await supabase
    .from("believer_circles")
    .select("company_id")
    .eq("id", request.circle_id)
    .single();
  if (!circle) return { error: new Error("Circle not found") };

  const company = await founderCompany(supabase, user.id, circle.company_id);
  if (!company) {
    return { error: new Error("You are not the founder of this circle") };
  }

  const allowed =
    status === "invited"
      ? request.status === "requested"
      : request.status === "requested" || request.status === "invited";
  if (!allowed) {
    return { error: new Error("Cannot move this request to that status") };
  }

  const { error: updateError } = await supabase
    .from("seat_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", requestId);
  if (updateError) return { error: updateError };

  await audit(supabase, user.id, `seat.${status}`, "seat_request", requestId, {
    circle_id: request.circle_id,
  });
  revalidatePath("/dashboard");
  revalidatePath("/companies");
  return { error: null };
}

/* ------------------------------------------------------------------ */
/* Believer: own seat                                                 */
/* ------------------------------------------------------------------ */

export async function getMySeatForCircle(circleId: string) {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: request } = await supabase
    .from("seat_requests")
    .select("*")
    .eq("circle_id", circleId)
    .eq("believer_id", user.id)
    .maybeSingle<SeatRequestRow>();

  let terms = null;
  if (request && (request.status === "invited" || request.status === "confirmed")) {
    const { data: t } = await supabase
      .from("circle_terms")
      .select("*")
      .eq("circle_id", circleId)
      .maybeSingle();
    terms = t;
  }

  return { request, terms, error: null };
}

/* ------------------------------------------------------------------ */
/* Believer: all my seat requests (dashboard)                         */
/* ------------------------------------------------------------------ */

export async function listMySeatRequests() {
  const supabase = await createServerClient();
  const { user, error } = await getCurrentUser();
  if (error || !user) return { error: error ?? new Error("Not authenticated") };

  const { data: requests } = await supabase
    .from("seat_requests")
    .select(
      "*, believer_circles ( company_id, companies ( id, slug, name, published ) )",
    )
    .eq("believer_id", user.id)
    .order("created_at", { ascending: false });

  return { requests: requests ?? [], error: null };
}
