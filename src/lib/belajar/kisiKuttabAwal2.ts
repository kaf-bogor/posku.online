import type {
  BagianKalimat,
  Soal,
  Visual,
  WaktuLangit,
} from '~/lib/types/belajar';

import { dariBank, dariGenerator } from './kisiBase';
import type { Item, Mapel } from './kisiBase';
import { buatSoal, pengecohAngka, pickOne, randInt, shuffle } from './labSoal';
import { terbilang } from './nilaiTempat';

/** Kisi-kisi UAS semester 1 Kuttab Awal 2. */

const langit = (sorot: WaktuLangit): Visual => ({ type: 'langit', sorot });
const tumbuh = (sorot: number): Visual => ({ type: 'tumbuhBiji', sorot });
const kartu = (emoji: string, teks: string): Visual => ({
  type: 'kartu',
  emoji,
  teks,
});
const tulisan = (kiri: string, kanan: string): Visual => ({
  type: 'pasangan',
  kiri,
  kanan,
  relasi: 'tulisan',
});

/** "Adik|S minum|P susu|O" → bagian kalimat berperan. */
function kal(pola: string, judul?: string): Visual {
  const bagian: BagianKalimat[] = pola.split(' / ').map((b) => {
    const [teks, peran] = b.split('|');
    return { teks, peran: peran as BagianKalimat['peran'] };
  });
  return { type: 'kalimat', bagian, judul };
}

// ================= MATEMATIKA =================

const SATUAN = 6; // indeks kolom satuan di TEMPAT
const PULUHAN = 5;

function soalMaju(): Soal {
  const awal = randInt(1, 15);
  const angka = [awal, awal + 1, awal + 2, awal + 3, awal + 4, awal + 5].filter(
    (n) => n <= 20
  );
  const hilang = randInt(1, angka.length - 2);
  const benar = angka[hilang];
  const deret = angka.map((n, i) => (i === hilang ? '…' : n)).join(', ');
  return buatSoal(
    `Berhitung maju: ${deret}. Bilangan yang hilang adalah …`,
    String(benar),
    pengecohAngka(benar, [-1, 1, 2, -2, 10]).map(String),
    {
      petunjuk: 'Maju berarti bertambah satu-satu.',
      pembahasan: `Setelah ${benar - 1} adalah ${benar}, lalu ${benar + 1}.`,
      visual: { type: 'garisBilangan', angka, sorot: hilang },
    }
  );
}

function soalMundur(): Soal {
  const awal = randInt(45, 50);
  const angka = [awal, awal - 1, awal - 2, awal - 3, awal - 4, awal - 5].filter(
    (n) => n >= 40
  );
  const hilang = randInt(1, angka.length - 2);
  const benar = angka[hilang];
  const deret = angka.map((n, i) => (i === hilang ? '…' : n)).join(', ');
  return buatSoal(
    `Berhitung mundur: ${deret}. Bilangan yang hilang adalah …`,
    String(benar),
    pengecohAngka(benar, [1, -1, 2, -2, -10]).map(String),
    {
      petunjuk: 'Mundur berarti berkurang satu-satu.',
      pembahasan: `Sebelum ${benar} ada ${benar + 1}; setelahnya ${benar - 1}.`,
      visual: { type: 'garisBilangan', angka, sorot: hilang },
    }
  );
}

function soalPasangan(total: number): () => Soal {
  return () => {
    const a = randInt(1, total - 1);
    const b = total - a;
    return buatSoal(
      `${a} + … = ${total}`,
      String(b),
      pengecohAngka(b, [-1, 1, 2, -2, a - b])
        .filter((n) => n > 0)
        .map(String),
      {
        petunjuk: `Berapa lagi supaya menjadi ${total}?`,
        pembahasan: `${a} + ${b} = ${total}. Pasangan ${a} untuk ${total} adalah ${b}.`,
        visual: { type: 'pasanganBilangan', total, a },
      }
    );
  };
}

function soalNilaiTempat(): Soal {
  const n = randInt(11, 99);
  const p = Math.floor(n / 10);
  const s = n % 10;
  const jenis = randInt(0, 2);
  if (jenis === 0 && p !== s) {
    return buatSoal(
      `Angka ${p} pada bilangan ${n} menempati nilai tempat …`,
      'Puluhan',
      ['Satuan', 'Ratusan', 'Ribuan'],
      {
        pembahasan: `${n} = ${p} puluhan dan ${s} satuan.`,
        visual: { type: 'nilaiTempat', n, sorot: PULUHAN },
      }
    );
  }
  if (jenis === 1) {
    return buatSoal(
      `Nilai angka ${p} pada bilangan ${n} adalah …`,
      String(p * 10),
      [String(p), String(p * 100), String(p + 10)],
      {
        pembahasan: `${p} ada di puluhan, jadi nilainya ${p} × 10 = ${p * 10}.`,
        visual: { type: 'nilaiTempat', n, sorot: PULUHAN },
      }
    );
  }
  return buatSoal(
    `Bilangan ${n} terdiri dari …`,
    `${p} puluhan dan ${s} satuan`,
    [
      `${s} puluhan dan ${p} satuan`,
      `${p} satuan dan ${s} puluhan`,
      `${p + s} puluhan`,
    ],
    {
      pembahasan: `Angka kiri (${p}) adalah puluhan, angka kanan (${s}) adalah satuan.`,
      visual: { type: 'nilaiTempat', n, sorot: SATUAN },
    }
  );
}

const BENDA = ['🍎', '⭐', '🍪', '🎈', '🌸', '🐟', '✏️', '🍌'];
const CERITA_TAMBAH: [string, string, string][] = [
  [
    'Adik punya {a} apel. Ibu memberi {b} apel lagi. Apel adik sekarang ada …',
    '🍎',
    'apel',
  ],
  [
    'Di kolam ada {a} ikan. Ayah memasukkan {b} ikan lagi. Jumlah ikan sekarang …',
    '🐟',
    'ikan',
  ],
  [
    'Fatimah membaca {a} halaman pagi ini dan {b} halaman sore ini. Semuanya ada …',
    '📖',
    'halaman',
  ],
  [
    'Umar punya {a} pensil, lalu membeli {b} pensil. Pensil Umar sekarang …',
    '✏️',
    'pensil',
  ],
];
const CERITA_KURANG: [string, string, string][] = [
  [
    'Ibu membeli {a} kue. Sebanyak {b} kue dimakan. Sisa kue ada …',
    '🍪',
    'kue',
  ],
  [
    'Ada {a} balon. Sebanyak {b} balon terbang. Balon yang tersisa …',
    '🎈',
    'balon',
  ],
  [
    'Di pohon ada {a} burung. Sebanyak {b} burung terbang. Burung yang tinggal …',
    '🐦',
    'burung',
  ],
  [
    'Hasan punya {a} kelereng. Ia memberi {b} kelereng kepada adik. Sisa kelereng Hasan …',
    '🔵',
    'kelereng',
  ],
];

function soalCerita(): Soal {
  const tambah = randInt(0, 1) === 0;
  const [pola, emoji, benda] = pickOne(tambah ? CERITA_TAMBAH : CERITA_KURANG);
  const a = tambah ? randInt(3, 12) : randInt(8, 20);
  const b = tambah ? randInt(2, 20 - a) : randInt(2, a - 1);
  const hasil = tambah ? a + b : a - b;
  return buatSoal(
    pola.replace('{a}', String(a)).replace('{b}', String(b)),
    `${hasil} ${benda}`,
    pengecohAngka(hasil, [1, -1, 2, -2, tambah ? -2 * b : 2 * b]).map(
      (n) => `${n} ${benda}`
    ),
    {
      petunjuk: tambah
        ? 'Digabung atau bertambah berarti dijumlah (+).'
        : 'Dimakan, terbang, atau diberikan berarti dikurangi (−).',
      pembahasan: `${a} ${tambah ? '+' : '−'} ${b} = ${hasil}.`,
      visual: { type: 'benda', a, b, op: tambah ? '+' : '-', emoji },
    }
  );
}

function soalTambah(): Soal {
  const a = randInt(1, 15);
  const b = randInt(1, 20 - a);
  return buatSoal(
    `${a} + ${b} = …`,
    String(a + b),
    pengecohAngka(a + b, [-1, 1, 2, -2, 10]).map(String),
    {
      petunjuk: 'Mulai dari bilangan yang besar, lalu hitung maju.',
      pembahasan: `${Math.max(a, b)}, lalu maju ${Math.min(a, b)} langkah: ${a + b}.`,
      visual: { type: 'benda', a, b, op: '+', emoji: pickOne(BENDA) },
    }
  );
}

function soalKurang(): Soal {
  const a = randInt(5, 20);
  const b = randInt(1, a - 1);
  return buatSoal(
    `${a} − ${b} = …`,
    String(a - b),
    pengecohAngka(a - b, [-1, 1, 2, -2, 2 * b]).map(String),
    {
      petunjuk: 'Hitung mundur dari bilangan pertama.',
      pembahasan: `${a} dikurangi ${b}: ${a - b}.`,
      visual: { type: 'benda', a, b, op: '-', emoji: pickOne(BENDA) },
    }
  );
}

function soalTerbilang(): Soal {
  const n = randInt(11, 99);
  const kata = terbilang(n);
  const p = Math.floor(n / 10);
  const s = n % 10;
  const tukar = s > 0 ? s * 10 + p : n + 1;
  if (randInt(0, 1) === 0) {
    return buatSoal(
      `Bilangan ${n} ditulis dengan huruf …`,
      kata,
      [
        terbilang(tukar),
        terbilang(n + 10 > 99 ? n - 10 : n + 10),
        `${terbilang(p)} ${s ? terbilang(s) : 'nol'}`,
      ],
      {
        pembahasan: `${n} = ${p} puluhan dan ${s} satuan → ${kata}.`,
        visual: { type: 'nilaiTempat', n },
      }
    );
  }
  return buatSoal(
    `"${kata[0].toUpperCase()}${kata.slice(1)}" ditulis dengan angka …`,
    String(n),
    [String(tukar), String(n + 10 > 99 ? n - 10 : n + 10), `${p}0${s}`],
    {
      pembahasan: `${kata} = ${n}.`,
      visual: { type: 'nilaiTempat', n },
    }
  );
}

function soalPuluhanSatuan(): Soal {
  const jenis = randInt(0, 2);
  if (jenis === 0) {
    const s = randInt(0, 9);
    const n = 30 + s;
    return buatSoal(
      `Bilangan yang memiliki 3 puluhan dan ${s} satuan adalah …`,
      String(n),
      [String(s * 10 + 3), String(30 + ((s + 3) % 10)), String(20 + s)],
      {
        pembahasan: `3 puluhan = 30, ditambah ${s} satuan = ${n}.`,
        visual: { type: 'nilaiTempat', n, sorot: PULUHAN },
      }
    );
  }
  if (jenis === 1) {
    const n = 30 + randInt(0, 9);
    const salah = shuffle(
      [13, 23, 43, 53, 63, 83].filter((x) => x !== n)
    ).slice(0, 3);
    return buatSoal(
      'Manakah bilangan yang puluhannya 3?',
      String(n),
      salah.map(String),
      {
        pembahasan: `${n}: angka 3 ada di kolom puluhan.`,
        visual: { type: 'nilaiTempat', n, sorot: PULUHAN },
      }
    );
  }
  const n = randInt(1, 9) * 10 + 2;
  // pengecoh: puluhannya 2 (bukan satuannya) supaya anak membedakan kolom
  const salah = shuffle([20, 21, 23, 24, 25, 26, 27, 28, 29]).slice(0, 3);
  return buatSoal(
    'Manakah bilangan yang satuannya 2?',
    String(n),
    salah.map(String),
    {
      pembahasan: `${n}: angka 2 ada di kolom satuan (paling kanan).`,
      visual: { type: 'nilaiTempat', n, sorot: SATUAN },
    }
  );
}

// ================= BAHASA INDONESIA =================

const POLA_SPO = kal(
  'Siapa?|S / Mengapa?|P / Apa?|O',
  'S = pelaku, P = pekerjaan, O = yang dikenai'
);
const KAPITAL = 'Kapital (besar)';
const TITIK = 'Titik (.)';
const SIAPA_NAMAMU = 'Siapa namamu?';

const JENIS_KATA: Item[] = [
  [
    'Kata "meja" termasuk kata …',
    'Benda',
    ['Sifat', 'Sambung', 'Kerja'],
    'Meja adalah nama benda.',
    kal('meja|benda'),
  ],
  [
    'Kata "rajin" termasuk kata …',
    'Sifat',
    ['Benda', 'Sambung', 'Bilangan'],
    'Rajin menerangkan sifat seseorang.',
    kal('rajin|sifat'),
  ],
  [
    'Manakah yang termasuk kata benda?',
    'Buku',
    ['Cantik', 'Besar', 'Rajin'],
    'Buku adalah nama benda.',
    kal('buku|benda'),
  ],
  [
    'Manakah yang termasuk kata sifat?',
    'Bersih',
    ['Pensil', 'Kursi', 'Sapu'],
    'Bersih menerangkan keadaan.',
    kal('bersih|sifat'),
  ],
  [
    'Kata sifat pada kalimat "Kucing itu sangat lucu." adalah …',
    'lucu',
    ['kucing', 'itu', 'sangat'],
    'Lucu menerangkan sifat kucing.',
    kal('Kucing|benda / itu / sangat / lucu|sifat'),
  ],
  [
    'Kata benda pada kalimat "Gelas itu pecah." adalah …',
    'gelas',
    ['itu', 'pecah', 'sangat'],
    'Gelas adalah nama benda.',
    kal('Gelas|benda / itu / pecah.'),
  ],
  [
    'Bunga mawar itu harum. Kata "harum" termasuk kata …',
    'Sifat',
    ['Benda', 'Sambung', 'Tempat'],
    'Harum menerangkan keadaan bunga.',
    kal('Bunga mawar|benda / itu / harum.|sifat'),
  ],
  [
    'Kata yang menunjukkan nama benda disebut kata …',
    'Benda',
    ['Sifat', 'Sambung', 'Seru'],
    undefined,
    kartu('🪑', 'Kata benda = nama benda: meja, buku, sapu.'),
  ],
  [
    'Kata yang menerangkan sifat atau keadaan disebut kata …',
    'Sifat',
    ['Benda', 'Sambung', 'Tanya'],
    undefined,
    kartu('🌟', 'Kata sifat = keadaan: besar, bersih, rajin.'),
  ],
  [
    'Kata "tinggi" dan "pendek" termasuk kata …',
    'Sifat',
    ['Benda', 'Sambung', 'Kerja'],
    'Tinggi dan pendek menerangkan keadaan.',
    kal('tinggi|sifat / pendek|sifat'),
  ],
  [
    'Manakah yang BUKAN kata benda?',
    'Pintar',
    ['Sepatu', 'Jendela', 'Kambing'],
    'Pintar adalah kata sifat.',
    kal('pintar|sifat'),
  ],
];

const UNSUR_KALIMAT: Item[] = [
  [
    'Subjek (S) pada kalimat "Adik minum susu." adalah …',
    'Adik',
    ['minum', 'susu', 'minum susu'],
    'Subjek adalah pelaku: Adik.',
    kal('Adik|S / minum|P / susu.|O'),
  ],
  [
    'Predikat (P) pada kalimat "Ibu memasak nasi." adalah …',
    'memasak',
    ['Ibu', 'nasi', 'Ibu memasak'],
    'Predikat adalah pekerjaan: memasak.',
    kal('Ibu|S / memasak|P / nasi.|O'),
  ],
  [
    'Objek (O) pada kalimat "Ayah membaca buku." adalah …',
    'buku',
    ['Ayah', 'membaca', 'Ayah membaca'],
    'Objek adalah yang dikenai pekerjaan: buku.',
    kal('Ayah|S / membaca|P / buku.|O'),
  ],
  [
    '"Kakak menulis surat." Kata "menulis" berfungsi sebagai …',
    'Predikat',
    ['Subjek', 'Objek', 'Keterangan'],
    'Menulis adalah pekerjaan, jadi predikat.',
    kal('Kakak|S / menulis|P / surat.|O'),
  ],
  [
    'Subjek adalah bagian kalimat yang menunjukkan …',
    'Pelaku',
    ['Pekerjaan', 'Benda yang dikenai pekerjaan', 'Tempat'],
    undefined,
    POLA_SPO,
  ],
  [
    'Predikat adalah bagian kalimat yang menunjukkan …',
    'Pekerjaan',
    ['Pelaku', 'Nama tempat', 'Waktu'],
    undefined,
    POLA_SPO,
  ],
  [
    'Objek adalah bagian kalimat yang …',
    'Dikenai pekerjaan',
    ['Melakukan pekerjaan', 'Menunjukkan waktu', 'Menyambung kalimat'],
    undefined,
    POLA_SPO,
  ],
  [
    'Objek pada kalimat "Fatimah menyiram bunga." adalah …',
    'bunga',
    ['Fatimah', 'menyiram', 'Fatimah menyiram'],
    'Yang disiram adalah bunga.',
    kal('Fatimah|S / menyiram|P / bunga.|O'),
  ],
  [
    'Predikat pada kalimat "Pak tani menanam padi." adalah …',
    'menanam',
    ['Pak tani', 'padi', 'tani'],
    'Pekerjaannya menanam.',
    kal('Pak tani|S / menanam|P / padi.|O'),
  ],
  [
    'Subjek pada kalimat "Santri membaca Al-Qur\'an." adalah …',
    'Santri',
    ['membaca', "Al-Qur'an", "membaca Al-Qur'an"],
    'Pelakunya santri.',
    kal("Santri|S / membaca|P / Al-Qur'an.|O"),
  ],
];

const POLA_KALIMAT: Item[] = [
  [
    'Kalimat yang berpola S-P-O adalah …',
    'Adik makan roti.',
    ['Makan roti adik.', 'Roti adik makan.', 'Adik makan.'],
    'Adik (S) makan (P) roti (O).',
    kal('Adik|S / makan|P / roti.|O'),
  ],
  [
    'Kalimat "Umar menendang bola." berpola …',
    'S-P-O',
    ['S-P', 'P-O-S', 'O-P-S'],
    'Umar (S), menendang (P), bola (O).',
    kal('Umar|S / menendang|P / bola.|O'),
  ],
  [
    'Kalimat "Ali berlari." berpola …',
    'S-P',
    ['S-P-O', 'P-S', 'S-O'],
    'Ali (S), berlari (P). Tidak ada objek.',
    kal('Ali|S / berlari.|P'),
  ],
  [
    'Lengkapi agar berpola S-P-O: "Ibu menjahit …"',
    'baju',
    ['sedang', 'cepat', 'dengan'],
    'Objek berupa benda: baju.',
    kal('Ibu|S / menjahit|P / baju.|O'),
  ],
  [
    'Lengkapi subjeknya: "… menulis huruf hijaiyah."',
    'Hasan',
    ['Menulis', 'Dengan', 'Sudah'],
    'Subjek adalah pelaku: Hasan.',
    kal('Hasan|S / menulis|P / huruf hijaiyah.|O'),
  ],
  [
    'Lengkapi predikatnya: "Kakak … sepeda."',
    'mengayuh',
    ['sepeda', 'merah', 'kakak'],
    'Predikat adalah pekerjaan: mengayuh.',
    kal('Kakak|S / mengayuh|P / sepeda.|O'),
  ],
  [
    'Kalimat yang berpola S-P adalah …',
    'Bayi itu tidur.',
    ['Bayi minum susu.', 'Ibu memotong kue.', 'Ayah menyetir mobil.'],
    'Bayi itu (S) tidur (P), tanpa objek.',
    kal('Bayi itu|S / tidur.|P'),
  ],
  [
    'Pada pola S-P-O, bagian yang paling depan adalah …',
    'Subjek',
    ['Predikat', 'Objek', 'Keterangan'],
    undefined,
    kal('S|S / P|P / O|O', 'Urutan: Subjek → Predikat → Objek'),
  ],
];

const KATA_SAMBUNG: Item[] = [
  [
    'Saya membeli buku … pensil.',
    'dan',
    ['tetapi', 'karena', 'atau'],
    '"Dan" menggabungkan dua benda.',
    kal('Saya membeli buku / dan|sambung / pensil.'),
  ],
  [
    'Kamu mau minum susu … teh?',
    'atau',
    ['dan', 'karena', 'sehingga'],
    '"Atau" untuk memilih.',
    kal('Kamu mau minum susu / atau|sambung / teh?'),
  ],
  [
    'Adik menangis … jatuh.',
    'karena',
    ['atau', 'dan', 'tetapi'],
    '"Karena" menyatakan sebab.',
    kal('Adik menangis / karena|sambung / jatuh.'),
  ],
  [
    'Rumahnya jauh, … ia selalu datang tepat waktu.',
    'tetapi',
    ['karena', 'atau', 'dan'],
    '"Tetapi" menyatakan pertentangan.',
    kal('Rumahnya jauh, / tetapi|sambung / ia selalu datang tepat waktu.'),
  ],
  [
    'Aku mandi, … berpakaian.',
    'lalu',
    ['atau', 'tetapi', 'karena'],
    '"Lalu" menyatakan urutan.',
    kal('Aku mandi, / lalu|sambung / berpakaian.'),
  ],
  [
    'Kata sambung pada kalimat "Aku belajar karena besok ujian." adalah …',
    'karena',
    ['aku', 'belajar', 'besok'],
    undefined,
    kal('Aku belajar / karena|sambung / besok ujian.'),
  ],
  [
    'Kata sambung disebut juga kata …',
    'Hubung',
    ['Benda', 'Sifat', 'Bilangan'],
    'Kata sambung menghubungkan kata atau kalimat.',
    kartu('🔗', 'Kata sambung = kata hubung: dan, atau, tetapi, karena, lalu.'),
  ],
  [
    'Ia rajin belajar … menjadi pandai.',
    'sehingga',
    ['tetapi', 'atau', 'sebelum'],
    '"Sehingga" menyatakan akibat.',
    kal('Ia rajin belajar / sehingga|sambung / menjadi pandai.'),
  ],
  [
    'Manakah yang termasuk kata sambung?',
    'dan',
    ['meja', 'bersih', 'lari'],
    undefined,
    kartu('🔗', 'Kata sambung: dan, atau, tetapi, karena, lalu, sehingga.'),
  ],
];

const ASMA_ALLAH: Item[] = [
  [
    'Al-Qadir artinya Allah Maha …',
    'Kuasa',
    ['Pemberi Petunjuk', 'Pengasih', 'Mendengar'],
    'Al-Qadir: Allah Maha Kuasa atas segala sesuatu.',
    kartu('💪', 'Al-Qadir = Allah Maha Kuasa'),
  ],
  [
    'Al-Hadi artinya Allah Maha …',
    'Pemberi Petunjuk',
    ['Kuasa', 'Pemberi Rezeki', 'Melihat'],
    'Al-Hadi: Allah Maha Pemberi Petunjuk.',
    kartu('🧭', 'Al-Hadi = Allah Maha Pemberi Petunjuk'),
  ],
  [
    'Allah mampu menciptakan langit dan bumi. Ini menunjukkan nama Allah …',
    'Al-Qadir',
    ['Al-Hadi', "As-Sami'", 'Al-Bashir'],
    undefined,
    kartu('💪', 'Al-Qadir = Allah Maha Kuasa'),
  ],
  [
    'Allah memberi kita petunjuk agar menjadi orang baik. Ini menunjukkan nama Allah …',
    'Al-Hadi',
    ['Al-Qadir', 'Ar-Razzaq', 'Al-Bashir'],
    undefined,
    kartu('🧭', 'Al-Hadi = Allah Maha Pemberi Petunjuk'),
  ],
  [
    'Kita memohon hidayah (petunjuk) hanya kepada …',
    'Allah',
    ['Teman', 'Benda', 'Hewan'],
    'Hanya Allah Al-Hadi yang memberi hidayah.',
    kartu('🤲', 'Mohon petunjuk hanya kepada Allah'),
  ],
  [
    'Karena yakin Allah Maha Kuasa, sikap kita adalah …',
    'Tidak sombong dan selalu berdoa',
    ['Merasa paling hebat', 'Malas berusaha', 'Takut kepada teman'],
    undefined,
    kartu('🤲', 'Allah Maha Kuasa, kita rendah hati dan berdoa.'),
  ],
  [
    'Al-Qadir dan Al-Hadi termasuk …',
    'Asmaul Husna',
    ['Nama malaikat', 'Nama nabi', 'Nama kitab'],
    'Asmaul Husna adalah nama-nama Allah yang baik.',
    kartu('✨', 'Asmaul Husna = nama-nama Allah yang baik'),
  ],
  [
    'Doa "Ihdinash shiratal mustaqim" artinya meminta …',
    'Petunjuk ke jalan yang lurus',
    ['Rezeki yang banyak', 'Badan yang sehat', 'Rumah yang besar'],
    'Kita memohon petunjuk kepada Allah Al-Hadi.',
    kartu(
      '🧭',
      'Ihdinash shiratal mustaqim = tunjukilah kami jalan yang lurus'
    ),
  ],
];

const KALIMAT_SPO: [string, string, string][] = [
  ['Adik', 'minum', 'susu'],
  ['Ibu', 'memasak', 'sayur'],
  ['Ayah', 'membaca', 'koran'],
  ['Kakak', 'menyapu', 'lantai'],
  ['Aisyah', 'menyiram', 'bunga'],
  ['Pak tani', 'menanam', 'padi'],
  ['Nenek', 'menjahit', 'baju'],
  ['Umar', 'menendang', 'bola'],
  ['Kucing', 'makan', 'ikan'],
  ['Hasan', 'menulis', 'surat'],
];

function kalimatDari(kata: string[]): string {
  const s = kata.join(' ');
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
}

function soalSusunKata(): Soal {
  const [s, p, o] = pickOne(KALIMAT_SPO);
  const visual = kal(`${s}|S / ${p}|P / ${o}.|O`);
  if (randInt(0, 1) === 0) {
    const benar = kalimatDari([s, p, o]);
    const salah = [
      [o, s, p],
      [p, o, s],
      [s, o, p],
      [o, p, s],
    ].map((k) => kalimatDari(k.map((w) => (w === s ? s : w.toLowerCase()))));
    let acak = shuffle([s, p, o]);
    while (acak[0] === s && acak[1] === p) acak = shuffle([s, p, o]);
    return buatSoal(
      `Susun menjadi kalimat yang benar: ${acak.join(' – ')}`,
      benar,
      shuffle(salah),
      {
        petunjuk: 'Siapa (S) → mengapa (P) → apa (O).',
        pembahasan: `${s} (S) ${p} (P) ${o} (O).`,
        visual,
      }
    );
  }
  const lain = KALIMAT_SPO.filter(([, pp]) => pp !== p).map(([, pp]) => pp);
  return buatSoal(
    `Lengkapi kalimat: "${s} ${p} …"`,
    o,
    shuffle(lain).slice(0, 3),
    {
      petunjuk: 'Bagian yang kosong adalah objek (benda).',
      pembahasan: `${s} ${p} ${o}.`,
      visual,
    }
  );
}

const MENULIS: Item[] = [
  [
    'Penulisan kalimat yang benar adalah …',
    'Aku pergi ke masjid.',
    ['aku pergi ke masjid.', 'Aku pergi ke masjid', 'aku Pergi ke Masjid'],
    'Awal kalimat huruf kapital, akhir kalimat tanda titik.',
    tulisan('aku pergi ke masjid', 'Aku pergi ke masjid.'),
  ],
  [
    'Huruf pertama di awal kalimat ditulis dengan huruf …',
    KAPITAL,
    ['Kecil', 'Miring', 'Arab'],
    undefined,
    tulisan('ibu memasak.', 'Ibu memasak.'),
  ],
  [
    'Kalimat berita diakhiri dengan tanda …',
    TITIK,
    ['Koma (,)', 'Tanya (?)', 'Petik (")'],
    undefined,
    tulisan('Adik tidur', 'Adik tidur.'),
  ],
  [
    'Nama orang ditulis diawali huruf …',
    KAPITAL,
    ['Kecil', 'Angka', 'Titik'],
    undefined,
    tulisan('fatimah', 'Fatimah'),
  ],
  [
    'Kalimat tanya diakhiri dengan tanda …',
    'Tanya (?)',
    [TITIK, 'Koma (,)', 'Hubung (-)'],
    undefined,
    tulisan('Siapa namamu.', SIAPA_NAMAMU),
  ],
  [
    'Penulisan yang benar adalah …',
    'Fatimah membeli buku di Bogor.',
    [
      'fatimah membeli buku di bogor.',
      'Fatimah membeli buku di bogor.',
      'Fatimah Membeli Buku di Bogor.',
    ],
    'Nama orang dan nama kota diawali huruf kapital.',
    tulisan('fatimah membeli buku di bogor.', 'Fatimah membeli buku di Bogor.'),
  ],
  [
    'Agar tulisan rapi, kita menulis …',
    'Di atas garis dengan jarak antarkata',
    ['Berdempetan tanpa jarak', 'Keluar dari garis', 'Sambil berlari'],
    undefined,
    kartu('✍️', 'Tulis di atas garis, beri jarak antarkata.'),
  ],
  [
    'Perbaikan yang benar untuk "siapa namamu" adalah …',
    SIAPA_NAMAMU,
    ['siapa namamu?', 'Siapa namamu.', 'Siapa Namamu?'],
    undefined,
    tulisan('siapa namamu', SIAPA_NAMAMU),
  ],
];

// ================= IPA =================

const SYAFAQ_FAJAR: Item[] = [
  [
    'Syafaq adalah …',
    'Mega merah di langit barat setelah matahari terbenam',
    [
      'Cahaya putih di timur sebelum matahari terbit',
      'Bintang yang paling terang',
      'Awan hitam tanda hujan',
    ],
    undefined,
    langit('syafaq'),
  ],
  [
    'Syafaq terlihat di langit sebelah …',
    'Barat',
    ['Timur', 'Utara', 'Selatan'],
    'Matahari terbenam di barat, syafaq tampak di sana.',
    langit('syafaq'),
  ],
  [
    'Ketika syafaq masih terlihat di langit, kita berada di waktu salat …',
    'Magrib',
    ['Isya', 'Subuh', 'Asar'],
    'Waktu Magrib berlangsung selama syafaq belum hilang.',
    langit('magrib'),
  ],
  [
    'Setelah syafaq (mega merah) hilang, masuk waktu salat …',
    'Isya',
    ['Magrib', 'Subuh', 'Zuhur'],
    undefined,
    langit('isya'),
  ],
  [
    'Warna syafaq adalah …',
    'Merah',
    ['Hijau', 'Biru', 'Putih bersih'],
    undefined,
    langit('syafaq'),
  ],
  [
    'Fajar adalah …',
    'Cahaya putih di langit timur sebelum matahari terbit',
    [
      'Mega merah di barat setelah magrib',
      'Bulan purnama',
      'Matahari di atas kepala',
    ],
    undefined,
    langit('fajar'),
  ],
  [
    'Fajar tampak di langit sebelah …',
    'Timur',
    ['Barat', 'Utara', 'Selatan'],
    'Matahari terbit dari timur.',
    langit('fajar'),
  ],
  [
    'Munculnya fajar menandai masuknya waktu salat …',
    'Subuh',
    ['Zuhur', 'Magrib', 'Isya'],
    undefined,
    langit('subuh'),
  ],
];

const SIANG_MALAM: Item[] = [
  [
    'Dalam QS. An-Naba ayat 13, matahari disebut sebagai …',
    'Pelita yang terang benderang',
    ['Lampu yang redup', 'Bintang yang kecil', 'Api yang dingin'],
    "Wa ja'alnā sirājan wahhājā: dan Kami jadikan pelita yang terang benderang.",
    kartu('☀️', 'QS. An-Naba: 13 — pelita yang terang benderang'),
  ],
  [
    'Allah menjadikan malam untuk …',
    'Beristirahat',
    ['Bekerja keras', 'Bermain di luar', 'Berdagang'],
    'QS. An-Naba 10: malam sebagai pakaian (istirahat).',
    langit('malam'),
  ],
  [
    'Allah menjadikan siang untuk …',
    'Mencari penghidupan',
    ['Tidur sepanjang hari', 'Bermalas-malasan', 'Menutup mata'],
    'QS. An-Naba 11: siang untuk mencari penghidupan.',
    langit('siang'),
  ],
  [
    'Contoh kegiatan pada siang hari adalah …',
    'Belajar di kuttab',
    ['Tidur nyenyak', 'Melihat bintang', 'Salat Isya'],
    undefined,
    langit('siang'),
  ],
  [
    'Contoh kegiatan pada malam hari adalah …',
    'Tidur untuk beristirahat',
    ['Menjemur pakaian', 'Bertani di sawah', 'Salat Zuhur'],
    undefined,
    langit('malam'),
  ],
  [
    'Siapa yang menciptakan siang dan malam?',
    'Allah',
    ['Manusia', 'Matahari', 'Bulan'],
    undefined,
    kartu('🌗', 'Allah menciptakan siang dan malam.'),
  ],
];

const TANAH_TANAMAN: Item[] = [
  [
    "Nabi Adam 'alaihissalam diciptakan Allah dari …",
    'Tanah',
    ['Api', 'Cahaya', 'Air laut'],
    'Allah menciptakan Nabi Adam dari tanah.',
    kartu('🟤', 'Nabi Adam diciptakan dari tanah.'),
  ],
  [
    'Manfaat tanah bagi tanaman adalah …',
    'Tempat tumbuh dan tempat akar menyerap makanan',
    ['Tempat ikan berenang', 'Sumber cahaya', 'Tempat burung terbang'],
    undefined,
    kartu('🌱', 'Tanah = tempat tanaman tumbuh.'),
  ],
  [
    'Biji yang mulai tumbuh akar dan tunas disebut …',
    'Berkecambah',
    ['Berbunga', 'Berbuah', 'Layu'],
    undefined,
    tumbuh(1),
  ],
  [
    'Urutan pertumbuhan biji yang benar adalah …',
    'Biji → kecambah → tanaman muda → berbunga',
    [
      'Berbunga → biji → kecambah → tanaman muda',
      'Kecambah → biji → berbunga → tanaman muda',
      'Tanaman muda → berbunga → biji → kecambah',
    ],
    undefined,
    tumbuh(4),
  ],
  [
    'Setelah berkecambah, biji tumbuh menjadi …',
    'Tanaman muda berdaun',
    ['Biji lagi', 'Batu', 'Bunga layu'],
    undefined,
    tumbuh(2),
  ],
  [
    'Tahap terakhir pertumbuhan tanaman pada gambar adalah …',
    'Berbunga',
    ['Berkecambah', 'Biji', 'Bertunas'],
    undefined,
    tumbuh(4),
  ],
  [
    'Manfaat air hujan bagi tanaman adalah …',
    'Membuat tanaman tumbuh subur',
    [
      'Membuat tanaman layu',
      'Membuat daun rontok semua',
      'Membuat tanah keras',
    ],
    undefined,
    kartu('🌧️', 'Air hujan menyuburkan tanaman.'),
  ],
  [
    'Cara menjaga kebersihan lingkungan adalah …',
    'Membuang sampah di tempat sampah',
    [
      'Membuang sampah di sungai',
      'Menumpuk sampah di jalan',
      'Membakar sampah di kelas',
    ],
    undefined,
    kartu('🗑️', 'Buang sampah pada tempatnya.'),
  ],
  [
    'Bungkus jajan yang sudah habis sebaiknya …',
    'Dibuang ke tempat sampah',
    ['Dilempar ke halaman', 'Diselipkan di bawah meja', 'Dibuang ke selokan'],
    undefined,
    kartu('🗑️', 'Buang sampah pada tempatnya.'),
  ],
];

const HUJAN_AIR: Item[] = [
  [
    'Air laut yang terkena panas matahari akan …',
    'Menguap ke udara',
    ['Membeku', 'Menjadi pasir', 'Berubah menjadi api'],
    'Panas matahari membuat air laut menguap.',
    { type: 'diagram', nama: 'hujan', sorot: 'evaporasi' },
  ],
  [
    'Uap air berkumpul di langit menjadi …',
    'Awan',
    ['Pelangi', 'Bintang', 'Matahari'],
    undefined,
    { type: 'diagram', nama: 'hujan', sorot: 'kondensasi' },
  ],
  [
    'Awan yang berat berisi air akan turun menjadi …',
    'Hujan',
    ['Asap', 'Pasir', 'Api'],
    undefined,
    { type: 'diagram', nama: 'hujan', sorot: 'presipitasi' },
  ],
  [
    'Urutan proses turunnya hujan adalah …',
    'Air menguap → menjadi awan → turun hujan',
    [
      'Turun hujan → air menguap → menjadi awan',
      'Menjadi awan → turun hujan → air menguap',
      'Air membeku → menjadi batu → hujan',
    ],
    undefined,
    { type: 'diagram', nama: 'hujan', sorot: 'kondensasi' },
  ],
  [
    'Saat menggambar proses hujan, panah dari laut ke awan menunjukkan …',
    'Air menguap',
    ['Air hujan turun', 'Air meresap ke tanah', 'Ikan melompat'],
    undefined,
    { type: 'diagram', nama: 'hujan', sorot: 'evaporasi' },
  ],
  [
    'Air hujan yang jatuh ke tanah akan …',
    'Meresap ke dalam tanah',
    [
      'Naik kembali ke awan seketika',
      'Berubah menjadi batu',
      'Hilang tanpa bekas',
    ],
    undefined,
    { type: 'diagram', nama: 'hujan', sorot: 'infiltrasi' },
  ],
  [
    'Penghuni neraka diberi minum air yang sangat panas yang disebut …',
    'Hamim',
    ['Zamzam', 'Salsabil', 'Kautsar'],
    'Hamim adalah air yang mendidih, siksaan di neraka.',
    kartu('🔥', 'Hamim = air sangat panas di neraka.'),
  ],
  [
    'Air yang sangat panas di neraka adalah bentuk …',
    'Siksaan bagi orang yang durhaka',
    ['Hadiah bagi orang saleh', 'Minuman yang segar', 'Air untuk berwudu'],
    undefined,
    kartu('🔥', 'Hamim = siksaan di neraka. Kita berlindung kepada Allah.'),
  ],
];

const API_MATAHARI: Item[] = [
  [
    'Manfaat api dalam kehidupan sehari-hari adalah untuk …',
    'Memasak makanan',
    ['Menyiram tanaman', 'Mencuci baju', 'Mendinginkan air'],
    undefined,
    kartu('🍳', 'Api untuk memasak.'),
  ],
  [
    'Matahari adalah sumber energi …',
    'Panas dan cahaya',
    ['Listrik dan air', 'Angin dan hujan', 'Suara dan bau'],
    undefined,
    kartu('☀️', 'Matahari = sumber panas dan cahaya.'),
  ],
  [
    'Ketika siang hari panas terik, suhu air laut menjadi …',
    'Lebih hangat',
    ['Membeku', 'Lebih dingin dari es', 'Tidak berubah sama sekali'],
    'Panas matahari menghangatkan air laut.',
    kartu('🌊', 'Panas matahari → air laut menghangat → menguap.'),
  ],
  [
    'Contoh pemanfaatan panas matahari adalah …',
    'Menjemur pakaian',
    ['Menyalakan lampu', 'Menyiram bunga', 'Menyapu lantai'],
    undefined,
    kartu('👕', 'Panas matahari mengeringkan jemuran.'),
  ],
  [
    'Ikan asin dikeringkan dengan memanfaatkan …',
    'Panas matahari',
    ['Air hujan', 'Cahaya bulan', 'Angin malam'],
    undefined,
    kartu('🐟', 'Ikan dijemur di bawah panas matahari.'),
  ],
  [
    'Cahaya membantu kita untuk …',
    'Melihat benda di sekitar',
    ['Mendengar suara', 'Mencium bau', 'Merasakan manis'],
    undefined,
    kartu('💡', 'Tanpa cahaya, kita tidak bisa melihat.'),
  ],
  [
    'Di kamar yang gelap gulita, kita sulit melihat karena …',
    'Tidak ada cahaya',
    ['Terlalu banyak cahaya', 'Mata tertutup air', 'Ada suara keras'],
    undefined,
    kartu('🔦', 'Mata butuh cahaya untuk melihat.'),
  ],
  [
    'Dalam QS. Quraisy ayat 2, disebutkan perjalanan kaum Quraisy pada musim …',
    'Dingin dan panas',
    ['Hujan dan kemarau', 'Gugur dan semi', 'Salju dan badai'],
    "Rihlatasy-syitā'i waṣ-ṣaif: perjalanan musim dingin dan musim panas.",
    kartu('🐫', 'QS. Quraisy: 2 — perjalanan musim dingin dan musim panas'),
  ],
];

// ================= IPS =================

const SALAT_TIDUR: Item[] = [
  [
    'Salat wajib lima waktu adalah …',
    'Subuh, Zuhur, Asar, Magrib, Isya',
    [
      'Subuh, Duha, Zuhur, Asar, Isya',
      'Zuhur, Asar, Magrib, Isya, Tahajud',
      'Subuh, Zuhur, Asar, Duha, Magrib',
    ],
    undefined,
    langit('zuhur'),
  ],
  [
    'Salat yang dikerjakan saat matahari tepat di atas lalu mulai condong adalah …',
    'Zuhur',
    ['Subuh', 'Magrib', 'Isya'],
    undefined,
    langit('zuhur'),
  ],
  [
    'Salat yang dikerjakan setelah matahari terbenam adalah …',
    'Magrib',
    ['Asar', 'Zuhur', 'Subuh'],
    undefined,
    langit('magrib'),
  ],
  [
    'Ketika dibangunkan orang tua untuk salat Subuh, sebaiknya kita …',
    'Segera bangun dan tidak menggerutu',
    [
      'Marah dan tidur lagi',
      'Pura-pura tidak dengar',
      'Menutup kepala dengan bantal',
    ],
    undefined,
    langit('subuh'),
  ],
  [
    'Setelah dibangunkan ibu untuk Subuh, kita mengucapkan …',
    'Terima kasih, lalu berdoa bangun tidur',
    ['Kata-kata kasar', 'Tidak mengucapkan apa-apa', 'Nanti saja, Bu'],
    undefined,
    langit('subuh'),
  ],
  [
    'Sebelum tidur, Rasulullah ﷺ mengajarkan kita untuk …',
    'Berwudu',
    ['Makan banyak', 'Bermain gawai', 'Minum minuman manis'],
    'Berwudulah seperti wudu untuk salat sebelum tidur.',
    kartu('💧', 'Sebelum tidur: berwudu, berdoa, berbaring miring ke kanan.'),
  ],
  [
    'Posisi tidur yang diajarkan Rasulullah ﷺ adalah …',
    'Berbaring miring ke kanan',
    ['Tengkurap', 'Miring ke kiri', 'Duduk bersandar'],
    undefined,
    kartu('🛏️', 'Tidur berbaring di atas sisi kanan.'),
  ],
  [
    'Doa sebelum tidur adalah …',
    'Bismika Allahumma amutu wa ahya',
    [
      'Alhamdulillahilladzi ahyana',
      'Allahumma bariklana',
      'Bismillahi tawakkaltu',
    ],
    'Dengan nama-Mu ya Allah aku mati dan aku hidup.',
    kartu('🤲', 'Bismika Allāhumma amūtu wa aḥyā'),
  ],
  [
    'Doa bangun tidur diawali dengan bacaan …',
    'Alhamdulillah',
    ['Astaghfirullah', 'Innalillahi', 'Masya Allah'],
    "Alḥamdulillāhilladzī aḥyānā ba'da mā amātanā wa ilaihin nusyūr.",
    kartu(
      '🌅',
      "Alḥamdulillāhilladzī aḥyānā ba'da mā amātanā wa ilaihin nusyūr"
    ),
  ],
  [
    'Doa bangun tidur adalah bentuk rasa … kepada Allah.',
    'Syukur',
    ['Marah', 'Sedih', 'Takut'],
    'Kita bersyukur Allah menghidupkan kita kembali setelah tidur.',
    kartu('🌅', 'Bangun tidur = bersyukur kepada Allah.'),
  ],
];

const PEKERJAAN: Item[] = [
  [
    'Orang yang bekerja menanam padi di sawah disebut …',
    'Petani',
    ['Nelayan', 'Pedagang', 'Penjahit'],
    undefined,
    kartu('👨‍🌾', 'Petani menanam padi di sawah.'),
  ],
  [
    'Orang yang bekerja mencari ikan di laut disebut …',
    'Nelayan',
    ['Petani', 'Guru', 'Dokter'],
    undefined,
    kartu('🎣', 'Nelayan mencari ikan di laut.'),
  ],
  [
    'Alat yang dipakai nelayan untuk menangkap ikan adalah …',
    'Jala (jaring)',
    ['Cangkul', 'Gunting', 'Stetoskop'],
    undefined,
    kartu('🎣', 'Nelayan memakai jala dan perahu.'),
  ],
  [
    'Alat yang dipakai petani untuk menggemburkan tanah adalah …',
    'Cangkul',
    ['Jala', 'Kapur tulis', 'Jarum'],
    undefined,
    kartu('👨‍🌾', 'Petani memakai cangkul.'),
  ],
  [
    'Hasil kerja petani adalah …',
    'Padi dan sayuran',
    ['Ikan laut', 'Baju', 'Obat'],
    undefined,
    kartu('🌾', 'Petani menghasilkan padi dan sayur.'),
  ],
  [
    'Orang yang menjual barang di pasar disebut …',
    'Pedagang',
    ['Nelayan', 'Petani', 'Tukang kayu'],
    undefined,
    kartu('🛒', 'Pedagang menjual barang di pasar.'),
  ],
  [
    'Bekerja mencari rezeki yang halal hukumnya …',
    'Baik dan dianjurkan',
    ['Dilarang', 'Tidak perlu', 'Memalukan'],
    undefined,
    kartu('💼', 'Bekerja mencari rezeki halal itu mulia.'),
  ],
];

const AIR_TANAH: Item[] = [
  [
    'Sikap kita terhadap tanaman adalah …',
    'Merawat dan menyiramnya',
    [
      'Mencabut sembarangan',
      'Memetik bunga orang lain',
      'Menginjak-injak tanaman',
    ],
    undefined,
    kartu('🪴', 'Rawat tanaman, jangan dirusak.'),
  ],
  [
    'Contoh perilaku merusak tanaman adalah …',
    'Mematahkan dahan pohon',
    ['Menyiram bunga', 'Memberi pupuk', 'Mencabut rumput liar'],
    undefined,
    kartu('🌳', 'Jangan merusak tanaman.'),
  ],
  [
    'Contoh perilaku menghemat air adalah …',
    'Menutup keran setelah dipakai',
    [
      'Membiarkan keran terbuka',
      'Bermain air sepanjang hari',
      'Mandi berjam-jam',
    ],
    undefined,
    kartu('🚰', 'Tutup keran setelah dipakai.'),
  ],
  [
    'Rasulullah ﷺ berwudu dengan air yang …',
    'Sedikit, tidak berlebihan',
    ['Sangat banyak', 'Kotor', 'Panas mendidih'],
    'Rasulullah ﷺ berwudu dengan satu mud air.',
    kartu('💧', 'Berwudu secukupnya, jangan boros air.'),
  ],
  [
    'Bacaan sebelum berwudu adalah …',
    'Bismillah',
    ['Alhamdulillah', 'Subhanallah', 'Astaghfirullah'],
    undefined,
    kartu('💧', 'Sebelum wudu membaca bismillah.'),
  ],
  [
    'Yang menurunkan hujan sehingga bermanfaat bagi kita adalah …',
    'Allah',
    ['Awan', 'Matahari', 'Manusia'],
    'Hujan adalah rahmat dari Allah.',
    kartu('🌧️', 'Allah menurunkan hujan yang bermanfaat.'),
  ],
  [
    'Doa ketika turun hujan "Allahumma shayyiban nafi\'an" artinya …',
    'Ya Allah, turunkanlah hujan yang bermanfaat',
    [
      'Ya Allah, hentikan hujan',
      'Ya Allah, berilah kami makanan',
      'Ya Allah, ampunilah kami',
    ],
    undefined,
    kartu('🌧️', "Allāhumma ṣayyiban nāfi'an"),
  ],
];

const API_CAHAYA: Item[] = [
  [
    "Ketika melihat api, Nabi Musa 'alaihissalam ingin …",
    'Membawa sedikit api untuk keluarganya dan mencari petunjuk',
    ['Bermain-main dengan api', 'Memadamkan api', 'Membakar hutan'],
    'QS. Taha: 10 — mudah-mudahan aku dapat membawa sedikit nyala api atau mendapat petunjuk.',
    kartu(
      '🔥',
      'Nabi Musa mendekati api untuk membawa api dan mencari petunjuk.'
    ),
  ],
  [
    'Nabi Musa melihat api saat berjalan bersama …',
    'Keluarganya',
    ['Firaun', 'Pasukannya', 'Para sahabat'],
    undefined,
    kartu('🔥', 'Nabi Musa berjalan bersama keluarganya.'),
  ],
  [
    'Adab terhadap api adalah …',
    'Tidak bermain-main dengan api',
    [
      'Menyalakan korek untuk mainan',
      'Membakar kertas di kamar',
      'Meniup kompor yang menyala',
    ],
    undefined,
    kartu('🧯', 'Jangan bermain-main dengan api.'),
  ],
  [
    'Sebelum tidur, api atau lilin di rumah sebaiknya …',
    'Dimatikan',
    ['Dibiarkan menyala', 'Dibesarkan', 'Ditaruh di kasur'],
    'Rasulullah ﷺ melarang membiarkan api menyala ketika tidur.',
    kartu('🕯️', 'Matikan api sebelum tidur.'),
  ],
  [
    'Dalam QS. Quraisy ayat 4, Allah memberi kaum Quraisy nikmat …',
    'Makanan dan rasa aman',
    ['Emas dan perak', 'Kapal dan unta', 'Istana dan taman'],
    'Allah memberi makan dari kelaparan dan rasa aman dari ketakutan.',
    kartu('🍞', 'QS. Quraisy: 4 — makanan dan keamanan'),
  ],
  [
    'Karena diberi makanan dan rasa aman, kaum Quraisy diperintah untuk …',
    "Menyembah Allah pemilik Ka'bah",
    ['Bersenang-senang saja', 'Menyembah berhala', 'Bermalas-malasan'],
    'QS. Quraisy: 3.',
    kartu('🕋', "Sembahlah Allah, Rabb Ka'bah."),
  ],
  [
    'Manfaat cahaya bagi manusia adalah …',
    'Membantu penglihatan',
    ['Membantu pendengaran', 'Membuat kenyang', 'Membuat basah'],
    undefined,
    kartu('💡', 'Cahaya membantu kita melihat.'),
  ],
];

const AWAN_PETIR: Item[] = [
  [
    'Ketika melihat awan mendung, wajah Rasulullah ﷺ berubah karena khawatir datangnya …',
    'Azab Allah',
    ['Hari libur', 'Tamu', 'Pasar'],
    "Beliau khawatir seperti kaum 'Ad yang dibinasakan saat melihat awan.",
    kartu('☁️', 'Rasulullah ﷺ khawatir awan itu membawa azab.'),
  ],
  [
    'Setelah hujan turun, perasaan Rasulullah ﷺ menjadi …',
    'Senang dan tenang',
    ['Marah', 'Sedih', 'Takut sekali'],
    undefined,
    kartu('🌦️', 'Saat hujan turun, beliau gembira.'),
  ],
  [
    'Kaum yang dibinasakan setelah melihat awan yang mereka kira hujan adalah kaum …',
    "'Ad",
    ['Quraisy', 'Anshar', 'Muhajirin'],
    undefined,
    kartu('🌪️', "Kaum 'Ad dibinasakan dengan angin."),
  ],
  [
    'Ketika mendengar petir, seorang muslim sebaiknya …',
    'Berdoa dan berzikir kepada Allah',
    ['Tertawa keras', 'Bermain di lapangan', 'Berteduh di bawah pohon tinggi'],
    undefined,
    kartu('⚡', 'Dengar petir: berhenti bicara dan berzikir.'),
  ],
  [
    'Doa saat mendengar petir diawali dengan …',
    'Subhanalladzi',
    ['Bismillah', 'Alhamdulillah', 'Astaghfirullah'],
    "Subḥānalladzī yusabbiḥur ra'du biḥamdihī wal malā'ikatu min khīfatih.",
    kartu('⚡', "Subḥānalladzī yusabbiḥur ra'du biḥamdih"),
  ],
  [
    'Saat hujan deras disertai petir, tempat yang aman adalah …',
    'Di dalam rumah',
    ['Di bawah pohon tinggi', 'Di tengah lapangan', 'Di atas atap'],
    undefined,
    kartu('🏠', 'Berlindung di dalam rumah.'),
  ],
];

/** Kisi-kisi UAS semester 1 Kuttab Awal 2. */
export const MAPEL_KUTTAB_AWAL_2: Mapel[] = [
  {
    id: 'bahasa-indonesia',
    label: 'Bahasa Indonesia',
    emoji: '📖',
    color: 'orange',
    topik: [
      {
        id: 'jenis-kata',
        label: 'Jenis kata (benda, sifat)',
        make: dariBank(JENIS_KATA),
      },
      {
        id: 'unsur-kalimat',
        label: 'Unsur kalimat (S, P, O)',
        make: dariBank(UNSUR_KALIMAT),
      },
      {
        id: 'pola-kalimat',
        label: 'Pola kalimat sederhana (SPO)',
        make: dariBank(POLA_KALIMAT),
      },
      {
        id: 'kata-sambung',
        label: 'Kata sambung',
        make: dariBank(KATA_SAMBUNG),
      },
      { id: 'suku-kata', label: 'Pemenggalan suku kata', lab: 'suku-kata' },
      {
        id: 'asmaul-husna',
        label: 'Asma Allah Al-Qadir dan Al-Hadi',
        make: dariBank(ASMA_ALLAH),
      },
      {
        id: 'susun-kalimat',
        label: 'Melengkapi & menyusun kalimat',
        make: dariGenerator(soalSusunKata),
      },
      {
        id: 'menulis-kalimat',
        label: 'Menulis kalimat dengan benar',
        make: dariBank(MENULIS),
      },
    ],
  },
  {
    id: 'matematika',
    label: 'Matematika',
    emoji: '🧮',
    color: 'blue',
    topik: [
      {
        id: 'hitung-maju',
        label: 'Berhitung maju 1–20',
        make: dariGenerator(soalMaju),
      },
      {
        id: 'hitung-mundur',
        label: 'Berhitung mundur 50–40',
        make: dariGenerator(soalMundur),
      },
      {
        id: 'pasangan-10',
        label: 'Pasangan bilangan 10',
        make: dariGenerator(soalPasangan(10)),
      },
      {
        id: 'pasangan-15',
        label: 'Pasangan bilangan 15',
        make: dariGenerator(soalPasangan(15)),
      },
      {
        id: 'nilai-tempat',
        label: 'Nilai tempat (puluhan & satuan)',
        make: dariGenerator(soalNilaiTempat),
      },
      {
        id: 'soal-cerita',
        label: 'Soal cerita (+ dan −)',
        make: dariGenerator(soalCerita),
      },
      {
        id: 'penjumlahan',
        label: 'Penjumlahan 1–20',
        make: dariGenerator(soalTambah),
      },
      {
        id: 'pengurangan',
        label: 'Pengurangan 1–20',
        make: dariGenerator(soalKurang),
      },
      {
        id: 'angka-huruf',
        label: 'Menulis bilangan dengan huruf',
        make: dariGenerator(soalTerbilang),
      },
      {
        id: 'puluhan-satuan',
        label: 'Puluhan 3 dan satuan 2',
        make: dariGenerator(soalPuluhanSatuan),
      },
    ],
  },
  {
    id: 'ipa',
    label: 'IPA',
    emoji: '🌱',
    color: 'green',
    topik: [
      {
        id: 'syafaq-fajar',
        label: 'Syafaq, fajar, dan waktu salat',
        make: dariBank(SYAFAQ_FAJAR),
      },
      {
        id: 'siang-malam',
        label: 'Matahari, siang, dan malam',
        make: dariBank(SIANG_MALAM),
      },
      {
        id: 'tanah-tanaman',
        label: 'Tanah, biji, dan kebersihan',
        make: dariBank(TANAH_TANAMAN),
      },
      {
        id: 'hujan-air',
        label: 'Proses hujan dan air',
        make: dariBank(HUJAN_AIR),
      },
      {
        id: 'api-matahari',
        label: 'Api, panas, dan cahaya matahari',
        make: dariBank(API_MATAHARI),
      },
    ],
  },
  {
    id: 'ips',
    label: 'IPS',
    emoji: '🌏',
    color: 'pink',
    topik: [
      {
        id: 'salat-tidur',
        label: 'Waktu salat dan adab tidur',
        make: dariBank(SALAT_TIDUR),
      },
      {
        id: 'pekerjaan',
        label: 'Petani, nelayan, dan pekerjaan',
        make: dariBank(PEKERJAAN),
      },
      {
        id: 'air-tanah',
        label: 'Adab terhadap air dan tanaman',
        make: dariBank(AIR_TANAH),
      },
      {
        id: 'api-cahaya',
        label: 'Kisah Nabi Musa, api, dan QS. Quraisy',
        make: dariBank(API_CAHAYA),
      },
      {
        id: 'awan-petir',
        label: 'Awan mendung dan petir',
        make: dariBank(AWAN_PETIR),
      },
    ],
  },
];
