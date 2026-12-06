import { describe, expect, it } from 'vitest';

import { bentukPanjang, dariDigit, keDigit, terbilang } from './nilaiTempat';
import {
  hitungSukuKata,
  pecahKalimat,
  pecahKata,
  posisiPemisah,
} from './sukuKata';

describe('pecahKata', () => {
  it.each([
    ['buku', 'bu-ku'],
    ['bola', 'bo-la'],
    ['makan', 'ma-kan'],
    ['ambil', 'am-bil'],
    ['angka', 'ang-ka'],
    ['bangun', 'ba-ngun'],
    ['nyanyi', 'nya-nyi'],
    ['banyak', 'ba-nyak'],
    ['akhir', 'a-khir'],
    ['masyarakat', 'ma-sya-ra-kat'],
    ['buah', 'bu-ah'],
    ['main', 'ma-in'],
    ['daun', 'da-un'],
    ['pantai', 'pan-tai'],
    ['pulau', 'pu-lau'],
    ['saudara', 'sau-da-ra'],
    ['instrumen', 'in-stru-men'],
    ['mengganti', 'meng-gan-ti'],
    ['sekolah', 'se-ko-lah'],
    ['matahari', 'ma-ta-ha-ri'],
    ['Indonesia', 'In-do-ne-si-a'],
    ['sapi', 'sa-pi'],
    ['ia', 'i-a'],
  ])('%s → %s', (kata, hasil) => {
    expect(pecahKata(kata).join('-')).toBe(hasil);
  });
});

describe('kalimat', () => {
  it('menghitung suku kata dalam kalimat', () => {
    expect(hitungSukuKata('Ibu pergi ke pasar.')).toBe(7);
    expect(pecahKalimat('Adik makan, kue-kue!').map((k) => k.kata)).toEqual([
      'Adik',
      'makan',
      'kue',
      'kue',
    ]);
  });

  it('posisi pemisah', () => {
    expect(posisiPemisah(['ma', 'ta', 'ha', 'ri'])).toEqual([2, 4, 6]);
  });
});

describe('nilai tempat', () => {
  it('digit dan kembali', () => {
    expect(keDigit(3405)).toEqual([0, 0, 0, 3, 4, 0, 5]);
    expect(dariDigit([1, 2, 3, 4, 5, 6, 7])).toBe(1234567);
    expect(bentukPanjang(3405)).toEqual([3000, 400, 5]);
  });

  it.each([
    [0, 'nol'],
    [11, 'sebelas'],
    [15, 'lima belas'],
    [100, 'seratus'],
    [1000, 'seribu'],
    [1999, 'seribu sembilan ratus sembilan puluh sembilan'],
    [2_000_000, 'dua juta'],
    [1_111_111, 'satu juta seratus sebelas ribu seratus sebelas'],
    [210_010, 'dua ratus sepuluh ribu sepuluh'],
  ])('terbilang %i', (n, s) => {
    expect(terbilang(n)).toBe(s);
  });
});

describe('generator soal', async () => {
  const { MAPEL } = await import('./kisiKisi');
  const { makeNilaiTempatSoal, makeSukuKataSoal } = await import('./labSoal');
  const { LEVELS } = await import('./modules');
  const valid = (s: { pilihan: string[]; jawaban: number }) => {
    expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
    expect(s.pilihan.length).toBeGreaterThanOrEqual(3);
    expect(s.jawaban).toBeGreaterThanOrEqual(0);
    expect(s.jawaban).toBeLessThan(s.pilihan.length);
  };

  it('kisi-kisi: tiap topik membuat soal valid', () => {
    MAPEL.forEach((m) =>
      m.topik.forEach((t) => {
        for (let r = 0; r < 20; r += 1) {
          const set = t.make(10);
          expect(set.length, `${m.id}/${t.id}`).toBeGreaterThanOrEqual(5);
          set.forEach(valid);
        }
      })
    );
  });

  it('nilai tempat & suku kata: soal valid di semua level', () => {
    LEVELS.forEach(({ id }) => {
      for (let r = 0; r < 30; r += 1) {
        makeNilaiTempatSoal(id).forEach(valid);
        makeSukuKataSoal(id).forEach(valid);
      }
    });
  });

  it('setiap soal punya penjelasan visual', () => {
    MAPEL.forEach((m) =>
      m.topik.forEach((t) =>
        t.make(10).forEach((s) => {
          expect(s.visual, `${m.id}/${t.id}: ${s.pertanyaan}`).toBeDefined();
        })
      )
    );
    LEVELS.forEach(({ id }) => {
      [...makeNilaiTempatSoal(id), ...makeSukuKataSoal(id)].forEach((s) =>
        expect(s.visual).toBeDefined()
      );
    });
  });
});
