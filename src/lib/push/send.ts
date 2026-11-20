import { buildPushPayload, type VapidKeys } from '@block65/webcrypto-web-push';
import { env } from 'cloudflare:workers';

export interface PushPayload {
  title: string;
  body?: string;
  url?: string;
  icon?: string;
  tag?: string;
  entityType?: string;
  entityId?: string;
  createdBy?: string;
}

export interface PushResult {
  id: string;
  total: number;
  sent: number;
  failed: number;
}

interface SubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const DEFAULT_ICON = 'https://files.rifkifauzi.id/logo_posku.png';

function vapidKeys(): VapidKeys {
  return {
    subject: process.env.VAPID_SUBJECT,
    publicKey: process.env.VAPID_PUBLIC_KEY,
    privateKey: process.env.VAPID_PRIVATE_KEY,
  };
}

export function isPushConfigured(): boolean {
  const v = vapidKeys();
  return Boolean(v.subject && v.publicKey && v.privateKey);
}

function getVapid(): Required<VapidKeys> {
  const subject = process.env.VAPID_SUBJECT;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!subject || !publicKey || !privateKey) {
    throw new Error('VAPID belum dikonfigurasi pada Worker');
  }
  return { subject, publicKey, privateKey };
}

async function sendOne(
  sub: SubscriptionRow,
  payload: PushPayload,
  vapid: Required<VapidKeys>
): Promise<{ ok: boolean; stale: boolean }> {
  try {
    const built = await buildPushPayload(
      {
        data: {
          title: payload.title,
          body: payload.body ?? '',
          url: payload.url ?? '/',
          icon: payload.icon ?? DEFAULT_ICON,
          tag: payload.tag ?? payload.entityType ?? 'posku',
        },
        options: { ttl: 60 * 60 * 24, urgency: 'normal' },
      },
      {
        endpoint: sub.endpoint,
        expirationTime: null,
        keys: { auth: sub.auth, p256dh: sub.p256dh },
      },
      vapid
    );

    const res = await fetch(sub.endpoint, {
      method: built.method,
      headers: built.headers,
      body: built.body,
    });
    if (res.ok) return { ok: true, stale: false };
    return { ok: false, stale: res.status === 404 || res.status === 410 };
  } catch {
    return { ok: false, stale: false };
  }
}

/**
 * Kirim notifikasi ke seluruh langganan lalu catat hasilnya.
 * Langganan yang sudah kedaluwarsa (404/410) otomatis dihapus.
 */
export async function sendPushToAll(payload: PushPayload): Promise<PushResult> {
  const vapid = getVapid();

  const { results } = await env.DB.prepare(
    'SELECT endpoint, p256dh, auth FROM push_subscription'
  ).all<SubscriptionRow>();

  const subs = results ?? [];
  const id = crypto.randomUUID();

  const outcomes = await Promise.all(
    subs.map((sub) => sendOne(sub, payload, vapid))
  );

  let sent = 0;
  let failed = 0;
  const staleEndpoints: string[] = [];
  outcomes.forEach((outcome, index) => {
    if (outcome.ok) sent += 1;
    else failed += 1;
    if (outcome.stale) staleEndpoints.push(subs[index].endpoint);
  });

  await Promise.all(
    staleEndpoints.map((endpoint) =>
      env.DB.prepare('DELETE FROM push_subscription WHERE endpoint = ?')
        .bind(endpoint)
        .run()
    )
  );

  await env.DB.prepare(
    `INSERT INTO push_notification
       (id, title, body, url, icon, tag, entity_type, entity_id,
        total, sent, failed, created_by, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      payload.title,
      payload.body ?? null,
      payload.url ?? null,
      payload.icon ?? DEFAULT_ICON,
      payload.tag ?? null,
      payload.entityType ?? null,
      payload.entityId ?? null,
      subs.length,
      sent,
      failed,
      payload.createdBy ?? null,
      new Date().toISOString()
    )
    .run();

  return { id, total: subs.length, sent, failed };
}
