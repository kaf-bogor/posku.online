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
  | 'kisi-kisi';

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
      relasi: 'sinonim' | 'antonim' | 'baku' | 'arti';
    }
  | { type: 'kartu'; emoji: string; teks: string };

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
