---
name: supabase-auth-deadlock
description: Supabase auth deadlock — never call getSession() inside onAuthStateChange; use the event's session arg
metadata:
  type: project
---

In the 0G app, sign-in hung forever and clicking Profile logged the user out — both from the SAME Supabase bug.

**Cause:** Calling a Supabase auth method (`getSession()`) inside the `onAuthStateChange` callback deadlocks the auth client while a sign-in is in flight. `setTimeout(0)` deferral does NOT fix it (sign-in takes longer than 0ms, so the deferred getSession still overlaps). Disabling `navigator.locks` via the `lock` option also is not enough on its own.

**Fix (in [lib/auth-context.tsx](../../../../lib/auth-context.tsx)):**
- `onAuthStateChange((_event, session) => loadProfile(session?.access_token ?? null))` — use the session the event hands you; never call `getSession()` in that callback.
- `loadProfile(token)` fetches `/api/profile` with the passed token (no getSession).
- `getSession()` is only safe OUTSIDE auth callbacks (initial mount, route guards after sign-in completes).
- The auth page no longer calls `refresh()` during sign-in — it just navigates; the provider loads the profile from the auth event.
- `useRequireAuth` double-checks `getSession()` before redirecting to /auth so a logged-in user isn't bounced during a transient null profile.

**Why:** This cost a long debugging session. If auth ever hangs or logs out spuriously again, check for getSession()/auth calls inside event callbacks first.

Verified live on the preview server: signup → /predict in ~4.6s, points 500 in header, Profile click stays logged in.
