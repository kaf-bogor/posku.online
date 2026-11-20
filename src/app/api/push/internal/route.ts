import { NextResponse } from 'next/server';

import { isPushConfigured, sendPushToAll } from '~/lib/push/send';

export const dynamic = 'force-dynamic';

interface InternalBody {
  type?: string;
  title?: string;
  body?: string;
  url?: string;
  icon?: string;
  tag?: string;
  entityId?: string;
  createdBy?: string;
  published?: boolean;
}

/**
 * Webhook internal dari worker `posku-d1` saat entitas dibuat.
 * Diamankan dengan header `x-push-secret`.
 */
export async function POST(request: Request) {
  const secret = process.env.PUSH_INTERNAL_SECRET || '';
  if (!secret || request.headers.get('x-push-secret') !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = (await request
    .json()
    .catch(() => null)) as InternalBody | null;

  // Hanya kirim untuk entitas yang sudah dipublikasikan/aktif.
  if (!payload || payload.published === false) {
    return NextResponse.json({ skipped: true });
  }

  if (!isPushConfigured()) {
    return NextResponse.json(
      { error: 'Notifikasi belum dikonfigurasi pada Worker' },
      { status: 503 }
    );
  }

  const title = String(payload.title ?? '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Judul wajib diisi' }, { status: 400 });
  }

  const result = await sendPushToAll({
    title,
    body: payload.body ? String(payload.body).slice(0, 300) : '',
    url: payload.url ? String(payload.url) : '/',
    icon: payload.icon,
    tag: payload.tag || payload.type,
    entityType: payload.type,
    entityId: payload.entityId,
    createdBy: payload.createdBy,
  });

  return NextResponse.json(result);
}
