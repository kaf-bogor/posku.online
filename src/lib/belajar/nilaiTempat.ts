/** Nilai tempat dari satuan sampai jutaan (7 digit). */

export interface Tempat {
  id: string;
  label: string;
  /** Label pendek untuk kolom sempit. */
  short: string;
  nilai: number;
  color: string;
}

/** Urut dari kiri (jutaan) ke kanan (satuan). */
export const TEMPAT: Tempat[] = [
  { id: 'jt', label: 'Jutaan', short: 'Jt', nilai: 1_000_000, color: 'pink' },
  {
    id: 'rt-rb',
    label: 'Ratusan ribu',
    short: 'RRb',
    nilai: 100_000,
    color: 'purple',
  },
  {
    id: 'pl-rb',
    label: 'Puluhan ribu',
    short: 'PRb',
    nilai: 10_000,
    color: 'blue',
  },
  { id: 'rb', label: 'Ribuan', short: 'Rb', nilai: 1_000, color: 'cyan' },
  { id: 'rt', label: 'Ratusan', short: 'Rt', nilai: 100, color: 'green' },
  { id: 'pl', label: 'Puluhan', short: 'Pl', nilai: 10, color: 'orange' },
  { id: 'st', label: 'Satuan', short: 'St', nilai: 1, color: 'red' },
];

export const MAX_ANGKA = 9_999_999;

/** Digit per tempat, panjang = TEMPAT.length, urut jutaan → satuan. */
export function keDigit(n: number): number[] {
  const s = String(Math.max(0, Math.min(MAX_ANGKA, Math.floor(n)))).padStart(
    TEMPAT.length,
    '0'
  );
  return s.split('').map(Number);
}

export function dariDigit(digits: number[]): number {
  return digits.reduce((acc, d) => acc * 10 + d, 0);
}

export function formatAngka(n: number): string {
  return n.toLocaleString('id-ID');
}

const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
];

function bawahSeribu(n: number): string {
  const parts: string[] = [];
  const ratus = Math.floor(n / 100);
  const sisa = n % 100;
  if (ratus === 1) parts.push('seratus');
  else if (ratus > 1) parts.push(`${SATUAN[ratus]} ratus`);

  if (sisa === 10) parts.push('sepuluh');
  else if (sisa === 11) parts.push('sebelas');
  else if (sisa > 11 && sisa < 20) parts.push(`${SATUAN[sisa - 10]} belas`);
  else if (sisa >= 20) {
    parts.push(`${SATUAN[Math.floor(sisa / 10)]} puluh`);
    if (sisa % 10) parts.push(SATUAN[sisa % 10]);
  } else if (sisa > 0) parts.push(SATUAN[sisa]);
  return parts.join(' ');
}

/** Cara membaca bilangan dalam bahasa Indonesia (0 – 9.999.999). */
export function terbilang(n: number): string {
  if (n === 0) return 'nol';
  const juta = Math.floor(n / 1_000_000);
  const ribu = Math.floor((n % 1_000_000) / 1000);
  const sisa = n % 1000;
  const parts: string[] = [];
  if (juta) parts.push(`${bawahSeribu(juta)} juta`);
  if (ribu === 1) parts.push('seribu');
  else if (ribu) parts.push(`${bawahSeribu(ribu)} ribu`);
  if (sisa) parts.push(bawahSeribu(sisa));
  return parts.join(' ');
}

/** Bentuk panjang, mis. 3.405 → ["3.000", "400", "5"]. */
export function bentukPanjang(n: number): number[] {
  return keDigit(n)
    .map((d, i) => d * TEMPAT[i].nilai)
    .filter((v) => v > 0);
}
