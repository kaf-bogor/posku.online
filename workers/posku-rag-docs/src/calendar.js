// Helper kalender untuk worker RAG publik.
// Semua fungsi murni (tanpa akses D1/AI) supaya mudah diuji.

const TZ = 'Asia/Jakarta';

const DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const DAY_MS = 24 * 60 * 60 * 1000;

// Bersihkan HTML dari ringkasan acara (fs_event.summary berisi <p>, &nbsp;, dll).
export function stripHtml(input) {
  return String(input ?? '')
    .replace(/<\s*br\s*\/?\s*>/gi, ' ')
    .replace(/<\/\s*(p|div|li|ul|ol|h[1-6]|tr|td|blockquote)\s*>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Tanggal hari ini menurut WIB, format YYYY-MM-DD.
export function jakartaToday(now = new Date()) {
  return DATE_FMT.format(now);
}

// Terima Date, "2026-11-21", atau ISO lengkap. Selain itu -> null.
export function parseStart(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const s = String(value ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  // Tanggal saja: anggap tengah malam WIB agar tidak bergeser ke hari sebelumnya.
  const d = new Date(s.length <= 10 ? `${s}T00:00:00+07:00` : s);
  return Number.isNaN(d.getTime()) ? null : d;
}

// true bila tanggal >= (hari ini - graceDays) menurut WIB.
export function isUpcoming(start, today, graceDays = 0) {
  if (!start) return false;
  const floorMs = Date.parse(`${today}T00:00:00+07:00`) - graceDays * DAY_MS;
  const floor = jakartaToday(new Date(floorMs));
  return jakartaToday(start) >= floor;
}

const MONTHS = [
  'januari',
  'februari',
  'maret',
  'april',
  'mei',
  'juni',
  'juli',
  'agustus',
  'september',
  'oktober',
  'november',
  'desember',
];
const MONTH_RE = new RegExp(`\\b(${MONTHS.join('|')})\\b(?:\\s+(\\d{4}))?`);

// Kata/frasa waktu: relatif ("bulan depan"), nama bulan, atau "tanggal 5".
const TIME_RE =
  /(akan datang|mendatang|terdekat|besok|lusa|hari ini|minggu ini|pekan ini|minggu depan|pekan depan|bulan ini|bulan depan|tahun ini|tanggal \d)/;

// Pertanyaan yang menanyakan jadwal/acara/libur (bukan kurikulum/materi).
export function isCalendarIntent(question) {
  const q = String(question ?? '').toLowerCase();
  const strongCalendar = /(acara|agenda|jadwal|kalender|libur)/.test(q);
  const activityFuture =
    /(kegiatan|acara|kajian|program)/.test(q) &&
    (TIME_RE.test(q) || MONTH_RE.test(q));
  const programRutin = /program rutin/.test(q);
  const asksWhen = /\bkapan\b/.test(q) && /(kegiatan|kajian|acara|libur|program)/.test(q);
  const asksCurriculum = /(kurikulum|materi|modul|adab|hafalan|metode|pelajaran)/.test(q);
  if (asksCurriculum && !strongCalendar) return false;
  return strongCalendar || activityFuture || programRutin || asksWhen;
}

// Rentang tanggal yang diminta user ("bulan ini", "minggu ini", "besok").
// null = tidak menyebut rentang -> semua entri mendatang.
export function calendarWindow(question, today) {
  const q = String(question ?? '').toLowerCase();
  const day = (offset) =>
    jakartaToday(new Date(Date.parse(`${today}T00:00:00+07:00`) + offset * DAY_MS));

  if (/\bbesok\b/.test(q)) {
    return { from: day(1), to: day(1) };
  }
  if (/(minggu ini|pekan ini)/.test(q)) {
    return { from: today, to: day(6) };
  }
  if (/(minggu depan|pekan depan)/.test(q)) {
    return { from: day(7), to: day(13) };
  }

  const [y, m] = today.split('-').map(Number);
  const pad = (n) => String(n).padStart(2, '0');
  const daysIn = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

  if (/bulan depan/.test(q)) {
    const ny = m === 12 ? y + 1 : y;
    const nm = m === 12 ? 1 : m + 1;
    return { from: `${ny}-${pad(nm)}-01`, to: `${ny}-${pad(nm)}-${pad(daysIn(ny, nm))}` };
  }
  if (/bulan ini/.test(q)) {
    return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(daysIn(y, m))}` };
  }
  // Nama bulan: tahun eksplisit bila ada; bila tidak, kemunculan berikutnya
  // (bulan yang sudah lewat tahun ini -> tahun depan).
  const named = q.match(MONTH_RE);
  if (named) {
    const nm = MONTHS.indexOf(named[1]) + 1;
    const ny = named[2] ? Number(named[2]) : nm < m ? y + 1 : y;
    return { from: `${ny}-${pad(nm)}-01`, to: `${ny}-${pad(nm)}-${pad(daysIn(ny, nm))}` };
  }
  return null;
}

// Batasi entri kalender ke rentang yang diminta (bila ada).
export function withinWindow(entries, win) {
  if (!win) return entries;
  return entries.filter((e) => e.start && e.start >= win.from && e.start <= win.to);
}

// Susun konteks kalender: entri bertanggal (urut naik, maks `max`) + program rutin.
export function formatCalendarContext(entries, today, max = 15) {
  const list = Array.isArray(entries) ? entries.filter((e) => e && e.title) : [];

  const dated = list
    .filter((e) => e.start && isUpcoming(parseStart(e.start), today))
    .map((e) => ({ ...e, start: jakartaToday(parseStart(e.start)) }))
    .sort((a, b) => a.start.localeCompare(b.start));

  const lines = [];
  const seen = new Set();
  for (const e of dated) {
    const key = `${e.start}|${e.title}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    if (lines.length >= max) break;
    const label = e.kind === 'holiday' ? 'Libur' : 'Kegiatan';
    const detail = e.detail ? ` (${e.detail})` : '';
    lines.push(`- ${e.start} — ${label}: ${e.title}${detail}`);
  }

  const ongoing = list.filter((e) => e.kind === 'ongoing');
  const ongoingLines = [];
  const seenOngoing = new Set();
  for (const e of ongoing) {
    const key = String(e.title).toLowerCase();
    if (seenOngoing.has(key)) continue;
    seenOngoing.add(key);
    ongoingLines.push(`- ${e.title}${e.detail ? ` (${e.detail})` : ''}`);
  }

  const parts = [];
  if (lines.length) {
    parts.push(`Kegiatan/libur POSKU yang akan datang (per ${today} WIB):`, ...lines);
  }
  if (ongoingLines.length) {
    parts.push('', 'Program rutin (tanpa tanggal):', ...ongoingLines);
  }
  return parts.join('\n');
}
