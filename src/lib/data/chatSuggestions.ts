// Kumpulan saran pertanyaan TanyaPOSKU (chat informasi publik).
// Semua pertanyaan dipilih agar bisa dijawab dari index RAG posku-rag-docs:
// halaman statis (/tentang, /muslimah_center, /links), Modul Kuttab & Madrasah,
// kalender, acara, berita, newsletter, podcast, donasi/amal, dan kuis.

export const POSKU_SUGGESTION_POOL: Record<string, string[]> = {
  tentang: [
    'Apa itu POSKU dan apa tujuannya?',
    'POSKU singkatan dari apa?',
    'Apa saja fungsi dan tugas POSKU?',
    'Apa contoh program kerja POSKU?',
    'Bagaimana POSKU menjembatani wali santri dengan Kuttab?',
    'Apa itu Muslimah Center POSKU?',
    'Sentra apa saja yang ada di Muslimah Center?',
    'Bagaimana cara memberi saran dan masukan untuk POSKU?',
  ],
  kurikulum: [
    'Apa isi Modul Kuttab & Madrasah?',
    'Apa perbedaan Kuttab dan Madrasah?',
    'Apa itu kurikulum nubuwwah?',
    'Materi apa saja yang diajarkan di Kuttab?',
    'Bagaimana metode menghafal Al-Qur’an di Kuttab?',
    'Apa peran guru di Kuttab?',
    'Mengapa adab diajarkan sebelum ilmu?',
    'Apa urutan iman, Al-Qur’an, lalu ilmu di Kuttab?',
  ],
  kalender: [
    'Kegiatan POSKU apa yang akan datang?',
    'Apa saja program rutin POSKU?',
    'Kapan libur semester berikutnya?',
    'Apa itu KBO (Kajian Bulanan Ortu)?',
    'Apa itu Kajian Qowammah?',
    'Kegiatan apa saja untuk ayah di POSKU?',
    'Kegiatan apa saja untuk bunda/ummahat?',
    'Kapan jadwal kajian bulan ini?',
  ],
  donasi: [
    'Kampanye donasi apa yang sedang berjalan?',
    'Berapa dana yang sudah terkumpul untuk donasi aktif?',
    'Apa itu program Ta’awun Tali Asih POSKU?',
    'Bagaimana cara ikut berdonasi lewat POSKU?',
    'Donasi apa saja yang pernah dibuka POSKU?',
    'Kampanye donasi apa yang sudah selesai?',
    'Bagaimana cara menyalurkan bantuan lewat Tali Asih?',
    'Apa saja amal yang sedang aktif?',
  ],
  konten: [
    'Berita terbaru POSKU apa?',
    'Episode podcast POSKU apa saja?',
    'Newsletter POSKU edisi terbaru membahas apa?',
    'Kuis apa saja yang tersedia di POSKU?',
    'Modul belajar apa yang ada di Belajar Yuk?',
    'Akun Instagram resmi POSKU apa?',
    'Bagaimana cara mengisi formulir data wali santri?',
    'Podcast POSKU tentang parenting apa saja?',
  ],
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Susun daftar saran: tiap kelompok 3 berisi kategori berbeda (diselang-seling).
 * `dynamic` (mis. dari acara terdekat) ditaruh paling depan.
 * `randomize=false` menghasilkan urutan tetap (aman untuk render server).
 */
export function mixSuggestions(
  pool: Record<string, string[]>,
  dynamic: string[] = [],
  randomize = true
): string[] {
  const cats = Object.values(pool).map((qs) => (randomize ? shuffle(qs) : qs));
  const order = randomize ? shuffle(cats) : cats;
  const out: string[] = [];
  const longest = Math.max(...order.map((c) => c.length));
  for (let i = 0; i < longest; i += 1) {
    order.forEach((c) => {
      if (c[i]) out.push(c[i]);
    });
  }
  const dyn = dynamic.filter((q) => q && !out.includes(q));
  return [...dyn, ...out];
}
