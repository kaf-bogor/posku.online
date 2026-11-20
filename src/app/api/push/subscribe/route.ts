import { env } from 'cloudflare:workers';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface SubscribeBody {
  endpoint?: string;
  keys?: { p256dh?: string; auth?: string };
}

/** Simpan / perbarui langganan push dari perangkat ini. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as SubscribeBody | null;
  const endpoint = body?.endpoint;
  const p256dh = body?.keys?.p256dh;
  const auth = body?.keys?.auth;

  if (!endpoint || !p256dh || !auth) {
    return NextResponse.json(
      { error: 'Data langganan tidak valid' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const userAgent = request.headers.get('user-agent') || null;

  await env.DB.prepare(
    `INSERT INTO push_subscription
       (endpoint, p256dh, auth, user_agent, created_at, last_seen_at)
     VALUES (?,?,?,?,?,?)
     ON CONFLICT(endpoint) DO UPDATE SET
       p256dh = excluded.p256dh,
       auth = excluded.auth,
       user_agent = excluded.user_agent,
       last_seen_at = excluded.last_seen_at`
  )
    .bind(endpoint, p256dh, auth, userAgent, now, now)
    .run();

  return NextResponse.json({ ok: true });
}

/** Hapus langganan push perangkat ini. */
export async function DELETE(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    endpoint?: string;
  } | null;

  if (!body?.endpoint) {
    return NextResponse.json(
      { error: 'endpoint wajib diisi' },
      { status: 400 }
    );
  }

  await env.DB.prepare('DELETE FROM push_subscription WHERE endpoint = ?')
    .bind(body.endpoint)
    .run();

  return NextResponse.json({ ok: true });
}
