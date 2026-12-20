'use strict';
/* Bank soal bersama: dipakai browser (tampilan) dan server (pembuat soal + penilai jawaban) */
const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a, pick = a => a[R(0, a.length - 1)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ===== bank soal ===== */
const SUBJ = {
  hitung: { n: 'Taman Hitung', e: '🧮', c: '#3B82F6', d: 'Berhitung & angka' },
  kata: { n: 'Pasar Kata', e: '📚', c: '#FACC15', d: 'Bahasa Indonesia' },
  alam: { n: 'Hutan Alam', e: '🌳', c: '#22C55E', d: 'IPA & alam sekitar' },
  rukun: { n: 'Desa Rukun', e: '🏘️', c: '#FB7185', d: 'PPKn & IPS' }
};
const mk = (q, right, wrongs) => { right = String(right); const w = shuf([...new Set(wrongs.map(String))].filter(x => x !== right)).slice(0, 3); const opts = shuf([right, ...w]); return { q, opts, a: opts.indexOf(right), id: q + '|' + right }; };
const near = (n, neg) => [-1, 1, -2, 2, 10, -10, 3, -3, 5, -5].map(d => n + d).filter(x => neg || x >= 0);
const N = (q, n, neg) => mk(q, n, near(n, neg));
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const oth = (arr, ex, n) => shuf(arr.filter(x => !ex.includes(x))).slice(0, n);

const MATH = {
  1: [() => { const a = R(1, 10), b = R(1, 20 - a); return N(`${a} + ${b} = …`, a + b); },
      () => { const a = R(5, 20), b = R(1, a); return N(`${a} − ${b} = …`, a - b); },
      () => { const n = R(1, 19); return Math.random() < .5 ? N(`Bilangan setelah ${n} adalah …`, n + 1) : N(`Bilangan sebelum ${n + 1} adalah …`, n); },
      () => { const n = R(2, 10); return N(`Ada berapa apel? ${'🍎'.repeat(n)}`, n); }],
  2: [() => { const a = R(10, 60), b = R(10, 99 - a); return N(`${a} + ${b} = …`, a + b); },
      () => { const a = R(30, 99), b = R(10, a - 1); return N(`${a} − ${b} = …`, a - b); },
      () => { const a = R(2, 10), b = pick([2, 5, 10]); return N(`${a} × ${b} = …`, a * b); },
      () => { const a = R(5, 40), b = R(a + 1, 99); return N(`□ + ${a} = ${b}. Berapa □?`, b - a); }],
  3: [() => { const a = R(2, 10), b = R(2, 10); return N(`${a} × ${b} = …`, a * b); },
      () => { const b = R(2, 9), c = R(2, 10); return N(`${b * c} ÷ ${b} = …`, c); },
      () => { const a = R(100, 600), b = R(100, 399); return N(`${a} + ${b} = …`, a + b); },
      () => { const a = R(300, 999), b = R(100, a - 100); return N(`${a} − ${b} = …`, a - b); },
      () => { const n = 2 * R(2, 20); return N(`½ dari ${n} adalah …`, n / 2); }],
  4: [() => { const a = R(11, 60), b = R(2, 9); return N(`${a} × ${b} = …`, a * b); },
      () => { const b = R(3, 9), c = R(11, 40); return N(`${b * c} ÷ ${b} = …`, c); },
      () => { let n; do n = R(11, 999); while (n % 10 === 0); const a = Math.round(n / 10) * 10; return mk(`Pembulatan ${n} ke puluhan terdekat adalah …`, a, [a + 10, a - 10, a + 100, Math.floor(n / 10) * 10 - 10, n + 1].filter(x => x > 0)); },
      () => { const d = R(3, 9), x = R(1, d - 2), y = R(1, d - 1 - x), s = x + y; return mk(`${x}/${d} + ${y}/${d} = …`, `${s}/${d}`, [`${s}/${d * 2}`, `${s + 1}/${d}`, `${x * y}/${d}`, `${s}/${d + 1}`]); }],
  5: [() => { const [a, b] = pick([[12, 18], [8, 12], [24, 36], [15, 25], [20, 30], [18, 27], [16, 24]]); return N(`FPB dari ${a} dan ${b} adalah …`, gcd(a, b)); },
      () => { const [a, b] = pick([[4, 6], [3, 5], [6, 8], [4, 10], [6, 9], [8, 12]]); return N(`KPK dari ${a} dan ${b} adalah …`, a * b / gcd(a, b)); },
      () => { const p = pick([10, 25, 50]), b = pick([40, 80, 120, 200]); return N(`${p}% dari ${b} adalah …`, p * b / 100); },
      () => { const p = R(3, 15), l = R(2, p); return Math.random() < .5 ? N(`Persegi panjang berukuran ${p} cm × ${l} cm. Luasnya … cm²`, p * l) : N(`Persegi panjang berukuran ${p} cm × ${l} cm. Kelilingnya … cm`, 2 * (p + l)); },
      () => { const a = R(11, 99) / 10, b = R(11, 99) / 10, s = a + b, f = x => x.toFixed(1); return mk(`${f(a)} + ${f(b)} = …`, f(s), [f(s + .1), f(s - .1), f(s + 1), f(s - 1)]); }],
  6: [() => { const m = R(10, 50), a = R(2, 9), b = R(1, 8), s = [m + a, m - a, m + b, m - b]; return N(`Rata-rata dari ${shuf(s).join(', ')} adalah …`, m); },
      () => { const p = R(2, 9), l = R(2, 8), t = R(2, 8); return N(`Balok berukuran ${p} × ${l} × ${t} cm. Volumenya … cm³`, p * l * t); },
      () => { const a = R(1, 9), b = R(a + 1, 15); return Math.random() < .5 ? N(`−${a} + ${b} = …`, b - a, true) : N(`${a} − ${b} = …`, a - b, true); },
      () => { const t = R(2, 6), v = R(30, 90); return N(`Mobil menempuh ${v * t} km dalam ${t} jam. Kecepatannya … km/jam`, v, false); },
      () => { const [x, y] = pick([[2, 3], [3, 4], [1, 4], [2, 5]]), k = R(2, 6); return N(`Perbandingan kelereng Ani dan Budi = ${x} : ${y}. Jika Ani punya ${x * k}, Budi punya … kelereng`, y * k); }]
};
const P = s => s.split(',').map(x => x.trim().split(' '));
const ANT = P('besar kecil,panas dingin,tinggi rendah,siang malam,naik turun,buka tutup,cepat lambat,rajin malas,jauh dekat,basah kering,terang gelap,baru lama,tebal tipis,kaya miskin,berani takut,bersih kotor,ramai sepi,mudah sulit,kuat lemah,maju mundur');
const SYN = P('pandai pintar,indah cantik,cepat lekas,takut gentar,gembira senang,marah murka,sedih duka,rajin tekun,bohong dusta,sungguh benar,besar raya,kelihatan tampak');
const BAKU = P('apotek apotik,analisis analisa,risiko resiko,kualitas kwalitas,nasihat nasehat,izin ijin,silakan silahkan,objek obyek,sistem sistim,jadwal jadual,kuitansi kwitansi,hakikat hakekat,antre antri,praktik praktek');
const DASAR = P('menulis tulis,berlari lari,membaca baca,penjual jual,pemain main,memasak masak,bernyanyi nyanyi,menanam tanam,pelari lari,membersihkan bersih,petani tani,berjalan jalan');
const KLS = P('meja benda,buku benda,kursi benda,lemari benda,berlari kerja,menulis kerja,membaca kerja,melompat kerja,menyanyi kerja,rajin sifat,tinggi sifat,bersih sifat,cantik sifat,ramah sifat');
const LBL = { benda: 'kata benda', kerja: 'kata kerja', sifat: 'kata sifat' };
const WV = 'bola buku kuda sapu meja topi kaki mata roti bebek pensil sepatu jeruk ikan'.split(' ');
const WF = 'apel bola cacing domba ember gajah hujan ikan jeruk kuda lampu mobil nanas ombak payung roti sapi topi ular'.split(' ');
const SENT = ['Aku suka makan apel.', 'Ibu pergi ke pasar.', 'Adik bermain bola.', 'Kami belajar di sekolah.', 'Budi membaca buku.', 'Kucing minum susu.'];
const gAnt = () => { const p = pick(ANT), f = R(0, 1), x = p[f], y = p[1 - f]; return mk(`Lawan kata (antonim) “${x}” adalah …`, y, oth(ANT.flat(), [x, y], 3)); };
const gSyn = () => { const p = pick(SYN), f = R(0, 1), x = p[f], y = p[1 - f]; return mk(`Persamaan kata (sinonim) “${x}” adalah …`, y, oth(SYN.flat(), [x, y], 3)); };
const gBaku = () => { const [b, t] = pick(BAKU); return mk(`Bentuk baku dari kata “${t}” adalah …`, b, [t, ...oth(BAKU.map(p => p[1]), [t], 2)]); };
const gDasar = () => { const [w, d] = pick(DASAR); return mk(`Kata dasar dari “${w}” adalah …`, d, oth(DASAR.map(p => p[1]), [d], 3)); };
const gKls = () => { const [w, l] = pick(KLS); return mk(`Kata “${w}” termasuk …`, LBL[l], [...Object.values(LBL).filter(x => x !== LBL[l]), 'kata tanya']); };
const gVow = () => { const w = pick(WV), ix = [...w].map((c, i) => 'aiueo'.includes(c) ? i : -1).filter(i => i >= 0), i = pick(ix); return mk(`Lengkapi kata: ${w.slice(0, i)}_${w.slice(i + 1)}`, w[i], [...'aiueo'].filter(x => x !== w[i])); };
const gFirst = () => { const w = pick(WF); return mk(`Kata “${w}” diawali huruf …`, w[0].toUpperCase(), oth([...'ABCDEFGHIJKLMNOPRSTU'], [w[0].toUpperCase()], 3)); };
const gCaps = () => { const s = pick(SENT), lf = s[0].toLowerCase() + s.slice(1), np = s.slice(0, -1); return mk('Kalimat yang penulisannya benar adalah …', s, [lf, np, lf.slice(0, -1)]); };
const DIET = [['sapi', 'herbivora'], ['kambing', 'herbivora'], ['kelinci', 'herbivora'], ['jerapah', 'herbivora'], ['singa', 'karnivora'], ['harimau', 'karnivora'], ['elang', 'karnivora'], ['buaya', 'karnivora'], ['ayam', 'omnivora'], ['beruang', 'omnivora'], ['bebek', 'omnivora'], ['tikus', 'omnivora']];
const gDiet = () => { const [h, d] = pick(DIET); return mk(`Hewan ${h} termasuk pemakan …`, d, ['herbivora', 'karnivora', 'omnivora', 'insektivora'].filter(x => x !== d)); };
const DAY = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], MON = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const gDay = () => { const i = R(0, 6); return mk(`Setelah hari ${DAY[i]}, hari berikutnya adalah …`, DAY[(i + 1) % 7], oth(DAY, [DAY[i], DAY[(i + 1) % 7]], 3)); };
const gMon = () => { const i = R(0, 11); return mk(`Bulan setelah ${MON[i]} adalah …`, MON[(i + 1) % 12], oth(MON, [MON[i], MON[(i + 1) % 12]], 3)); };
const PROV = P('Jawa_Timur Surabaya,Jawa_Barat Bandung,Jawa_Tengah Semarang,Bali Denpasar,Sumatra_Utara Medan,Sulawesi_Selatan Makassar,Kalimantan_Timur Samarinda,Sumatra_Barat Padang,Aceh Banda_Aceh,Lampung Bandar_Lampung,Nusa_Tenggara_Barat Mataram,Sumatra_Selatan Palembang');
const gProv = () => { const [p, c] = pick(PROV); return mk(`Ibu kota provinsi ${p.replace(/_/g, ' ')} adalah …`, c.replace(/_/g, ' '), oth(PROV.map(x => x[1]), [c], 3).map(x => x.replace(/_/g, ' '))); };
const GEN = {
  hitung: Object.fromEntries(Object.entries(MATH)),
  kata: { 1: [gFirst, gVow, gAnt], 2: [gVow, gCaps, gAnt], 3: [gAnt, gSyn, gKls], 4: [gSyn, gKls, gDasar, gAnt], 5: [gDasar, gBaku, gSyn, gKls], 6: [gBaku, gDasar, gSyn, gAnt] },
  alam: { 3: [gDiet], 4: [gDiet], 5: [gDiet], 6: [gDiet] },
  rukun: { 1: [gDay], 2: [gDay, gMon], 3: [gMon], 4: [gProv], 5: [gProv], 6: [gProv] }
};
// format baris: soal|jawaban benar|salah1|salah2|salah3
const FIXT = {
  alam: {
    1: `Hewan yang bertelur dan bisa terbang adalah …|Burung|Kucing|Sapi|Kambing
Alat indra untuk melihat adalah …|Mata|Telinga|Hidung|Lidah
Tumbuhan memerlukan air dan …|Cahaya matahari|Es krim|Plastik|Pasir
Hewan yang hidup di air adalah …|Ikan|Ayam|Kucing|Kuda
Matahari terbit dari arah …|Timur|Barat|Utara|Selatan
Kita mencium bau memakai …|Hidung|Mata|Tangan|Kaki`,
    2: `Perubahan ulat menjadi kupu-kupu disebut …|Metamorfosis|Fotosintesis|Penguapan|Pelapukan
Air yang membeku menjadi …|Es|Uap|Awan|Embun
Hewan pemakan rumput adalah …|Sapi|Harimau|Singa|Elang
Bagian tumbuhan yang menyerap air dari tanah adalah …|Akar|Daun|Bunga|Buah
Hewan berkaki empat adalah …|Kucing|Ayam|Ular|Ikan
Sumber cahaya terbesar bagi Bumi adalah …|Matahari|Bulan|Bintang|Lilin`,
    3: `Proses tumbuhan membuat makanan dengan cahaya matahari disebut …|Fotosintesis|Metamorfosis|Erosi|Penguapan
Benda yang ditarik magnet adalah …|Paku besi|Kertas|Kayu|Plastik
Wujud benda yang mengalir dan mengikuti bentuk wadah adalah …|Cair|Padat|Gas|Beku
Planet tempat kita tinggal adalah …|Bumi|Mars|Venus|Jupiter
Hewan yang mengalami metamorfosis sempurna adalah …|Kupu-kupu|Sapi|Ayam|Kambing
Gaya yang membuat benda jatuh ke bawah adalah gaya …|Gravitasi|Magnet|Otot|Pegas`,
    4: `Energi yang tersimpan pada makanan adalah energi …|Kimia|Bunyi|Cahaya|Listrik
Rantai makanan selalu diawali oleh …|Produsen (tumbuhan)|Pemangsa puncak|Pengurai|Konsumen tingkat tiga
Contoh sumber energi terbarukan adalah …|Matahari|Batu bara|Minyak bumi|Gas alam
Bunyi merambat paling cepat melalui …|Benda padat|Udara|Ruang hampa|Cairan
Alat untuk mengukur suhu adalah …|Termometer|Barometer|Penggaris|Neraca
Bulan mengelilingi …|Bumi|Matahari|Mars|Venus`,
    5: `Organ pernapasan yang menukar oksigen adalah …|Paru-paru|Lambung|Jantung|Ginjal
Hewan pemakan tumbuhan dan daging disebut …|Omnivora|Herbivora|Karnivora|Insektivora
Perubahan air menjadi uap air disebut …|Penguapan|Pengembunan|Pembekuan|Pelapukan
Organ yang memompa darah adalah …|Jantung|Paru-paru|Hati|Usus
Terkikis dan terbawanya tanah oleh air atau angin disebut …|Erosi|Fotosintesis|Kondensasi|Revolusi
Lapisan bumi tempat kita hidup adalah …|Kerak bumi|Inti dalam|Mantel|Inti luar`,
    6: `Gerak Bumi mengelilingi Matahari disebut …|Revolusi|Rotasi|Gravitasi|Erosi
Pergantian siang dan malam disebabkan oleh …|Rotasi Bumi|Revolusi Bumi|Rotasi Bulan|Gerhana
Zat hijau daun disebut …|Klorofil|Stomata|Xilem|Hemoglobin
Bahan penghantar listrik yang baik adalah …|Tembaga|Karet|Plastik|Kayu
Perubahan wujud dari gas menjadi cair disebut …|Mengembun|Menguap|Membeku|Melebur
Gas rumah kaca yang utama penyebab pemanasan global adalah …|Karbon dioksida (CO₂)|Oksigen|Nitrogen|Helium`
  },
  rukun: {
    1: `Sebelum makan, kita harus …|Cuci tangan|Berlari|Tidur|Menggambar
Bendera Indonesia berwarna …|Merah putih|Biru kuning|Hijau hitam|Merah hijau
Menolong teman yang jatuh adalah sikap …|Baik hati|Nakal|Malas|Sombong
Sampah dibuang di …|Tempat sampah|Sungai|Jalan|Selokan
Kita harus selalu berkata …|Jujur|Bohong|Kasar|Keras
Kepada guru, kita bersikap …|Sopan|Mengejek|Cuek|Kasar`,
    2: `Anggota keluarga yang melahirkan kita adalah …|Ibu|Ayah|Kakek|Paman
Rumah adalah tempat …|Tinggal keluarga|Menjual barang|Menanam padi|Menangkap ikan
Lambang negara Indonesia adalah …|Garuda Pancasila|Singa|Harimau|Naga
Tolong-menolong disebut juga …|Gotong royong|Bertengkar|Menyontek|Mengejek
Kepada teman yang berbeda agama, kita harus …|Saling menghormati|Menjauhinya|Mengejeknya|Memarahinya
Tempat belajar adalah …|Sekolah|Pasar|Stasiun|Bioskop`,
    3: `Sila pertama Pancasila berbunyi …|Ketuhanan Yang Maha Esa|Persatuan Indonesia|Keadilan sosial|Kemanusiaan yang adil dan beradab
Pekerjaan menanam padi di sawah adalah …|Petani|Nelayan|Guru|Dokter
Semboyan negara kita adalah …|Bhinneka Tunggal Ika|Tut Wuri Handayani|Merdeka atau mati|Gemah ripah
Jumlah sila dalam Pancasila ada …|5|4|6|7
Musyawarah dilakukan untuk …|Mencapai kesepakatan|Memaksakan kehendak|Menang sendiri|Bertengkar
Hak anak yang penting adalah …|Mendapat pendidikan|Memaksa teman|Tidak masuk sekolah|Bekerja seharian`,
    4: `Hari Kemerdekaan Indonesia diperingati tanggal …|17 Agustus|1 Juni|28 Oktober|10 November
Sumpah Pemuda diikrarkan pada tahun …|1928|1945|1908|1966
Lambang sila ketiga Pancasila adalah …|Pohon beringin|Bintang|Rantai|Kepala banteng
Rumah adat Joglo berasal dari …|Jawa Tengah|Sumatra Barat|Bali|Papua
Suku Minangkabau berasal dari …|Sumatra Barat|Bali|Jawa Timur|Papua
Menghargai perbedaan suku ditunjukkan dengan …|Bergaul dengan semua teman|Memilih teman sesuku saja|Mengejek logat|Menjauhi teman baru`,
    5: `Proklamasi kemerdekaan dibacakan oleh …|Soekarno dan Mohammad Hatta|Soeharto dan Habibie|Diponegoro dan Hasanuddin|Ki Hajar Dewantara dan Kartini
Lembaga pembuat undang-undang adalah …|DPR|Polisi|Kejaksaan|Pengadilan negeri
Sesuatu yang seharusnya kita terima disebut …|Hak|Kewajiban|Larangan|Hukuman
ASEAN adalah organisasi negara di kawasan …|Asia Tenggara|Eropa|Afrika|Amerika Utara
Menukar barang dengan barang tanpa uang disebut …|Barter|Ekspor|Impor|Investasi
Contoh kewajiban siswa adalah …|Menaati tata tertib sekolah|Terlambat terus|Mencontek|Membolos`,
    6: `Pancasila ditetapkan sebagai dasar negara pada tanggal …|18 Agustus 1945|17 Agustus 1945|1 Juni 1945|28 Oktober 1928
Pemilu di Indonesia dilaksanakan setiap …|5 tahun|3 tahun|10 tahun|1 tahun
Kepala negara sekaligus kepala pemerintahan di Indonesia adalah …|Presiden|Ketua DPR|Gubernur|Menteri
Barang yang dijual ke luar negeri disebut …|Ekspor|Impor|Barter|Konsumsi
Perserikatan Bangsa-Bangsa disingkat …|PBB|ASEAN|WHO|UNESCO
Bermusyawarah untuk mufakat mencerminkan sila ke- …|4|1|2|5`
  }
};
const FIX = {}; Object.keys(SUBJ).forEach(k => { FIX[k] = {}; for (let g = 1; g <= 6; g++) FIX[k][g] = ((FIXT[k] || {})[g] || '').split('\n').filter(Boolean).map(l => l.split('|')); });
function genQ(sub, g, custom) {
  const fx = [...FIX[sub][g], ...(custom || []).filter(c => c.subject === sub && c.grade === g).map(c => [c.q, c.right, ...c.wrong])];
  const gens = (GEN[sub] || {})[g] || []; let q;
  if (gens.length && (!fx.length || Math.random() < .55)) q = pick(gens)(); else { const r = pick(fx); q = mk(r[0], r[1], r.slice(2)); }
  q.t = g + '|' + sub; return q;
}
const topicName = t => { const [g, s] = t.split('|'); return `Kelas ${g} · ${(SUBJ[s] || {}).n || s}`; };

/* ===== katalog submateri: tiap distrik+kelas punya beberapa submateri ===== */
const MN = { 1: ['Penjumlahan sampai 20', 'Pengurangan sampai 20', 'Bilangan sebelum & sesudah', 'Hitung jumlah objek'], 2: ['Penjumlahan puluhan', 'Pengurangan puluhan', 'Perkalian dasar', 'Mencari bilangan yang hilang'],
  3: ['Perkalian', 'Pembagian', 'Penjumlahan ratusan', 'Pengurangan ratusan', 'Pecahan setengah'], 4: ['Perkalian bilangan besar', 'Pembagian', 'Pembulatan', 'Penjumlahan pecahan'],
  5: ['FPB', 'KPK', 'Persen', 'Luas & keliling', 'Pecahan desimal'], 6: ['Rata-rata', 'Volume balok', 'Bilangan bulat negatif', 'Kecepatan', 'Perbandingan'] };
const GN = new Map([[gFirst, ['Huruf awal', 20]], [gVow, ['Huruf vokal', 99]], [gAnt, ['Lawan kata', 40]], [gSyn, ['Persamaan kata', 24]], [gCaps, ['Huruf kapital', 6]], [gKls, ['Jenis kata', 14]],
  [gDasar, ['Kata dasar', 12]], [gBaku, ['Kata baku', 14]], [gDiet, ['Jenis pemakan hewan', 12]], [gDay, ['Nama hari', 7]], [gMon, ['Nama bulan', 12]], [gProv, ['Ibu kota provinsi', 12]]]);
function catalog(k, g) { const out = [];
  ((GEN[k] || {})[g] || []).forEach((f, i) => { const [n, cap] = k === 'hitung' ? [MN[g][i], 99] : (GN.get(f) || ['Latihan ' + (i + 1), 99]); out.push({ id: `${k}.${g}.g${i}`, name: n, cap, gen: f }); });
  const fx = FIX[k][g]; if (fx.length) out.push({ id: `${k}.${g}.f`, name: 'Pengetahuan umum', cap: fx.length, fx });
  out.push({ id: `${k}.${g}.t`, name: 'Soal dari Guru', cap: 0 }); return out; }
const subName = id => { const [k, g] = id.split('.'); const c = catalog(k, +g).find(x => x.id === id); return c ? `${SUBJ[k].n} · ${c.name}` : id; };
function genSub(c, g, custom) { const [k] = c.id.split('.'), cu = (custom || []).filter(x => (x.sub || `${x.subject}.${x.grade}.f`) === c.id).map(x => [x.q, x.right, ...x.wrong]); let q;
  if (c.gen && (!cu.length || Math.random() < .6)) q = c.gen(); else { const r = pick([...(c.fx || []), ...cu]); q = mk(r[0], r[1], r.slice(2)); }
  q.t = g + '|' + k; q.sub = c.id; return q; }


if (typeof module !== 'undefined') module.exports = { SUBJ, catalog, genSub, genQ, subName, mk, GEN, FIX };
