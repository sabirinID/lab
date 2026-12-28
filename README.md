# Virtual Lab Kimia

Landing page dan sembilan belas topik praktikum virtual (Lab Maya).

## Struktur

- `index.html`, `styles.css`, `script.js` : landing page
- `assets/` : logo, foto, dan cuplikan layar kedua lab
- `sel-volta/` : Media Pembelajaran dan Lab Maya Sel Volta
- `sel-elektrolisis/` : Media Pembelajaran dan Lab Maya Sel Elektrolisis
- `sifat-koligatif/` : Media Pembelajaran dan Lab Maya Sifat Koligatif Larutan
- `termokimia/` : Media Pembelajaran dan Lab Maya Termokimia
- `laju-reaksi/` : Media Pembelajaran dan Lab Maya Laju Reaksi
- `kesetimbangan/` : Media Pembelajaran dan Lab Maya Kesetimbangan Kimia
- `kelarutan/` : Media Pembelajaran dan Lab Maya Kelarutan dan Hasil Kali Kelarutan
- `asam-basa/` : Media Pembelajaran dan Lab Maya Kesetimbangan Ion dalam Larutan Asam dan Basa
- `sistem-koloid/` : Media Pembelajaran dan Lab Maya Sistem Koloid
- `bentuk-molekul/` : Media Pembelajaran dan Lab Maya 3D Bentuk Molekul (VSEPR, hibridisasi, kepolaran)
- `ikatan-kimia/` : Media Pembelajaran dan Lab Maya Ikatan Kimia (ion, kovalen, logam, dan uji sifat fisik)
- `stoikiometri/` : Media Pembelajaran dan Lab Maya Stoikiometri (konsep mol, pereaksi pembatas, rumus empiris)
- `hukum-dasar-kimia/` : Media Pembelajaran dan Lab Maya Hukum Dasar Kimia (Lavoisier, Proust, Dalton, Gay-Lussac)
- `hidrokarbon/` : Media Pembelajaran dan Lab Maya Hidrokarbon (struktur, tata nama IUPAC, isomer)
- `makromolekul/` : Media Pembelajaran dan Lab Maya Makromolekul (uji Biuret, Fehling, Lugol, polimer, enzim)
- `larutan-elektrolit/` : Media Pembelajaran dan Lab Maya Larutan Elektrolit dan Nonelektrolit (uji daya hantar, derajat ionisasi, fase zat)
- `redoks/` : Media Pembelajaran dan Lab Maya Reaksi Redoks dan Tata Nama Senyawa (biloks, penyetaraan, deret Volta, tata nama)
- `minyak-bumi/` : Media Pembelajaran dan Lab Maya Minyak Bumi dan Energi (distilasi bertingkat, bilangan oktan, pembakaran)
- `gugus-fungsi/` : Media Pembelajaran dan Lab Maya Gugus Fungsi Senyawa Karbon (penyusun molekul, isomer fungsi, uji Tollens dan Fehling)

## Menambah topik baru

1. Salin salah satu folder topik (mis. `sel-volta/`) menjadi folder baru.
2. Ganti isi `CONFIG`, `MATERI`, `dataBermain`, dan `dtLatih` di `script.js` topik tersebut.
3. Duplikasi satu blok `<article class="topic ...">` di `index.html` dan ubah tautannya.
4. Ambil cuplikan layar lab untuk `assets/` dan perbarui angka statistik pada kartu.

## Menjalankan

Buka `index.html` di peramban, atau jalankan `python3 -m http.server 8000` dari folder ini.
