import { NextResponse } from "next/server";
import { getAuthUser, getProfile } from "@/lib/auth-server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
  const profile = await getProfile(req);
  if (!profile) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json();
  const patch: Record<string, string | null> = {};
  if ("wallet_address" in body) patch.wallet_address = body.wallet_address || null;
  if ("avatar_url" in body) patch.avatar_url = body.avatar_url || null;
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "nothing_to_update" }, { status: 400 });
  }

  const admin = getSupabaseAdmin();

  // A wallet can be linked to only one account.
  if (patch.wallet_address) {
    const { data: owner } = await admin
      .from("users")
      .select("auth_id")
      .eq("wallet_address", patch.wallet_address)
      .maybeSingle();
    if (owner && owner.auth_id !== user.id) {
      return NextResponse.json({ error: "wallet_taken" }, { status: 409 });
    }
  }

  const { data, error } = await admin
    .from("users")
    .update(patch)
    .eq("auth_id", user.id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: "update_failed" }, { status: 500 });
  return NextResponse.json({ profile: data });
}
