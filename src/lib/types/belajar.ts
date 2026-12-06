export type ModulId =
  | 'spok'
  | 'penjumlahan'
  | 'pengurangan'
  | 'perkalian'
  | 'pembagian'
  | 'bangun-datar'
  | 'baghdad-3d'
  | 'nilai-tempat'
  | 'suku-kata'
  | 'qonuni-2'
  | 'kuttab-awal-2';

export type LevelId = 'mudah' | 'sedang' | 'sulit';

export interface MateriStep {
  title: string;
  body: string;
  contoh?: string[];
  tips?: string;
}

export interface MateriRow {
  id: string;
  modul: ModulId;
  level: LevelId;
  urutan: number;
  judul: string;
  isi: MateriStep[];
}

/** Penjelasan bergambar yang dirender di browser memakai angka soal. */
export type Visual =
  | { type: 'kelipatan'; a: number; b: number }
  | { type: 'faktor'; a: number; b: number }
  | { type: 'kpkFpb'; a: number; b: number; cari: 'kpk' | 'fpb' }
  | { type: 'bersusun'; a: number; b: number; op: '+' | '-' }
  | { type: 'kali'; a: number; b: number }
  | { type: 'bagi'; a: number; b: number }
  | { type: 'uang'; items: { nilai: number; jumlah: number }[] }
  | { type: 'kembalian'; harga: number; bayar: number }
  | { type: 'tukar'; besar: number; kecil: number }
  | { type: 'tangga'; tangga: string[]; dari: number; ke: number; n: number }
  | { type: 'persegi'; p: number; l: number; mode: 'luas' | 'keliling' }
  | { type: 'kuadrat'; n: number }
  | { type: 'bangun'; nama: BangunNama }
  | { type: 'nilaiTempat'; n: number; sorot?: number }
  | { type: 'sukuKata'; kata: { kata: string; suku: string[] }[] }
  | {
      type: 'diagram';
      nama: 'hujan' | 'wujud' | 'tumbuhan' | 'peta';
      sorot: string;
    }
  | {
      type: 'pasangan';
      kiri: string;
      kanan: string;
      relasi: 'sinonim' | 'antonim' | 'baku' | 'arti' | 'tulisan';
    }
  | { type: 'kartu'; emoji: string; teks: string }
  /** Barisan bilangan maju/mundur dengan satu bilangan yang dicari. */
  | { type: 'garisBilangan'; angka: number[]; sorot: number }
  /** Pasangan bilangan: a + (total − a) = total, digambar dengan titik. */
  | { type: 'pasanganBilangan'; total: number; a: number }
  /** Menghitung benda untuk penjumlahan/pengurangan kecil. */
  | { type: 'benda'; a: number; b: number; op: '+' | '-'; emoji: string }
  /** Kalimat dipecah per bagian, tiap bagian boleh diberi peran. */
  | { type: 'kalimat'; bagian: BagianKalimat[]; judul?: string }
  /** Langit lima waktu salat; sorot satu waktu (atau fajar/syafaq). */
  | { type: 'langit'; sorot: WaktuLangit }
  /** Tahap biji tumbuh sampai berbunga; sorot tahap ke-n (0–4). */
  | { type: 'tumbuhBiji'; sorot: number };

export type PeranKata = 'S' | 'P' | 'O' | 'K' | 'sambung' | 'benda' | 'sifat';

export interface BagianKalimat {
  teks: string;
  peran?: PeranKata;
}

export type WaktuLangit =
  | 'subuh'
  | 'fajar'
  | 'zuhur'
  | 'asar'
  | 'magrib'
  | 'syafaq'
  | 'isya'
  | 'siang'
  | 'malam';

export type BangunNama =
  | 'persegi'
  | 'persegi panjang'
  | 'segitiga'
  | 'lingkaran'
  | 'trapesium'
  | 'jajar genjang'
  | 'layang-layang'
  | 'segi enam';

/** Kunci video Manim di /public/belajar-video/<kunci>.mp4. */
export type VideoKonsep =
  | 'kpk'
  | 'fpb'
  | 'luas-keliling'
  | 'pangkat-2'
  | 'tangga-satuan'
  | 'nilai-tempat'
  | 'suku-kata'
  | 'proses-hujan'
  | 'perubahan-wujud';

export interface Soal {
  id: string;
  pertanyaan: string;
  pilihan: string[];
  jawaban: number; // index pilihan yang benar
  petunjuk?: string; // hint singkat sebelum menjawab
  pembahasan?: string;
  visual?: Visual;
  video?: VideoKonsep;
}

export interface SoalSet {
  modul: ModulId;
  level: LevelId;
  soal: Soal[];
}
