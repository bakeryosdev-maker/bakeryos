import type { SupabaseClient, Session } from '@supabase/supabase-js';

const SESSION_STORAGE_KEY = 'bakeryos-remember-session';

function getPersistedEmail(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistEmail(email: string): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, email);
  } catch {
    // localStorage not available
  }
}

function clearPersistedEmail(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // localStorage not available
  }
}

export function getRememberedEmail(): string {
  return getPersistedEmail() ?? '';
}

export function handleRememberMe(email: string, remember: boolean): void {
  if (remember) {
    persistEmail(email);
  } else {
    clearPersistedEmail();
  }
}

export async function getValidSession(
  supabase: SupabaseClient,
): Promise<{ session: Session | null; user: import('@supabase/supabase-js').User | null }> {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { session: null, user: null };
  }

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    await supabase.auth.signOut();
    return { session: null, user: null };
  }

  const expiresAt = session.expires_at;
  if (expiresAt && Date.now() / 1000 > expiresAt) {
    const { data: { session: refreshed } } = await supabase.auth.refreshSession();
    if (!refreshed) {
      await supabase.auth.signOut();
      return { session: null, user: null };
    }
    return { session: refreshed, user: refreshed.user };
  }

  return { session, user };
}
