import type { SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

/** La synchronisation cloud est facultative : sans variables d'environnement, tout reste local. */
export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY.length > 20;

let clientPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Charge le SDK Supabase uniquement quand la synchronisation est configurée.
 * Sans variables d'environnement, aucun code Supabase n'est téléchargé.
 */
export function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js')
      .then(({ createClient }) =>
        createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            flowType: 'pkce',
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storageKey: 'tradelab-auth',
          },
        }),
      )
      .catch((error) => {
        clientPromise = null;
        throw error;
      });
  }
  return clientPromise;
}

export interface SyncSessionInfo {
  userId: string;
  email: string | null;
}

export function mapSupabaseError(error: unknown): string {
  const candidate = (error ?? {}) as { message?: string; code?: string; status?: number; name?: string };
  const message = String(candidate.message ?? '');
  const lower = message.toLowerCase();
  const code = String(candidate.code ?? '');

  if (candidate.name === 'TypeError' || lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Impossible de joindre le service de synchronisation. Vos données locales sont intactes.';
  }
  if (code === '42P01' || lower.includes('does not exist') || lower.includes('schema cache')) {
    return 'La table de sauvegarde est absente. Exécutez le fichier supabase/schema.sql dans votre projet Supabase.';
  }
  if (code === '42501' || lower.includes('row-level security') || candidate.status === 401 || candidate.status === 403) {
    return 'Accès refusé par les règles de sécurité (RLS) ou session expirée. Reconnectez-vous puis réessayez.';
  }
  if (candidate.status === 429 || lower.includes('rate limit') || lower.includes('too many')) {
    return 'Trop de tentatives. Patientez un instant avant de réessayer.';
  }
  return message || 'La synchronisation a échoué. Vos données locales sont intactes.';
}

export async function getCurrentSession(): Promise<SyncSessionInfo | null> {
  const supabase = await getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user) return null;
  return { userId: data.session.user.id, email: data.session.user.email ?? null };
}

export function onAuthChange(callback: (session: SyncSessionInfo | null) => void): () => void {
  let cancelled = false;
  let unsubscribe: (() => void) | null = null;
  if (isSupabaseConfigured) {
    void getSupabaseClient()
      .then((supabase) => {
        if (cancelled || !supabase) return;
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            callback({ userId: session.user.id, email: session.user.email ?? null });
          } else {
            callback(null);
          }
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => undefined);
  }
  return () => {
    cancelled = true;
    unsubscribe?.();
  };
}

export async function sendMagicLink(email: string): Promise<{ ok: boolean; message: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return { ok: false, message: 'La synchronisation cloud n’est pas configurée dans cette version.' };
  }
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, message: 'Saisissez une adresse e-mail valide.' };
  }
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
    });
    if (error) return { ok: false, message: mapSupabaseError(error) };
    return {
      ok: true,
      message: 'Lien de connexion envoyé. Ouvrez l’e-mail sur cet appareil pour vous connecter, puis revenez dans TradeLab.',
    };
  } catch (error) {
    return { ok: false, message: mapSupabaseError(error) };
  }
}

export async function signOutSync(): Promise<void> {
  const supabase = await getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // La déconnexion distante ne doit jamais bloquer l'usage local.
  }
}

export interface RemoteBackupRow {
  data: unknown;
  updatedAt: string;
}

export async function pullRemoteBackup(): Promise<
  { ok: true; row: RemoteBackupRow | null } | { ok: false; error: string }
> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { ok: false, error: 'Synchronisation non configurée.' };
  const session = await getCurrentSession();
  if (!session) return { ok: false, error: 'Connectez-vous pour synchroniser.' };
  try {
    const { data, error } = await supabase
      .from('tradelab_backups')
      .select('data, updated_at')
      .eq('user_id', session.userId)
      .maybeSingle();
    if (error) return { ok: false, error: mapSupabaseError(error) };
    if (!data) return { ok: true, row: null };
    const row = data as { data: unknown; updated_at?: string };
    if (typeof row.updated_at !== 'string') {
      return { ok: false, error: 'La sauvegarde distante est illisible (date manquante).' };
    }
    return { ok: true, row: { data: row.data, updatedAt: row.updated_at } };
  } catch (error) {
    return { ok: false, error: mapSupabaseError(error) };
  }
}

export async function pushRemoteBackup(
  backupData: unknown,
  updatedAt: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { ok: false, error: 'Synchronisation non configurée.' };
  const session = await getCurrentSession();
  if (!session) return { ok: false, error: 'Connectez-vous pour synchroniser.' };
  try {
    const { error } = await supabase.from('tradelab_backups').upsert(
      {
        user_id: session.userId,
        data: backupData,
        updated_at: updatedAt,
        schema_version: 1,
      },
      { onConflict: 'user_id' },
    );
    if (error) return { ok: false, error: mapSupabaseError(error) };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapSupabaseError(error) };
  }
}
