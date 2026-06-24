import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/** Map a username to its email so users can log in with either. */
export async function POST(req: Request) {
  try {
    const { username } = await req.json();
    if (!username) return NextResponse.json({ error: "missing" }, { status: 400 });
    const { data } = await getSupabaseAdmin()
      .from("users")
      .select("email")
      .eq("username", username)
      .maybeSingle();
    if (!data?.email) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ email: data.email });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
