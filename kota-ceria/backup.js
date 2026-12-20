// Cadangkan / pulihkan data server (butuh ADMIN_TOKEN yang diatur di server).
//   node backup.js backup  https://alamat-server TOKEN [berkas.json]
//   node backup.js restore https://alamat-server TOKEN [berkas.json]
const fs = require('fs'), [, , cmd, url, token, file = 'backup.json'] = process.argv;
if (!['backup', 'restore'].includes(cmd) || !url || !token) { console.log('Pemakaian: node backup.js backup|restore https://alamat-server TOKEN [berkas.json]'); process.exit(1); }
const call = async (path, body) => { const r = await fetch(url.replace(/\/+$/, '') + '/api/admin/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) { console.error('Gagal:', j.error || r.status); process.exit(1); } return j; };
(async () => {
  if (cmd === 'backup') { const d = await call('backup', { token }); fs.writeFileSync(file, JSON.stringify(d)); console.log(`✅ Cadangan tersimpan: ${file} (${Object.keys(d.accounts || {}).length} akun, ${Object.keys(d.classes || {}).length} kelas)`); }
  else { const r = await call('restore', { token, data: JSON.parse(fs.readFileSync(file, 'utf8')) }); console.log('✅', r.catatan); }
})();
