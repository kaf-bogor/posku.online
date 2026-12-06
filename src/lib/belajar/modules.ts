import type { LevelId, ModulId } from '~/lib/types/belajar';

export interface ModulWorld {
  /** Label tab, mis. "🪄 Dunia 3D". */
  label: string;
  title: string;
  description: string;
  /** Halaman HTML statis di folder public. */
  src: string;
  /** Teruskan level belajar (mudah/sedang/sulit) lewat hash URL. */
  passLevel?: boolean;
  /** Jadikan tab dunia sebagai tab awal modul. */
  primary?: boolean;
}

/** Modul interaktif yang berjalan penuh di browser (tanpa materi D1). */
export type LabId = 'nilai-tempat' | 'suku-kata' | 'kisi-kisi';

export interface ModulMeta {
  id: ModulId;
  label: string;
  emoji: string;
  desc: string;
  isMath: boolean;
  /** Pengalaman 3D interaktif tambahan untuk modul ini. */
  world?: ModulWorld;
  lab?: LabId;
}

export const MODULES: ModulMeta[] = [
  {
    id: 'kisi-kisi',
    label: 'Kisi-Kisi Qonuni 2',
    emoji: '🗂️',
    desc: 'Latihan soal IPS, IPA, Matematika, dan Bahasa Indonesia sesuai kisi-kisi.',
    isMath: false,
    lab: 'kisi-kisi',
  },
  {
    id: 'nilai-tempat',
    label: 'Nilai Tempat',
    emoji: '🧮',
    desc: 'Satuan, puluhan, ratusan, sampai jutaan lewat sempoa interaktif.',
    isMath: true,
    lab: 'nilai-tempat',
  },
  {
    id: 'suku-kata',
    label: 'Suku Kata',
    emoji: '👏',
    desc: 'Memecah kata dan menghitung suku kata dalam kalimat.',
    isMath: false,
    lab: 'suku-kata',
  },
  {
    id: 'spok',
    label: 'SPOK',
    emoji: '📝',
    desc: 'Belajar Subjek, Predikat, Objek, dan Keterangan.',
    isMath: false,
  },
  {
    id: 'penjumlahan',
    label: 'Penjumlahan',
    emoji: '➕',
    desc: 'Menjumlah bilangan dengan cara mudah.',
    isMath: true,
  },
  {
    id: 'pengurangan',
    label: 'Pengurangan',
    emoji: '➖',
    desc: 'Mengurangi bilangan dan mencari selisih.',
    isMath: true,
  },
  {
    id: 'perkalian',
    label: 'Perkalian',
    emoji: '✖️',
    desc: 'Perkalian sebagai penjumlahan berulang.',
    isMath: true,
  },
  {
    id: 'pembagian',
    label: 'Pembagian',
    emoji: '➗',
    desc: 'Membagi rata dan pembagian bersisa.',
    isMath: true,
  },
  {
    id: 'bangun-datar',
    label: 'Bangun Datar',
    emoji: '🟪',
    desc: 'Keliling, luas, akar kuadrat, dan petualangan 3D.',
    isMath: true,
    world: {
      label: '🪄 Dunia 3D',
      title: '🪄 Dunia Matematika Ajaib',
      description:
        'Lihat bentuknya, putar dengan jari, lalu klik bagian-bagiannya.',
      src: '/belajar-3d/dunia-matematika.html',
      passLevel: true,
    },
  },
  {
    id: 'baghdad-3d',
    label: 'Baghdad 3D',
    emoji: '🕌',
    desc: 'Jelajahi Kota Bulat Abbasiyah: istana, masjid, pasar, dan Sungai Tigris.',
    isMath: false,
    world: {
      label: '🕌 Baghdad 3D',
      title: '🕌 Baghdad Abbasiyah 3D',
      description:
        'Kelilingi Kota Bulat, Istana Emas, Masjid Agung, dan Pasar Baghdad.',
      src: '/belajar-3d/baghdad-3d.html',
      primary: true,
    },
  },
];

export const LEVELS: { id: LevelId; label: string }[] = [
  { id: 'mudah', label: 'Mudah' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'sulit', label: 'Sulit' },
];

export function getModul(id: string): ModulMeta | undefined {
  return MODULES.find((m) => m.id === id);
}

export function isModulId(value: string): value is ModulId {
  return MODULES.some((m) => m.id === value);
}
