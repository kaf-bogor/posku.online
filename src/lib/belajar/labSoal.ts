import type { LevelId, Soal, Visual, VideoKonsep } from '~/lib/types/belajar';

import {
  TEMPAT,
  bentukPanjang,
  formatAngka,
  keDigit,
  terbilang,
} from './nilaiTempat';
import { pecahKalimat, pecahKata } from './sukuKata';

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Susun soal pilihan ganda; opsi salah yang kembar atau sama dibuang. */
export function buatSoal(
  pertanyaan: string,
  benar: string,
  salah: string[],
  extra: {
    petunjuk?: string;
    pembahasan?: string;
    visual?: Visual;
    video?: VideoKonsep;
  } = {}
): Soal {
  const wrong = Array.from(new Set(salah.filter((s) => s !== benar))).slice(
    0,
    3
  );
  const pilihan = shuffle([benar, ...wrong]);
  return {
    id: `${pertanyaan}-${benar}`,
    pertanyaan,
    pilihan,
    jawaban: pilihan.indexOf(benar),
    ...extra,
  };
}

/** Pengecoh angka yang dekat dengan jawaban, unik dan tidak negatif. */
export function pengecohAngka(answer: number, spread: number[]): number[] {
  const out = new Set<number>();
  shuffle(spread).forEach((d) => {
    const v = answer + d;
    if (v >= 0 && v !== answer) out.add(v);
  });
  let k = 1;
  while (out.size < 3) {
    out.add(answer + k * (k % 2 ? 1 : -1) + 7 * k);
    k += 1;
  }
  return Array.from(out).slice(0, 3);
}

/** Jumlah digit maksimum per level nilai tempat. */
export const DIGIT_LEVEL: Record<LevelId, number> = {
  mudah: 4,
  sedang: 6,
  sulit: 7,
};

function angkaAcak(level: LevelId): number {
  const digits = DIGIT_LEVEL[level];
  const min = 10 ** (digits - 2);
  return randInt(min, 10 ** digits - 1);
}

/** Indeks (di TEMPAT) dari digit bukan nol pada n, tanpa digit kembar. */
function posisiUnik(n: number): number[] {
  const digits = keDigit(n);
  return digits
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => d > 0 && digits.filter((x) => x === d).length === 1)
    .map(({ i }) => i);
}

function soalNilaiTempat(level: LevelId): Soal {
  const tipe = randInt(0, 4);
  let n = angkaAcak(level);
  let pos = posisiUnik(n);
  while (pos.length === 0) {
    n = angkaAcak(level);
    pos = posisiUnik(n);
  }
  const i = pickOne(pos);
  const digit = keDigit(n)[i];
  const tempat = TEMPAT[i];
  const aktif = TEMPAT.slice(TEMPAT.length - String(n).length);
  const vis = {
    visual: { type: 'nilaiTempat', n, sorot: i } as Visual,
    video: 'nilai-tempat' as const,
  };

  if (tipe === 0) {
    return buatSoal(
      `Angka ${digit} pada bilangan ${formatAngka(n)} menempati nilai tempat apa?`,
      tempat.label,
      shuffle(aktif.filter((t) => t.id !== tempat.id)).map((t) => t.label),
      {
        ...vis,
        petunjuk: 'Hitung posisinya dari kanan: satuan, puluhan, ratusan, …',
        pembahasan: `${digit} berada di tempat ${tempat.label.toLowerCase()}.`,
      }
    );
  }
  if (tipe === 1) {
    const nilai = digit * tempat.nilai;
    return buatSoal(
      `Berapa nilai angka ${digit} pada bilangan ${formatAngka(n)}?`,
      formatAngka(nilai),
      shuffle(aktif.filter((t) => t.id !== tempat.id)).map((t) =>
        formatAngka(digit * t.nilai)
      ),
      {
        ...vis,
        petunjuk: `Nilai = angka × nilai tempatnya.`,
        pembahasan: `${digit} di tempat ${tempat.label.toLowerCase()} bernilai ${digit} × ${formatAngka(tempat.nilai)} = ${formatAngka(nilai)}.`,
      }
    );
  }
  if (tipe === 2) {
    const benar = bentukPanjang(n).map(formatAngka).join(' + ');
    const geser = (k: number) =>
      bentukPanjang(n)
        .map((v, idx) => (idx === k ? v * 10 : v))
        .map(formatAngka)
        .join(' + ');
    const bagi = bentukPanjang(n)
      .map((v) => (v >= 10 ? v / 10 : v))
      .map(formatAngka)
      .join(' + ');
    return buatSoal(
      `Bentuk panjang dari ${formatAngka(n)} adalah …`,
      benar,
      [geser(0), geser(1), bagi, geser(2)],
      {
        ...vis,
        pembahasan: `Pisahkan tiap angka sesuai nilai tempatnya: ${benar}.`,
      }
    );
  }
  if (tipe === 3) {
    const salah = [
      n + tempat.nilai,
      n - tempat.nilai,
      n * 10,
      Math.floor(n / 10),
    ]
      .filter((v) => v > 0 && v <= 9_999_999)
      .map((v) => terbilang(v));
    return buatSoal(
      `Cara membaca ${formatAngka(n)} adalah …`,
      terbilang(n),
      salah,
      {
        ...vis,
        petunjuk: 'Baca per kelompok tiga angka: juta, ribu, lalu sisanya.',
      }
    );
  }
  // tipe 4: susun bilangan dari keterangan
  const parts = keDigit(n)
    .map((d, idx) => ({ d, t: TEMPAT[idx] }))
    .filter(({ d }) => d > 0);
  const desc = parts
    .map(({ d, t }) => `${d} ${t.label.toLowerCase()}`)
    .join(', ');
  const salah = [n + tempat.nilai * 9, n * 10, Math.floor(n / 10), n + 1]
    .filter((v) => v > 0 && v !== n)
    .map(formatAngka);
  return buatSoal(
    `Bilangan yang terdiri dari ${desc} adalah …`,
    formatAngka(n),
    salah,
    {
      ...vis,
      petunjuk: 'Tempat yang tidak disebut diisi angka 0.',
    }
  );
}

export function makeNilaiTempatSoal(level: LevelId, jumlah = 10): Soal[] {
  return Array.from({ length: jumlah }, () => soalNilaiTempat(level));
}

// ---------- suku kata ----------

export const KATA_BANK: Record<LevelId, string[]> = {
  mudah: [
    'buku',
    'bola',
    'sapi',
    'kuda',
    'meja',
    'roti',
    'susu',
    'mata',
    'kaki',
    'rumah',
    'ibu',
    'ayah',
    'bunga',
    'sepatu',
    'kucing',
    'pintu',
    'gigi',
    'topi',
    'jalan',
    'makan',
  ],
  sedang: [
    'sekolah',
    'matahari',
    'bangunan',
    'nyanyian',
    'sepeda',
    'jendela',
    'pelangi',
    'kelinci',
    'gajah',
    'pantai',
    'pulau',
    'angka',
    'bermain',
    'belajar',
    'perahu',
    'menulis',
    'kupu-kupu',
    'harimau',
    'semangka',
    'keluarga',
  ],
  sulit: [
    'masyarakat',
    'perpustakaan',
    'pengetahuan',
    'kebersihan',
    'instrumen',
    'kesehatan',
    'pemandangan',
    'persahabatan',
    'mengganti',
    'kemerdekaan',
    'pemerintah',
    'akhirnya',
    'saudara',
    'bersyukur',
    'menyanyikan',
    'pertandingan',
    'keberanian',
    'tumbuhan',
    'lingkungan',
    'pendidikan',
  ],
};

export const KALIMAT_BANK: Record<LevelId, string[]> = {
  mudah: [
    'Ibu pergi ke pasar.',
    'Adik minum susu.',
    'Ayah membaca buku.',
    'Kucing itu lucu.',
    'Aku suka roti.',
  ],
  sedang: [
    'Kami belajar di sekolah setiap pagi.',
    'Kakak bermain bola di lapangan.',
    'Burung bernyanyi di atas pohon.',
    'Nenek menanam bunga mawar merah.',
    'Kita harus menjaga kebersihan kelas.',
  ],
  sulit: [
    'Para santri membaca Al-Quran dengan khusyuk setelah salat subuh.',
    'Masyarakat bergotong royong membersihkan lingkungan kampung.',
    'Perpustakaan sekolah menyediakan banyak buku pengetahuan.',
    'Kita wajib bersyukur atas nikmat kesehatan dari Allah.',
    'Pertandingan sepak bola itu berlangsung dengan meriah.',
  ],
};

function hitungKata(kata: string): number {
  return kata.split('-').reduce((s, k) => s + pecahKata(k).length, 0);
}

function pecahTeks(kata: string): string {
  return kata
    .split('-')
    .map((k) => pecahKata(k).join('-'))
    .join(' - ');
}

function soalSukuKata(level: LevelId): Soal {
  const tipe = randInt(0, 2);
  if (tipe === 2) {
    const kalimat = pickOne(KALIMAT_BANK[level]);
    const kata = pecahKalimat(kalimat);
    const total = kata.reduce((s, k) => s + k.suku.length, 0);
    return buatSoal(
      `Berapa jumlah suku kata dalam kalimat "${kalimat}"?`,
      String(total),
      pengecohAngka(total, [-2, -1, 1, 2, 3]).map(String),
      {
        visual: { type: 'sukuKata', kata },
        video: 'suku-kata',
        petunjuk: 'Tepuk tangan untuk setiap suku kata, kata demi kata.',
        pembahasan: `${kata.map((k) => k.suku.join('-')).join(' / ')} = ${total} suku kata.`,
      }
    );
  }
  const kata = pickOne(KATA_BANK[level]);
  const jml = hitungKata(kata);
  const vis = {
    visual: { type: 'sukuKata', kata: pecahKalimat(kata) } as Visual,
    video: 'suku-kata' as const,
  };
  if (tipe === 0) {
    return buatSoal(
      `Kata "${kata}" terdiri dari berapa suku kata?`,
      String(jml),
      pengecohAngka(jml, [-1, 1, 2, -2]).map(String),
      {
        ...vis,
        petunjuk: 'Setiap suku kata punya satu bunyi vokal (a, i, u, e, o).',
        pembahasan: `${pecahTeks(kata)} → ${jml} suku kata.`,
      }
    );
  }
  // tipe 1: pemenggalan yang benar
  const huruf = kata.replace(/-/g, '');
  const benar = pecahTeks(kata);
  const salahAcak = () => {
    const cuts = new Set<number>();
    const target = Math.max(1, jml - 1 + randInt(-1, 1));
    while (cuts.size < Math.min(target, huruf.length - 1)) {
      cuts.add(randInt(1, huruf.length - 1));
    }
    const sorted = Array.from(cuts).sort((a, b) => a - b);
    const out: string[] = [];
    let prev = 0;
    sorted.forEach((c) => {
      out.push(huruf.slice(prev, c));
      prev = c;
    });
    out.push(huruf.slice(prev));
    return out.join('-');
  };
  const salah = new Set<string>();
  let guard = 0;
  while (salah.size < 3 && guard < 50) {
    const s = salahAcak();
    if (s !== benar && s.replace(/ /g, '') !== benar.replace(/ /g, '')) {
      salah.add(s);
    }
    guard += 1;
  }
  return buatSoal(
    `Pemenggalan suku kata yang benar untuk "${kata}" adalah …`,
    benar,
    Array.from(salah),
    {
      ...vis,
      petunjuk: 'Ingat: ng, ny, kh, dan sy dibaca satu bunyi.',
      pembahasan: `${kata} → ${benar}.`,
    }
  );
}

export function makeSukuKataSoal(level: LevelId, jumlah = 10): Soal[] {
  return Array.from({ length: jumlah }, () => soalSukuKata(level));
}
