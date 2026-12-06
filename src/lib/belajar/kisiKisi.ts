import type { Soal, Visual } from '~/lib/types/belajar';

import type { Pemeta } from './kisiVisual';
import {
  visAdab,
  visBaku,
  visBangun,
  visBuah,
  visDoa,
  visEyd,
  visHewan,
  visHujan,
  visKisah,
  visKosakata,
  visLahan,
  visParagraf,
  visPeta,
  visSinonim,
  visTumbuhan,
  visWujud,
} from './kisiVisual';
import { buatSoal, pengecohAngka, pickOne, randInt, shuffle } from './labSoal';
import { formatAngka } from './nilaiTempat';

/** Satu soal statis: pertanyaan, jawaban benar, pengecoh, pembahasan. */
type Item = [string, string, string[], string?];

export interface KisiTopik {
  id: string;
  label: string;
  /** Membuat satu set soal acak untuk topik ini. */
  make: (jumlah: number) => Soal[];
}

export interface Mapel {
  id: 'ips' | 'ipa' | 'mtk' | 'bindo';
  label: string;
  emoji: string;
  color: string;
  topik: KisiTopik[];
}

function dariBank(items: Item[], pemeta?: Pemeta) {
  return (jumlah: number) =>
    shuffle(items)
      .slice(0, jumlah)
      .map(([q, a, w, p]) =>
        buatSoal(q, a, w, { pembahasan: p, ...(pemeta?.(q, a, w) ?? {}) })
      );
}

function dariGenerator(gen: () => Soal) {
  return (jumlah: number) => {
    const out: Soal[] = [];
    const seen = new Set<string>();
    let guard = 0;
    while (out.length < jumlah && guard < jumlah * 10) {
      const s = gen();
      if (!seen.has(s.pertanyaan)) {
        seen.add(s.pertanyaan);
        out.push(s);
      }
      guard += 1;
    }
    return out;
  };
}

function rp(n: number): string {
  return `Rp${formatAngka(n)}`;
}

// ================= IPS =================

const KISAH: Item[] = [
  [
    'Nabi yang diperintah Allah membuat kapal besar sebelum banjir datang adalah …',
    'Nabi Nuh',
    ['Nabi Musa', 'Nabi Yunus', 'Nabi Ibrahim'],
    'Nabi Nuh taat membuat kapal walaupun diejek kaumnya. Ibrahnya: tetap taat dan sabar.',
  ],
  [
    'Nabi Ibrahim dibakar oleh Raja Namrud, tetapi api menjadi dingin. Pelajaran (ibrah) dari kisah ini adalah …',
    'Allah selalu menolong hamba yang beriman',
    [
      'Api tidak pernah panas',
      'Kita boleh melawan orang tua',
      'Raja selalu benar',
    ],
    'Allah menolong Nabi Ibrahim karena keimanan dan keberaniannya membela tauhid.',
  ],
  [
    'Nabi Yunus berdoa di dalam perut ikan besar dan Allah menyelamatkannya. Ibrahnya adalah …',
    'Jangan putus asa dan segera bertaubat kepada Allah',
    [
      'Ikan adalah hewan berbahaya',
      'Kita tidak perlu berdoa',
      'Pergi tanpa pamit itu baik',
    ],
    'Nabi Yunus mengakui kesalahannya dan berdoa, lalu Allah menyelamatkannya.',
  ],
  [
    'Mukjizat Nabi Musa ketika dikejar Firaun adalah …',
    'Membelah laut dengan tongkat',
    ['Membuat kapal besar', 'Tidak terbakar api', 'Berbicara dengan semut'],
    'Dengan izin Allah, tongkat Nabi Musa membelah laut sehingga Bani Israil selamat.',
  ],
  [
    'Nabi Yusuf memaafkan saudara-saudaranya yang pernah membuangnya ke sumur. Sikap yang bisa kita contoh adalah …',
    'Pemaaf dan tidak pendendam',
    ['Membalas dendam', 'Suka marah', 'Sombong karena kaya'],
    'Nabi Yusuf tetap memaafkan walaupun pernah disakiti.',
  ],
  [
    'Sejak kecil Nabi Muhammad ﷺ diberi gelar Al-Amin, artinya …',
    'Orang yang dapat dipercaya',
    ['Orang yang kuat', 'Orang yang kaya', 'Orang yang pemberani'],
    'Al-Amin artinya terpercaya karena beliau selalu jujur dan amanah.',
  ],
  [
    'Kisah Nabi Ayyub yang tetap bersyukur walaupun sakit lama mengajarkan kita untuk …',
    'Sabar menghadapi ujian',
    ['Mengeluh setiap hari', 'Menyalahkan orang lain', 'Berhenti beribadah'],
    'Nabi Ayyub sabar dan tetap berdoa sehingga Allah menyembuhkannya.',
  ],
  [
    'Ibrah artinya …',
    'Pelajaran yang dapat diambil dari sebuah kisah',
    [
      'Nama sebuah kitab',
      'Tokoh jahat dalam cerita',
      'Tempat terjadinya kisah',
    ],
    'Ibrah adalah pelajaran atau hikmah dari sebuah kisah.',
  ],
];

const ADAB: Item[] = [
  [
    'Ketika makan, kita sebaiknya menggunakan tangan …',
    'Kanan',
    ['Kiri', 'Kedua tangan', 'Bebas, tangan mana saja'],
    'Rasulullah ﷺ mengajarkan makan dan minum dengan tangan kanan.',
  ],
  [
    'Sebelum makan kita membaca …',
    'Bismillah',
    ['Alhamdulillah', 'Astaghfirullah', 'Subhanallah'],
    'Awali makan dengan basmalah dan akhiri dengan hamdalah.',
  ],
  [
    'Masuk ke kamar mandi atau WC didahulukan kaki …',
    'Kiri',
    ['Kanan', 'Kedua kaki bersamaan', 'Mana saja'],
    'Masuk kamar mandi dengan kaki kiri dan keluar dengan kaki kanan.',
  ],
  [
    'Masuk ke masjid didahulukan kaki …',
    'Kanan',
    ['Kiri', 'Kedua kaki bersamaan', 'Mana saja'],
    'Masuk masjid dengan kaki kanan sambil berdoa, keluar dengan kaki kiri.',
  ],
  [
    'Saat bertamu ke rumah orang lain, yang pertama kita lakukan adalah …',
    'Mengucapkan salam',
    [
      'Langsung masuk rumah',
      'Mengetuk pintu keras-keras',
      'Berteriak memanggil nama',
    ],
    'Ucapkan salam dan minta izin; bila tidak dijawab setelah tiga kali, pulanglah.',
  ],
  [
    'Posisi tidur yang dianjurkan adalah berbaring miring ke …',
    'Kanan',
    ['Kiri', 'Tengkurap', 'Telentang dengan kaki di atas'],
    'Rasulullah ﷺ tidur berbaring di atas sisi kanan.',
  ],
  [
    'Ketika menguap, sebaiknya kita …',
    'Menutup mulut dengan tangan',
    ['Membuka mulut lebar-lebar', 'Berteriak', 'Meregangkan badan ke teman'],
    'Menutup mulut saat menguap termasuk adab yang diajarkan Rasulullah ﷺ.',
  ],
  [
    'Ketika orang tua memanggil, sikap yang benar adalah …',
    'Segera menjawab dan mendatanginya',
    [
      'Pura-pura tidak mendengar',
      'Menjawab dengan kasar',
      'Menyuruh adik datang',
    ],
    'Berbakti kepada orang tua termasuk segera memenuhi panggilannya dengan sopan.',
  ],
  [
    'Setelah bersin kita mengucapkan …',
    'Alhamdulillah',
    ['Bismillah', 'Innalillahi', 'Masya Allah'],
    'Orang yang mendengar menjawab "Yarhamukallah".',
  ],
];

const DOA: Item[] = [
  [
    'Doa istikharah dibaca ketika kita …',
    'Bingung memilih di antara dua pilihan',
    ['Sedang sakit', 'Selesai makan', 'Mendengar orang meninggal'],
    'Istikharah artinya meminta pilihan terbaik kepada Allah.',
  ],
  [
    'Doa istikharah dibaca setelah melaksanakan …',
    'Salat istikharah dua rakaat',
    ['Salat jenazah', 'Salat Idulfitri', 'Puasa Ramadan'],
    'Salat istikharah dua rakaat, lalu berdoa memohon pilihan terbaik.',
  ],
  [
    '"Allahumma inni astakhiruka bi\'ilmika" adalah awal dari doa …',
    'Istikharah',
    ['Menjenguk orang sakit', 'Salat jenazah', 'Sebelum tidur'],
    'Artinya: "Ya Allah, aku memohon pilihan kepada-Mu dengan ilmu-Mu."',
  ],
  [
    'Saat menjenguk teman yang sakit, kita bisa mengucapkan "Laa ba\'sa thahuurun insyaa Allah" yang artinya …',
    'Tidak mengapa, semoga sakitmu membersihkan dosa, insya Allah',
    [
      'Semoga Allah mengampunimu',
      'Segala puji bagi Allah',
      'Aku berlindung kepada Allah',
    ],
    'Ucapan ini diajarkan Rasulullah ﷺ saat menjenguk orang sakit.',
  ],
  [
    'Doa "Allahumma rabban naas, adzhibil ba\'sa, isyfi antasy syaafii" dibaca untuk …',
    'Mendoakan orang yang sakit agar sembuh',
    ['Meminta pilihan terbaik', 'Mendoakan jenazah', 'Bersyukur setelah makan'],
    'Artinya: "Ya Allah, Tuhan manusia, hilangkan penyakit, sembuhkanlah, Engkaulah Yang Maha Menyembuhkan."',
  ],
  [
    'Kalimat yang diucapkan ketika mendengar kabar ada orang meninggal adalah …',
    "Inna lillahi wa inna ilaihi raji'un",
    ['Alhamdulillah', 'Subhanallah', 'Allahu akbar'],
    'Artinya: "Sesungguhnya kami milik Allah dan kepada-Nya kami kembali."',
  ],
  [
    "Doa \"Allahummaghfir lahu warhamhu wa 'aafihi wa'fu 'anhu\" dibaca untuk …",
    'Mendoakan jenazah',
    ['Menjenguk orang sakit', 'Memilih pilihan terbaik', 'Sebelum belajar'],
    'Artinya: "Ya Allah, ampunilah dia, rahmatilah dia, selamatkan dan maafkanlah dia."',
  ],
  [
    'Dalam salat jenazah, doa untuk mayit dibaca setelah takbir ke …',
    'Tiga',
    ['Satu', 'Dua', 'Empat'],
    'Takbir 1: Al-Fatihah, takbir 2: salawat, takbir 3: doa untuk jenazah, takbir 4: doa lalu salam.',
  ],
];

const PETA: Item[] = [
  [
    'Peta adalah …',
    'Gambaran permukaan bumi pada bidang datar yang diperkecil dengan skala',
    [
      'Tiruan bumi yang berbentuk bulat',
      'Foto bumi dari luar angkasa',
      'Buku kumpulan cerita',
    ],
    'Peta digambar di bidang datar dan diperkecil memakai skala.',
  ],
  [
    'Tiruan bumi yang berbentuk bulat disebut …',
    'Globe',
    ['Atlas', 'Denah', 'Kompas'],
    'Globe adalah model bumi berbentuk bola.',
  ],
  [
    'Kumpulan beberapa peta yang dibukukan disebut …',
    'Atlas',
    ['Globe', 'Legenda', 'Skala'],
    'Atlas berisi banyak peta dalam satu buku.',
  ],
  [
    'Pada peta, warna biru menunjukkan …',
    'Perairan (laut, danau, sungai)',
    ['Pegunungan', 'Dataran rendah', 'Gurun pasir'],
    'Biru = perairan, hijau = dataran rendah, cokelat = pegunungan.',
  ],
  [
    'Keterangan simbol-simbol pada peta disebut …',
    'Legenda',
    ['Skala', 'Judul', 'Mata angin'],
    'Legenda menjelaskan arti simbol dan warna pada peta.',
  ],
  [
    'Komponen peta yang menunjukkan perbandingan jarak di peta dengan jarak sebenarnya adalah …',
    'Skala',
    ['Legenda', 'Inset', 'Judul'],
    'Contoh skala 1 : 100.000 artinya 1 cm di peta = 1 km sebenarnya.',
  ],
  [
    'Mata angin pada peta berguna untuk menunjukkan …',
    'Arah',
    ['Jarak', 'Ketinggian', 'Nama tempat'],
    'Mata angin menunjukkan utara, selatan, timur, dan barat.',
  ],
  [
    'Salah satu fungsi peta adalah …',
    'Menunjukkan letak suatu tempat',
    ['Mengukur suhu udara', 'Menghitung jumlah penduduk', 'Meramal cuaca'],
    'Peta membantu kita mencari lokasi dan arah.',
  ],
  [
    'Arah yang berlawanan dengan utara adalah …',
    'Selatan',
    ['Timur', 'Barat', 'Timur laut'],
    'Utara berlawanan dengan selatan, timur berlawanan dengan barat.',
  ],
];

// ================= IPA =================

const TUMBUHAN: Item[] = [
  [
    'Bagian tumbuhan yang berfungsi menyerap air dan zat hara dari tanah adalah …',
    'Akar',
    ['Daun', 'Bunga', 'Batang'],
    'Akar menyerap air serta mineral dan menguatkan berdirinya tumbuhan.',
  ],
  [
    'Bagian tumbuhan tempat terjadinya fotosintesis (membuat makanan) adalah …',
    'Daun',
    ['Akar', 'Batang', 'Buah'],
    'Daun memiliki zat hijau daun (klorofil) untuk fotosintesis.',
  ],
  [
    'Fungsi batang adalah …',
    'Mengangkut air dari akar ke daun',
    ['Membuat makanan', 'Menyerap air dari tanah', 'Tempat berkembang biak'],
    'Batang menyalurkan air dan makanan serta menopang tumbuhan.',
  ],
  [
    'Zat hijau daun disebut …',
    'Klorofil',
    ['Oksigen', 'Karbon dioksida', 'Glukosa'],
    'Klorofil menangkap cahaya matahari untuk fotosintesis.',
  ],
  [
    'Wortel dan singkong menyimpan cadangan makanan di …',
    'Akar',
    ['Daun', 'Batang', 'Bunga'],
    'Wortel dan singkong adalah akar yang menyimpan makanan.',
  ],
  [
    'Tebu menyimpan cadangan makanan di …',
    'Batang',
    ['Akar', 'Daun', 'Biji'],
    'Batang tebu menyimpan gula.',
  ],
  [
    'Untuk fotosintesis, tumbuhan membutuhkan cahaya matahari, air, dan …',
    'Karbon dioksida',
    ['Oksigen', 'Nitrogen', 'Garam'],
    'Hasil fotosintesis adalah makanan (glukosa) dan oksigen.',
  ],
  [
    'Bagian tumbuhan yang berfungsi sebagai alat perkembangbiakan adalah …',
    'Bunga',
    ['Akar', 'Batang', 'Daun'],
    'Bunga menghasilkan biji untuk berkembang biak.',
  ],
];

const HUJAN: Item[] = [
  [
    'Penguapan air laut karena panas matahari disebut …',
    'Evaporasi',
    ['Kondensasi', 'Presipitasi', 'Infiltrasi'],
    'Evaporasi = air berubah menjadi uap karena panas.',
  ],
  [
    'Uap air yang mendingin dan berubah menjadi awan disebut …',
    'Kondensasi',
    ['Evaporasi', 'Transpirasi', 'Presipitasi'],
    'Kondensasi = pengembunan uap air menjadi titik-titik air di awan.',
  ],
  [
    'Turunnya air dari awan ke bumi disebut …',
    'Presipitasi',
    ['Evaporasi', 'Kondensasi', 'Transpirasi'],
    'Presipitasi bisa berupa hujan, salju, atau es.',
  ],
  [
    'Penguapan air dari tumbuhan disebut …',
    'Transpirasi',
    ['Evaporasi', 'Kondensasi', 'Presipitasi'],
    'Tumbuhan melepas uap air lewat daun.',
  ],
  [
    'Urutan proses hujan yang benar adalah …',
    'Penguapan → pengembunan → hujan',
    [
      'Hujan → penguapan → pengembunan',
      'Pengembunan → hujan → penguapan',
      'Penguapan → hujan → pengembunan',
    ],
    'Air menguap, mengembun menjadi awan, lalu turun sebagai hujan.',
  ],
  [
    'Sumber panas utama dalam proses terjadinya hujan adalah …',
    'Matahari',
    ['Bulan', 'Angin', 'Gunung berapi'],
    'Panas matahari menguapkan air di laut, sungai, dan danau.',
  ],
  [
    'Air hujan yang meresap ke dalam tanah disebut …',
    'Infiltrasi',
    ['Evaporasi', 'Kondensasi', 'Transpirasi'],
    'Infiltrasi menambah persediaan air tanah.',
  ],
];

const WUJUD: Item[] = [
  [
    'Es batu yang berubah menjadi air disebut …',
    'Mencair',
    ['Membeku', 'Menguap', 'Menyublim'],
    'Padat → cair = mencair (menerima panas).',
  ],
  [
    'Air yang dimasukkan ke freezer berubah menjadi es. Peristiwa ini disebut …',
    'Membeku',
    ['Mencair', 'Mengembun', 'Menguap'],
    'Cair → padat = membeku (melepas panas).',
  ],
  [
    'Air yang direbus lama-lama habis karena …',
    'Menguap',
    ['Membeku', 'Mengembun', 'Mencair'],
    'Cair → gas = menguap.',
  ],
  [
    'Titik-titik air di luar gelas berisi es adalah contoh …',
    'Mengembun',
    ['Menguap', 'Mencair', 'Menyublim'],
    'Gas → cair = mengembun.',
  ],
  [
    'Kapur barus yang lama-lama habis di lemari adalah contoh …',
    'Menyublim',
    ['Mencair', 'Membeku', 'Mengembun'],
    'Padat → gas = menyublim.',
  ],
  [
    'Lilin yang dinyalakan meleleh. Lilin mengalami perubahan dari …',
    'Padat menjadi cair',
    ['Cair menjadi padat', 'Gas menjadi cair', 'Cair menjadi gas'],
    'Lilin padat terkena panas lalu mencair.',
  ],
  [
    'Perubahan wujud gas menjadi padat disebut …',
    'Mengkristal (deposisi)',
    ['Menyublim', 'Mengembun', 'Membeku'],
    'Contohnya terbentuknya salju dari uap air di udara yang sangat dingin.',
  ],
];

const BUAH: Item[] = [
  [
    'Buah jeruk banyak mengandung vitamin …',
    'C',
    ['A', 'D', 'K'],
    'Vitamin C menjaga daya tahan tubuh dan mencegah sariawan.',
  ],
  [
    'Pisang baik untuk tubuh karena banyak mengandung …',
    'Kalium dan sumber energi',
    ['Garam', 'Lemak jenuh', 'Kafein'],
    'Pisang memberi energi dan kalium yang baik untuk otot.',
  ],
  [
    'Makan buah-buahan yang berserat membantu …',
    'Melancarkan pencernaan',
    [
      'Membuat gigi berlubang',
      'Menambah berat badan secara cepat',
      'Membuat mengantuk',
    ],
    'Serat membantu pencernaan agar lancar.',
  ],
  [
    'Kekurangan vitamin C dapat menyebabkan …',
    'Sariawan',
    ['Rabun senja', 'Rakitis', 'Gondok'],
    'Penuhi vitamin C dengan buah seperti jeruk, jambu, dan stroberi.',
  ],
  [
    'Buah yang banyak mengandung air dan cocok dimakan saat cuaca panas adalah …',
    'Semangka',
    ['Durian', 'Kurma kering', 'Kelapa tua'],
    'Semangka mengandung banyak air sehingga menyegarkan.',
  ],
  [
    'Sebelum dimakan, buah sebaiknya …',
    'Dicuci dengan air bersih',
    ['Dibiarkan kotor', 'Direndam di sabun', 'Dijemur di bawah matahari'],
    'Mencuci buah menghilangkan kotoran dan kuman.',
  ],
  [
    'Pepaya baik dimakan karena membantu …',
    'Melancarkan buang air besar',
    [
      'Menyebabkan sakit perut',
      'Membuat gigi kuning',
      'Menurunkan penglihatan',
    ],
    'Pepaya kaya serat dan enzim pencernaan.',
  ],
];

const LAHAN: Item[] = [
  [
    'Lahan yang digenangi air dan ditanami padi disebut …',
    'Sawah',
    ['Ladang', 'Kebun', 'Hutan'],
    'Sawah diairi (irigasi) dan biasanya ditanami padi.',
  ],
  [
    'Lahan kering yang ditanami padi gogo atau jagung dan sering berpindah-pindah disebut …',
    'Ladang',
    ['Sawah', 'Kebun', 'Tambak'],
    'Ladang adalah lahan kering, tidak digenangi air.',
  ],
  [
    'Lahan yang ditanami tanaman buah atau sayur, sering berada di dekat rumah, disebut …',
    'Kebun',
    ['Sawah', 'Hutan', 'Ladang'],
    'Kebun berisi tanaman seperti buah, sayur, atau tanaman hias.',
  ],
  [
    'Lahan luas yang ditumbuhi pepohonan secara alami disebut …',
    'Hutan',
    ['Kebun', 'Sawah', 'Ladang'],
    'Hutan menjadi tempat tinggal hewan dan menyimpan air.',
  ],
  [
    'Perbedaan utama sawah dan ladang adalah …',
    'Sawah tergenang air, ladang lahan kering',
    [
      'Sawah ditanami pohon besar',
      'Ladang selalu berada di kota',
      'Sawah tidak ditanami apa pun',
    ],
    'Sawah diairi, ladang mengandalkan air hujan.',
  ],
  [
    'Fungsi hutan bagi lingkungan adalah …',
    'Menyimpan air dan mencegah banjir',
    ['Menyebabkan longsor', 'Membuat udara kotor', 'Menghabiskan air tanah'],
    'Akar pohon menahan air dan tanah.',
  ],
  [
    'Sistem pengairan untuk sawah disebut …',
    'Irigasi',
    ['Reboisasi', 'Erosi', 'Evaporasi'],
    'Irigasi mengalirkan air ke sawah.',
  ],
];

const HEWAN: Item[] = [
  [
    'Hewan pemakan tumbuhan disebut …',
    'Herbivora',
    ['Karnivora', 'Omnivora', 'Insektivora'],
    'Contoh: sapi, kambing, kelinci, rusa.',
  ],
  [
    'Hewan pemakan daging disebut …',
    'Karnivora',
    ['Herbivora', 'Omnivora', 'Detritivora'],
    'Contoh: harimau, singa, elang, buaya.',
  ],
  [
    'Hewan pemakan tumbuhan dan daging disebut …',
    'Omnivora',
    ['Herbivora', 'Karnivora', 'Produsen'],
    'Contoh: ayam, beruang, tikus.',
  ],
  [
    'Sapi, kambing, dan kelinci termasuk hewan …',
    'Herbivora',
    ['Karnivora', 'Omnivora', 'Insektivora'],
    'Mereka memakan rumput dan daun.',
  ],
  [
    'Contoh hewan karnivora adalah …',
    'Harimau',
    ['Sapi', 'Kelinci', 'Kuda'],
    'Harimau memakan daging hewan lain.',
  ],
  [
    'Ayam memakan biji-bijian dan cacing, sehingga termasuk …',
    'Omnivora',
    ['Herbivora', 'Karnivora', 'Produsen'],
    'Ayam memakan tumbuhan dan hewan kecil.',
  ],
  [
    'Makanan utama rusa adalah …',
    'Rumput dan dedaunan',
    ['Daging', 'Ikan', 'Serangga'],
    'Rusa adalah herbivora.',
  ],
  [
    'Hewan pemakan serangga disebut …',
    'Insektivora',
    ['Herbivora', 'Karnivora', 'Omnivora'],
    'Contoh: cicak dan katak.',
  ],
];

// ================= MATEMATIKA =================

function soalOperasi(): Soal {
  const op = randInt(0, 3);
  let a: number;
  let b: number;
  let hasil: number;
  let teks: string;
  let visual: Visual;
  if (op === 0) {
    a = randInt(120, 4999);
    b = randInt(120, 4999);
    hasil = a + b;
    teks = `${formatAngka(a)} + ${formatAngka(b)}`;
    visual = { type: 'bersusun', a, b, op: '+' };
  } else if (op === 1) {
    a = randInt(1000, 9999);
    b = randInt(100, a - 1);
    hasil = a - b;
    teks = `${formatAngka(a)} − ${formatAngka(b)}`;
    visual = { type: 'bersusun', a, b, op: '-' };
  } else if (op === 2) {
    a = randInt(12, 99);
    b = randInt(3, 12);
    hasil = a * b;
    teks = `${a} × ${b}`;
    visual = { type: 'kali', a, b };
  } else {
    b = randInt(3, 12);
    hasil = randInt(12, 99);
    a = b * hasil;
    teks = `${formatAngka(a)} : ${b}`;
    visual = { type: 'bagi', a, b };
  }
  return buatSoal(
    `Hasil dari ${teks} adalah …`,
    formatAngka(hasil),
    pengecohAngka(hasil, [-10, 10, -1, 1, 100, -100, 2]).map(formatAngka),
    { pembahasan: `${teks} = ${formatAngka(hasil)}.`, visual }
  );
}

function soalUang(): Soal {
  const tipe = randInt(0, 2);
  if (tipe === 0) {
    const harga = randInt(3, 18) * 500;
    const bayar = [5000, 10_000, 20_000].find((b) => b > harga) ?? 20_000;
    const kembali = bayar - harga;
    return buatSoal(
      `Ani membeli buku seharga ${rp(harga)}. Ia membayar dengan uang ${rp(bayar)}. Uang kembaliannya adalah …`,
      rp(kembali),
      pengecohAngka(kembali, [-500, 500, 1000, -1000]).map(rp),
      {
        pembahasan: `${rp(bayar)} − ${rp(harga)} = ${rp(kembali)}.`,
        visual: { type: 'kembalian', harga, bayar },
      }
    );
  }
  if (tipe === 1) {
    const besar = pickOne([1000, 2000, 5000, 10_000, 20_000, 50_000]);
    const kecil = pickOne([500, 1000, 2000].filter((k) => k < besar));
    const jml = besar / kecil;
    return buatSoal(
      `Uang ${rp(besar)} sama dengan berapa keping/lembar uang ${rp(kecil)}?`,
      `${jml}`,
      pengecohAngka(jml, [-1, 1, 2, -2, jml]).map(String),
      {
        pembahasan: `${rp(besar)} : ${rp(kecil)} = ${jml}.`,
        visual: { type: 'tukar', besar, kecil },
      }
    );
  }
  const a = randInt(1, 4);
  const b = randInt(1, 5);
  const c = randInt(1, 6);
  const total = a * 5000 + b * 2000 + c * 500;
  return buatSoal(
    `Budi punya ${a} lembar ${rp(5000)}, ${b} lembar ${rp(2000)}, dan ${c} keping ${rp(500)}. Jumlah uang Budi adalah …`,
    rp(total),
    pengecohAngka(total, [-500, 500, 1000, -2000, 2000]).map(rp),
    {
      pembahasan: `${rp(a * 5000)} + ${rp(b * 2000)} + ${rp(c * 500)} = ${rp(total)}.`,
      visual: {
        type: 'uang',
        items: [
          { nilai: 5000, jumlah: a },
          { nilai: 2000, jumlah: b },
          { nilai: 500, jumlah: c },
        ],
      },
    }
  );
}

export function fpb(a: number, b: number): number {
  return b === 0 ? a : fpb(b, a % b);
}

function soalKpkFpb(): Soal {
  const pasangan = [
    [4, 6],
    [6, 8],
    [8, 12],
    [9, 12],
    [10, 15],
    [12, 18],
    [6, 9],
    [12, 16],
    [15, 20],
    [18, 24],
    [16, 24],
    [20, 30],
    [14, 21],
    [8, 10],
  ];
  const [a, b] = pickOne(pasangan);
  const f = fpb(a, b);
  const k = (a * b) / f;
  if (randInt(0, 1) === 0) {
    return buatSoal(
      `KPK dari ${a} dan ${b} adalah …`,
      String(k),
      [String(f), String(a * b), String(k + a), String(k * 2)],
      {
        petunjuk:
          'Tulis kelipatan kedua bilangan, cari yang sama paling kecil.',
        pembahasan: `Kelipatan persekutuan terkecil dari ${a} dan ${b} adalah ${k}.`,
        visual: { type: 'kelipatan', a, b },
        video: 'kpk',
      }
    );
  }
  return buatSoal(
    `FPB dari ${a} dan ${b} adalah …`,
    String(f),
    [String(k), String(f * 2), String(f + 1), String(Math.max(1, f - 1))],
    {
      petunjuk: 'Tulis faktor kedua bilangan, cari yang sama paling besar.',
      pembahasan: `Faktor persekutuan terbesar dari ${a} dan ${b} adalah ${f}.`,
      visual: { type: 'faktor', a, b },
      video: 'fpb',
    }
  );
}

const TANGGA_PANJANG = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
const TANGGA_BERAT = ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'];

function soalTangga(): Soal {
  const tangga = randInt(0, 1) === 0 ? TANGGA_PANJANG : TANGGA_BERAT;
  const i = randInt(0, 3);
  const turun = randInt(1, Math.min(3, tangga.length - 1 - i));
  const j = i + turun;
  const n = randInt(2, 15);
  const hasil = n * 10 ** turun;
  return buatSoal(
    `${n} ${tangga[i]} = … ${tangga[j]}`,
    formatAngka(hasil),
    [hasil * 10, hasil / 10, n * 10 ** (turun + 2), n + turun]
      .filter((v) => Number.isInteger(v))
      .map(formatAngka),
    {
      pembahasan: `Turun ${turun} tangga dari ${tangga[i]} ke ${tangga[j]}, jadi dikali ${formatAngka(10 ** turun)}: ${n} × ${formatAngka(10 ** turun)} = ${formatAngka(hasil)}.`,
      visual: { type: 'tangga', tangga, dari: i, ke: j, n },
      video: 'tangga-satuan',
    }
  );
}

interface Ukur {
  luas: boolean;
  nama: string;
  ukuran: string;
  fmt: (v: number) => string;
}

function ukurOf(luas: boolean): Ukur {
  const satuan = luas ? 'cm²' : 'cm';
  return {
    luas,
    nama: luas ? 'Luas' : 'Keliling',
    ukuran: luas ? 'Luasnya' : 'Kelilingnya',
    fmt: (v) => `${v} ${satuan}`,
  };
}

function soalPersegi(u: Ukur): Soal {
  const s = randInt(3, 20);
  const ans = u.luas ? s * s : 4 * s;
  const rumus = u.luas ? `s × s = ${s} × ${s}` : `4 × s = 4 × ${s}`;
  return buatSoal(
    `Sebuah persegi memiliki sisi ${s} cm. ${u.ukuran} adalah …`,
    u.fmt(ans),
    [u.luas ? 4 * s : s * s, 2 * s, ans + s].map(u.fmt),
    {
      video: 'luas-keliling',
      pembahasan: `${u.nama} persegi = ${rumus} = ${u.fmt(ans)}.`,
      visual: {
        type: 'persegi',
        p: s,
        l: s,
        mode: u.luas ? 'luas' : 'keliling',
      },
    }
  );
}

function soalPersegiPanjang(u: Ukur): Soal {
  const p = randInt(6, 20);
  const l = randInt(2, p - 1);
  const ans = u.luas ? p * l : 2 * (p + l);
  const rumus = u.luas
    ? `p × l = ${p} × ${l}`
    : `2 × (p + l) = 2 × (${p} + ${l})`;
  return buatSoal(
    `Persegi panjang memiliki panjang ${p} cm dan lebar ${l} cm. ${u.ukuran} adalah …`,
    u.fmt(ans),
    [u.luas ? 2 * (p + l) : p * l, p + l, ans + 2].map(u.fmt),
    {
      video: 'luas-keliling',
      pembahasan: `${u.nama} = ${rumus} = ${u.fmt(ans)}.`,
      visual: { type: 'persegi', p, l, mode: u.luas ? 'luas' : 'keliling' },
    }
  );
}

function soalLuasKeliling(): Soal {
  const u = ukurOf(randInt(0, 1) === 0);
  return randInt(0, 1) === 0 ? soalPersegi(u) : soalPersegiPanjang(u);
}

function soalPangkat(): Soal {
  const n = randInt(2, 25);
  const extra = {
    visual: { type: 'kuadrat', n } as Visual,
    video: 'pangkat-2' as const,
  };
  if (randInt(0, 1) === 0) {
    return buatSoal(
      `Hasil dari ${n}² adalah …`,
      String(n * n),
      [String(n * 2), String(n * n + n), String((n + 1) * (n + 1))],
      { ...extra, pembahasan: `${n}² = ${n} × ${n} = ${n * n}.` }
    );
  }
  return buatSoal(
    `Bilangan berapa yang jika dikuadratkan hasilnya ${n * n}?`,
    String(n),
    [String(n + 1), String(n - 1), String(n * 2)],
    {
      ...extra,
      pembahasan: `${n} × ${n} = ${n * n}, jadi √${n * n} = ${n}.`,
    }
  );
}

const PERSEGI_PANJANG = 'Persegi panjang';

const BANGUN: Item[] = [
  [
    'Bangun datar yang memiliki 4 sisi sama panjang dan 4 sudut siku-siku adalah …',
    'Persegi',
    [PERSEGI_PANJANG, 'Jajar genjang', 'Trapesium'],
    'Persegi: 4 sisi sama panjang, 4 sudut 90°.',
  ],
  [
    'Bangun datar yang memiliki 3 sisi dan 3 sudut adalah …',
    'Segitiga',
    ['Persegi', 'Lingkaran', 'Trapesium'],
    'Jumlah sudut segitiga adalah 180°.',
  ],
  [
    'Bangun datar yang tidak memiliki sudut adalah …',
    'Lingkaran',
    ['Segitiga', 'Persegi', 'Belah ketupat'],
    'Lingkaran hanya memiliki satu sisi lengkung.',
  ],
  [
    'Bangun datar yang sisi-sisi berhadapannya sama panjang dan sejajar, serta memiliki 4 sudut siku-siku adalah …',
    PERSEGI_PANJANG,
    ['Trapesium', 'Layang-layang', 'Segitiga'],
    'Persegi panjang: sisi berhadapan sama panjang, sudut 90°.',
  ],
  [
    'Bangun datar yang hanya memiliki sepasang sisi sejajar adalah …',
    'Trapesium',
    ['Persegi', 'Jajar genjang', PERSEGI_PANJANG],
    'Trapesium punya tepat sepasang sisi sejajar.',
  ],
  [
    'Jumlah sisi pada segi enam adalah …',
    '6',
    ['5', '7', '8'],
    'Segi enam (heksagon) memiliki 6 sisi.',
  ],
  [
    'Bangun datar berbentuk seperti layang-layang mainan disebut …',
    'Layang-layang',
    ['Belah ketupat', 'Trapesium', 'Segitiga'],
    'Layang-layang punya dua pasang sisi berdekatan yang sama panjang.',
  ],
  [
    'Jajar genjang memiliki … pasang sisi sejajar.',
    '2',
    ['1', '3', '4'],
    'Kedua pasang sisi berhadapan pada jajar genjang sejajar.',
  ],
];

// ================= BAHASA INDONESIA =================

const BAKU: Item[] = [
  [
    'Penulisan kata baku yang benar adalah …',
    'apotek',
    ['apotik', 'apothek', 'apoteek'],
    'Bentuk baku: apotek.',
  ],
  [
    'Kata baku dari "nasehat" adalah …',
    'nasihat',
    ['nasehat', 'nashat', 'naseat'],
    'Bentuk baku: nasihat.',
  ],
  [
    'Kata baku dari "jaman" adalah …',
    'zaman',
    ['jaman', 'zamaan', 'djaman'],
    'Bentuk baku: zaman.',
  ],
  [
    'Kata baku dari "resiko" adalah …',
    'risiko',
    ['resiko', 'resico', 'risico'],
    'Bentuk baku: risiko.',
  ],
  [
    'Kata baku dari "ijin" adalah …',
    'izin',
    ['ijin', 'idzin', 'ijjin'],
    'Bentuk baku: izin.',
  ],
  [
    'Kata baku dari "praktek" adalah …',
    'praktik',
    ['praktek', 'prakteek', 'praktyk'],
    'Bentuk baku: praktik.',
  ],
  [
    'Kata yang TIDAK baku adalah …',
    'telor',
    ['telur', 'jadwal', 'sistem'],
    'Bentuk baku: telur.',
  ],
  [
    'Kalimat yang menggunakan kata baku adalah …',
    'Ayah membeli obat di apotek.',
    [
      'Ayah beli obat di apotik.',
      'Ayah membeli obat di apotik.',
      'Ayah beliin obat di apotek.',
    ],
    'Gunakan "membeli" dan "apotek".',
  ],
  [
    'Kata baku dari "aktifitas" adalah …',
    'aktivitas',
    ['aktifitas', 'aktipitas', 'aktivitaz'],
    'Bentuk baku: aktivitas.',
  ],
];

const EYD: Item[] = [
  [
    'Penulisan kalimat yang benar adalah …',
    'Ibu pergi ke pasar.',
    ['ibu pergi ke pasar.', 'Ibu pergi kepasar.', 'Ibu Pergi Ke Pasar'],
    'Awal kalimat huruf kapital, "ke" kata depan dipisah, akhiri dengan titik.',
  ],
  [
    'Penulisan "di" yang benar sebagai kata depan adalah …',
    'Buku itu ada di meja.',
    ['Buku itu ada dimeja.', 'Buku itu ada di-meja.', 'Buku itu adadi meja.'],
    '"di" yang menunjukkan tempat ditulis terpisah.',
  ],
  [
    'Penulisan "di" yang benar sebagai awalan adalah …',
    'Kue itu dimakan adik.',
    [
      'Kue itu di makan adik.',
      'Kue itu di-makan adik.',
      'Kue itu dimakan Adik.',
    ],
    '"di" pada kata kerja ditulis serangkai.',
  ],
  [
    'Kalimat tanya diakhiri dengan tanda …',
    'Tanda tanya (?)',
    ['Titik (.)', 'Koma (,)', 'Seru (!)'],
    'Contoh: Kapan kamu berangkat?',
  ],
  [
    'Penulisan nama hari yang benar adalah …',
    'Kami libur pada hari Ahad.',
    [
      'Kami libur pada hari ahad.',
      'kami libur pada hari Ahad.',
      'Kami libur pada Hari ahad.',
    ],
    'Nama hari diawali huruf kapital.',
  ],
  [
    'Huruf kapital digunakan pada …',
    'Huruf pertama nama orang',
    [
      'Semua huruf dalam kalimat',
      'Huruf terakhir kalimat',
      'Setiap kata kerja',
    ],
    'Contoh: Ahmad, Fatimah.',
  ],
  [
    'Tanda baca yang tepat untuk kalimat perintah "Tutup pintunya…" adalah …',
    'Tanda seru (!)',
    ['Tanda tanya (?)', 'Koma (,)', 'Titik dua (:)'],
    'Kalimat perintah diakhiri tanda seru.',
  ],
  [
    'Penulisan yang benar adalah …',
    'Aku membeli apel, jeruk, dan pisang.',
    [
      'Aku membeli apel jeruk dan pisang.',
      'Aku membeli apel, jeruk, dan, pisang.',
      'aku membeli apel, jeruk, dan pisang',
    ],
    'Koma dipakai di antara unsur perincian.',
  ],
];

const PARAGRAF: Item[] = [
  [
    'Kalimat yang berisi ide pokok dalam paragraf disebut …',
    'Kalimat utama',
    ['Kalimat penjelas', 'Kalimat tanya', 'Kalimat seru'],
    'Kalimat utama memuat gagasan pokok paragraf.',
  ],
  [
    'Kalimat yang menjelaskan kalimat utama disebut …',
    'Kalimat penjelas',
    ['Kalimat utama', 'Judul', 'Kesimpulan'],
    'Kalimat penjelas mendukung ide pokok.',
  ],
  [
    'Paragraf yang kalimat utamanya di awal paragraf disebut paragraf …',
    'Deduktif',
    ['Induktif', 'Campuran', 'Naratif'],
    'Deduktif: umum → khusus.',
  ],
  [
    'Paragraf yang kalimat utamanya di akhir paragraf disebut paragraf …',
    'Induktif',
    ['Deduktif', 'Campuran', 'Deskriptif'],
    'Induktif: khusus → umum.',
  ],
  [
    'Paragraf adalah …',
    'Kumpulan kalimat yang membahas satu ide pokok',
    ['Satu kata yang penting', 'Judul sebuah cerita', 'Kumpulan huruf'],
    'Satu paragraf membahas satu gagasan pokok.',
  ],
  [
    '"Kebersihan sekolah harus dijaga. Siswa piket setiap hari. Sampah dibuang ke tempatnya." Ide pokok paragraf tersebut adalah …',
    'Menjaga kebersihan sekolah',
    ['Jadwal piket', 'Tempat sampah', 'Siswa rajin belajar'],
    'Kalimat utama ada di awal: kebersihan sekolah harus dijaga.',
  ],
  [
    'Penulisan awal paragraf biasanya …',
    'Menjorok ke dalam',
    [
      'Ditulis dengan huruf kapital semua',
      'Diberi tanda tanya',
      'Ditulis di tengah halaman',
    ],
    'Baris pertama paragraf ditulis menjorok.',
  ],
];

const SINONIM: Item[] = [
  [
    'Sinonim kata "pandai" adalah …',
    'pintar',
    ['bodoh', 'malas', 'lambat'],
    'Sinonim = persamaan kata.',
  ],
  [
    'Sinonim kata "gembira" adalah …',
    'senang',
    ['sedih', 'marah', 'takut'],
    'Gembira = senang.',
  ],
  [
    'Antonim kata "besar" adalah …',
    'kecil',
    ['luas', 'tinggi', 'gemuk'],
    'Antonim = lawan kata.',
  ],
  [
    'Antonim kata "rajin" adalah …',
    'malas',
    ['tekun', 'giat', 'cekatan'],
    'Rajin >< malas.',
  ],
  [
    'Sinonim kata "indah" adalah …',
    'cantik',
    ['jelek', 'kotor', 'rusak'],
    'Indah = cantik/elok.',
  ],
  [
    'Antonim kata "siang" adalah …',
    'malam',
    ['pagi', 'sore', 'terang'],
    'Siang >< malam.',
  ],
  [
    'Sinonim kata "melihat" adalah …',
    'memandang',
    ['mendengar', 'mencium', 'meraba'],
    'Melihat = memandang.',
  ],
  [
    'Antonim kata "jujur" adalah …',
    'bohong',
    ['benar', 'amanah', 'setia'],
    'Jujur >< bohong/dusta.',
  ],
  [
    'Persamaan kata disebut …',
    'Sinonim',
    ['Antonim', 'Homonim', 'Akronim'],
    'Lawan kata disebut antonim.',
  ],
];

const KOSAKATA: Item[] = [
  [
    'Arti kata "teliti" adalah …',
    'Cermat dan hati-hati',
    ['Tergesa-gesa', 'Malas bekerja', 'Mudah marah'],
    'Orang teliti mengerjakan sesuatu dengan cermat.',
  ],
  [
    'Arti kata "gotong royong" adalah …',
    'Bekerja bersama-sama',
    ['Bekerja sendirian', 'Bermain bersama', 'Beristirahat'],
    'Contoh: kerja bakti membersihkan kampung.',
  ],
  [
    'Arti kata "lelah" adalah …',
    'Capek',
    ['Senang', 'Kenyang', 'Lapar'],
    'Lelah = capek.',
  ],
  [
    'Arti kata "dermawan" adalah …',
    'Suka memberi kepada orang lain',
    ['Suka meminta', 'Pelit', 'Suka marah'],
    'Dermawan senang bersedekah.',
  ],
  [
    'Arti kata "santun" adalah …',
    'Sopan dan halus tutur katanya',
    ['Kasar', 'Pemalas', 'Penakut'],
    'Santun = sopan.',
  ],
  [
    'Arti kata "bersyukur" adalah …',
    'Berterima kasih kepada Allah',
    ['Mengeluh', 'Menyesal', 'Bersedih'],
    'Ucapan syukur: Alhamdulillah.',
  ],
  [
    'Arti kata "tekun" adalah …',
    'Rajin dan sungguh-sungguh',
    ['Mudah menyerah', 'Suka bermain', 'Cepat bosan'],
    'Orang tekun tidak mudah menyerah.',
  ],
  [
    'Arti kata "musyawarah" adalah …',
    'Berunding untuk mencapai kesepakatan',
    ['Bertengkar', 'Berlomba', 'Bernyanyi bersama'],
    'Musyawarah mencari keputusan bersama.',
  ],
];

export const MAPEL: Mapel[] = [
  {
    id: 'ips',
    label: 'IPS',
    emoji: '🌏',
    color: 'pink',
    topik: [
      {
        id: 'kisah',
        label: 'Kisah dan ibrah',
        make: dariBank(KISAH, visKisah),
      },
      {
        id: 'adab',
        label: 'Adab keseharian dan ibadah',
        make: dariBank(ADAB, visAdab),
      },
      {
        id: 'doa',
        label: 'Doa istikharah, sakit, jenazah',
        make: dariBank(DOA, visDoa),
      },
      {
        id: 'peta',
        label: 'Pengertian dan fungsi peta',
        make: dariBank(PETA, visPeta),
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
        id: 'tumbuhan',
        label: 'Bagian & fungsi tumbuhan',
        make: dariBank(TUMBUHAN, visTumbuhan),
      },
      { id: 'hujan', label: 'Proses hujan', make: dariBank(HUJAN, visHujan) },
      {
        id: 'wujud',
        label: 'Perubahan wujud benda',
        make: dariBank(WUJUD, visWujud),
      },
      {
        id: 'buah',
        label: 'Manfaat buah-buahan',
        make: dariBank(BUAH, visBuah),
      },
      {
        id: 'lahan',
        label: 'Kebun, sawah, ladang, hutan',
        make: dariBank(LAHAN, visLahan),
      },
      {
        id: 'hewan',
        label: 'Jenis hewan & makanannya',
        make: dariBank(HEWAN, visHewan),
      },
    ],
  },
  {
    id: 'mtk',
    label: 'Matematika',
    emoji: '🧮',
    color: 'blue',
    topik: [
      {
        id: 'operasi',
        label: 'Operasi hitung bilangan',
        make: dariGenerator(soalOperasi),
      },
      { id: 'uang', label: 'Uang', make: dariGenerator(soalUang) },
      { id: 'kpk-fpb', label: 'KPK dan FPB', make: dariGenerator(soalKpkFpb) },
      {
        id: 'tangga',
        label: 'Tangga ukuran panjang & berat',
        make: dariGenerator(soalTangga),
      },
      {
        id: 'luas',
        label: 'Luas & keliling persegi/persegi panjang',
        make: dariGenerator(soalLuasKeliling),
      },
      {
        id: 'pangkat',
        label: 'Bilangan pangkat 2',
        make: dariGenerator(soalPangkat),
      },
      {
        id: 'bangun',
        label: 'Bentuk bangun datar',
        make: dariBank(BANGUN, visBangun),
      },
    ],
  },
  {
    id: 'bindo',
    label: 'Bahasa Indonesia',
    emoji: '📖',
    color: 'orange',
    topik: [
      {
        id: 'baku',
        label: 'Kalimat baku & tidak baku',
        make: dariBank(BAKU, visBaku),
      },
      { id: 'eyd', label: 'Kalimat sesuai EYD', make: dariBank(EYD, visEyd) },
      {
        id: 'paragraf',
        label: 'Paragraf',
        make: dariBank(PARAGRAF, visParagraf),
      },
      {
        id: 'sinonim',
        label: 'Sinonim dan antonim',
        make: dariBank(SINONIM, visSinonim),
      },
      {
        id: 'kosakata',
        label: 'Kosakata dan arti',
        make: dariBank(KOSAKATA, visKosakata),
      },
    ],
  },
];

/** Soal campuran: ambil merata dari semua topik satu mapel. */
export function soalCampuran(mapel: Mapel, jumlah = 10): Soal[] {
  const per = Math.ceil(jumlah / mapel.topik.length);
  return shuffle(mapel.topik.flatMap((t) => t.make(per))).slice(0, jumlah);
}
