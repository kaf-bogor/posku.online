import type { BangunNama, VideoKonsep, Visual } from '~/lib/types/belajar';

/**
 * Pemeta visual untuk bank soal statis kisi-kisi. Tiap fungsi menerima
 * pertanyaan dan jawaban benar, lalu memilih gambar/diagram yang pas.
 */
export type Pemeta = (
  q: string,
  a: string,
  salah: string[]
) => { visual?: Visual; video?: VideoKonsep };

function cari<T>(teks: string, peta: [RegExp, T][], dflt: T): T {
  const hit = peta.find(([re]) => re.test(teks));
  return hit ? hit[1] : dflt;
}

function kartu(emoji: string, teks: string): { visual: Visual } {
  return { visual: { type: 'kartu', emoji, teks } };
}

export const visKisah: Pemeta = (q, a) =>
  kartu(
    cari(
      q,
      [
        [/Nuh|kapal/, '🚢'],
        [/Ibrahim|api/, '🔥'],
        [/Yunus|ikan/, '🐋'],
        [/Musa|Firaun/, '🌊'],
        [/Yusuf/, '🤝'],
        [/Al-Amin/, '💎'],
        [/Ayyub/, '🌱'],
      ],
      '📖'
    ),
    a
  );

export const visAdab: Pemeta = (q, a) =>
  kartu(
    cari(
      q,
      [
        [/makan/, '🍽️'],
        [/kamar mandi|WC/, '🚻'],
        [/masjid/, '🕌'],
        [/bertamu/, '🚪'],
        [/tidur/, '🛏️'],
        [/menguap/, '🥱'],
        [/orang tua/, '👨‍👩‍👧'],
        [/bersin/, '🤧'],
      ],
      '🤲'
    ),
    a
  );

export const visDoa: Pemeta = (q, a) =>
  kartu(
    cari(
      `${q} ${a}`,
      [
        [/istikharah|astakhiruka|pilihan/i, '🤔'],
        [/sakit|syaafi/i, '🤒'],
        [/jenazah|meninggal|takbir/i, '🕊️'],
      ],
      '🤲'
    ),
    a
  );

export const visPeta: Pemeta = (q, a) => {
  if (a === 'Globe') return kartu('🌐', 'Globe = tiruan bumi berbentuk bola');
  if (a === 'Atlas')
    return kartu('📚', 'Atlas = kumpulan peta dalam satu buku');
  const sorot = cari(
    `${q} ${a}`,
    [
      [/Legenda|simbol/, 'legenda'],
      [/Skala|perbandingan/, 'skala'],
      [/Mata angin|Arah|Selatan|utara/, 'mata-angin'],
      [/biru|warna/, 'warna'],
    ],
    'peta'
  );
  return { visual: { type: 'diagram', nama: 'peta', sorot } };
};

export const visTumbuhan: Pemeta = (q, a) => ({
  visual: {
    type: 'diagram',
    nama: 'tumbuhan',
    sorot: cari(
      `${a} ${q}`,
      [
        [/^Akar/, 'akar'],
        [/^Batang/, 'batang'],
        [/^Daun|^Klorofil|^Karbon/, 'daun'],
        [/^Bunga/, 'bunga'],
        [/Mengangkut/, 'batang'],
      ],
      'daun'
    ),
  },
});

export const visHujan: Pemeta = (q, a) => ({
  video: 'proses-hujan',
  visual: {
    type: 'diagram',
    nama: 'hujan',
    sorot: cari(
      a,
      [
        [/Evaporasi/, 'evaporasi'],
        [/Kondensasi/, 'kondensasi'],
        [/Presipitasi/, 'presipitasi'],
        [/Transpirasi/, 'transpirasi'],
        [/Infiltrasi/, 'infiltrasi'],
        [/Matahari/, 'matahari'],
      ],
      'semua'
    ),
  },
});

export const visWujud: Pemeta = (q, a) => ({
  video: 'perubahan-wujud',
  visual: {
    type: 'diagram',
    nama: 'wujud',
    sorot: cari(
      a,
      [
        [/Mencair|Padat menjadi cair/, 'mencair'],
        [/Membeku/, 'membeku'],
        [/Menguap/, 'menguap'],
        [/Mengembun/, 'mengembun'],
        [/Menyublim/, 'menyublim'],
        [/Mengkristal/, 'mengkristal'],
      ],
      'semua'
    ),
  },
});

export const visBuah: Pemeta = (q, a) =>
  kartu(
    cari(
      q,
      [
        [/jeruk|vitamin C/, '🍊'],
        [/Pisang/, '🍌'],
        [/serat/, '🍎'],
        [/semangka|air dan cocok/i, '🍉'],
        [/dicuci|Sebelum dimakan/, '🚰'],
        [/Pepaya/, '🥗'],
      ],
      '🍇'
    ),
    a
  );

export const visLahan: Pemeta = (q, a) =>
  kartu(
    cari(
      `${a} ${q}`,
      [
        [/^Sawah|^Irigasi/, '🌾'],
        [/^Ladang/, '🌽'],
        [/^Kebun/, '🥬'],
        [/^Hutan|^Menyimpan/, '🌳'],
      ],
      '🌾'
    ),
    a
  );

export const visHewan: Pemeta = (q, a) =>
  kartu(
    cari(
      `${a} ${q}`,
      [
        [/^Herbivora|^Rumput/, '🐄 🐐 🐇 🦌'],
        [/^Karnivora|^Harimau/, '🐅 🦁 🦅 🐊'],
        [/^Omnivora/, '🐔 🐻 🐀'],
        [/^Insektivora/, '🦎 🐸'],
      ],
      '🐾'
    ),
    a
  );

const BANGUN_NAMA: BangunNama[] = [
  'persegi panjang',
  'persegi',
  'segitiga',
  'lingkaran',
  'trapesium',
  'jajar genjang',
  'layang-layang',
  'segi enam',
];

export const visBangun: Pemeta = (q, a) => {
  const teks = `${a} ${q}`.toLowerCase();
  const nama =
    BANGUN_NAMA.find((n) => a.toLowerCase() === n) ??
    BANGUN_NAMA.find((n) => teks.includes(n)) ??
    'persegi';
  return { visual: { type: 'bangun', nama } };
};

export const visBaku: Pemeta = (q, a, salah) => {
  if (/TIDAK baku/.test(q)) {
    return {
      visual: { type: 'pasangan', kiri: a, kanan: 'telur', relasi: 'baku' },
    };
  }
  const kutip = /"([^"]+)"/.exec(q);
  return {
    visual: {
      type: 'pasangan',
      kiri: kutip ? kutip[1] : salah[0],
      kanan: a,
      relasi: 'baku',
    },
  };
};

export const visSinonim: Pemeta = (q, a) => {
  const kutip = /"([^"]+)"/.exec(q);
  if (!kutip) return kartu('🔁', `${a}: persamaan kata. Lawan kata: antonim.`);
  return {
    visual: {
      type: 'pasangan',
      kiri: kutip[1],
      kanan: a,
      relasi: /Antonim/.test(q) ? 'antonim' : 'sinonim',
    },
  };
};

export const visKosakata: Pemeta = (q, a) => {
  const kutip = /"([^"]+)"/.exec(q);
  return {
    visual: {
      type: 'pasangan',
      kiri: kutip ? kutip[1] : q,
      kanan: a,
      relasi: 'arti',
    },
  };
};

export const visEyd: Pemeta = (q, a) => kartu('✍️', a);

export const visParagraf: Pemeta = (q, a) =>
  kartu(
    cari(
      a,
      [
        [/Deduktif/, '⬇️'],
        [/Induktif/, '⬆️'],
      ],
      '📄'
    ),
    cari(
      a,
      [
        [/Deduktif/, 'Deduktif: kalimat utama di AWAL paragraf'],
        [/Induktif/, 'Induktif: kalimat utama di AKHIR paragraf'],
      ],
      a
    )
  );
