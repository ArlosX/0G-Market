import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const SIGNUP_BONUS = 500;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

export async function POST(req: Request) {
  try {
    const { username, email, password, referredBy } = await req.json();

    if (!USERNAME_RE.test(username ?? "")) {
      return NextResponse.json({ error: "bad_username" }, { status: 400 });
    }
    if (!email || !password || String(password).length < 6) {
      return NextResponse.json({ error: "bad_credentials" }, { status: 400 });
    }

    const admin = getSupabaseAdmin();

    // Username must be unique.
    const { data: taken } = await admin
      .from("users")
      .select("id")
      .eq("username", username)
      .maybeSingle();
    if (taken) {
      return NextResponse.json({ error: "username_taken" }, { status: 409 });
    }

    // Create the auth user (email pre-confirmed → no email step needed).
    const { data: created, error: authErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username },
    });
    if (authErr || !created.user) {
      return NextResponse.json({ error: "auth_failed" }, { status: 400 });
    }

    // Resolve a valid referrer (must exist) → pending referral.
    let referrer: string | null = null;
    if (referredBy) {
      const { data: ref } = await admin
        .from("users")
        .select("username")
        .eq("username", referredBy)
        .maybeSingle();
      if (ref && ref.username !== username) referrer = ref.username;
    }

    const { error: insErr } = await admin.from("users").insert({
      auth_id: created.user.id,
      username,
      email,
      total_points: SIGNUP_BONUS,
      referred_by: referrer,
    });
    if (insErr) {
      await admin.auth.admin.deleteUser(created.user.id);
      return NextResponse.json({ error: "profile_failed" }, { status: 500 });
    }

    if (referrer) {
      await admin.from("referrals").insert({
        referrer_username: referrer,
        referred_username: username,
        status: "pending",
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
