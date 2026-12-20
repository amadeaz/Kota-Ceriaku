// Uji hardening hosting publik. Dijalankan oleh skrip uji; butuh server di PORT & ADMIN_TOKEN=rahasia.
const B = 'http://localhost:' + process.env.PORT + '/', post = async (p, b, h = {}) => { const r = await fetch(B + 'api/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b) }); return { s: r.status, j: await r.json().catch(() => ({})), h: r.headers }; };
let fail = 0; const t = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fail++; };
(async () => {
  const pre = await fetch(B + 'api/account/login', { method: 'OPTIONS', headers: { Origin: 'https://portal.contoh', 'Access-Control-Request-Method': 'POST' } });
  t('CORS preflight dijawab 204 dengan izin asal', pre.status === 204 && pre.headers.get('access-control-allow-origin') === '*' && /POST/.test(pre.headers.get('access-control-allow-methods')));
  t('healthz untuk pengecekan hosting', (await fetch(B + 'healthz')).status === 200);
  const reg = n => post('account/register', { username: 'u_' + Math.random().toString(36).slice(2, 8), pin: '1234', nick: n, base: 0, grade: 1 });
  for (const n of ['Anjing123', 'k0nt0l', 'F u c k', 'T0l0l', '08123456789', 'budi@mail.com', 'wa.me/62812', 'goblookk']) t(`nama terlarang ditolak: ${n}`, (await reg(n)).s === 400);
  for (const n of ['Sasuke', 'Pasukan', 'Rasya', 'Tailor', 'Anjani', 'Putri8A', 'Naura', 'Sexta', 'Bintang']) { const r = await reg(n); t(`nama wajar diterima: ${n}`, r.s === 200); }
  t('username kasar ditolak', (await post('account/register', { username: 'bangsat1', pin: '1234', nick: 'Aman', base: 0, grade: 1 })).s === 400);
  t('nama kelas kasar ditolak', (await post('class/create', { name: 'Kelas Tolol', grade: 1 })).s === 400);
  t('sandbox nick kasar ditolak', (await post('sandbox', { nick: 'asu', base: 0 })).s === 400);
  let last; for (let i = 0; i < 125; i++) { last = await post('account/login', { username: 'tidak_ada', pin: '0000' }); if (last.s === 429) break; }
  t('batas percobaan login per IP (429)', last.s === 429);
  t('data admin ditolak tanpa token', (await post('admin/backup', { token: 'salah' })).s === 403);
  const bk = await post('admin/backup', { token: 'rahasia' }); t('backup admin dengan token benar', bk.s === 200 && !!bk.j.accounts && Object.keys(bk.j.accounts).length >= 9);
  require('fs').writeFileSync('/tmp/kcd/backup.json', JSON.stringify(bk.j));
  process.exit(fail ? 1 : 0);
})();
