import type { Soal, VideoKonsep, Visual } from '~/lib/types/belajar';

import type { Pemeta } from './kisiVisual';
import { buatSoal, shuffle } from './labSoal';

/**
 * Satu soal statis: pertanyaan, jawaban benar, pengecoh, pembahasan, dan
 * (opsional) visual khusus yang menimpa pemeta bank.
 */
export type Item = [string, string, string[], string?, Visual?];

/** Topik yang membuka lab interaktif (jelajah + latihan) alih-alih kuis. */
export type TopikLab = 'suku-kata' | 'nilai-tempat';

export interface KisiTopik {
  /** Slug URL: /belajar/<set>/<mapel>/<topik>. */
  id: string;
  label: string;
  /** Membuat satu set soal acak untuk topik ini. */
  make?: (jumlah: number) => Soal[];
  lab?: TopikLab;
}

export interface Mapel {
  /** Slug URL, mis. "matematika". */
  id: string;
  label: string;
  emoji: string;
  color: string;
  topik: KisiTopik[];
}

export function dariBank(items: Item[], pemeta?: Pemeta) {
  return (jumlah: number) =>
    shuffle(items)
      .slice(0, jumlah)
      .map(([q, a, w, p, v]) =>
        buatSoal(q, a, w, {
          pembahasan: p,
          ...(v ? { visual: v } : (pemeta?.(q, a, w) ?? {})),
        })
      );
}

export function dariGenerator(gen: () => Soal) {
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

/** Pemeta sederhana: kartu ber-emoji berisi jawaban benar. */
export function kartuJawab(emoji: string, video?: VideoKonsep): Pemeta {
  return (_q, a) => ({ visual: { type: 'kartu', emoji, teks: a }, video });
}

/** Topik yang bisa dikerjakan sebagai kuis (bukan lab). */
export function topikKuis(mapel: Mapel): KisiTopik[] {
  return mapel.topik.filter((t) => t.make);
}

/** Soal campuran: ambil merata dari semua topik kuis satu mapel. */
export function soalCampuran(mapel: Mapel, jumlah = 10): Soal[] {
  const kuis = topikKuis(mapel);
  const per = Math.ceil(jumlah / kuis.length);
  return shuffle(kuis.flatMap((t) => t.make!(per))).slice(0, jumlah);
}

/** Slug topik untuk kuis campuran satu mapel. */
export const CAMPURAN = 'campuran';
