import { createClient } from "@supabase/supabase-js";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const { data, error } = await admin
  .from("users")
  .insert({
    username: "dbtest_" + Date.now(),
    email: "dbtest@example.com",
    total_points: 500,
  })
  .select("*")
  .single();

console.log("error:", error);
console.log("data:", data);
