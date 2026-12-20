'use strict';
// KOTA CERIA - server tanpa dependensi. Jalankan: node server.js
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const PORT = +process.env.PORT || 3000, DATA_DIR = process.env.DATA_DIR || __dirname, DBF = path.join(DATA_DIR, 'data.json'), PUB = path.join(__dirname, 'public');
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}
let db = { classes: {} };
for (const f of [DBF, DBF + '.bak']) { try { db = JSON.parse(fs.readFileSync(f, 'utf8')); break; } catch (e) {} }
let dirty = false, lastBak = 0; const save = () => { dirty = true; };
function flush() { if (!dirty) return; dirty = false; const tmp = DBF + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db, repl));
  if (Date.now() - lastBak > 6e4) { try { if (fs.existsSync(DBF)) { fs.copyFileSync(DBF, DBF + '.bak'); lastBak = Date.now(); } } catch (e) {} } fs.renameSync(tmp, DBF); }
for (const sg of ['SIGTERM', 'SIGINT']) process.on(sg, () => { try { flush(); } catch (e) {} process.exit(0); });
// migrasi skema v2: kelas punya tingkat (grade 1-6) yang ditetapkan guru; sandbox = 0 (bebas)
if ((db.v || 1) < 2) { for (const c of Object.values(db.classes)) c.grade = c.sandbox ? 0 : (c.grade || 1); db.v = 2; save(); }
setInterval(() => { try { flush(); } catch (e) { dirty = true; console.error('Gagal menyimpan data:', e.message); } }, 1500);

// ---------- keamanan untuk hosting publik ----------
const ORIGINS = (process.env.ALLOWED_ORIGINS || '*').split(',').map(x => x.trim()).filter(Boolean);
const cors = (req, res) => { const o = req.headers.origin; res.setHeader('Vary', 'Origin'); if (ORIGINS.includes('*')) res.setHeader('Access-Control-Allow-Origin', '*'); else if (o && ORIGINS.includes(o)) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.setHeader('Access-Control-Max-Age', '86400'); };
const hits = new Map(), ipOf = req => (process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress || '?';
function limit(req, key, max, ms) { const k = key + '|' + ipOf(req), now = Date.now(), a = (hits.get(k) || []).filter(t => now - t < ms); if (a.length >= max) { hits.set(k, a); bad(429, 'Terlalu banyak percobaan. Tunggu sebentar, ya!'); } a.push(now); hits.set(k, a); }
const LIM = { '/api/account/register': [60, 36e5], '/api/account/login': [120, 6e5], '/api/class/create': [20, 36e5], '/api/sandbox': [60, 36e5], '/api/join': [200, 6e5] };
const BAD_LONG = ['anjing', 'bangsat', 'kontol', 'memek', 'ngentot', 'jancok', 'jancuk', 'bajingan', 'brengsek', 'keparat', 'pelacur', 'sundal', 'bangke', 'tolol', 'goblok', 'kampret', 'sialan', 'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'pussy', 'porn', 'pepek', 'titid', 'jembut'];
const BAD_TOK = ['asu', 'babi', 'tai', 'bgst', 'wtf', 'cok', 'jnck', 'kntl', 'mmk', 'ngewe', 'coli', 'pantek', 'sex', 'seks', 'dick', 'bego'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i' }, squash = t => t.replace(/(.)\1+/g, '$1');
function clean(txt, what = 'Nama') { const raw = String(txt), low = raw.toLowerCase().replace(/[0134578@$!]/g, c => LEET[c]), toks = low.split(/[^a-z]+/).filter(Boolean).map(squash), flat = squash(low.replace(/[^a-z]/g, ''));
  if (BAD_LONG.some(w => flat.includes(squash(w))) || toks.some(t => BAD_TOK.includes(t))) bad(400, `${what} tidak boleh memakai kata kasar. Pakai nama yang ramah, ya! 😊`);
  if (/\d{6,}/.test(raw.replace(/[\s.\-_]/g, '')) || /@|\/|https?:|www\.|\w\.[a-z]{2,}\b/i.test(raw)) bad(400, `${what} tidak boleh berisi nomor HP, email, atau alamat web. Jaga data pribadimu, ya! 🔒`); return raw; }
const conns = {}; // kode kelas -> Set<{res,sid,teacher}>
const AL = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rid = () => crypto.randomBytes(5).toString('hex');
const newCode = () => { let c; do { c = [...crypto.randomBytes(6)].map(b => AL[b % AL.length]).join(''); } while (db.classes[c]); return c; };
const BANK = require('./public/bank.js'), KC_TEST = !!process.env.KC_TEST, pq = {}; // pq: soal yang sedang dikerjakan tiap murid
const pidOf = id => crypto.createHash('sha1').update(String(id)).digest('hex').slice(0, 8);
const need = l => 50 + (l - 1) * 25;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const hash = s => crypto.createHash('md5').update(String(s)).digest('hex').slice(0, 8);
const BASE_HAIR = ['panjang-hitam', 'kuncir-coklat', 'pendek-hitam', 'jabrik-coklat'];
const SHOP = {
  hair: { 'poni-hitam': 40, 'keriting-coklat': 60, 'panjang-pirang': 80, 'jabrik-merah': 90, 'kuncir-pink': 100, 'pendek-biru': 110 },
  outfit: { 'kaos-hijau': 40, 'seragam-putih': 50, 'hoodie-merah': 70, 'overall-biru': 80, 'hoodie-ungu': 90, 'jas-putih': 150 },
  glasses: { bulat: 50, kotak: 50, bintang: 80, hitam: 100 },
  hat: { 'topi-ulang-tahun': 40, 'baret-merah': 60 },
  titles: { 'Si Rajin Mampir': 80, 'Si Ilmuwan Cilik': 100, 'Si Berpikir Kritis': 120, 'Si Kilat Hitung': 150, 'Si Penjaga Kota': 180 }
};
const KINDS = { hair: 'hair', outfit: 'outfit', glasses: 'glasses', hat: 'hat', frame: 'frame', pet: 'pet', title: 'titles' };
const enc = s => [s.look.base, s.look.hair, s.look.outfit, s.look.glasses, s.look.hat || '', s.look.frame || '', s.look.pet || ''].join('|');
// migrasi v3: avatar emoji -> karakter manusia; koin avatar lama dikembalikan
if ((db.v || 1) < 3) { const OLD = { '🐼': 80, '🐧': 90, '🐸': 100, '🦁': 120, '🦉': 130, '🐙': 150, '🦄': 200, '🐲': 250 }, EM = ['🐱', '🐶', '🐰', '🦊'];
  for (const c of Object.values(db.classes)) for (const s of Object.values(c.students)) { if (s.look) continue;
    const base = Math.max(0, EM.indexOf(s.avatar)); (s.owned || []).forEach(x => { s.coins += OLD[x] || 0; });
    s.look = { base, hair: BASE_HAIR[base], outfit: 'kaos-kuning', glasses: '' }; s.owned = ['hair:' + BASE_HAIR[base], 'outfit:kaos-kuning']; s.avatar = enc(s); }
  db.v = 3; save(); }
class E extends Error { constructor(c, m) { super(m); this.c = c; } }
const bad = (c, m) => { throw new E(c, m); };

const cls = code => db.classes[String(code || '').toUpperCase().trim()] || bad(404, 'Kelas tidak ditemukan.');
const auth = (c, key) => { if (!key || key !== c.key) bad(403, 'Kunci guru tidak valid.'); };
const stu = (c, sid) => c.students[sid] || bad(403, 'Murid tidak ditemukan di kelas ini.');
const onlineSet = code => new Set([...(conns[code] || [])].filter(x => x.sid).map(x => x.sid));
const activeCount = (c, ev) => { const on = onlineSet(c.code); return Object.keys(ev.players).filter(id => on.has(id)).length; };

function newStudent(c, nick, base) {
  const s = { id: rid(), nick, avatar: '', look: { base, hair: BASE_HAIR[base], outfit: 'kaos-kuning', glasses: '' }, title: 'Warga Baru', level: 1, exp: 0, coins: 0, stars: 0, correct: 0, total: 0,
    owned: ['hair:' + BASE_HAIR[base], 'outfit:kaos-kuning'], ownedTitles: ['Warga Baru'], seen: {}, topics: {}, joined: Date.now() };
  s.avatar = enc(s); c.students[s.id] = s; return s;
}
function addExp(s, x) { s.exp += x; let up = 0; while (s.exp >= need(s.level)) { s.exp -= need(s.level); s.level++; up++; } return up; }
function stat(s, t, ok) { const o = s.topics[t] || (s.topics[t] = { c: 0, t: 0 }); o.t++; s.total++; if (ok) { o.c++; s.correct++; } }

// ---------- tampilan (view) per koneksi ----------
const cmp = (a, b) => b.level - a.level || b.exp - a.exp || b.acc - a.acc || b.stars - a.stars || a.nick.localeCompare(b.nick);
function pubEvent(c, on) {
  const ev = c.event; if (!ev) return null;
  const players = Object.entries(ev.players).filter(([id]) => c.students[id]).map(([id, p]) => ({ id: pidOf(id), nick: c.students[id].nick, avatar: c.students[id].avatar, score: p.score, idx: p.idx, correct: p.correct, done: p.done, online: on.has(id) }));
  return { id: ev.id, type: ev.type, grade: ev.grade, subject: ev.subject, title: ev.title, goal: ev.goal, timer: ev.timer, status: ev.status,
    endsAt: ev.endsAt, nq: ev.qs.length, min: ev.type === 'comp' ? 2 : 1, active: players.filter(p => p.online).length, players,
    coopCorrect: ev.coopCorrect, result: ev.result, qs: ev.status === 'lobby' ? undefined : ev.qs.map(q => ({ q: q.q, opts: q.opts })) };
}
function weak(c) {
  const agg = {};
  Object.values(c.students).forEach(s => Object.entries(s.topics).forEach(([k, v]) => { const o = agg[k] || (agg[k] = { c: 0, t: 0 }); o.c += v.c; o.t += v.t; }));
  return Object.entries(agg).filter(([, v]) => v.t >= 3).map(([k, v]) => ({ t: k, n: v.t, acc: Math.round(100 * v.c / v.t) })).sort((a, b) => a.acc - b.acc).slice(0, 6);
}
function view(c, conn) {
  const on = onlineSet(c.code);
  const lb = Object.values(c.students).map(s => ({ id: pidOf(s.id), nick: s.nick, avatar: s.avatar, title: s.title, level: s.level, exp: s.exp, need: need(s.level),
    stars: s.stars, acc: s.total ? Math.round(100 * s.correct / s.total) : 0, total: s.total, online: on.has(s.id) })).sort(cmp);
  lb.forEach((r, i) => { r.rank = i + 1; });
  const v = { now: Date.now(), code: c.code, name: c.name, open: c.open, grade: c.grade || 0, extra: c.extra || {}, ann: c.ann || [], sandbox: !!c.sandbox, solo: !!c.solo, lb, online: on.size, event: pubEvent(c, on), custom: c.customQs };
  if (conn.teacher) { v.teacher = true; v.weak = weak(c); v.rapor = Object.values(c.students).map(s => raporSum(c, s)).sort((a, b) => a.nick.localeCompare(b.nick)); }
  else { const s = c.students[conn.sid]; v.me = Object.assign({}, s, { seen: undefined, topics: undefined, pid: pidOf(s.id), need: need(s.level) }); }
  return v;
}
const pend = new Set();
function bc(code, now) {
  const run = () => { pend.delete(code); const c = db.classes[code]; if (!c) return;
    for (const conn of conns[code] || []) { try { conn.res.write('data:' + JSON.stringify(view(c, conn)) + '\n\n'); } catch (e) {} } };
  if (now) return run();
  if (pend.has(code)) return; pend.add(code); setTimeout(run, 100);
}

// ---------- acara multiplayer ----------
function finish(c) {
  const ev = c.event; if (!ev || ev.status !== 'running') return;
  ev.status = 'finished';
  const ps = Object.entries(ev.players).filter(([id]) => c.students[id]).map(([id, p]) => ({ id, p, s: c.students[id] }));
  const active = ps.filter(x => x.p.idx > 0);
  const res = { type: ev.type, rows: [] };
  if (ev.type === 'comp') {
    ps.sort((a, b) => b.p.score - a.p.score || b.p.correct - a.p.correct);
    const C = [40, 25, 15], X = [30, 20, 15];
    ps.forEach((x, i) => { const played = x.p.idx > 0; const coins = played ? (C[i] || 8) : 0, exp = played ? (X[i] || 10) : 0;
      x.s.coins += coins; addExp(x.s, exp); res.rows.push({ id: pidOf(x.id), nick: x.s.nick, avatar: x.s.avatar, score: x.p.score, coins, exp }); });
  } else {
    res.success = ev.coopCorrect >= ev.goal; res.boost = active.length >= 2; res.coopCorrect = ev.coopCorrect; res.goal = ev.goal;
    const coins = res.success ? Math.round(25 * (res.boost ? 1.5 : 1)) : 8, exp = res.success ? 40 : 10;
    ps.forEach(x => { const played = x.p.idx > 0; const cc = played ? coins : 0, ee = played ? exp : 0;
      x.s.coins += cc; addExp(x.s, ee); res.rows.push({ id: pidOf(x.id), nick: x.s.nick, avatar: x.s.avatar, score: x.p.score, coins: cc, exp: ee }); });
  }
  ev.result = res; save();
}
setInterval(() => { const n = Date.now(); for (const [k, a] of hits) if (!a.length || n - a[a.length - 1] > 36e5) hits.delete(k); for (const k of Object.keys(pq)) if (n - pq[k].ts > 6e5) delete pq[k]; for (const k of Object.keys(fails)) if (n - fails[k].t > 36e5) delete fails[k]; }, 6e4);
setInterval(() => {
  const now = Date.now();
  for (const c of Object.values(db.classes)) {
    if (c.event && c.event.status === 'running' && now >= c.event.endsAt) { finish(c); bc(c.code); }
    if (c.sandbox && now - c.created > 864e5) delete db.classes[c.code];
  }
}, 1000);

// ---------- rute API ----------
const routes = {}; const route = (m, p, f) => { routes[m + ' ' + p] = f; };
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

const SUBRE = /^(hitung|kata|alam|rukun)\.[1-6]\.(g\d|f|t)$/;
const subId = x => SUBRE.test(x || '') ? x : bad(400, 'Submateri tidak valid.');
const addAnn = (c, a) => { (c.ann = c.ann || []).unshift(Object.assign({ id: rid(), created: Date.now() }, a)); c.ann.length = Math.min(c.ann.length, 60); };
const annSoal = (c, sub, name, n, how) => { const a = (c.ann || [])[0];
  if (a && a.type === 'soal' && a.sub === sub && a.how === how && Date.now() - a.created < 6e5) { a.n += n; a.created = Date.now(); a.note = `Guru menambah ${a.n} soal ${how}.`; }
  else addAnn(c, { type: 'soal', sub, how, n, title: 'Soal baru: ' + str(name, 80), note: `Guru menambah ${n} soal ${how}.` }); };
const annIn = b => { const title = str(b.title, 60); if (title.length < 3) bad(400, 'Judul minimal 3 huruf.'); const due = str(b.due, 10);
  if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) bad(400, 'Format tanggal tidak valid.'); return { title, note: str(b.note, 300), due }; };
route('POST', '/api/ann/add', b => { const c = cls(b.code); auth(c, b.key); addAnn(c, Object.assign({ type: 'tugas' }, annIn(b))); save(); bc(c.code); return {}; });
route('POST', '/api/ann/edit', b => { const c = cls(b.code); auth(c, b.key); const a = (c.ann || []).find(x => x.id === b.id && x.type === 'tugas') || bad(404, 'Pengumuman tidak ditemukan.');
  Object.assign(a, annIn(b), { edited: Date.now() }); save(); bc(c.code); return {}; });
route('POST', '/api/ann/del', b => { const c = cls(b.code); auth(c, b.key); c.ann = (c.ann || []).filter(x => x.id !== b.id); save(); bc(c.code); return {}; });
route('POST', '/api/class/quota', b => { const c = cls(b.code); auth(c, b.key); const sub = subId(b.sub), n = clamp(+b.n || 5, 1, 50);
  (c.extra = c.extra || {})[sub] = (c.extra[sub] || 0) + n; annSoal(c, sub, b.subName, n, 'latihan otomatis'); save(); bc(c.code); return {}; });
route('GET', '/api/shop', () => Object.assign({}, SHOP, { pool: POOL }));
route('POST', '/api/class/create', b => {
  const name = clean(str(b.name, 40), 'Nama kelas'); if (name.length < 2) bad(400, 'Nama kelas minimal 2 huruf.');
  const code = newCode(), key = rid() + rid();
  db.classes[code] = { code, name, key, grade: clamp(+b.grade || 1, 1, 6), open: true, created: Date.now(), students: {}, customQs: [], event: null }; save();
  return { code, key, name };
});
route('POST', '/api/teacher/list', b => ({ rows: (b.items || []).map(i => { const c = db.classes[i.code]; return c && c.key === i.key ? { code: c.code, key: c.key, name: c.name, grade: c.grade, open: c.open, students: Object.keys(c.students).length } : null; }).filter(Boolean) }));
route('POST', '/api/class/toggle', b => { const c = cls(b.code); auth(c, b.key); c.open = !!b.open; save(); bc(c.code); return {}; });
route('POST', '/api/class/setgrade', b => { const c = cls(b.code); auth(c, b.key); const g = +b.grade; if (c.sandbox || !(g >= 1 && g <= 6)) bad(400, 'Pilih kelas 1 sampai 6.'); c.grade = g; save(); bc(c.code); return {}; });
route('POST', '/api/class/qadd', b => {
  const c = cls(b.code); auth(c, b.key);
  const q = str(b.q, 200), right = str(b.right, 80), wrong = (b.wrong || []).map(x => str(x, 80)).filter(Boolean);
  const g = +b.grade, sub = str(b.subject, 10);
  if (!q || !right || wrong.length < 3 || !(g >= 1 && g <= 6) || !['hitung', 'kata', 'alam', 'rukun'].includes(sub)) bad(400, 'Lengkapi soal, jawaban benar, dan 3 jawaban salah.');
  const sid = b.sub ? subId(b.sub) : `${sub}.${g}.f`;
  c.customQs.push({ id: rid(), grade: g, subject: sub, sub: sid, q, right, wrong: wrong.slice(0, 3) });
  (c.extra = c.extra || {})[sid] = (c.extra[sid] || 0) + 1; annSoal(c, sid, b.subName || sid, 1, 'manual'); save(); bc(c.code); return {};
});
route('POST', '/api/class/qdel', b => { const c = cls(b.code); auth(c, b.key); c.customQs = c.customQs.filter(x => x.id !== b.id); save(); bc(c.code); return {}; });

// ---------- akun mandiri (v4) ----------
// Profil murid disimpan SEKALI di db.accounts; kelas hanya menyimpan stub {acc}. Di memori, murid di kelas = objek profil yang sama,
// jadi progres (level, koin, soal) otomatis ikut ke kelas mana pun yang dimasuki.
db.accounts = db.accounts || {}; const bySid = {};
function repl(k, val) { if (k === 'students' && val && typeof val === 'object') { const o = {}; for (const [id, s] of Object.entries(val)) o[id] = s.acc ? { acc: s.acc } : s; return o; } return val; }
for (const c of Object.values(db.classes)) for (const [id, s] of Object.entries(c.students)) if (s.acc && Object.keys(s).length === 1) { if (db.accounts[s.acc]) c.students[id] = db.accounts[s.acc].profile; else delete c.students[id]; }
for (const a of Object.values(db.accounts)) bySid[a.sid] = a;
const pinHash = (pin, salt) => crypto.scryptSync(pin, salt, 32).toString('hex'), fails = {};
const acctOut = a => ({ sid: a.sid, username: a.username, code: a.code, grade: a.grade, classes: (a.classes || []).filter(k => db.classes[k]).map(k => ({ code: k, name: db.classes[k].name, grade: db.classes[k].grade, open: db.classes[k].open })) });
const accBy = sid => bySid[sid] || bad(403, 'Akun tidak ditemukan. Silakan masuk lagi, ya.');
route('POST', '/api/account/register', b => {
  const u = str(b.username, 14).toLowerCase(); if (!/^[a-z0-9_]{3,14}$/.test(u)) bad(400, 'Username 3–14 karakter: huruf kecil, angka, atau _.'); clean(u, 'Username');
  if (!/^\d{4}$/.test(String(b.pin))) bad(400, 'PIN harus 4 angka.'); if (db.accounts[u]) bad(409, 'Username itu sudah dipakai. Coba yang lain, ya!');
  const nick = clean(str(b.nick, 14)); if (nick.length < 2) bad(400, 'Nama panggilan minimal 2 huruf.');
  const base = +b.base; if (!Number.isInteger(base) || base < 0 || base > 3) bad(400, 'Pilih karakter awal dulu.');
  const grade = clamp(Math.floor(+b.grade) || 1, 1, 6), code = newCode();
  const c = db.classes[code] = { code, name: 'Mandiri', key: rid(), grade, open: true, solo: true, created: Date.now(), students: {}, customQs: [], event: null };
  const s = newStudent(c, nick, base), salt = rid(); s.acc = u;
  const a = db.accounts[u] = { username: u, salt, hash: pinHash(String(b.pin), salt), sid: s.id, code, grade, classes: [], created: Date.now(), profile: s };
  bySid[s.id] = a; save(); return acctOut(a);
});
route('POST', '/api/account/login', b => {
  const u = str(b.username, 14).toLowerCase(), f = fails[u] || (fails[u] = { n: 0, t: 0 });
  if (f.n >= 5 && Date.now() - f.t < 6e4) bad(429, 'Terlalu banyak PIN salah. Tunggu semenit, ya.');
  const a = db.accounts[u]; if (!a || !crypto.timingSafeEqual(Buffer.from(pinHash(String(b.pin), a.salt)), Buffer.from(a.hash))) { f.n++; f.t = Date.now(); bad(401, 'Username atau PIN salah.'); }
  f.n = 0; return acctOut(a);
});
route('POST', '/api/account/me', b => acctOut(accBy(b.sid)));
route('POST', '/api/account/join', b => {
  const a = accBy(b.sid), code = str(b.code, 6).toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(code)) bad(400, 'Kode kelas harus 6 karakter (huruf/angka).');
  const c = db.classes[code]; if (!c || c.sandbox || c.solo) bad(404, 'Kode kelas tidak ditemukan. Cek lagi kode dari gurumu, ya!');
  if (!c.students[a.sid]) { if (!c.open) bad(403, 'Kelas ini sudah ditutup oleh guru.'); c.students[a.sid] = a.profile; if (!a.classes.includes(code)) a.classes.push(code); save(); bc(code); }
  return acctOut(a);
});
route('POST', '/api/account/leave', b => {
  const a = accBy(b.sid), code = str(b.code, 6).toUpperCase(), c = db.classes[code];
  if (c && !c.solo && c.students[a.sid]) { delete c.students[a.sid]; a.classes = a.classes.filter(k => k !== code); save(); bc(code); }
  return acctOut(a);
});
route('POST', '/api/account/grade', b => { const a = accBy(b.sid), g = +b.grade; if (!(g >= 1 && g <= 6)) bad(400, 'Pilih kelas 1 sampai 6.'); a.grade = g; db.classes[a.code].grade = g; save(); bc(a.code); return acctOut(a); });
route('POST', '/api/global', b => {
  const a = accBy(b.sid), g = clamp(Math.floor(+b.grade) || 0, 0, 6);
  const rows = Object.values(db.accounts).filter(x => !g || x.grade === g).map(x => { const s = x.profile; return { id: crypto.createHash('sha1').update(x.sid).digest('hex').slice(0, 8), nick: s.nick, avatar: s.avatar, title: s.title, level: s.level, exp: s.exp, need: need(s.level), stars: s.stars, acc: s.total ? Math.round(100 * s.correct / s.total) : 0, total: s.total, grade: x.grade, mine: x === a }; }).sort(cmp);
  rows.forEach((r, i) => { r.rank = i + 1; }); const me = rows.find(r => r.mine) || null; rows.forEach(r => { delete r.mine; });
  return { grade: g, total: rows.length, lb: rows.slice(0, 50), me, meId: me ? me.id : null };
});
// ---------- item eksklusif, gacha, teman, hadiah, rapor ----------
const POOL = { // semua item gacha: id -> kelangkaan (1 Biasa, 2 Langka, 3 Epik, 4 Legendaris)
  outfit: { 'pelangi-ceria': 1, 'kaos-oranye': 1, 'dokter-putih': 2, 'pemadam-kuning': 2, 'pilot-biru': 2, 'koki-putih': 2, 'polisi-biru': 2, 'astronot-putih': 3, 'hero-merah': 3, 'hero-biru': 3, 'ninja-hitam': 3, 'penyihir-ungu': 3, 'raja-emas': 4, 'robot-perak': 4 },
  hat: { 'topi-ulang-tahun': 1, 'baret-merah': 1, 'helm-merah': 2, 'topi-pilot': 2, 'topi-koki': 2, 'topi-polisi': 2, 'topi-dokter': 2, 'telinga-kucing': 2, 'helm-astronot': 3, 'bandana-ninja': 3, 'topi-penyihir': 3, 'mahkota-emas': 4 },
  glasses: { hati: 2, goggle: 2, topeng: 3, visor: 4 },
  hair: { 'kuncir-merah': 2, 'panjang-biru': 3, 'keriting-pink': 3, 'jabrik-pelangi': 4 },
  frame: { hijau: 1, biru: 2, api: 3, bintang: 3, emas: 4 },
  pet: { 'anak-ayam': 1, kucing: 2, anjing: 2, kelinci: 2, panda: 3, rubah: 3, unicorn: 4, naga: 4 }
};
const DUST = [5, 15, 40, 100], DUSTBUY = [20, 60, 160, 400], ITEMS = Object.entries(POOL).flatMap(([k, m]) => Object.entries(m).map(([id, r]) => ({ k, id, r: r - 1 })));
const todayStr = () => new Date().toISOString().slice(0, 10);
const bcAcc = a => { [a.code, ...a.classes].forEach(k => db.classes[k] && bc(k)); };
route('POST', '/api/gacha', b => {
  const c = cls(b.code), s = stu(c, b.sid), n = +b.n === 10 ? 10 : 1, today = todayStr();
  if (s.gDay !== today) { s.gDay = today; s.gToday = 0; s.gFree = false; }
  const free = n === 1 && !!b.free && !s.gFree, cost = free ? 0 : n === 10 ? 450 : 50;
  if (b.free && !free) bad(409, 'Putaran gratis hari ini sudah dipakai.');
  if (s.gToday + n > 30) bad(429, 'Batas putar hari ini 30 kali. Besok lagi, ya!');
  if (s.coins < cost) bad(400, 'Star Coin belum cukup. Ayo main lagi!');
  s.coins -= cost; if (free) s.gFree = true; s.gToday += n; s.dust = s.dust || 0; s.pity = s.pity || 0; const results = [];
  for (let i = 0; i < n; i++) {
    s.pity++; const x = crypto.randomInt(100); let r = x < 2 ? 3 : x < 12 ? 2 : x < 40 ? 1 : 0; if (s.pity >= 30 && r < 2) r = 2; if (r >= 2) s.pity = 0;
    const list = ITEMS.filter(it => it.r === r), it = list[crypto.randomInt(list.length)], key = it.k + ':' + it.id, dup = s.owned.includes(key);
    if (dup) s.dust += DUST[r]; else s.owned.push(key); results.push({ kind: it.k, item: it.id, r, dup, dust: dup ? DUST[r] : 0 });
  }
  save(); bc(c.code); return { results, coins: s.coins, dust: s.dust, left: 30 - s.pity };
});
route('POST', '/api/dust', b => {
  const c = cls(b.code), s = stu(c, b.sid), r = ((POOL[b.kind] || {})[b.item] || 0) - 1; if (r < 0) bad(400, 'Barang tidak ada.');
  const key = b.kind + ':' + b.item; if (s.owned.includes(key)) bad(400, 'Sudah dimiliki.'); if ((s.dust || 0) < DUSTBUY[r]) bad(400, 'Debu bintang belum cukup. Ayo putar gacha!');
  s.dust -= DUSTBUY[r]; s.owned.push(key); save(); bc(c.code); return {};
});
const pubAcc = x => { const s = x.profile; return { username: x.username, nick: s.nick, avatar: s.avatar, title: s.title, level: s.level, grade: x.grade, online: Object.values(conns).some(set => [...set].some(k => k.sid === x.sid)) }; };
const fl = s => { s.friends = s.friends || []; s.reqIn = s.reqIn || []; return s; };
route('POST', '/api/friend/add', b => {
  const a = accBy(b.sid), u = str(b.username, 14).toLowerCase(), t = db.accounts[u]; if (!t || t === a) bad(404, 'Username tidak ditemukan. Cek lagi ejaannya, ya!');
  const p = fl(a.profile), q = fl(t.profile); if (p.friends.includes(u)) bad(409, 'Kalian sudah berteman!');
  if (p.reqIn.includes(u)) { p.reqIn = p.reqIn.filter(x => x !== u); p.friends.push(u); q.friends.push(a.username); }
  else if (!q.reqIn.includes(a.username)) { if (q.reqIn.length >= 20) bad(429, 'Temanmu punya terlalu banyak permintaan.'); q.reqIn.push(a.username); }
  save(); bcAcc(a); bcAcc(t); return {};
});
route('POST', '/api/friend/answer', b => {
  const a = accBy(b.sid), u = str(b.username, 14).toLowerCase(), t = db.accounts[u], p = fl(a.profile); p.reqIn = p.reqIn.filter(x => x !== u);
  if (b.yes && t) { fl(t.profile); if (!p.friends.includes(u)) p.friends.push(u); if (!t.profile.friends.includes(a.username)) t.profile.friends.push(a.username); }
  save(); bcAcc(a); if (t) bcAcc(t); return {};
});
route('POST', '/api/friend/remove', b => {
  const a = accBy(b.sid), u = str(b.username, 14).toLowerCase(), t = db.accounts[u]; fl(a.profile).friends = a.profile.friends.filter(x => x !== u);
  if (t) { fl(t.profile).friends = t.profile.friends.filter(x => x !== a.username); } save(); bcAcc(a); if (t) bcAcc(t); return {};
});
route('POST', '/api/friend/list', b => { const a = accBy(b.sid), p = fl(a.profile), get = us => us.map(u => db.accounts[u]).filter(Boolean).map(pubAcc); return { friends: get(p.friends), req: get(p.reqIn) }; });
route('POST', '/api/gift', b => {
  const a = accBy(b.sid), p = a.profile, to = str(b.to, 14).toLowerCase(), t = db.accounts[to];
  if (!t || !fl(p).friends.includes(to)) bad(403, 'Hadiah hanya bisa dikirim ke teman.');
  const today = todayStr(); if (p.gfDay !== today) { p.gfDay = today; p.gfN = 0; } if (p.gfN >= 3) bad(429, 'Batas kirim hadiah hari ini 3 kali. Besok lagi, ya!');
  const k = KINDS[b.kind]; if (!k || k === 'titles') bad(400, 'Jenis barang tidak dikenal.'); const key = k + ':' + b.item, r = t.profile;
  if (r.owned.includes(key)) bad(409, 'Temanmu sudah punya barang ini.');
  if (b.mode === 'buy') { const price = (SHOP[k] || {})[b.item]; if (price == null) bad(400, 'Barang ini tidak dijual di toko.'); if (p.coins < price) bad(400, 'Star Coin belum cukup.'); p.coins -= price; }
  else { if (key === 'outfit:kaos-kuning' || key === 'hair:' + BASE_HAIR[p.look.base] || !p.owned.includes(key)) bad(400, 'Barang ini tidak bisa dikirim (belum dimiliki atau barang awal).');
    p.owned = p.owned.filter(x => x !== key); if (p.look[k] === b.item) { p.look[k] = k === 'hair' ? BASE_HAIR[p.look.base] : k === 'outfit' ? 'kaos-kuning' : ''; p.avatar = enc(p); } }
  r.owned.push(key); (r.giftIn = r.giftIn || []).unshift({ from: p.nick, kind: k, item: b.item, ts: Date.now() }); r.giftIn.length = Math.min(r.giftIn.length, 20); p.gfN++;
  save(); bcAcc(a); bcAcc(t); return { left: 3 - p.gfN };
});
// ---------- rapor ----------
const raporRows = (c, s) => { const g = c.grade || 1, rows = [];
  for (const k of Object.keys(BANK.SUBJ)) for (const cat of BANK.catalog(k, g)) { if (cat.id.endsWith('.t')) continue; const o = (s.sub || {})[cat.id] || { u: 0, c: 0, t: 0 }, tot = Math.min(cat.cap, 25) + ((c.extra || {})[cat.id] || 0);
    rows.push({ k, name: cat.name, u: Math.min(o.u, tot), tot, c: o.c, t: o.t, acc: o.t ? Math.round(100 * o.c / o.t) : null }); } return rows; };
const raporSum = (c, s) => { const rows = raporRows(c, s), pl = rows.filter(x => x.t >= 5);
  return { id: pidOf(s.id), nick: s.nick, avatar: s.avatar, level: s.level, total: s.total, acc: s.total ? Math.round(100 * s.correct / s.total) : 0, note: (c.notes || {})[s.id] || '', started: rows.filter(x => x.t).length, done: rows.filter(x => x.tot && x.u >= x.tot).length, nsub: rows.length,
    strengths: pl.filter(x => x.acc >= 80).sort((a, b) => b.acc - a.acc).slice(0, 3).map(x => `${x.name} (${x.acc}%)`), weak: pl.filter(x => x.acc < 70).sort((a, b) => a.acc - b.acc).slice(0, 3).map(x => `${x.name} (${x.acc}%)`) }; };
route('POST', '/api/rapor/note', b => { const c = cls(b.code); auth(c, b.key); const s = Object.values(c.students).find(x => pidOf(x.id) === b.pid) || bad(404, 'Murid tidak ditemukan.'); (c.notes = c.notes || {})[s.id] = str(b.note, 300); save(); bc(c.code); return {}; });
function makePdf(c, list) { // penulis PDF mini (teks + kotak), tanpa dependensi
  const pages = []; let ops, y; const np = () => { ops = []; pages.push(ops); y = 800; };
  const T = (t, x, size, bold, col) => ops.push({ t, x, y, size, bold, col }), Rc = (x, yy, w, h, col) => ops.push({ r: [x, yy, w, h], col });
  const wrap = (txt, size, width) => { const max = Math.floor(width / (size * .5)), out = []; let line = ''; for (const w of String(txt).split(/\s+/)) { if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; };
  const P = (txt, size = 11, o = {}) => { for (const l of wrap(txt, size, o.w || 500)) { if (y < 60) np(); T(l, o.x || 48, size, o.b, o.col); y -= size + 5; } };
  const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  list.forEach(s => { np(); Rc(0, 790, 595, 52, [.23, .51, .96]); y = 812; T('KOTA CERIA  -  Rapor Belajar', 48, 18, true, [1, 1, 1]); y = 764;
    const sm = raporSum(c, s), rows = raporRows(c, s);
    P(s.nick, 22, { b: true }); P(`${c.name}  |  Kelas ${c.grade || '-'}  |  Level ${s.level}  |  ${date}`, 10, { col: [.4, .4, .4] }); y -= 4;
    P(`Soal dikerjakan: ${s.total}    Akurasi keseluruhan: ${sm.acc}%    Submateri tuntas: ${sm.done} dari ${sm.nsub}`, 11); y -= 8;
    for (const k of Object.keys(BANK.SUBJ)) { P(`${BANK.SUBJ[k].n} - ${BANK.SUBJ[k].d}`, 13, { b: true, col: [.1, .3, .7] });
      for (const r of rows.filter(x => x.k === k)) { if (y < 70) np(); T(r.name, 56, 10); Rc(260, y - 2, 110, 8, [.9, .9, .9]); Rc(260, y - 2, 110 * (r.tot ? r.u / r.tot : 0), 8, [1, .48, .1]); T(`${r.u}/${r.tot} soal`, 380, 10);
        T(r.acc == null ? 'belum dikerjakan' : `akurasi ${r.acc}%`, 458, 10, false, r.acc != null && r.acc < 70 ? [.85, .2, .3] : r.acc == null ? [.5, .5, .5] : [.1, .5, .25]); y -= 16; } y -= 4; }
    P('Kelebihan', 13, { b: true }); (sm.strengths.length ? sm.strengths : ['Belum cukup data (minimal 5 soal per submateri).']).forEach(x => P('- ' + x, 11, { x: 56 })); y -= 4;
    P('Perlu ditingkatkan', 13, { b: true }); (sm.weak.length ? sm.weak.map(x => `${x}. Saran: ulangi sampai akurasi di atas 80%.`) : ['Belum ada submateri dengan akurasi rendah. Pertahankan!']).forEach(x => P('- ' + x, 11, { x: 56 })); y -= 4;
    P('Catatan guru', 13, { b: true }); P(sm.note || '-', 11, { x: 56 }); });
  const f = s => String(s).normalize('NFKD').replace(/[^\x20-\x7E]/g, '').replace(/([\\()])/g, '\\$1');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', null, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'], kids = [];
  pages.forEach(p => { const ct = p.map(o => o.r ? `${(o.col || [0, 0, 0]).join(' ')} rg ${o.r.join(' ')} re f` : `BT /F${o.bold ? 2 : 1} ${o.size} Tf ${(o.col || [.1, .1, .1]).join(' ')} rg ${o.x} ${o.y} Td (${f(o.t)}) Tj ET`).join('\n');
    objs.push(`<< /Length ${Buffer.byteLength(ct)} >>\nstream\n${ct}\nendstream`); const ci = objs.length; objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ci} 0 R >>`); kids.push(objs.length); });
  objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const off = []; objs.forEach((o, i) => { off.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xr = Buffer.byteLength(out); out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}
route('POST', '/api/admin/backup', b => { if (!process.env.ADMIN_TOKEN || b.token !== process.env.ADMIN_TOKEN) bad(403, 'Tidak diizinkan.'); return JSON.parse(JSON.stringify(db, repl)); });
route('POST', '/api/admin/restore', b => { if (!process.env.ADMIN_TOKEN || b.token !== process.env.ADMIN_TOKEN) bad(403, 'Tidak diizinkan.');
  const d = b.data; if (!d || typeof d !== 'object' || !d.classes || typeof d.classes !== 'object') bad(400, 'Data cadangan tidak valid.');
  try { fs.writeFileSync(DBF + '.pre-restore', JSON.stringify(db, repl)); } catch (e) {} fs.writeFileSync(DBF, JSON.stringify(d)); setTimeout(() => process.exit(0), 400); return { ok: true, catatan: 'Data dipulihkan. Server akan restart otomatis.' }; });
route('POST', '/api/collect', b => {
  const c = cls(b.code), s = stu(c, b.sid); const lc = s.lastCol && typeof s.lastCol === 'object' ? s.lastCol : (s.lastCol = {}); if (Date.now() - (lc[b.kind] || 0) < 2500) bad(429, 'Sabar ya, hadiah berikutnya belum siap.');
  const cl = s.claim = s.claim || { dex: 0, village: 0 }, cn = s.cnt || {}; const kd2 = b.kind === 'dex' ? ['alam', 8] : b.kind === 'village' ? ['rukun', 5] : null;
  if (kd2 && (cn[kd2[0]] || 0) < (cl[b.kind] + 1) * kd2[1]) bad(403, 'Jawab benar dulu untuk membuka hadiah ini.'); if (kd2) cl[b.kind]++;
  if (b.kind === 'dex') { s.dex = s.dex || []; const all = [...Array(12).keys()], left = all.filter(i => !s.dex.includes(i)), pool = left.length ? left : all, id = pool[Math.floor(Math.random() * pool.length)], isNew = !s.dex.includes(id);
    if (isNew) s.dex.push(id); lc[b.kind] = Date.now(); save(); bc(c.code); return { id, isNew }; }
  if (b.kind === 'village') { s.village = s.village || []; const id = s.village.length % 8; if (s.village.length < 60) s.village.push(id); lc[b.kind] = Date.now(); save(); bc(c.code); return { id }; }
  bad(400, 'Jenis hadiah tidak dikenal.');
});
route('POST', '/api/join', b => {
  const code = str(b.code, 6).toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) bad(400, 'Kode kelas harus 6 karakter (huruf/angka).');
  const c = db.classes[code];
  if (!c || c.sandbox || c.solo) bad(404, 'Kode kelas tidak ditemukan. Cek lagi kode dari gurumu, ya!');
  if (b.sid && c.students[b.sid]) return { sid: b.sid };
  if (!c.open) bad(403, 'Kelas ini sudah ditutup oleh guru.');
  const nick = clean(str(b.nick, 14)); if (nick.length < 2) bad(400, 'Nama panggilan minimal 2 huruf.');
  if (Object.values(c.students).some(s => s.nick.toLowerCase() === nick.toLowerCase())) bad(409, 'Nama itu sudah dipakai di kelas ini. Coba nama lain.');
  const base = +b.base; if (!Number.isInteger(base) || base < 0 || base > 3) bad(400, 'Pilih karakter awal dulu.');
  const s = newStudent(c, nick, base); save(); bc(code); return { sid: s.id };
});
route('POST', '/api/sandbox', b => {
  const code = newCode(); const c = db.classes[code] = { code, name: 'Sandbox Demo', key: rid(), grade: 0, open: true, sandbox: true, created: Date.now(), students: {}, customQs: [], event: null };
  const s = newStudent(c, clean(str(b.nick, 14)) || 'Tamu', clamp(Math.floor(+b.base) || 0, 0, 3)); save(); return { code, sid: s.id };
});
route('POST', '/api/q', b => {
  const c = cls(b.code), s = stu(c, b.sid), sub = subId(b.sub), [k, g] = sub.split('.'), gi = +g;
  if (c.grade && c.grade !== gi) bad(409, `Kelasmu sekarang Kelas ${c.grade}. Muat ulang halaman, ya!`);
  const cat = BANK.catalog(k, gi).find(x => x.id === sub) || bad(400, 'Submateri tidak ditemukan.');
  if (sub.endsWith('.t') && !c.customQs.some(x => x.sub === sub)) bad(400, 'Belum ada soal dari guru di sini.');
  let q, t = 0; do q = BANK.genSub(cat, gi, c.customQs); while (q.id === (pq[s.id] || {}).qid && t++ < 10);
  const tok = rid(); pq[s.id] = { tok, qid: q.id, a: q.a, sub, t: q.t, ts: Date.now() };
  const out = Object.assign({}, q, { a: undefined, tok }); if (KC_TEST) out._a = q.a; return out;
});
route('POST', '/api/answer', b => {
  const c = cls(b.code), s = stu(c, b.sid), p = pq[s.id];
  if (!p || p.tok !== b.tok || Date.now() - p.ts > 6e5) bad(409, 'Soal sudah tidak berlaku. Ayo ambil soal baru!');
  const gi = +p.sub.split('.')[1]; if (c.grade && c.grade !== gi) bad(409, `Kelasmu sekarang Kelas ${c.grade}. Muat ulang halaman, ya!`);
  delete pq[s.id]; // satu soal hanya bisa dijawab sekali
  const ok = Math.floor(+b.choice) === p.a, h = hash(p.qid), kd = p.sub.split('.')[0];
  stat(s, p.t, ok);
  let coins = 0, exp = ok ? 5 : 2, first = false;
  if (ok) { first = !s.seen[h]; s.seen[h] = 1; coins = first ? 10 : 1; exp = first ? 20 : 5; if (first) s.stars++; (s.cnt = s.cnt || {})[kd] = (s.cnt[kd] || 0) + 1; }
  const o = (s.sub = s.sub || {})[p.sub] || (s.sub[p.sub] = { u: 0, c: 0, t: 0 }); o.t++; if (ok) { o.c++; if (first) o.u++; }
  s.coins += coins; const up = addExp(s, exp); save(); bc(c.code);
  return { coins, exp, first, up, level: s.level, a: p.a, ok };
});
route('POST', '/api/buy', b => {
  const c = cls(b.code), s = stu(c, b.sid), k = KINDS[b.kind] || bad(400, 'Jenis barang tidak dikenal.'), price = (SHOP[k] || {})[b.item]; if (price == null) bad(400, 'Barang tidak ada.');
  const list = k === 'titles' ? s.ownedTitles : s.owned, key = k === 'titles' ? b.item : k + ':' + b.item;
  if (list.includes(key)) bad(400, 'Sudah dimiliki.'); if (s.coins < price) bad(400, 'Star Coin belum cukup. Ayo main lagi!');
  s.coins -= price; list.push(key); save(); bc(c.code); return {};
});
route('POST', '/api/equip', b => {
  const c = cls(b.code), s = stu(c, b.sid);
  if (b.kind === 'title') { if (!s.ownedTitles.includes(b.item)) bad(400, 'Belum dimiliki.'); s.title = b.item; }
  else { const k = KINDS[b.kind]; if (!k || k === 'titles') bad(400, 'Jenis barang tidak dikenal.'); const none = ['glasses', 'hat', 'frame', 'pet'].includes(k) && b.item === 'none';
    if (!none && !s.owned.includes(k + ':' + b.item)) bad(400, 'Belum dimiliki.'); s.look[k] = none ? '' : b.item; s.avatar = enc(s); }
  save(); bc(c.code); return {};
});

route('POST', '/api/event/create', b => {
  const c = cls(b.code); auth(c, b.key);
  if (c.sandbox) bad(400, 'Sandbox tidak mendukung acara multiplayer.');
  if (c.event && ['lobby', 'running'].includes(c.event.status)) bad(409, 'Masih ada acara aktif. Tutup dulu acara sebelumnya.');
  const qs = (b.qs || []).filter(q => q && typeof q.q === 'string' && Array.isArray(q.opts) && q.opts.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4)
    .slice(0, 30).map(q => ({ q: str(q.q, 200), opts: q.opts.map(o => str(o, 80)), a: q.a, t: str(q.t, 20) }));
  if (qs.length < 3) bad(400, 'Acara butuh minimal 3 soal.');
  const type = b.type === 'coop' ? 'coop' : 'comp';
  c.event = { id: rid(), type, grade: c.grade || clamp(+b.grade || 1, 1, 6), subject: str(b.subject, 10) || 'mix', title: str(b.title, 40) || (type === 'comp' ? 'Adu Cepat' : 'Misi Bersama'),
    qs, timer: clamp(+b.timer || 120, 30, 1800), goal: type === 'coop' ? clamp(+b.goal || 10, 3, 60) : qs.length, status: 'lobby', players: {}, coopCorrect: 0 };
  save(); bc(c.code); return {};
});
route('POST', '/api/event/join', b => {
  const c = cls(b.code), s = stu(c, b.sid), ev = c.event;
  if (!ev || !(ev.status === 'lobby' || (ev.status === 'running' && ev.type === 'coop'))) bad(400, 'Tidak ada acara yang bisa diikuti sekarang.');
  if (!ev.players[s.id]) ev.players[s.id] = { score: 0, idx: 0, correct: 0, done: false };
  save(); bc(c.code); return {};
});
route('POST', '/api/event/leave', b => { const c = cls(b.code); if (c.event && c.event.status === 'lobby') delete c.event.players[b.sid]; save(); bc(c.code); return {}; });
route('POST', '/api/event/start', b => {
  const c = cls(b.code); auth(c, b.key); const ev = c.event;
  if (!ev || ev.status !== 'lobby') bad(400, 'Tidak ada acara di lobi.');
  const n = activeCount(c, ev), min = ev.type === 'comp' ? 2 : 1;
  if (n < min) bad(400, `Pemain aktif: ${n} / ${min} minimum. Tunggu murid lain bergabung.`);
  ev.status = 'running'; ev.endsAt = Date.now() + ev.timer * 1000; save(); bc(c.code); return {};
});
route('POST', '/api/event/answer', b => {
  const c = cls(b.code), s = stu(c, b.sid), ev = c.event;
  if (!ev || ev.status !== 'running') bad(400, 'Acara belum/sudah selesai.');
  if (Date.now() >= ev.endsAt) { finish(c); bc(c.code); bad(400, 'Waktu habis!'); }
  const p = ev.players[s.id]; if (!p || p.done) bad(400, 'Kamu tidak sedang bermain.');
  const q = ev.qs[p.idx % ev.qs.length], ok = +b.choice === q.a;
  p.idx++; stat(s, q.t || (ev.grade + '|' + ev.subject), ok);
  if (ok) { p.correct++; p.score += 10; if (ev.type === 'coop') ev.coopCorrect++; }
  if (ev.type === 'comp' && p.idx >= ev.qs.length) p.done = true;
  if (ev.type === 'coop' && ev.coopCorrect >= ev.goal) finish(c);
  else if (ev.type === 'comp' && Object.values(ev.players).every(x => x.done)) finish(c);
  save(); bc(c.code); return { ok, a: q.a };
});
route('POST', '/api/event/close', b => {
  const c = cls(b.code); auth(c, b.key); const ev = c.event; if (!ev) return {};
  if (ev.status === 'running') finish(c); else c.event = null;
  save(); bc(c.code); return {};
});

// ---------- HTTP ----------
const body = (req, max = 3e5) => new Promise((ok, no) => { let d = ''; req.on('data', x => { d += x; if (d.length > max) { req.destroy(); no(new E(413, 'Terlalu besar')); } }); req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(new E(400, 'JSON tidak valid')); } }); });
const json = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };

function stream(req, res, u) {
  const q = u.searchParams, c = db.classes[String(q.get('code') || '').toUpperCase()];
  const teacher = c && q.get('key') && q.get('key') === c.key, sid = q.get('sid');
  if (!c || !(teacher || (sid && c.students[sid]))) return json(res, 403, { error: 'Akses ditolak' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 2000\n\n');
  const conn = { res, sid: teacher ? null : sid, teacher: !!teacher };
  (conns[c.code] || (conns[c.code] = new Set())).add(conn);
  res.write('data:' + JSON.stringify(view(c, conn)) + '\n\n');
  bc(c.code);
  const hb = setInterval(() => { try { res.write(': ping\n\n'); } catch (e) {} }, 20000);
  req.on('close', () => { clearInterval(hb); conns[c.code].delete(conn); bc(c.code); });
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (u.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  try { if (u.pathname.startsWith('/api/')) { limit(req, 'all', 6000, 6e4); const lm = LIM[u.pathname]; if (lm) limit(req, u.pathname, lm[0], lm[1]); } } catch (e) { return json(res, e.c || 429, { error: e.message }); }
  if (u.pathname === '/api/stream') return stream(req, res, u);
  if (req.method === 'POST' && u.pathname === '/api/rapor') {
    try { const b = await body(req), c = cls(b.code); auth(c, b.key);
      const all = Object.values(c.students).sort((x, y) => x.nick.localeCompare(y.nick)), list = b.all ? all : [all.find(s => pidOf(s.id) === b.pid) || bad(404, 'Murid tidak ditemukan.')];
      if (!list.length) bad(400, 'Belum ada murid di kelas ini.'); const pdf = makePdf(c, list);
      res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': pdf.length, 'Cache-Control': 'no-store' }); return res.end(pdf);
    } catch (e) { if (!e.c) console.error(e); return json(res, e.c || 500, { error: e.c ? e.message : 'Terjadi kesalahan di server.' }); } }
  const f = routes[req.method + ' ' + u.pathname];
  if (f) {
    try { const b = req.method === 'POST' ? await body(req, u.pathname.startsWith('/api/admin/') ? 5e7 : undefined) : Object.fromEntries(u.searchParams); json(res, 200, f(b) || {}); }
    catch (e) { if (!e.c) console.error(e); json(res, e.c || 500, { error: e.c ? e.message : 'Terjadi kesalahan di server.' }); }
    return;
  }
  let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
  const fp = path.normalize(path.join(PUB, p));
  if (!fp.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Tidak ditemukan'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log('\n🏙️  KOTA CERIA berjalan!\n   Di komputer ini : http://localhost:' + PORT);
  Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).forEach(i => console.log('   Di jaringan LAN : http://' + i.address + ':' + PORT + '   <- buka dari HP/laptop lain'));
  console.log('\n   Data tersimpan di data.json. Hentikan dengan Ctrl+C.\n');
});
