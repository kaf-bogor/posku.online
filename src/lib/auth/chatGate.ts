// Gerbang sisi server untuk endpoint chat AI.
// - requirePengurus : butuh login Google + terdaftar pengurus (data santri/wali).
// - requireGoogleUser : butuh login Google (akun apa saja) — chat TanyaPOSKU.
// Hanya dipakai di route handler (server).

import { cookies } from 'next/headers';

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

type MeResponse = { pengurus?: boolean; email?: string };

/** Status user dari worker D1 (tanda tangan token diverifikasi di sana). */
async function currentMe(): Promise<MeResponse | null> {
  try {
    const idToken = await currentIdToken();
    if (!idToken) return null;
    const res = await fetch(`${D1_API_URL}/api/me`, {
      headers: {
        Authorization: `Bearer ${idToken}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as MeResponse;
  } catch {
    return null;
  }
}

/** Email user Google yang sedang login (akun apa saja), atau null. */
export async function requireGoogleUser(): Promise<string | null> {
  const me = await currentMe();
  return me ? String(me.email || 'user') : null;
}

/** Email pengurus yang sedang login, atau null bila tidak berhak. */
export async function requirePengurus(): Promise<string | null> {
  const me = await currentMe();
  return me?.pengurus ? String(me.email || 'pengurus') : null;
}
