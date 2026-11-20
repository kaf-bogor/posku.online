import { describe, expect, it } from 'vitest';

import {
  calendarWindow,
  formatCalendarContext,
  isCalendarIntent,
  isUpcoming,
  jakartaToday,
  parseStart,
  stripHtml,
  withinWindow,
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
    'Kegiatan POSKU bulan Desember apa saja?',
    'kajian Januari 2027',
    'kegiatan minggu depan apa?',
    'Ada kegiatan tanggal 5?',
  ])('true for %s', (q) => {
    expect(isCalendarIntent(q)).toBe(true);
  });

  it.each([
    'Apa isi Modul Kuttab & Madrasah?',
    'Materi apa saja yang diajarkan di Kuttab?',
    'Apa itu kurikulum nubuwwah?',
    'Materi bulan Desember apa?',
    'Kegiatan belajar di Kuttab seperti apa?',
  ])('false for %s', (q) => {
    expect(isCalendarIntent(q)).toBe(false);
  });
});

describe('calendarWindow / withinWindow', () => {
  it.each([
    ['Kegiatan POSKU bulan Desember apa saja?', '2026-11-20', '2026-12-01', '2026-12-31'],
    ['acara November', '2026-11-20', '2026-11-01', '2026-11-30'],
    ['kajian Januari', '2026-11-20', '2027-01-01', '2027-01-31'],
    ['agenda Desember 2027', '2026-11-20', '2027-12-01', '2027-12-31'],
    ['jadwal Februari', '2026-11-20', '2027-02-01', '2027-02-28'],
  ])('scopes month name: %s', (q, today, from, to) => {
    expect(calendarWindow(q, today)).toEqual({ from, to });
  });

  it('scopes next week', () => {
    expect(calendarWindow('kegiatan minggu depan', '2026-11-20')).toEqual({
      from: '2026-11-27',
      to: '2026-12-03',
    });
  });

  it('scopes to this month', () => {
    expect(calendarWindow('kajian bulan ini', '2026-11-20')).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
  });

  it('rolls over the year for next month', () => {
    expect(calendarWindow('agenda bulan depan', '2026-12-15')).toEqual({
      from: '2027-01-01',
      to: '2027-01-31',
    });
  });

  it('scopes this week and tomorrow', () => {
    expect(calendarWindow('jadwal minggu ini', '2026-11-20')).toEqual({
      from: '2026-11-20',
      to: '2026-11-26',
    });
    expect(calendarWindow('acara besok', '2026-11-20')).toEqual({
      from: '2026-11-21',
      to: '2026-11-21',
    });
  });

  it('returns null when no window is mentioned', () => {
    expect(calendarWindow('kegiatan yg akan datang', '2026-11-20')).toBeNull();
  });

  it('filters entries to the window', () => {
    const win = calendarWindow('bulan ini', '2026-11-20');
    const out = withinWindow([{ start: '2026-11-21' }, { start: '2026-12-05' }], win);
    expect(out.map((e) => e.start)).toEqual(['2026-11-21']);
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
