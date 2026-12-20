// Membuat SATU file HTML siap unggah ke hosting statis (mis. portal lomba).
// Pemakaian:  node build-publik.js https://alamat-server-kamu.com
const fs = require('fs'), path = require('path');
const api = (process.argv[2] || 'https://GANTI-DENGAN-ALAMAT-SERVER-KAMU').replace(/\/+$/, '');
if (!/^https?:\/\//.test(api)) { console.error('Alamat server harus diawali https:// (contoh: https://kota-ceria.onrender.com)'); process.exit(1); }
const P = f => fs.readFileSync(path.join(__dirname, 'public', f), 'utf8');
const safe = js => { if (/<\/script/i.test(js)) throw new Error('Skrip mengandung </script>, tidak aman di-inline'); return js; };
let html = P('index.html');
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${P('style.css')}\n</style>`);
html = html.replace('<script src="config.js"></script>', () => `<script>window.KC_API=${JSON.stringify(api)};</script>`);
html = html.replace('<script src="bank.js"></script>', () => `<script>\n${safe(P('bank.js'))}\n</script>`);
html = html.replace('<script src="app.js"></script>', () => `<script>\n${safe(P('app.js'))}\n</script>`);
if (/src="(config|bank|app)\.js"|href="style\.css"/.test(html)) throw new Error('Masih ada berkas yang belum di-inline');
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
const out = path.join(__dirname, 'dist', 'kota-ceria.html'); fs.writeFileSync(out, html);
console.log(`\n✅ Selesai: ${out}\n   Ukuran : ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB\n   Server : ${api}\n   Unggah file ini ke portal (format .html tunggal).\n`);
