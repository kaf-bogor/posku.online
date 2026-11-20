import { NextResponse } from 'next/server';

import { requireAdminSession } from '~/lib/push/auth';
import { isPushConfigured, sendPushToAll } from '~/lib/push/send';

export const dynamic = 'force-dynamic';

interface SendBody {
  title?: string;
  body?: string;
  url?: string;
  icon?: string;
  tag?: string;
}

/** Kirim notifikasi manual (admin) ke seluruh pelanggan. */
export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!isPushConfigured()) {
    return NextResponse.json(
      { error: 'Notifikasi belum dikonfigurasi pada Worker' },
      { status: 503 }
    );
  }

  const payload = (await request.json().catch(() => null)) as SendBody | null;
  const title = String(payload?.title ?? '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Judul wajib diisi' }, { status: 400 });
  }

  const result = await sendPushToAll({
    title,
    body: payload?.body ? String(payload.body).slice(0, 300) : '',
    url: payload?.url ? String(payload.url) : '/',
    icon: payload?.icon ? String(payload.icon) : undefined,
    tag: payload?.tag ? String(payload.tag) : undefined,
    entityType: 'manual',
    createdBy: admin.email,
  });

  return NextResponse.json(result);
}
