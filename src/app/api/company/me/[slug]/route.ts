import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/actions/companies";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { user, error } = await getCurrentUser();
  if (error || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { slug } = await params;
  const supabase = await createServerClient();
  const { data, error: dbError } = await supabase
    .from("companies")
    .select("*")
    .eq("slug", slug)
    .eq("founder_id", user.id)
    .single();

  if (dbError || !data) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }

  return NextResponse.json({ company: data });
}
