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
  const { KISI } = await import('./kisiSet');
  const MAPEL = Object.entries(KISI).flatMap(([set, list]) =>
    (list ?? []).map((m) => ({ ...m, id: `${set}/${m.id}` }))
  );
  const KUIS = MAPEL.flatMap((m) =>
    m.topik.filter((t) => t.make).map((t) => ({ m, t, make: t.make! }))
  );
  const { makeNilaiTempatSoal, makeSukuKataSoal } = await import('./labSoal');
  const { LEVELS } = await import('./modules');
  const valid = (s: { pilihan: string[]; jawaban: number }) => {
    expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
    expect(s.pilihan.length).toBeGreaterThanOrEqual(3);
    expect(s.jawaban).toBeGreaterThanOrEqual(0);
    expect(s.jawaban).toBeLessThan(s.pilihan.length);
  };

  it('kisi-kisi: tiap topik membuat soal valid', () => {
    KUIS.forEach(({ m, t, make }) => {
      for (let r = 0; r < 20; r += 1) {
        const set = make(10);
        expect(set.length, `${m.id}/${t.id}`).toBeGreaterThanOrEqual(5);
        set.forEach((s) => {
          valid(s);
          expect(
            s.pilihan[s.jawaban],
            `${m.id}/${t.id}: ${s.pertanyaan}`
          ).toBeTruthy();
        });
      }
    });
  });

  it('kisi-kisi: topik lab menunjuk lab yang ada, id topik unik', () => {
    MAPEL.forEach((m) => {
      const ids = m.topik.map((t) => t.id);
      expect(new Set(ids).size, m.id).toBe(ids.length);
      m.topik.forEach((t) =>
        expect(Boolean(t.make) !== Boolean(t.lab), `${m.id}/${t.id}`).toBe(true)
      );
    });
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
    KUIS.forEach(({ m, t, make }) =>
      make(10).forEach((s) => {
        expect(s.visual, `${m.id}/${t.id}: ${s.pertanyaan}`).toBeDefined();
      })
    );
    LEVELS.forEach(({ id }) => {
      [...makeNilaiTempatSoal(id), ...makeSukuKataSoal(id)].forEach((s) =>
        expect(s.visual).toBeDefined()
      );
    });
  });
});

describe('KPK & FPB dengan faktor prima', async () => {
  const f = await import('./faktorPrima');
  it('30 dan 45 seperti contoh poster', () => {
    expect(f.tulisPangkat(f.faktorisasi(30))).toBe('2 × 3 × 5');
    expect(f.tulisPangkat(f.faktorisasi(45))).toBe('3² × 5');
    expect(f.hasilKali(f.fpbPrima(30, 45))).toBe(15);
    expect(f.tulisPangkat(f.kpkPrima(30, 45))).toBe('2 × 3² × 5');
    expect(f.hasilKali(f.kpkPrima(30, 45))).toBe(90);
    expect(
      f.tabelPembagi(30, 45).map((r) => [r.pembagi, r.bersama, r.a, r.b])
    ).toEqual([
      [3, true, 10, 15],
      [5, true, 2, 3],
      [2, false, 1, 3],
      [3, false, 1, 1],
    ]);
  });
  it('cocok dengan FPB/KPK cara biasa', () => {
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
    for (let a = 2; a <= 60; a += 1) {
      for (let b = 2; b <= 60; b += 1) {
        expect(f.hasilKali(f.fpbPrima(a, b))).toBe(g(a, b));
        expect(f.hasilKali(f.kpkPrima(a, b))).toBe((a * b) / g(a, b));
        const rows = f.tabelPembagi(a, b);
        expect(
          rows.filter((r) => r.bersama).reduce((x, r) => x * r.pembagi, 1)
        ).toBe(g(a, b));
        expect(rows.reduce((x, r) => x * r.pembagi, 1)).toBe((a * b) / g(a, b));
      }
    }
  });
});
