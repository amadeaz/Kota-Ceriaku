# Menayangkan KOTA CERIA ke publik (portal lomba + server)

Portal seperti produk.evnet.my.id hanya **menyimpan file statis** (HTML). Server Node (akun, kelas, gacha, teman,
rapor) tidak bisa jalan di sana. Jadi ada **dua bagian**:

| Bagian | Isi | Tempatnya |
|---|---|---|
| **Tampilan** | satu file `kota-ceria.html` | diunggah ke portal lomba |
| **Server** | folder ini (`server.js` + `public/`) | hosting Node (Render, Railway, Fly.io, VPS, dll) |

Tampilan di portal memanggil server lewat internet, jadi semua fitur tetap sama dan bisa dipakai semua orang.

## Langkah 1 - Pasang server
Contoh memakai Render.com (alur hosting lain mirip; cek tampilan & harga terbaru di situsnya):
1. Unggah folder ini ke repositori GitHub (jangan sertakan `data.json`).
2. Di Render: **New → Blueprint** (memakai `render.yaml`) atau **New → Web Service → Docker**.
3. Isi *Environment*:
   | Variabel | Nilai | Fungsi |
   |---|---|---|
   | `TRUST_PROXY` | `1` | agar batas percobaan per-IP membaca IP asli |
   | `DATA_DIR` | `/data` | folder penyimpanan (harus disk permanen) |
   | `ADMIN_TOKEN` | kata sandi panjang acak | untuk cadangan/pemulihan data |
   | `ALLOWED_ORIGINS` | *(opsional)* alamat tempat file HTML ditayangkan | membatasi siapa yang boleh memanggil server. Kosongkan jika belum tahu alamat pastinya |
4. **Pasang disk permanen** di `/data`. Tanpa itu, data (akun, kelas, progres) **hilang setiap server restart/deploy**
   (hosting gratis umumnya tidak punya disk permanen).
5. Setelah aktif, buka `https://alamat-servermu/healthz` → harus tampil `ok`. Catat alamatnya.

## Langkah 2 - Buat file HTML untuk portal
Di komputer ini (Node.js sudah terpasang):
```
npm run build:publik -- https://alamat-servermu
```
Hasil: `dist/kota-ceria.html` (satu file ±100 KB). **Alamat server harus berawalan `https://`** karena portal memakai HTTPS.

*(Tanpa Node: buka `dist/kota-ceria.html` dengan Notepad, cari `window.KC_API=` lalu ganti alamatnya.)*

## Langkah 3 - Unggah & cek
1. Unggah `dist/kota-ceria.html` di formulir "File Karya / Aplikasi" (format `.html`).
2. Buka halaman karyamu di portal → **Daftar akun** → coba main satu ronde.
3. Jika muncul **"Server belum tersambung"**: server sedang tidur/mati, alamat salah, atau portal memblokir
   sambungan ke luar (lihat "Catatan penting").

## Cadangan data (sangat disarankan)
```
node backup.js backup  https://alamat-servermu TOKEN   # menyimpan backup.json
node backup.js restore https://alamat-servermu TOKEN   # memulihkan dari backup.json (server restart otomatis)
```
Lakukan backup rutin, terutama sebelum deploy ulang.

## Catatan penting
- **Portal bisa memblokir sambungan keluar** (kebijakan keamanan/CSP). Saya tidak bisa mengujinya dari sini. Kalau terjadi,
  tanyakan panitia apakah karya boleh memanggil server luar, atau kirim **tautan** ke server langsung (server ini juga
  menyajikan tampilannya di alamat yang sama, tanpa perlu portal).
- Hosting gratis biasanya "tidur" jika sepi; kunjungan pertama bisa menunggu ±1 menit (aplikasi menampilkan layar ramah).
- Kapasitas: satu proses dengan penyimpanan berkas JSON, cukup untuk ratusan pemain bersamaan / beberapa ribu akun.
  Untuk skala lebih besar perlu database.
- Pengamanan bawaan: batas percobaan per-IP, filter kata kasar & data pribadi pada nama, PIN disimpan ter-hash,
  jawaban dinilai server. Jangan aktifkan `KC_TEST` di server publik (itu membuka kunci jawaban, hanya untuk pengujian).
- Aplikasi ini dipakai anak-anak: jangan menambah kolom yang meminta data pribadi, dan beri tahu orang tua/guru
  bahwa nama panggilan akan tampil di peringkat dunia.
