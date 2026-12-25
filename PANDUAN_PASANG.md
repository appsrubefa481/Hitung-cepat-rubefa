# Panduan Pasang Hitung Cepat RUBEFA (versi 2)

Bahan: `Code.gs`, `Index.html`, `Gambar.html`, `Template_Soal_Hitung_Cepat_RUBEFA.xlsx`, dan `Template_Soal_Ujian_Level_RUBEFA.xlsx`.

> **Sudah memasang versi 1?** Pakai Google Sheets yang sama. Ganti seluruh isi `Code.gs` dan `Index`, tambahkan file `Gambar`, jalankan `setup` lagi, lalu terbitkan versi baru (lihat Catatan). Soal dan nilai lama tetap ada. PIN guru tidak dipakai lagi. Soal lama otomatis dibagi per 10 soal menjadi paket. Akun siswa yang belum punya level perlu ditentukan levelnya.

## Tahap 1. Pasang server

1. Buka script.google.com, lalu buat proyek baru bernama **Hitung Cepat RUBEFA**. Bisa juga lewat Google Sheets > **Ekstensi > Apps Script**.
2. Google Sheets untuk data dibuat otomatis saat `setup` dijalankan. Alamatnya muncul di **Log eksekusi**.
3. Di `Code.gs`, hapus isinya, lalu tempel seluruh isi `Code.gs`.
4. Klik **+ > HTML**, beri nama `Index` (tanpa .html, huruf I besar). Hapus isinya, lalu tempel seluruh isi `Index.html`.
   Ulangi untuk file HTML kedua bernama `Gambar`, dari `Gambar.html`. File ini cukup dipasang sekali.
5. Klik **Simpan**. Pilih fungsi `setup`, klik **Jalankan**, lalu izinkan aksesnya.
6. Buka **Log eksekusi**. Catat username dan password superadmin yang muncul di sana.

**Uji:** di Google Sheets muncul sheet SOAL, HASIL, AKUN, PROGRES, dan CATATAN. Jangan bagikan file Sheets ini kepada siswa.

## Tahap 2. Terbitkan

1. Klik **Deploy > New deployment**, pilih jenis **Web app**.
2. *Execute as*: **Me**. *Who has access*: **Anyone**.
3. Klik **Deploy**, lalu salin URL yang berakhiran `/exec`.

**Uji:** buka URL itu di HP dan masuk sebagai superadmin. Ganti passwordnya di menu **Profil**.

## Tahap 3. Buat akun

1. Menu **Akun > Tambah akun** untuk guru.
2. Menu **Akun > Tambah banyak siswa** untuk siswa. Satu baris satu siswa: `Nama, Kelas, Level`, misalnya `Aisyah Putri, Kelas A, 2 Plus`.
3. Tekan **Salin semua** dan simpan daftarnya. Password hanya tampil sekali.

**Uji:** masuk dengan satu akun guru dan satu akun siswa.

## Tahap 4. Isi soal

Template berisi 1.000 baris per level (50 paket), dan kolom Paket sudah terisi. Timpa soal contohnya.

1. Menu **Bank soal > Impor Excel**, lalu pilih template yang sudah diisi.
2. Pilih mengganti soal lama atau menambahkan, lalu simpan.

3. Isi juga `Template_Soal_Ujian_Level_RUBEFA.xlsx`, lalu impor dengan tombol yang sama. Soal ujian ada di **Bank soal > Soal ujian level**, dan bisa ditambah, diedit, dihapus, atau diekspor di sana.

**Uji:** edit satu soal, ubah waktunya, lalu mainkan level itu dari akun siswa.

## Tahap 5. Main live

1. Guru: **Ruang live > pilih level > Buat kode**.
2. Siswa masuk ke akunnya, lalu memasukkan kode 6 angka.
3. Setelah semua masuk, guru menekan **Mulai permainan**.

## Hak akses

| Menu | Siswa | Guru | Superadmin |
|---|---|---|---|
| Latihan, ikut live, nilai sendiri | Ya | - | - |
| Ringkasan, ruang live, bank soal, nilai semua siswa | - | Ya | Ya |
| Menentukan dan menaikkan level siswa | - | Ya | Ya |
| Kelola akun, reset password, aturan kelulusan | - | - | Ya |

## Alur belajar siswa

**Kode masuk:** awalnya mati, jadi siswa langsung bisa mengerjakan. Kalau ingin diwajibkan, superadmin mencentangnya di menu **Aturan**. Setelah itu menu **Kode masuk** muncul untuk guru.

1. Guru atau superadmin menentukan level siswa di menu **Siswa > Atur level**.
2. Setiap level berisi 1.000 soal: 50 paket, tiap paket 20 soal yang dibagi menjadi bagian A (10 soal) dan B (10 soal).
3. Soal maju terus. Tidak ada tanda benar atau salah selama mengerjakan. Jawaban angka diketik. Setelah soal terakhir, muncul jumlah benar dan salah, bintang, dan review semua soal beserta jawaban yang benar.
4. Paket dianggap bagus jika nilainya 80 ke atas. Paket boleh diulang, yang dipakai nilai terbaik.
   Bintang tiap bagian (A atau B): benar semua = 5, salah 1-2 = 4, salah 3-4 = 3, salah 5-6 = 2, salah 7-9 = 1.
   Paket dikerjakan berurutan, mulai dari Paket 1. Urutannya 1A, 1B, 2A, 2B, dan seterusnya. Bagian berikutnya terbuka setelah bagian sebelumnya bagus.
5. Setelah 50 paket tuntas (jumlahnya bisa diubah di menu **Aturan**), **Ujian Level** terbuka: 20 soal acak dari bank soal ujian, yang terpisah dari soal paket. Nilai lulusnya 80.
6. Siswa yang lulus muncul di menu **Siswa** dengan tombol **Naikkan level**.

**Diagram dan analisis nilai:** siswa melihatnya di menu **Nilai saya**. Guru dan superadmin membukanya lewat **Siswa > Rapor**. Analisis per jenis hitungan mulai terisi dari soal yang dikerjakan setelah versi ini dipasang.

Angka 80, 80, dan 20 soal bisa diubah superadmin di menu **Aturan**. Siswa tetap bisa membuka level di bawah levelnya untuk mengulang.

## Laporan bulanan

1. Guru atau superadmin membuka menu **Laporan**, lalu memilih bulan dan kelas.
2. Tekan **Buka** di nama siswa. Tulis **Catatan guru**, lalu **Simpan catatan**.
3. Tekan **Unduh PDF** atau **Unduh gambar**, atau **Kirim ringkasan lewat WhatsApp**.
4. **Ekspor Excel** di halaman Laporan menghasilkan rekap semua siswa untuk bulan itu.

- Nomor WhatsApp orang tua diisi di **Akun > Kelola**, atau sebagai kolom keempat saat **Tambah banyak siswa**.
- Pesan WhatsApp tidak terkirim sendiri. Guru menekan tombol kirim di WhatsApp dan melampirkan PDF-nya.
- Siswa bisa melihat laporannya sendiri di **Nilai saya > Laporan bulanan**.

## Menghapus data siswa

Superadmin: **Akun > Kelola > Hapus siswa dan datanya**. Akun, nilai, rapor, progres, laporan, catatan guru, dan daftar kode siswa itu ikut terhapus, dan tidak bisa dikembalikan. Di sheet HASIL, PROGRES, dan CATATAN barisnya menjadi kosong. Ini normal.

## Catatan

- Lupa password superadmin: jalankan fungsi `resetSuperadmin` di Apps Script, lalu lihat Log eksekusi.
- Setelah mengubah kode: **Deploy > Manage deployments > Edit > New version > Deploy**, agar URL tidak berubah.
- Soal boleh diedit langsung di sheet SOAL. Perubahannya terbaca paling lambat 30 menit kemudian, atau langsung setelah `setup` dijalankan.
- Kode ruang berlaku paling lama 6 jam. Nilai tersimpan tetap di sheet HASIL.
- Kunci jawaban baru dikirim ke HP siswa di review, setelah selesai. Di ruang live, review muncul setelah semua siswa selesai. Penilaian dilakukan di server.
- Nilai terbaik tiap paket dan ujian tersimpan di sheet PROGRES.

## Mengecek versi server

Buka alamat web app dengan tambahan `?cek=1` di belakang `/exec`. Jika muncul tulisan **Versi 10: 50 paket per level, kode masuk mati**, server sudah memakai kode terbaru. Jika yang muncul halaman login, kode lama masih terpasang: ulangi Deploy > Manage deployments > Edit > New version > Deploy.

## Mengubah soal langsung di Google Sheets

Cara termudah tetap lewat menu **Bank soal**. Jika Anda mengubah sheet SOAL secara langsung, jalankan `setup` sekali supaya perubahannya langsung terbaca (tanpa itu bisa sampai 6 jam).
