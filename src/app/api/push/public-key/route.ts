import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Kunci publik VAPID untuk `pushManager.subscribe`. */
export async function GET() {
  const key = process.env.VAPID_PUBLIC_KEY || '';
  if (!key) {
    return NextResponse.json(
      { error: 'Notifikasi belum dikonfigurasi' },
      { status: 503 }
    );
  }
  return NextResponse.json({ key });
}
