import { env } from 'cloudflare:workers';

import type { LevelId, ModulId, Soal, SoalSet } from '~/lib/types/belajar';

const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 jam
const CACHE_VERSION = 'v9';

// ---------- util ----------
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// JSON Schema output terstruktur. Model wajib mengembalikan objek
// { "items": [...] } sesuai skema (response_format json_schema).
type JsonSchema = Record<string, unknown>;

function itemsSchema(name: string, item: JsonSchema) {
  return {
    type: 'json_schema',
    json_schema: {
      name,
      strict: true,
      schema: {
        type: 'object',
        properties: { items: { type: 'array', items: item } },
        required: ['items'],
        additionalProperties: false,
      },
    },
  };
}

const STORIES_FORMAT = itemsSchema('cerita_matematika', { type: 'string' });

const SPOK_FORMAT = itemsSchema('soal_spok', {
  type: 'object',
  properties: {
    pertanyaan: { type: 'string' },
    pilihan: {
      type: 'array',
      items: { type: 'string' },
      minItems: 4,
      maxItems: 4,
    },
    jawaban: { type: 'integer', minimum: 0, maximum: 3 },
    petunjuk: { type: 'string' },
    pembahasan: { type: 'string' },
  },
  required: ['pertanyaan', 'pilihan', 'jawaban', 'petunjuk', 'pembahasan'],
  additionalProperties: false,
});

async function runAi(
  prompt: string,
  maxTokens: number,
  responseFormat: ReturnType<typeof itemsSchema>
): Promise<string> {
  const resp = (await env.AI.run(
    MODEL as Parameters<typeof env.AI.run>[0],
    {
      messages: [
        {
          role: 'system',
          content:
            'Kamu guru SD di Indonesia. Jawab HANYA dengan JSON valid, tanpa penjelasan tambahan.',
        },
        { role: 'user', content: prompt },
      ],
      max_completion_tokens: maxTokens,
      response_format: responseFormat,
      // Soal tidak butuh penalaran panjang; matikan thinking agar cepat & hemat.
      chat_template_kwargs: { enable_thinking: false },
    } as never
  )) as {
    response?: unknown;
    text?: unknown;
    choices?: { message?: { content?: unknown } }[];
  };

  // Gemma 4 (format OpenAI) mengembalikan teks di `choices[0].message.content`;
  // `response`/`text` tetap dicek untuk jaga-jaga. Normalisasi ke string.
  const candidates = [
    resp.response,
    resp.choices?.[0]?.message?.content,
    resp.text,
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const c = candidates[i];
    if (typeof c === 'string' && c.trim()) return c;
    if (c != null) {
      try {
        return JSON.stringify(c);
      } catch {
        // lanjut kandidat berikutnya
      }
    }
  }
  return '';
}

function extractJsonArray(text: string): unknown[] | null {
  const cleaned = text.replace(/```json/gi, '```').replace(/```/g, '');
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start < 0 || end < 0) return null;
  try {
    const arr = JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    return Array.isArray(arr) ? arr : null;
  } catch {
    return null;
  }
}

/**
 * Ambil array `items` dari output terstruktur. Bila gagal, jatuh ke
 * extractJsonArray (parser lama) — fallback ini dipertahankan satu rilis.
 */
function parseItems(text: string): unknown[] | null {
  try {
    const obj = JSON.parse(text) as unknown;
    if (Array.isArray(obj)) return obj;
    if (obj && typeof obj === 'object') {
      const { items } = obj as { items?: unknown };
      if (Array.isArray(items)) return items;
    }
  } catch {
    // bukan JSON murni; coba parser lama
  }
  return extractJsonArray(text);
}

// ---------- cache ----------
async function readCache(key: string): Promise<Soal[] | null> {
  try {
    const row = await env.DB.prepare(
      'SELECT payload, created_at FROM belajar_soal_cache WHERE cache_key = ?'
    )
      .bind(key)
      .first<{ payload: string; created_at: string }>();
    if (!row) return null;
    if (Date.now() - Date.parse(row.created_at) > CACHE_TTL_MS) return null;
    const parsed = JSON.parse(row.payload) as Soal[];
    return Array.isArray(parsed) && parsed.length ? parsed : null;
  } catch {
    return null;
  }
}

async function writeCache(key: string, soal: Soal[]): Promise<void> {
  try {
    await env.DB.prepare(
      `INSERT INTO belajar_soal_cache (cache_key, payload, created_at)
       VALUES (?, ?, ?)
       ON CONFLICT(cache_key) DO UPDATE SET
         payload = excluded.payload,
         created_at = excluded.created_at`
    )
      .bind(key, JSON.stringify(soal), new Date().toISOString())
      .run();
  } catch {
    // abaikan kegagalan cache
  }
}

// ---------- matematika (jawaban dihitung server, akurat) ----------
interface MathSoal {
  expr: string;
  answer: number;
  story: string;
}

const NAMES = ['Ani', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hana'];
const THINGS = ['kelereng', 'permen', 'buku', 'pensil', 'apel', 'jeruk', 'kue'];
const BOXES = ['kotak', 'keranjang', 'kantong', 'piring', 'kelompok'];

function pick(level: LevelId, easy: number, mid: number, hard: number): number {
  if (level === 'mudah') return easy;
  if (level === 'sedang') return mid;
  return hard;
}

function makeAddition(level: LevelId): MathSoal {
  const max = pick(level, 10, 50, 300);
  const a = randInt(1, max);
  const b = randInt(1, max);
  const name = NAMES[randInt(0, NAMES.length - 1)];
  const thing = THINGS[randInt(0, THINGS.length - 1)];
  return {
    expr: `${a} + ${b}`,
    answer: a + b,
    story: `${name} memiliki ${a} ${thing}, lalu mendapat ${b} ${thing} lagi.`,
  };
}

function makeSubtraction(level: LevelId): MathSoal {
  const max = pick(level, 15, 80, 400);
  const a = randInt(2, max);
  const b = randInt(1, a - 1);
  const name = NAMES[randInt(0, NAMES.length - 1)];
  const thing = THINGS[randInt(0, THINGS.length - 1)];
  return {
    expr: `${a} − ${b}`,
    answer: a - b,
    story: `${name} punya ${a} ${thing}, lalu ${b} ${thing} diberikan kepada teman.`,
  };
}

function makeMultiplication(level: LevelId): MathSoal {
  const box = BOXES[randInt(0, BOXES.length - 1)];
  const thing = THINGS[randInt(0, THINGS.length - 1)];
  let a: number;
  let b: number;

  if (level === 'mudah') {
    // Tabel 2, 5, 10 (kelompok umur 5–7)
    const tables = [2, 5, 10];
    a = tables[randInt(0, tables.length - 1)];
    b = randInt(2, 5);
  } else if (level === 'sedang') {
    // Tabel sampai 12 & perkalian 2 angka × 1 angka (kelompok umur 7–9)
    if (randInt(0, 1) === 0) {
      a = randInt(2, 12);
      b = randInt(2, 9);
    } else {
      a = randInt(12, 49);
      b = randInt(2, 9);
    }
  } else if (randInt(0, 1) === 0) {
    // Perkalian 2 angka × 2 angka (kelompok umur 9–11)
    a = randInt(11, 29);
    b = randInt(11, 19);
  } else {
    // Perkalian 3 angka × 1 angka (kelompok umur 9–11)
    a = randInt(101, 499);
    b = randInt(2, 9);
  }

  return {
    expr: `${a} × ${b}`,
    answer: a * b,
    story: `Ada ${a} ${box}, masing-masing berisi ${b} ${thing}.`,
  };
}

function makeDivision(level: LevelId): MathSoal {
  const thing = THINGS[randInt(0, THINGS.length - 1)];
  let divisor: number;
  let quotient: number;

  if (level === 'mudah') {
    // Membagi rata dengan 2, 5, 10 (kelompok umur 5–7)
    const divisors = [2, 5, 10];
    divisor = divisors[randInt(0, divisors.length - 1)];
    quotient = randInt(2, 10);
  } else if (level === 'sedang') {
    // Pembagian 2 angka ÷ 1 angka (kelompok umur 7–9)
    divisor = randInt(2, 9);
    quotient = randInt(3, 12);
  } else {
    // Pembagian 3–4 angka ÷ 1–2 angka (kelompok umur 9–11)
    divisor = randInt(0, 1) === 0 ? randInt(2, 12) : randInt(11, 19);
    quotient = randInt(12, 60);
  }

  const total = divisor * quotient;
  return {
    expr: `${total} ÷ ${divisor}`,
    answer: quotient,
    story: `${total} ${thing} dibagi rata ke ${divisor} anak.`,
  };
}

function makeBangunDatar(level: LevelId): MathSoal {
  if (level === 'mudah') {
    // Keliling persegi dan panjang sisi dari keliling.
    if (randInt(0, 1) === 0) {
      const sisi = randInt(2, 10);
      return {
        expr: `4 × ${sisi}`,
        answer: 4 * sisi,
        story: `Sisi persegi ${sisi} cm. Kelilingnya 4 × ${sisi} cm.`,
      };
    }
    const sisi = randInt(2, 10);
    const keliling = 4 * sisi;
    return {
      expr: `${keliling} ÷ 4`,
      answer: sisi,
      story: `Keliling persegi ${keliling} cm. Panjang sisinya ${keliling} ÷ 4 cm.`,
    };
  }

  if (level === 'sedang') {
    // Luas persegi dan akar kuadratnya.
    if (randInt(0, 1) === 0) {
      const sisi = randInt(3, 12);
      return {
        expr: `${sisi} × ${sisi}`,
        answer: sisi * sisi,
        story: `Persegi dengan sisi ${sisi} cm. Luasnya ${sisi} × ${sisi} cm².`,
      };
    }
    const sisi = randInt(2, 12);
    const total = sisi * sisi;
    return {
      expr: `√${total}`,
      answer: sisi,
      story: `Ada ${total} kotak kecil tersusun menjadi persegi. Banyak kotak tiap baris adalah √${total}.`,
    };
  }

  // Sulit: persegi panjang (rumah & halaman).
  const jenis = randInt(0, 2);
  if (jenis === 0) {
    const panjang = randInt(5, 15);
    const lebar = randInt(3, panjang - 1);
    return {
      expr: `${panjang} × ${lebar}`,
      answer: panjang * lebar,
      story: `Lantai rumah berbentuk persegi panjang ${panjang} m × ${lebar} m. Luas lantainya ${panjang} × ${lebar} m².`,
    };
  }
  if (jenis === 1) {
    const panjang = randInt(5, 15);
    const lebar = randInt(3, panjang - 1);
    return {
      expr: `2 × (${panjang} + ${lebar})`,
      answer: 2 * (panjang + lebar),
      story: `Rumah berukuran panjang ${panjang} m dan lebar ${lebar} m. Kelilingnya 2 × (${panjang} + ${lebar}) m.`,
    };
  }
  const sisi = randInt(9, 15);
  const total = sisi * sisi;
  return {
    expr: `√${total}`,
    answer: sisi,
    story: `Halaman persegi ditutup ${total} keramik. Panjang sisinya √${total} keramik.`,
  };
}

function buildMath(modul: ModulId, level: LevelId): MathSoal {
  if (modul === 'bangun-datar') return makeBangunDatar(level);
  if (modul === 'penjumlahan') return makeAddition(level);
  if (modul === 'pengurangan') return makeSubtraction(level);
  if (modul === 'perkalian') return makeMultiplication(level);
  return makeDivision(level);
}

function distractors(answer: number, count: number): number[] {
  const set = new Set<number>();
  const candidates = [
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    answer + 10,
    answer - 10,
    answer * 2,
    Math.max(0, answer - 3),
  ];
  const shuffled = shuffle(candidates);
  for (let i = 0; i < shuffled.length && set.size < count; i += 1) {
    const c = shuffled[i];
    if (c >= 0 && c !== answer && !set.has(c)) set.add(c);
  }
  while (set.size < count) {
    const c = answer + randInt(1, 12);
    if (c !== answer && !set.has(c)) set.add(c);
  }
  return Array.from(set).slice(0, count);
}

function levelContext(level: LevelId): string {
  if (level === 'mudah') return 'anak usia 5–7 tahun (benda & angka kecil)';
  if (level === 'sedang') return 'anak usia 7–9 tahun (kegiatan sehari-hari)';
  return 'anak usia 9–11 tahun (situasi bertingkat)';
}

async function mathStories(
  items: MathSoal[],
  level: LevelId
): Promise<string[]> {
  const fallback = items.map((i) => i.story);
  try {
    const ops = items.map((i) => `${i.expr} (${i.answer})`).join('; ');
    const konteks = levelContext(level);
    const prompt = [
      `Kamu bercerita kepada ${konteks} dengan gaya "explain like I am 5".`,
      `Buat ${items.length} kalimat cerita singkat (maksimal 15 kata) dalam Bahasa Indonesia yang mudah dibayangkan anak, sesuai operasi berikut.`,
      'Gunakan angka persis seperti yang diberikan. Pakai benda/aktivitas sehari-hari.',
      'Balas objek JSON: {"items": ["...", "..."]} (satu kalimat per operasi, urutan sama).',
      `Operasi: ${ops}`,
    ].join('\n');
    const text = await runAi(prompt, 1024, STORIES_FORMAT);
    const arr = parseItems(text);
    if (!arr || arr.length < items.length) return fallback;
    return items.map((_, idx) => {
      const s = arr[idx];
      return typeof s === 'string' && s.trim() ? s.trim() : fallback[idx];
    });
  } catch {
    return fallback;
  }
}

function bangunDatarPetunjuk(level: LevelId): string {
  if (level === 'mudah')
    return 'Keliling persegi = 4 × sisi. Untuk mencari sisi: keliling ÷ 4.';
  if (level === 'sedang')
    return 'Luas persegi = sisi × sisi. Akar kuadrat adalah kebalikan dari kuadrat.';
  return 'Keliling persegi panjang = 2 × (panjang + lebar). Luas = panjang × lebar.';
}

function mathPetunjuk(modul: ModulId, level: LevelId): string {
  if (modul === 'bangun-datar') return bangunDatarPetunjuk(level);
  if (modul === 'perkalian') {
    if (level === 'mudah')
      return 'Kali = tambah berulang. Contoh 3 × 2 = 2 + 2 + 2.';
    if (level === 'sedang')
      return 'Hafalkan tabel 2–12; pecah jadi puluhan + satuan.';
    return 'Kalikan bertahap (puluhan & satuan), lalu jumlahkan hasilnya.';
  }
  if (modul === 'pembagian') {
    if (level === 'mudah')
      return 'Bagi = membagi rata ke beberapa kelompok sama banyak.';
    if (level === 'sedang')
      return 'Cek dengan perkalian: jika 4 × 6 = 24 maka 24 ÷ 4 = 6.';
    return 'Pembagian bersusun: bagi angka depan dulu, lalu turunkan angka berikutnya.';
  }
  if (modul === 'penjumlahan')
    return 'Tambah = menggabungkan, hitung semuanya ya!';
  return 'Kurang = mengambil sebagian dari jumlah awal.';
}

async function generateMathSoal(
  modul: ModulId,
  level: LevelId,
  jumlah: number
): Promise<Soal[]> {
  const items = Array.from({ length: jumlah }, () => buildMath(modul, level));
  const stories = await mathStories(items, level);

  return items.map((item, idx) => {
    const options = shuffle([item.answer, ...distractors(item.answer, 3)]);
    const jawaban = options.indexOf(item.answer);
    return {
      id: `math-${modul}-${level}-${Date.now()}-${idx}`,
      pertanyaan: `${stories[idx]} Berapa hasil dari ${item.expr}?`,
      pilihan: options.map(String),
      jawaban,
      petunjuk: mathPetunjuk(modul, level),
      pembahasan: `${item.expr} = ${item.answer}`,
    };
  });
}

// ---------- SPOK (AI) ----------
// [pertanyaan, pilihan, jawaban, petunjuk, pembahasan]
type SpokSeed = [string, string[], number, string, string];

const HINT_SUBJEK = 'Subjek = pelaku, yaitu yang melakukan kegiatan.';
const HINT_PREDIKAT = 'Predikat = kegiatan yang dilakukan pelaku.';
const HINT_OBJEK =
  'Objek = yang dikenai kegiatan, seperti "yang jadi sasaran".';
const HINT_KETERANGAN = 'Keterangan = info tempat, waktu, atau cara.';

const SPOK_BANK: Record<LevelId, SpokSeed[]> = {
  mudah: [
    [
      'Kalimat: "Adik bermain." Manakah yang menjadi pelaku (subjek)?',
      ['Adik', 'bermain', 'bola', 'rumah'],
      0,
      HINT_SUBJEK,
      'Subjek itu pelakunya. "Adik" yang melakukan kegiatan bermain.',
    ],
    [
      'Kalimat: "Ibu memasak." Kegiatan apa yang dilakukan Ibu (predikat)?',
      ['Ibu', 'memasak', 'nasi', 'dapur'],
      1,
      HINT_PREDIKAT,
      'Predikat itu kegiatannya. Ibu melakukan kegiatan "memasak".',
    ],
    [
      'Kalimat: "Burung terbang." Manakah yang menjadi pelaku (subjek)?',
      ['terbang', 'langit', 'Burung', 'sayap'],
      2,
      HINT_SUBJEK,
      'Subjek itu pelakunya. "Burung" yang melakukan kegiatan terbang.',
    ],
    [
      'Kalimat: "Ayah membaca." Manakah yang menjadi pelaku (subjek)?',
      ['membaca', 'buku', 'Ayah', 'kursi'],
      2,
      HINT_SUBJEK,
      'Subjek itu pelakunya. "Ayah" yang melakukan kegiatan membaca.',
    ],
    [
      'Kalimat: "Kucing tidur." Kegiatan apa yang dilakukan Kucing (predikat)?',
      ['Kucing', 'tidur', 'kasur', 'rumah'],
      1,
      HINT_PREDIKAT,
      'Predikat itu kegiatannya. Kucing melakukan kegiatan "tidur".',
    ],
  ],
  sedang: [
    [
      'Kalimat: "Kakak membeli buku." Kata mana yang jadi sasaran (objek)?',
      ['Kakak', 'membeli', 'buku', 'toko'],
      2,
      HINT_OBJEK,
      'Objek itu sasarannya. Yang dibeli adalah "buku".',
    ],
    [
      'Kalimat: "Adik menyapu lantai." Kegiatan apa yang dilakukan (predikat)?',
      ['Adik', 'menyapu', 'lantai', 'sapu'],
      1,
      HINT_PREDIKAT,
      'Predikat itu kegiatannya. Adik melakukan kegiatan "menyapu".',
    ],
    [
      'Kalimat: "Ayah mencuci mobil." Kata mana yang jadi sasaran (objek)?',
      ['Ayah', 'mencuci', 'mobil', 'halaman'],
      2,
      HINT_OBJEK,
      'Objek itu sasarannya. Yang dicuci adalah "mobil".',
    ],
    [
      'Kalimat: "Ibu menyiram bunga." Kata mana yang jadi sasaran (objek)?',
      ['Ibu', 'menyiram', 'bunga', 'taman'],
      2,
      HINT_OBJEK,
      'Objek itu sasarannya. Yang disiram adalah "bunga".',
    ],
    [
      'Kalimat: "Budi menulis buku." Kata mana yang jadi sasaran (objek)?',
      ['Budi', 'menulis', 'buku', 'meja'],
      2,
      HINT_OBJEK,
      'Objek itu sasarannya. Yang ditulis adalah "buku".',
    ],
  ],
  sulit: [
    [
      'Kalimat: "Ibu memasak nasi di dapur." Kata mana yang memberi info tempat (keterangan)?',
      ['Ibu', 'memasak', 'nasi', 'di dapur'],
      3,
      HINT_KETERANGAN,
      'Keterangan memberi info tempat. "di dapur" menjelaskan di mana memasaknya.',
    ],
    [
      'Kalimat: "Ayah mencuci mobil di halaman." Kata mana yang jadi sasaran (objek)?',
      ['Ayah', 'mencuci', 'mobil', 'di halaman'],
      2,
      HINT_OBJEK,
      'Objek itu sasarannya. Yang dicuci adalah "mobil".',
    ],
    [
      'Kalimat: "Pada pagi hari, Ibu memasak nasi." Manakah pelakunya (subjek)?',
      ['Pada pagi hari', 'Ibu', 'memasak', 'nasi'],
      1,
      HINT_SUBJEK,
      'Subjek itu pelakunya. "Ibu" yang melakukan kegiatan memasak.',
    ],
    [
      'Kalimat: "Kakak membaca buku di kamar." Kata mana yang memberi info tempat (keterangan)?',
      ['Kakak', 'membaca', 'buku', 'di kamar'],
      3,
      HINT_KETERANGAN,
      'Keterangan memberi info tempat. "di kamar" menjelaskan di mana membacanya.',
    ],
    [
      'Kalimat: "Setiap sore, Adik menyiram bunga." Kata mana yang memberi info waktu (keterangan)?',
      ['Setiap sore', 'Adik', 'menyiram', 'bunga'],
      0,
      HINT_KETERANGAN,
      'Keterangan memberi info waktu. "Setiap sore" menjelaskan kapan menyiramnya.',
    ],
  ],
};

// ---------- Baghdad 3D (bank soal statis) ----------
const AL_MANSUR = 'Al-Mansur';
const HARUN_AL_RASHID = 'Harun al-Rashid';
const AL_MAMUN = "Al-Ma'mun";

const BAGHDAD_BANK: Record<LevelId, SpokSeed[]> = {
  mudah: [
    [
      'Apa ibu kota negara Irak?',
      ['Baghdad', 'Basra', 'Mosul', 'Erbil'],
      0,
      'Irak adalah negara di Timur Tengah.',
      'Ibu kota Irak adalah Baghdad.',
    ],
    [
      'Sungai apa yang membelah Kota Baghdad?',
      ['Sungai Tigris', 'Sungai Nil', 'Sungai Eufrat', 'Sungai Amazon'],
      0,
      'Sungai ini juga mengalir di Irak.',
      'Sungai Tigris membelah Baghdad menjadi dua sisi.',
    ],
    [
      'Siapa khalifah yang membangun Kota Bulat Baghdad?',
      [AL_MANSUR, HARUN_AL_RASHID, 'Abu Bakar', 'Umar bin Khattab'],
      0,
      'Ia adalah khalifah Abbasiyah.',
      'Kota Bulat dibangun oleh Khalifah Al-Mansur.',
    ],
    [
      'Tahun berapa Kota Bulat Baghdad mulai dibangun?',
      ['762 M', '1062 M', '562 M', '1262 M'],
      0,
      'Terjadi pada abad ke-8.',
      'Kota Bulat dibangun pada tahun 762 M.',
    ],
    [
      'Apa nama lain dari Kota Bulat Baghdad?',
      [
        'Madinat al-Salam',
        'Madinat an-Nur',
        'Madinat al-Hikmah',
        'Madinat al-Mulk',
      ],
      0,
      'Artinya Kota Perdamaian.',
      'Kota Bulat juga disebut Madinat al-Salam.',
    ],
    [
      'Bagaimana bentuk Kota Bulat Baghdad?',
      ['Lingkaran', 'Segitiga', 'Persegi panjang', 'Bintang'],
      0,
      'Namanya sudah memberi petunjuk.',
      'Kota Bulat berbentuk lingkaran dengan tembok dan parit.',
    ],
    [
      'Apa yang berada di pusat Kota Bulat?',
      [
        'Istana dan masjid',
        'Pelabuhan dan gudang',
        'Sawah dan ladang',
        'Barak tentara',
      ],
      0,
      'Pusat kota adalah bagian paling penting.',
      'Di pusat Kota Bulat berdiri istana dan masjid.',
    ],
    [
      'Apa warna kubah Istana Gerbang Emas?',
      ['Hijau', 'Merah', 'Hitam', 'Putih'],
      0,
      'Warnanya seperti daun.',
      'Kubah istana berwarna hijau dengan hiasan emas.',
    ],
    [
      'Apa nama pusat ilmu di Baghdad pada masa Abbasiyah?',
      ['Bait al-Hikmah', 'Al-Azhar', 'Cordoba', 'Borobudur'],
      0,
      'Namanya berarti Rumah Hikmah.',
      'Bait al-Hikmah adalah pusat ilmu dan penerjemahan.',
    ],
    [
      'Apa nama pasar besar di Kota Baghdad?',
      ['Al-Aswaq', 'Al-Haram', 'Al-Aqsa', 'Al-Nur'],
      0,
      'Namanya berkaitan dengan kata pasar.',
      'Pasar besar Baghdad disebut Al-Aswaq.',
    ],
  ],
  sedang: [
    [
      'Salah satu gerbang Kota Bulat Baghdad adalah?',
      ['Bab al-Kufa', 'Bab al-Nil', 'Bab al-Madinah', 'Bab al-Quds'],
      0,
      'Gerbang ini mengarah ke kota Kufa.',
      'Bab al-Kufa adalah salah satu dari empat gerbang utama.',
    ],
    [
      'Gerbang Bab Khurasan mengarah ke wilayah?',
      ['Khurasan', 'Mesir', 'Andalusia', 'Roma'],
      0,
      'Wilayah ini berada di sebelah timur Baghdad.',
      'Bab Khurasan mengarah ke Khurasan dan jalur karavan timur.',
    ],
    [
      'Apa fungsi Bait al-Hikmah?',
      [
        'Pusat ilmu dan penerjemahan',
        'Istana khalifah',
        'Pasar rempah',
        'Benteng pertahanan',
      ],
      0,
      'Di sana banyak buku diterjemahkan.',
      'Bait al-Hikmah adalah pusat ilmu dan penerjemahan.',
    ],
    [
      'Khalifah yang sangat mendukung Bait al-Hikmah adalah?',
      [AL_MAMUN, AL_MANSUR, HARUN_AL_RASHID, "Al-Mu'tashim"],
      0,
      'Ia memerintah setelah Harun al-Rashid.',
      "Al-Ma'mun mendukung besar-besaran gerakan penerjemahan.",
    ],
    [
      'Bangunan ibadah besar di samping istana adalah?',
      ['Masjid Agung', 'Khan', 'Pasar', 'Gerbang'],
      0,
      'Tempat salat Jumat pada masa Abbasiyah.',
      'Masjid Agung berdiri di samping Istana Gerbang Emas.',
    ],
    [
      'Jembatan di Sungai Tigris pada model ini memakai?',
      ['Perahu ponton', 'Beton bertulang', 'Kabel baja', 'Batu bata'],
      0,
      'Jembatan ini mengapung di atas air.',
      'Jembatan ponton menggunakan perahu kayu sebagai penopang.',
    ],
    [
      'Barang apa yang dijual di pasar Baghdad?',
      [
        'Kain, rempah, dan buku',
        'Mobil dan mesin',
        'Pesawat dan kapal',
        'Komputer dan telepon',
      ],
      0,
      'Barang-barang ini dibawa oleh karavan.',
      'Pasar menjual kain, rempah, buku, dan keramik.',
    ],
    [
      'Para pedagang karavan banyak datang dari?',
      [
        'Khurasan dan Syam',
        'Amerika dan Eropa',
        'Australia dan Selandia Baru',
        'Jepang dan Korea',
      ],
      0,
      'Mereka datang dari timur dan barat Baghdad.',
      'Karavan datang dari Khurasan dan Syam.',
    ],
    [
      'Apa yang mengelilingi Kota Bulat?',
      [
        'Tembok dan parit',
        'Hutan dan sungai',
        'Gurun dan gunung',
        'Sawah dan kebun',
      ],
      0,
      'Bangunan pertahanan ini terlihat di model 3D.',
      'Kota Bulat dikelilingi tembok tinggi dan parit.',
    ],
    [
      'Jembatan ponton menghubungkan?',
      [
        'Kedua tepi Sungai Tigris',
        'Dua menara istana',
        'Pasar dan masjid',
        'Kota Baghdad dan Samarra',
      ],
      0,
      'Jembatan melintasi sungai.',
      'Jembatan ponton menghubungkan kedua tepi Sungai Tigris.',
    ],
  ],
  sulit: [
    [
      'Peristiwa apa yang terjadi pada tahun 762 M?',
      [
        'Pembangunan Kota Bulat',
        'Pembangunan Menara Baghdad',
        'Pendirian Bait al-Hikmah',
        'Pindah ibukota ke Samarra',
      ],
      0,
      'Peristiwa ini terjadi pada masa Al-Mansur.',
      'Pada 762 M, Khalifah Al-Mansur membangun Kota Bulat.',
    ],
    [
      'Tahun 786 M dikaitkan dengan pemerintahan?',
      [HARUN_AL_RASHID, AL_MANSUR, AL_MAMUN, "Al-Mu'tashim"],
      0,
      'Masa ini dikenal sebagai puncak kejayaan Abbasiyah.',
      'Harun al-Rashid memerintah mulai 786 M.',
    ],
    [
      'Tahun 813 M dikaitkan dengan?',
      [
        "Al-Ma'mun dan Bait al-Hikmah",
        'Pembangunan Kota Bulat',
        'Jatuhnya Baghdad ke Mongol',
        'Pindah ke Samarra',
      ],
      0,
      'Pada masa ini gerakan penerjemahan berkembang pesat.',
      "Al-Ma'mun memerintah mulai 813 M dan mendukung Bait al-Hikmah.",
    ],
    [
      'Apa yang terjadi pada tahun 836 M?',
      [
        'Ibukota pindah ke Samarra',
        'Baghdad dibangun',
        'Masjid Agung dibangun',
        'Pasar Al-Aswaq dibuka',
      ],
      0,
      'Khalifah memindahkan pusat pemerintahan.',
      'Pada 836 M, ibukota Abbasiyah pindah ke Samarra.',
    ],
    [
      'Apa yang terjadi pada tahun 1258 M?',
      [
        'Baghdad jatuh ke tangan Mongol',
        'Kota Bulat dibangun',
        'Bait al-Hikmah didirikan',
        'Harun al-Rashid naik tahta',
      ],
      0,
      'Peristiwa ini mengakhiri masa kejayaan Abbasiyah di Baghdad.',
      'Pada 1258 M, Baghdad jatuh ke tangan Mongol.',
    ],
    [
      'Model 3D Baghdad dibuat berdasarkan?',
      ['Citra dan sumber sejarah', 'Survei resmi', 'Peta pajak', 'Data sensus'],
      0,
      'Halaman model menyebutkan bukan survei arkeologi.',
      'Model dibuat dari citra dan sumber sejarah, bukan survei resmi.',
    ],
    [
      'Apa fungsi slider Cutaway?',
      [
        'Melihat bagian dalam bangunan',
        'Mengubah warna langit',
        'Menghapus semua bangunan',
        'Mempercepat waktu',
      ],
      0,
      'Slider ini memotong bangunan secara horizontal.',
      'Cutaway memotong bangunan agar bagian dalamnya terlihat.',
    ],
    [
      'Apa warna kubah Masjid Agung pada model?',
      ['Biru kehijauan', 'Merah menyala', 'Hitam pekat', 'Putih bersih'],
      0,
      'Warnanya mirip keramik berlapis.',
      'Kubah Masjid Agung berwarna biru kehijauan.',
    ],
    [
      'Apa nama pasar besar Baghdad?',
      ['Al-Aswaq', 'Al-Haram', 'Al-Aqsa', 'Al-Nur'],
      0,
      'Namanya berkaitan dengan kata pasar.',
      'Pasar besar Baghdad disebut Al-Aswaq.',
    ],
    [
      'Material utama bangunan Baghdad pada model ini adalah?',
      [
        'Bata lumpur dan bata bakar',
        'Baja dan kaca',
        'Marmer dan beton',
        'Kayu dan bambu',
      ],
      0,
      'Material ini memberi warna cokelat khas.',
      'Bangunan menggunakan bata lumpur dan bata bakar.',
    ],
  ],
};

function buildStaticSoal(
  bank: Record<LevelId, SpokSeed[]>,
  level: LevelId,
  jumlah: number,
  prefix: string
): Soal[] {
  const base = shuffle(bank[level]);
  return Array.from({ length: jumlah }, (_, i) => {
    const [pertanyaan, pilihan, jawaban, petunjuk, pembahasan] =
      base[i % base.length];
    const correct = pilihan[jawaban];
    const shuffled = shuffle(pilihan);
    return {
      id: `${prefix}-${level}-${Date.now()}-${i}`,
      pertanyaan,
      pilihan: shuffled,
      jawaban: shuffled.indexOf(correct),
      petunjuk,
      pembahasan,
    };
  });
}

function generateBaghdadSoal(level: LevelId, jumlah: number): Soal[] {
  return buildStaticSoal(BAGHDAD_BANK, level, jumlah, 'baghdad');
}

function fallbackSpok(level: LevelId, jumlah: number): Soal[] {
  const base = SPOK_BANK[level];
  return Array.from({ length: jumlah }, (_, i) => {
    const [pertanyaan, pilihan, jawaban, petunjuk, pembahasan] =
      base[i % base.length];
    return {
      id: `spok-fallback-${level}-${i}`,
      pertanyaan,
      pilihan,
      jawaban,
      petunjuk,
      pembahasan,
    };
  });
}

function sanitizeSpok(items: unknown[], level: LevelId): Soal[] {
  const out: Soal[] = [];
  items.forEach((it, i) => {
    if (!it || typeof it !== 'object') return;
    const o = it as Record<string, unknown>;
    const pertanyaan =
      typeof o.pertanyaan === 'string' ? o.pertanyaan.trim() : '';
    const pilihan = Array.isArray(o.pilihan)
      ? o.pilihan
          .filter((x): x is string => typeof x === 'string')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const jawaban = Number(o.jawaban);
    if (!pertanyaan || pilihan.length !== 4) return;
    if (!Number.isInteger(jawaban) || jawaban < 0 || jawaban > 3) return;
    out.push({
      id: `spok-${level}-${Date.now()}-${i}`,
      pertanyaan,
      pilihan,
      jawaban,
      petunjuk:
        typeof o.petunjuk === 'string' && o.petunjuk.trim()
          ? o.petunjuk.trim()
          : undefined,
      pembahasan:
        typeof o.pembahasan === 'string' ? o.pembahasan.trim() : undefined,
    });
  });
  return out;
}

function spokFocus(level: LevelId): string {
  if (level === 'mudah') return 'subjek dan predikat';
  if (level === 'sedang') return 'subjek, predikat, dan objek';
  return 'subjek, predikat, objek, dan keterangan';
}

async function generateSpokSoal(
  level: LevelId,
  jumlah: number
): Promise<Soal[]> {
  try {
    const prompt = `Kamu guru Bahasa Indonesia untuk anak TK/SD. Gaya "explain like I am 5".
Buat ${jumlah} soal pilihan ganda tentang unsur SPOK (${spokFocus(level)}).

Analogi untuk anak:
- Subjek = PELAKU (yang melakukan kegiatan), "seperti pemain utama".
- Predikat = KEGIATAN yang dilakukan pelaku.
- Objek = SASARAN / yang dikenai kegiatan, "seperti yang jadi sasaran".
- Keterangan = info TEMPAT, WAKTU, atau CARA.

Aturan soal:
- Pakai satu kalimat pendek yang jelas dan mudah dibayangkan anak.
- Tulis kalimatnya di dalam pertanyaan dengan format: Kalimat: "...." lalu tanya.
- Pertanyaan menyebut istilah resmi + analogi, contoh: "Manakah yang menjadi pelaku (subjek)?", "Kata mana yang jadi sasaran (objek)?", "Kegiatan apa yang dilakukan (predikat)?", atau "Kata mana yang memberi info tempat/waktu (keterangan)?".
- Tepat 4 pilihan kata/frasa berbeda; hanya satu yang benar.
- "petunjuk": satu kalimat singkat pengingat, contoh "Subjek = pelaku (yang melakukan)".
- "pembahasan": jelaskan memakai analogi anak.

Balas objek JSON dengan bentuk:
{"items":[{"pertanyaan":"...","pilihan":["...","...","...","..."],"jawaban":0,"petunjuk":"...","pembahasan":"..."}]}
"jawaban" adalah index (0-3) pilihan yang benar.

Contoh:
{"items":[{"pertanyaan":"Kalimat: \\"Budi menulis buku.\\" Manakah yang menjadi pelaku (subjek)?","pilihan":["Budi","menulis","buku","meja"],"jawaban":0,"petunjuk":"Subjek = pelaku, yaitu yang melakukan kegiatan.","pembahasan":"Subjek itu pelakunya. Budi yang melakukan kegiatan menulis."}]}`;
    const text = await runAi(prompt, 4096, SPOK_FORMAT);
    const arr = parseItems(text);
    const soal = arr ? sanitizeSpok(arr, level) : [];
    if (soal.length >= Math.min(3, jumlah)) {
      const extra = fallbackSpok(level, jumlah);
      let k = 0;
      while (soal.length < jumlah) {
        soal.push(extra[k % extra.length]);
        k += 1;
      }
      return soal.slice(0, jumlah);
    }
  } catch {
    // jatuh ke fallback
  }
  return fallbackSpok(level, jumlah);
}

// ---------- entry ----------
export async function getSoalSet(
  modul: ModulId,
  level: LevelId,
  jumlah: number
): Promise<SoalSet> {
  const key = `${CACHE_VERSION}:${modul}:${level}:${jumlah}`;
  const cached = await readCache(key);
  if (cached) return { modul, level, soal: cached };

  let soal: Soal[];
  if (modul === 'spok') {
    soal = await generateSpokSoal(level, jumlah);
  } else if (modul === 'baghdad-3d') {
    soal = generateBaghdadSoal(level, jumlah);
  } else {
    soal = await generateMathSoal(modul, level, jumlah);
  }

  await writeCache(key, soal);
  return { modul, level, soal };
}
