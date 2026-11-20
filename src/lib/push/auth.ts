import { cookies } from 'next/headers';

import {
  COOKIES,
  decodeJwtPayload,
  refreshGoogleIdToken,
} from '~/lib/auth/oauth';
import { D1_API_URL } from '~/lib/config/d1';

async function resolveIdToken(): Promise<string> {
  const store = await cookies();
  const idToken = store.get(COOKIES.idToken)?.value || '';

  const expMs = (token: string): number => {
    const payload = decodeJwtPayload(token);
    const exp = Number(payload?.exp ?? 0);
    return exp ? exp * 1000 : 0;
  };

  if (idToken && expMs(idToken) > Date.now() + 60_000) return idToken;

  const refreshToken = store.get(COOKIES.refreshToken)?.value;
  if (!refreshToken) return '';

  const tokens = await refreshGoogleIdToken(refreshToken);
  return tokens?.id_token || '';
}

export async function requireAdminSession(): Promise<{ email: string } | null> {
  const idToken = await resolveIdToken();
  if (!idToken) return null;

  try {
    const res = await fetch(`${D1_API_URL}/api/me`, {
      headers: {
        Authorization: `Bearer ${idToken}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { admin?: boolean; email?: string };
    if (!data.admin) return null;
    const payload = decodeJwtPayload(idToken) || {};
    const email = String(data.email || payload.email || '').toLowerCase();
    return { email };
  } catch {
    return null;
  }
}
