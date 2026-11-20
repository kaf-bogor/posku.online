import type { KalenderEvent } from './kalender';

export type AkademikRawEvent = {
  date: string;
  description: string;
};

export type AkademikRawCalendar = {
  title: string;
  source_modul: string;
  events: AkademikRawEvent[];
};

export type AkademikData = {
  academic_year: string;
  calendars: AkademikRawCalendar[];
};

const RANGE_SEPARATOR = /\s+to\s+/i;

function splitDateRange(value: string): { start: string; end?: string } {
  const [start, ...rest] = value.split(RANGE_SEPARATOR);
  return {
    start: start.trim(),
    end: rest.length > 0 ? rest.join(' ').trim() : undefined,
  };
}

/**
 * Rentang yang melewati tahun baru ditulis dengan tahun akhir yang lebih kecil,
 * mis. "2027-12-21 to 2027-01-04" → selesai 2028-01-04.
 */
function normalizeEnd(start: string, end?: string): string | undefined {
  if (!end || end >= start) return end;
  const [year, month, day] = end.split('-');
  return `${Number(year) + 1}-${month}-${day}`;
}

/** Ubah data kalender akademik mentah menjadi event yang dipakai komponen kalender. */
export function toKalenderEvents(
  calendar: AkademikRawCalendar
): KalenderEvent[] {
  return calendar.events.map((item) => {
    const { start, end } = splitDateRange(item.date);
    return {
      name: item.description,
      category: 'event',
      start,
      end: normalizeEnd(start, end),
    };
  });
}
