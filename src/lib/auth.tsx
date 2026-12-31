import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, ADMIN_EMAIL } from './supabase';
import type { Vendor } from './types';

interface AuthCtx {
  session: Session | null;
  user: User | null;
  vendor: Vendor | null;
  isAdmin: boolean;
  loading: boolean;
  refreshVendor: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  session: null,
  user: null,
  vendor: null,
  isAdmin: false,
  loading: true,
  refreshVendor: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadVendor(userId: string) {
    const { data } = await supabase
      .from('vendors')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    setVendor((data as Vendor) ?? null);
  }

  async function loadState(sess: Session | null) {
    setSession(sess);
    if (sess?.user) {
      await loadVendor(sess.user.id);
      const { data } = await supabase.rpc('claim_admin');
      setIsAdmin(data === true);
    } else {
      setVendor(null);
      setIsAdmin(false);
    }
    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => loadState(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      (async () => {
        await loadState(sess);
      })();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function refreshVendor() {
    if (session?.user) await loadVendor(session.user.id);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setVendor(null);
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, vendor, isAdmin, loading, refreshVendor, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { ADMIN_EMAIL };

export function useAuth() {
  return useContext(AuthContext);
}
