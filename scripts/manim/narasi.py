"""Naskah suara (voice over) tiap video konsep.

Kunci "<scene>-<n>" dipakai konsep.py lewat `with suara(self, kunci):`.
Angka & singkatan ditulis sebagai kata supaya dibaca dengan benar.
"""

SUARA = "F1"  # gaya suara Supertonic: F1–F5 (perempuan), M1–M5 (laki-laki)
KECEPATAN = 0.92

NARASI = {
    # ---------------------------------------------------------------- KPK
    "kpk-0": "Cara mencari KPK, yaitu kelipatan persekutuan terkecil, dari dua belas dan delapan belas.",
    "kpk-1": "Tulis kelipatan dua belas: dua belas, dua puluh empat, tiga puluh enam, empat puluh delapan, enam puluh.",
    "kpk-2": "Lalu kelipatan delapan belas: delapan belas, tiga puluh enam, lima puluh empat, tujuh puluh dua, sembilan puluh.",
    "kpk-3": "Cari kelipatan yang sama. Tiga puluh enam ada di kedua baris. Tujuh puluh dua juga kelipatan keduanya.",
    "kpk-4": "Pilih yang paling kecil, yaitu tiga puluh enam.",
    "kpk-5": "Jadi, KPK dari dua belas dan delapan belas adalah tiga puluh enam.",
    # ---------------------------------------------------------------- FPB
    "fpb-0": "Cara mencari FPB, yaitu faktor persekutuan terbesar, dari dua belas dan delapan belas.",
    "fpb-1": "Faktor dua belas adalah satu, dua, tiga, empat, enam, dan dua belas.",
    "fpb-2": "Faktor delapan belas adalah satu, dua, tiga, enam, sembilan, dan delapan belas.",
    "fpb-3": "Ingat, faktor adalah bilangan yang membagi habis.",
    "fpb-4": "Faktor yang sama adalah satu, dua, tiga, dan enam.",
    "fpb-5": "Yang paling besar adalah enam.",
    "fpb-6": "Jadi, FPB dari dua belas dan delapan belas adalah enam.",
    # ---------------------------------------------------------------- luas & keliling
    "lk-0": "Luas dan keliling persegi panjang. Panjangnya lima sentimeter, lebarnya tiga sentimeter.",
    "lk-1": "Bangun ini kita bagi menjadi kotak-kotak kecil, satu sentimeter persegi.",
    "lk-2": "Luas adalah isi bangun. Kita hitung kotaknya satu per satu.",
    "lk-3": "Lima kali tiga sama dengan lima belas. Jadi luasnya lima belas sentimeter persegi.",
    "lk-4": "Keliling adalah panjang tepi bangun. Kita kelilingi semua sisinya.",
    "lk-5": "Lima, tambah tiga, tambah lima, tambah tiga, sama dengan enam belas sentimeter.",
    "lk-6": "Ingat. Luas sama dengan panjang kali lebar. Keliling sama dengan dua kali, panjang tambah lebar.",
    # ---------------------------------------------------------------- pangkat 2
    "p2-0": "Bilangan pangkat dua. Artinya, bilangan dikali dengan dirinya sendiri.",
    "p2-1": "Satu kali satu sama dengan satu.",
    "p2-2": "Dua kali dua sama dengan empat.",
    "p2-3": "Tiga kali tiga sama dengan sembilan.",
    "p2-4": "Empat kali empat sama dengan enam belas.",
    "p2-5": "Lima kali lima sama dengan dua puluh lima.",
    "p2-6": "Bilangan kuadrat selalu membentuk persegi. Dan akar dari dua puluh lima adalah lima.",
    # ---------------------------------------------------------------- tangga satuan
    "ts-0": "Tangga satuan panjang. Turun satu tangga dikali sepuluh. Naik satu tangga dibagi sepuluh.",
    "ts-1": "Urutannya: kilometer, hektometer, dekameter, meter, desimeter, sentimeter, milimeter.",
    "ts-2": "Kita mulai dari tiga kilometer.",
    "ts-3": "Turun ke hektometer, dikali sepuluh, jadi tiga puluh.",
    "ts-4": "Turun ke dekameter, jadi tiga ratus.",
    "ts-5": "Turun ke meter, jadi tiga ribu.",
    "ts-6": "Jadi, tiga kilometer sama dengan tiga ribu meter.",
    "ts-7": "Kalau naik, dibagi sepuluh. Lima ratus sentimeter, jadi lima puluh desimeter, lalu lima meter.",
    "ts-8": "Turun satu tangga dikali sepuluh. Turun tiga tangga dikali seribu. Naik satu tangga dibagi sepuluh.",
    # ---------------------------------------------------------------- nilai tempat
    "nt-0": "Nilai tempat, dari satuan sampai jutaan.",
    "nt-1": "Ada tujuh kolom: jutaan, ratusan ribu, puluhan ribu, ribuan, ratusan, puluhan, dan satuan.",
    "nt-2": "Bilangan tiga juta empat ratus tujuh puluh dua ribu seratus lima puluh. Setiap angka masuk ke kolomnya.",
    "nt-3": "Nilai sebuah angka bergantung pada tempatnya.",
    "nt-4": "Angka tujuh ada di kolom puluhan ribu, jadi nilainya tujuh puluh ribu.",
    "nt-5": "Setiap pindah satu kolom ke kiri, nilainya sepuluh kali lebih besar.",
    # ---------------------------------------------------------------- suku kata
    "sk-0": "Suku kata. Satu suku kata sama dengan satu tepukan.",
    "sk-1": "Kata matahari. Kita pecah menjadi suku kata.",
    "sk-2a": "Ma.",
    "sk-2b": "Ta.",
    "sk-2c": "Ha.",
    "sk-2d": "Ri.",
    "sk-3": "Empat suku kata. Setiap suku kata punya satu huruf vokal.",
    "sk-4": "Sekarang kata bangun.",
    "sk-5a": "Ba.",
    "sk-5b": "Ngun.",
    "sk-6": "Bunyi ng pada kata bangun dibaca satu bunyi. Jadi, bangun punya dua suku kata.",
    "sk-7": "Ucapkan pelan sambil bertepuk. Ingat, gabungan huruf seperti ng, ny pada nyanyi, kh pada khusus, dan sy pada syukur, dibaca satu bunyi.",
    # ---------------------------------------------------------------- proses hujan
    "ph-0": "Proses terjadinya hujan.",
    "ph-1": "Pertama, evaporasi. Panas matahari membuat air laut menguap.",
    "ph-2": "Kedua, kondensasi. Uap air naik, menjadi dingin, lalu berkumpul menjadi awan.",
    "ph-3": "Ketiga, presipitasi. Awan terbawa angin dan menjadi berat, lalu turunlah hujan.",
    "ph-4": "Keempat, infiltrasi. Air hujan meresap ke dalam tanah.",
    "ph-5": "Air kemudian kembali ke laut, dan prosesnya berulang lagi.",
    # ---------------------------------------------------------------- perubahan wujud
    "pw-0": "Perubahan wujud benda.",
    "pw-0b": "Ada tiga wujud benda: padat, cair, dan gas.",
    "pw-1": "Mencair: padat menjadi cair. Contohnya es batu menjadi air.",
    "pw-2": "Membeku: cair menjadi padat. Contohnya air di dalam pembeku menjadi es.",
    "pw-3": "Menguap: cair menjadi gas. Contohnya air mendidih menjadi uap.",
    "pw-4": "Mengembun: gas menjadi cair. Contohnya titik air di luar gelas berisi es.",
    "pw-5": "Menyublim: padat langsung menjadi gas. Contohnya kapur barus yang lama-lama habis.",
    "pw-6": "Mengkristal: gas langsung menjadi padat. Contohnya salju yang terbentuk di awan.",
    "pw-7": "Jika dipanaskan, benda mencair, menguap, atau menyublim. Jika didinginkan, benda membeku, mengembun, atau mengkristal.",
}
