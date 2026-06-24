"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/shared/Header";
import BackgroundVideo from "@/components/shared/BackgroundVideo";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

type Mode = "login" | "signup";

const inputClass =
  "glass rounded-xl px-4 py-3 text-sm outline-none placeholder:text-foreground/50";

const ERRORS: Record<string, string> = {
  bad_username: "Username must be 3–20 letters, numbers or underscore",
  bad_credentials: "Enter a valid email and a 6+ character password",
  username_taken: "That username is taken",
  auth_failed: "Could not create the account (email may be in use)",
  not_found: "No account with that username",
  invalid: "Wrong email/username or password",
};

export default function AuthPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const isSignup = mode === "signup";

  // Already signed in → straight to the app.
  useEffect(() => {
    if (profile) router.replace("/predict");
  }, [profile, router]);

  const [username, setUsername] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fail = (code: string) => {
    setError(ERRORS[code] ?? "Something went wrong");
    setLoading(false);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // Safety net: never hang on loading forever.
    const guard = setTimeout(() => fail("server_error"), 15000);
    try {
      let email = identifier.trim();

      if (isSignup) {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: username.trim(),
            email,
            password,
            referredBy: referral.trim() || null,
          }),
        });
        if (!res.ok) return fail((await res.json()).error);
      } else if (!email.includes("@")) {
        // Login by username → resolve to email.
        const res = await fetch("/api/auth/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email }),
        });
        if (!res.ok) return fail("not_found");
        email = (await res.json()).email;
      }

      const { error: signErr } = await getSupabase().auth.signInWithPassword({
        email,
        password,
      });
      if (signErr) return fail("invalid");

      // The provider loads the profile from the auth event; just navigate.
      router.replace("/predict");
    } catch {
      fail("server_error");
    } finally {
      clearTimeout(guard);
    }
  };

  return (
    <main className="animate-fade-in relative min-h-dvh w-full">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
      <Header />

      <div className="relative z-10 flex min-h-dvh items-center justify-center px-6">
        <div className="animate-card-in glass flex w-full max-w-sm flex-col gap-4 px-7 py-6">
          <div className="glass relative flex rounded-full p-1 text-sm font-semibold">
            <span
              className="btn-iri absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full transition-transform duration-300 ease-out"
              style={{ transform: isSignup ? "translateX(100%)" : "translateX(0)" }}
            />
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`relative z-10 flex-1 rounded-full px-4 py-2 transition ${isSignup ? "opacity-70" : ""}`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`relative z-10 flex-1 rounded-full px-4 py-2 transition ${isSignup ? "" : "opacity-70"}`}
            >
              Sign up
            </button>
          </div>

          <div key={mode} className="animate-swap flex flex-col gap-4">
            <h1 className="text-center text-2xl font-bold">
              {isSignup ? (
                <>Start <span className="rainbow-text">predicting</span></>
              ) : (
                <>Welcome <span className="rainbow-text">back</span></>
              )}
            </h1>

            <form onSubmit={onSubmit} className="flex flex-col gap-3">
              {isSignup && (
                <input
                  type="text"
                  placeholder="Username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                />
              )}
              <input
                type="text"
                placeholder={isSignup ? "Email" : "Email or username"}
                autoComplete={isSignup ? "email" : "username"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className={inputClass}
              />
              <input
                type="password"
                placeholder="Password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
              {isSignup && (
                <input
                  type="text"
                  placeholder="Referral code (optional)"
                  value={referral}
                  onChange={(e) => setReferral(e.target.value)}
                  className={inputClass}
                />
              )}

              {error && (
                <p className="text-center text-xs" style={{ color: "var(--c1)" }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-iri mt-1 flex items-center justify-center px-6 py-3 text-base disabled:opacity-60"
              >
                {loading ? (
                  <span className="spinner" />
                ) : isSignup ? (
                  "Create account"
                ) : (
                  "Log in"
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-foreground/60">
            {isSignup ? "Already have an account? " : "New here? "}
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setError(null);
              }}
              className="rainbow-text font-semibold"
            >
              {isSignup ? "Log in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
