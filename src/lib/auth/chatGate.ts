// Gerbang sisi server untuk endpoint chat AI.
// - requirePengurus : butuh login Google + terdaftar pengurus (data santri/wali).
// - requireSiteGate : butuh cookie gerbang Turnstile (chat publik TanyaPOSKU).
// Hanya dipakai di route handler (server).

import { cookies, headers } from 'next/headers';

import { GATE_COOKIE, isLocalHost, verifyGate } from '~/lib/turnstile';

import { COOKIES, decodeJwtPayload, refreshGoogleIdToken } from './oauth';

const D1_API_URL =
  process.env.NEXT_PUBLIC_D1_API_URL || 'https://posku-d1.kubido.workers.dev';

/** Batas per pesan & jumlah pesan yang diteruskan ke worker. */
export const MAX_MESSAGE_CHARS = 1000;
export const MAX_MESSAGES = 10;

/** Header rahasia bersama Next -> worker RAG. */
export function chatWorkerHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'x-chat-token': process.env.POSKU_CHAT_TOKEN || '',
  };
}

async function currentIdToken(): Promise<string> {
  const store = await cookies();
  const idToken = store.get(COOKIES.idToken)?.value || '';
  const exp = Number(decodeJwtPayload(idToken)?.exp ?? 0) * 1000;
  if (idToken && exp > Date.now() + 30_000) return idToken;

  const refreshToken = store.get(COOKIES.refreshToken)?.value;
  if (!refreshToken) return '';
  const tokens = await refreshGoogleIdToken(refreshToken);
  return tokens?.id_token || '';
}

/** Email pengurus yang sedang login, atau null bila tidak berhak. */
export async function requirePengurus(): Promise<string | null> {
  try {
    const idToken = await currentIdToken();
    if (!idToken) return null;
    // Tanda tangan token diverifikasi oleh worker D1 (JWKS Google).
    const res = await fetch(`${D1_API_URL}/api/me`, {
      headers: {
        Authorization: `Bearer ${idToken}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { pengurus?: boolean; email?: string };
    return data.pengurus ? String(data.email || 'pengurus') : null;
  } catch {
    return null;
  }
}

/** true bila pengunjung sudah lolos gerbang Turnstile (atau di localhost). */
export async function requireSiteGate(): Promise<boolean> {
  const [store, headerStore] = await Promise.all([cookies(), headers()]);
  if (isLocalHost(headerStore.get('host'))) return true;
  return verifyGate(store.get(GATE_COOKIE)?.value);
}
