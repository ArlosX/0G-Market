"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export type Profile = {
  id: string;
  username: string;
  email: string | null;
  avatar_url: string | null;
  wallet_address: string | null;
  total_points: number;
  streak_count: number;
  referred_by: string | null;
};

type AuthCtx = {
  profile: Profile | null;
  token: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  profile: null,
  token: null,
  loading: true,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (accessToken: string | null) => {
    try {
      setToken(accessToken);
      if (!accessToken) {
        setProfile(null);
        return;
      }
      const res = await fetch("/api/profile", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setProfile(res.ok ? (await res.json()).profile : null);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    const { data } = await getSupabase().auth.getSession();
    await loadProfile(data.session?.access_token ?? null);
  }, [loadProfile]);

  useEffect(() => {
    refresh();
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      // Use the session the event hands us — never call getSession() here.
      loadProfile(session?.access_token ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh, loadProfile]);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
    setProfile(null);
  }, []);

  return (
    <Ctx.Provider value={{ profile, token, loading, refresh, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);

/** Redirect to /auth if the visitor isn't signed in. */
export function useRequireAuth() {
  const { profile, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading || profile) return;
    // Profile is null — but the profile fetch may just be lagging right after
    // login. Confirm there's truly no session before bouncing to /auth.
    let active = true;
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (active && !data.session) router.replace("/auth");
      });
    return () => {
      active = false;
    };
  }, [loading, profile, router]);
  return { profile, loading };
}
