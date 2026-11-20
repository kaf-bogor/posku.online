// Helper webhook push notification ke app worker (poskubogor).
// Dipanggil setelah entitas dibuat agar app worker mengirim notifikasi ke
// seluruh pelanggan. Diamankan dengan secret bersama.

export function notifyPush(env, ctx, payload) {
  const base = env.PUSH_WEBHOOK_URL;
  const secret = env.PUSH_INTERNAL_SECRET;
  if (!base || !secret) return;

  const task = fetch(`${String(base).replace(/\/$/, '')}/api/push/internal`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-push-secret': secret,
    },
    body: JSON.stringify(payload),
  }).catch(() => {});

  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(task);
  }
}

// Ubah HTML/rich text menjadi teks singkat untuk isi notifikasi.
export function plainText(input, max = 140) {
  const text = String(input || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}
