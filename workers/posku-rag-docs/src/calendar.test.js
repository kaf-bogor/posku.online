import { describe, expect, it } from 'vitest';

import {
  formatCalendarContext,
  isCalendarIntent,
  isUpcoming,
  jakartaToday,
  parseStart,
  stripHtml,
} from './calendar.js';

describe('stripHtml', () => {
  it('removes tags and decodes entities', () => {
    expect(stripHtml('<p>Kajian&nbsp;Online</p><p>a &amp; b</p>')).toBe(
      'Kajian Online a & b'
    );
  });

  it('keeps plain text untouched', () => {
    expect(stripHtml('Kajian Online')).toBe('Kajian Online');
  });
});

describe('jakartaToday', () => {
  it('uses WIB, not UTC', () => {
    // 18:30 UTC sudah lewat tengah malam di Jakarta.
    expect(jakartaToday(new Date('2026-11-20T18:30:00Z'))).toBe('2026-11-21');
    expect(jakartaToday(new Date('2026-11-20T03:00:00Z'))).toBe('2026-11-20');
  });
});

describe('parseStart / isUpcoming', () => {
  it('parses ISO and date-only strings', () => {
    expect(parseStart('2026-11-21T00:00:00.000Z')).toBeInstanceOf(Date);
    expect(parseStart('2026-11-21')).toBeInstanceOf(Date);
    expect(parseStart('')).toBeNull();
    expect(parseStart('besok')).toBeNull();
  });

  it('keeps today and future, drops older than the grace window', () => {
    const today = '2026-11-20';
    expect(isUpcoming(parseStart('2026-11-20'), today)).toBe(true);
    expect(isUpcoming(parseStart('2026-11-21T00:00:00Z'), today)).toBe(true);
    expect(isUpcoming(parseStart('2025-09-26'), today)).toBe(false);
    expect(isUpcoming(parseStart('2025-12-15'), today, 400)).toBe(true);
  });
});

describe('isCalendarIntent', () => {
  it.each([
    'Acara apa saja yang akan datang?',
    'jadwal kajian bulan ini',
    'kapan libur semester?',
    'program rutin POSKU apa?',
    'kegiatan yg akan datang',
  ])('true for %s', (q) => {
    expect(isCalendarIntent(q)).toBe(true);
  });

  it.each([
    'Apa isi Modul Kuttab & Madrasah?',
    'Materi apa saja yang diajarkan di Kuttab?',
    'Apa itu kurikulum nubuwwah?',
  ])('false for %s', (q) => {
    expect(isCalendarIntent(q)).toBe(false);
  });
});

describe('formatCalendarContext', () => {
  it('lists upcoming dated entries sorted, then ongoing programs', () => {
    const out = formatCalendarContext(
      [
        { title: 'Mabit Ayah', start: '2026-12-12', kind: 'event' },
        { title: 'KBO', start: '2026-11-21', kind: 'event' },
        { title: 'Tahsin Ummahat', start: null, kind: 'ongoing' },
        { title: 'Lomba 2025', start: '2025-08-17', kind: 'event' },
      ],
      '2026-11-20'
    );

    expect(out.indexOf('2026-11-21')).toBeLessThan(out.indexOf('2026-12-12'));
    expect(out).toContain('Program rutin');
    expect(out).not.toContain('2025-08-17');
  });

  it('caps the dated list at max entries', () => {
    const entries = Array.from({ length: 40 }, (_, i) => ({
      title: `E${i}`,
      start: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
      kind: 'event',
    }));
    const out = formatCalendarContext(entries, '2026-11-20', 25);
    const count = out.split('\n').filter((l) => l.startsWith('- ')).length;
    expect(count).toBe(25);
  });
});
