/**
 * Pemenggalan suku kata bahasa Indonesia berbasis aturan (untuk anak SD).
 *
 * Aturan yang dipakai:
 * - Gabungan huruf ng, ny, kh, sy dihitung satu konsonan.
 * - Diftong ai, au, oi, ei menjadi satu bunyi bila berada di akhir kata
 *   atau diikuti konsonan + vokal (pan-tai, sau-da-ra, kai-dah), tapi
 *   tidak bila diikuti konsonan penutup kata (ma-in, da-un, ha-us).
 * - V-V      → dipisah (bu-ah)
 * - V-KV     → konsonan ikut ke belakang (ba-ca)
 * - VK-KV    → dua konsonan dipisah (am-bil, ang-ka)
 * - VK-KKV   → tiga konsonan atau lebih: satu ikut ke depan (in-stru-men)
 */

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);
const DIGRAPHS = ['ng', 'ny', 'kh', 'sy'];
const DIPHTHONGS = new Set(['ai', 'au', 'oi', 'ei']);

type Unit = { text: string; vowel: boolean };

function toUnits(word: string): Unit[] {
  const lower = word.toLowerCase();
  const units: Unit[] = [];
  let i = 0;
  while (i < word.length) {
    const pair = lower.slice(i, i + 2);
    const ch = lower[i];
    if (!VOWELS.has(ch) && DIGRAPHS.includes(pair)) {
      units.push({ text: word.slice(i, i + 2), vowel: false });
      i += 2;
    } else {
      units.push({ text: word[i], vowel: VOWELS.has(ch) });
      i += 1;
    }
  }
  return units;
}

/** Satukan diftong menjadi satu unit vokal (lihat aturan di atas). */
function mergeDiphthongs(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  for (let i = 0; i < units.length; i += 1) {
    const cur = units[i];
    const next = units[i + 1];
    if (
      cur.vowel &&
      next?.vowel &&
      DIPHTHONGS.has((cur.text + next.text).toLowerCase())
    ) {
      const after = units[i + 2];
      const afterNext = units[i + 3];
      const atEnd = !after;
      const beforeCV = after && !after.vowel && afterNext?.vowel;
      if (atEnd || beforeCV) {
        out.push({ text: cur.text + next.text, vowel: true });
        i += 1;
      } else {
        out.push(cur);
      }
    } else {
      out.push(cur);
    }
  }
  return out;
}

/** Pecah satu kata (huruf saja) menjadi suku kata. */
export function pecahKata(word: string): string[] {
  const clean = word.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!clean) return [];
  const units = mergeDiphthongs(toUnits(clean));
  const vowelIdx = units
    .map((u, i) => (u.vowel ? i : -1))
    .filter((i) => i >= 0);
  // Kata tanpa vokal (mis. singkatan) dianggap satu suku.
  if (vowelIdx.length <= 1) return [clean];

  // Tentukan indeks unit tempat tiap suku kata baru dimulai.
  const starts: number[] = [0];
  for (let v = 0; v < vowelIdx.length - 1; v += 1) {
    const a = vowelIdx[v];
    const b = vowelIdx[v + 1];
    const consonants = b - a - 1;
    if (consonants <= 1) starts.push(b - consonants);
    else if (consonants === 2) starts.push(a + 2);
    else starts.push(a + 2);
  }

  const parts: string[] = [];
  starts.forEach((s, i) => {
    const end = starts[i + 1] ?? units.length;
    parts.push(
      units
        .slice(s, end)
        .map((u) => u.text)
        .join('')
    );
  });
  return parts;
}

export interface KataTerpecah {
  kata: string;
  suku: string[];
}

/** Pecah kalimat menjadi kata-kata beserta suku katanya. */
export function pecahKalimat(kalimat: string): KataTerpecah[] {
  return kalimat
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-zÀ-ÿ-]/g, ''))
    .flatMap((w) => w.split('-'))
    .filter((w) => /[A-Za-zÀ-ÿ]/.test(w))
    .map((kata) => ({ kata, suku: pecahKata(kata) }));
}

export function hitungSukuKata(kalimat: string): number {
  return pecahKalimat(kalimat).reduce((sum, k) => sum + k.suku.length, 0);
}

/** Posisi pemisah (indeks huruf, 1..n-1) dari daftar suku kata. */
export function posisiPemisah(suku: string[]): number[] {
  const out: number[] = [];
  let pos = 0;
  suku.slice(0, -1).forEach((s) => {
    pos += s.length;
    out.push(pos);
  });
  return out;
}
