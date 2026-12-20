# KOTA CERIA 🏙️

Aplikasi belajar SD Kelas 1–6. Tanpa dependensi (hanya Node.js 18+).

## Menjalankan
```
cd kota-ceria
npm start
```
Buka http://localhost:3000 (atau alamat LAN yang tampil di terminal, untuk HP/laptop lain di Wi-Fi yang sama).
Data tersimpan di `data.json` (salin file ini saat memindahkan server). Folder bisa diubah dengan variabel `DATA_DIR`.

## Isi
- **Murid**: akun mandiri (username + PIN 4 angka) atau masuk lewat kode kelas. Progres satu profil dan ikut terbawa saat gabung/keluar kelas.
- **Game per distrik**: Panen Kilat (Hitung), Warung Kata (Kata), Jejak Petualang (Alam), Bangun Desa (Rukun). Ronde 10 soal, combo, soal bos, bintang.
- **Soal dibuat & dinilai server** (`public/bank.js` dipakai bersama) sehingga jawaban tidak bisa dipalsukan.
- **Toko, Gacha, kostum eksklusif** (superhero, dokter, pemadam, pilot, astronot, dll), debu bintang, bingkai, teman peliharaan.
- **Teman & hadiah** (kirim barang koleksi atau beli pakai koin, maks 3/hari), **Peringkat Dunia** per kelas.
- **Guru**: kelas dikunci per tingkat, submateri + target soal (otomatis/manual), pengumuman tugas, **rapor + unduh PDF**.
- **Musik latar** chiptune (Web Audio, tombol 🎵 terpisah dari efek suara 🔊).

## Menayangkan ke publik
Lihat **DEPLOY.md** (server + satu file HTML untuk portal lomba, cadangan data, keamanan).

## Pengujian
```
KC_TEST=1 PORT=3999 node server.js     # terminal 1  (KC_TEST hanya untuk uji, jangan dipakai saat dipakai siswa)
PORT=3999 node smoke-test.js           # terminal 2
```
