/** Bilangan prima terkecil yang membagi n (n ≥ 2). */
export function primaTerkecil(n: number): number {
  for (let p = 2; p * p <= n; p += 1) if (n % p === 0) return p;
  return n;
}

/** Langkah pohon faktor: tiap cabang memecah n menjadi [prima, sisa]. */
export function pohonFaktor(n: number): { n: number; prima: number }[] {
  const out: { n: number; prima: number }[] = [];
  let x = n;
  while (x > 1 && primaTerkecil(x) !== x) {
    const p = primaTerkecil(x);
    out.push({ n: x, prima: p });
    x /= p;
  }
  return out;
}

/** Faktorisasi prima urut naik: [[prima, pangkat], ...]. */
export function faktorisasi(n: number): [number, number][] {
  const peta = new Map<number, number>();
  let x = n;
  while (x > 1) {
    const p = primaTerkecil(x);
    peta.set(p, (peta.get(p) ?? 0) + 1);
    x /= p;
  }
  return Array.from(peta.entries()).sort((a, b) => a[0] - b[0]);
}

export interface BarisTabel {
  pembagi: number;
  /** Pembagi membagi habis kedua bilangan (dilingkari, masuk FPB). */
  bersama: boolean;
  a: number;
  b: number;
}

/** Prima terkecil yang membagi habis a dan b sekaligus. */
function primaBersama(a: number, b: number): number | undefined {
  for (let p = 2; p <= Math.min(a, b); p += 1) {
    if (primaTerkecil(p) === p && a % p === 0 && b % p === 0) return p;
  }
  return undefined;
}

/**
 * Cara tabel: bagi dulu dengan prima yang membagi keduanya (dilingkari),
 * lalu prima yang membagi salah satu, sampai keduanya menjadi 1.
 */
export function tabelPembagi(a0: number, b0: number): BarisTabel[] {
  const rows: BarisTabel[] = [];
  let a = a0;
  let b = b0;
  while (a > 1 || b > 1) {
    const kandidat = [a, b].filter((x) => x > 1).map(primaTerkecil);
    const p = primaBersama(a, b) ?? Math.min(...kandidat);
    const bersama = a % p === 0 && b % p === 0;
    if (a % p === 0) a /= p;
    if (b % p === 0) b /= p;
    rows.push({ pembagi: p, bersama, a, b });
  }
  return rows;
}

/** FPB: faktor prima yang sama, pangkat terkecil. */
export function fpbPrima(a: number, b: number): [number, number][] {
  const fb = new Map(faktorisasi(b));
  return faktorisasi(a)
    .filter(([p]) => fb.has(p))
    .map(([p, k]) => [p, Math.min(k, fb.get(p)!)]);
}

/** KPK: semua faktor prima, pangkat terbesar. */
export function kpkPrima(a: number, b: number): [number, number][] {
  const peta = new Map<number, number>();
  [...faktorisasi(a), ...faktorisasi(b)].forEach(([p, k]) =>
    peta.set(p, Math.max(k, peta.get(p) ?? 0))
  );
  return Array.from(peta.entries()).sort((x, y) => x[0] - y[0]);
}

const SUPER: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** [[2,1],[3,2]] → "2 × 3²". */
export function tulisPangkat(f: [number, number][]): string {
  return f
    .map(([p, k]) =>
      k === 1
        ? String(p)
        : `${p}${String(k)
            .split('')
            .map((c) => SUPER[c])
            .join('')}`
    )
    .join(' × ');
}

/** [[2,1],[3,2]] → "2 × 9" (pangkat sudah dihitung). */
export function tulisNilai(f: [number, number][]): string {
  return f.map(([p, k]) => String(p ** k)).join(' × ');
}

export function hasilKali(f: [number, number][]): number {
  return f.reduce((acc, [p, k]) => acc * p ** k, 1);
}
