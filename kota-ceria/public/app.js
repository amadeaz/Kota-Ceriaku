
'use strict';
/* ===== util ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const U = p => String(window.KC_API || '').replace(/\/+$/, '') + p;
const api = async (p, b) => { let r; try { r = await fetch(U('/api/' + p), b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {}); } catch (e) { throw new Error('Tidak bisa terhubung ke server.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Terjadi kesalahan.'); return j; };
let tt; const toast = m => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => t.style.display = 'none', 2800); };

/* ===== suara (Web Audio, bisa dimatikan) ===== */
let mute = !!store.get('kc_mute'), ac; const AC = window.AudioContext || window.webkitAudioContext;
function beep(f, t = .12, ty = 'sine', d = 0) { if (mute || !AC) return; try { ac = ac || new AC(); const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; const s = ac.currentTime + d; g.gain.setValueAtTime(.08, s); g.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + t); } catch (e) {} }
const sfx = { ok: () => { beep(660, .1); beep(880, .15, 'sine', .1); }, no: () => beep(240, .25, 'triangle'), up: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, .16, 'sine', i * .1)) };

/* ===== karakter manusia (SVG berlapis: rambut, baju/kostum, topi, kacamata, bingkai, teman) ===== */
const BN = ['Sari', 'Dina', 'Budi', 'Raka'], SKIN = ['#FAD4B4', '#E0A370', '#F2C294', '#B97A4B'], BH = ['panjang-hitam', 'kuncir-coklat', 'pendek-hitam', 'jabrik-coklat'];
const HC = { hitam: '#1E293B', coklat: '#7C4A21', pirang: '#F5C542', merah: '#E4572E', biru: '#3B82F6', pink: '#F472B6', pelangi: 'url(#rb)' }, OC = { kuning: '#FACC15', biru: '#3B82F6', hijau: '#22C55E', merah: '#EF4444', ungu: '#A855F7', putih: '#FFFFFF', oranye: '#FB923C' };
const INK = '#1E293B', ST = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`, starter = i => `${i}|${BH[i]}|kaos-kuning|`;
const STY = { kaos: `<path d="M41 79Q50 88 59 79" fill="none" ${ST}/>`, hoodie: `<path d="M32 82Q50 96 68 82M44 92V104M56 92V104" fill="none" ${ST}/>`, seragam: `<path d="M43 79L50 94L57 79Z" fill="#EF4444" ${ST}/>`, overall: `<rect x="36" y="94" width="28" height="20" rx="5" fill="#fff" fill-opacity=".45" ${ST}/>`, jas: `<path d="M50 80V114M41 79L50 98L59 79" fill="none" ${ST}/>` };
const COS = { // kostum eksklusif: [warna baju, hiasan]
  dokter: ['#FFFFFF', `<path d="M41 80Q41 98 50 98Q59 98 59 80" fill="none" ${ST}/><circle cx="50" cy="99" r="3.5" fill="#94A3B8" ${ST}/><path d="M64 92h6M67 89v6" stroke="#EF4444" stroke-width="3"/>`],
  pemadam: ['#FACC15', `<path d="M24 100H76M26 108H74" stroke="#fff" stroke-width="4"/><path d="M50 80V114" fill="none" ${ST}/>`],
  pilot: ['#1E3A8A', `<circle cx="29" cy="88" r="4.5" fill="#FACC15"/><circle cx="71" cy="88" r="4.5" fill="#FACC15"/><path d="M36 98L50 93L64 98L50 103Z" fill="#FACC15" ${ST}/>`],
  koki: ['#FFFFFF', `<path d="M42 79L50 90L58 79Z" fill="#EF4444" ${ST}/><circle cx="43" cy="100" r="2.5" fill="${INK}"/><circle cx="57" cy="100" r="2.5" fill="${INK}"/><circle cx="43" cy="108" r="2.5" fill="${INK}"/><circle cx="57" cy="108" r="2.5" fill="${INK}"/>`],
  polisi: ['#2563EB', `<path d="M43 79L50 96L57 79Z" fill="${INK}"/><path d="M36 93l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#FACC15"/>`],
  astronot: ['#FFFFFF', `<ellipse cx="50" cy="81" rx="21" ry="6" fill="#E2E8F0" ${ST}/><rect x="38" y="94" width="24" height="14" rx="4" fill="#FB923C" ${ST}/><circle cx="44" cy="101" r="2.5" fill="#22D3EE"/><circle cx="56" cy="101" r="2.5" fill="#EF4444"/>`],
  ninja: ['#1F2937', `<rect x="19" y="102" width="62" height="7" fill="#EF4444" ${ST}/>`],
  penyihir: ['#7C3AED', `<circle cx="36" cy="94" r="2.5" fill="#FACC15"/><circle cx="62" cy="100" r="3" fill="#FACC15"/><circle cx="46" cy="106" r="2" fill="#FACC15"/><circle cx="68" cy="88" r="2" fill="#FACC15"/>`],
  raja: ['#DC2626', `<path d="M28 80Q50 96 72 80" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="100" r="3" fill="#FACC15"/><circle cx="50" cy="109" r="3" fill="#FACC15"/>`],
  robot: ['#CBD5E1', `<rect x="36" y="90" width="28" height="18" rx="4" fill="#60A5FA" ${ST}/><circle cx="43" cy="99" r="2.6" fill="#fff"/><circle cx="57" cy="99" r="2.6" fill="#FACC15"/><path d="M30 82v6M70 82v6" ${ST}/>`],
  pelangi: ['#FFFFFF', `<path d="M20 92Q50 86 80 92" stroke="#EF4444" stroke-width="5" fill="none"/><path d="M19 99Q50 93 81 99" stroke="#FACC15" stroke-width="5" fill="none"/><path d="M18.5 106Q50 100 81.5 106" stroke="#22C55E" stroke-width="5" fill="none"/>`]
};
const HAT = {
  'helm-merah': `<path d="M22 36Q22 4 50 4Q78 4 78 36Z" fill="#EF4444" ${ST}/><rect x="15" y="33" width="70" height="9" rx="4.5" fill="#DC2626" ${ST}/><circle cx="50" cy="20" r="5.5" fill="#FACC15" ${ST}/>`,
  'topi-pilot': `<path d="M24 34Q24 8 50 8Q76 8 76 34Z" fill="#1E3A8A" ${ST}/><rect x="22" y="31" width="56" height="8" rx="4" fill="#0F172A" ${ST}/><path d="M42 20L50 16L58 20L50 24Z" fill="#FACC15"/>`,
  'topi-koki': `<rect x="30" y="22" width="40" height="15" fill="#fff" ${ST}/><circle cx="33" cy="17" r="10" fill="#fff" ${ST}/><circle cx="50" cy="10" r="11" fill="#fff" ${ST}/><circle cx="67" cy="17" r="10" fill="#fff" ${ST}/><rect x="31" y="27" width="38" height="9" fill="#fff"/>`,
  'topi-polisi': `<path d="M24 34Q24 8 50 8Q76 8 76 34Z" fill="#2563EB" ${ST}/><rect x="22" y="31" width="56" height="8" rx="4" fill="${INK}" ${ST}/><circle cx="50" cy="21" r="5" fill="#FACC15" ${ST}/>`,
  'topi-dokter': `<rect x="23" y="25" width="54" height="10" rx="5" fill="#fff" ${ST}/><path d="M50 26v8M46 30h8" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round"/>`,
  'telinga-kucing': `<path d="M25 32L27 6L45 22Z" fill="#FBBF24" ${ST}/><path d="M75 32L73 6L55 22Z" fill="#FBBF24" ${ST}/><path d="M30 24L31 13L39 21Z" fill="#FB7185"/><path d="M70 24L69 13L61 21Z" fill="#FB7185"/>`,
  'helm-astronot': `<circle cx="50" cy="50" r="38" fill="#BAE6FD" fill-opacity=".28" stroke="#CBD5E1" stroke-width="5"/><path d="M26 30Q38 16 56 18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  'bandana-ninja': `<path d="M23 36Q50 27 77 36L77 45Q50 36 23 45Z" fill="#EF4444" ${ST}/><path d="M77 38L92 30L89 46Z" fill="#EF4444" ${ST}/>`,
  'topi-penyihir': `<ellipse cx="50" cy="33" rx="35" ry="7" fill="#6D28D9" ${ST}/><path d="M28 33L50 2L72 33Z" fill="#7C3AED" ${ST}/><circle cx="50" cy="25" r="3" fill="#FACC15"/>`,
  'mahkota-emas': `<path d="M26 31L29 7L40 21L50 4L60 21L71 7L74 31Z" fill="#FACC15" ${ST}/><circle cx="50" cy="22" r="3" fill="#EF4444"/><circle cx="38" cy="27" r="2.2" fill="#3B82F6"/><circle cx="62" cy="27" r="2.2" fill="#22C55E"/>`,
  'topi-ulang-tahun': `<path d="M38 24L55 0L64 24Z" fill="#FB7185" ${ST}/><circle cx="55" cy="0" r="4" fill="#FACC15" ${ST}/><path d="M42 18L60 16M40 22L63 21" stroke="#fff" stroke-width="2.5"/>`,
  'baret-merah': `<ellipse cx="46" cy="22" rx="31" ry="12" fill="#EF4444" ${ST}/><circle cx="46" cy="9" r="3.4" fill="#B91C1C" ${ST}/>`
};
const GL = { bulat: `<circle cx="38" cy="52" r="9.5" fill="#fff" fill-opacity=".35" ${ST}/><circle cx="62" cy="52" r="9.5" fill="#fff" fill-opacity=".35" ${ST}/><path d="M47.5 52H52.5" ${ST}/>`,
  kotak: `<rect x="27" y="44" width="21" height="16" rx="3" fill="#fff" fill-opacity=".35" ${ST}/><rect x="52" y="44" width="21" height="16" rx="3" fill="#fff" fill-opacity=".35" ${ST}/><path d="M48 51H52" ${ST}/>`,
  bintang: `<rect x="27" y="42" width="21" height="19" rx="9.5" fill="#FACC15" fill-opacity=".55" ${ST}/><rect x="52" y="42" width="21" height="19" rx="9.5" fill="#FACC15" fill-opacity=".55" ${ST}/><path d="M48 51H52" ${ST}/>`,
  hitam: `<rect x="27" y="44" width="21" height="14" rx="5" fill="${INK}" ${ST}/><rect x="52" y="44" width="21" height="14" rx="5" fill="${INK}" ${ST}/><path d="M48 50H52" ${ST}/>`,
  topeng: `<path d="M24 44Q38 38 50 45Q62 38 76 44L76 56Q62 62 50 55Q38 62 24 56Z" fill="${INK}" ${ST}/><ellipse cx="38" cy="51" rx="6" ry="4.5" fill="#fff"/><ellipse cx="62" cy="51" rx="6" ry="4.5" fill="#fff"/><circle cx="38" cy="51" r="2.4" fill="${INK}"/><circle cx="62" cy="51" r="2.4" fill="${INK}"/>`,
  goggle: `<path d="M17 52H27M73 52H83" stroke="#78350F" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="52" r="10" fill="#FCD34D" fill-opacity=".55" stroke="#78350F" stroke-width="3.5"/><circle cx="62" cy="52" r="10" fill="#FCD34D" fill-opacity=".55" stroke="#78350F" stroke-width="3.5"/><path d="M48 52H52" stroke="#78350F" stroke-width="3.5"/>`,
  hati: `<path d="M38 60C26 51 27 43 33 43C36.5 43 38 46.5 38 46.5C38 46.5 39.5 43 43 43C49 43 50 51 38 60Z" fill="#FB7185" ${ST}/><path d="M62 60C50 51 51 43 57 43C60.5 43 62 46.5 62 46.5C62 46.5 63.5 43 67 43C73 43 74 51 62 60Z" fill="#FB7185" ${ST}/>`,
  visor: `<rect x="22" y="43" width="56" height="16" rx="8" fill="#22D3EE" fill-opacity=".75" ${ST}/><path d="M30 48H46" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` };
const FR = { hijau: ['#BBF7D0', '#22C55E'], biru: ['#BFDBFE', '#3B82F6'], api: ['#FED7AA', '#EF4444'], bintang: ['#DDD6FE', '#7C3AED'], emas: ['#FEF08A', '#EAB308'] };
const PET = { 'anak-ayam': '🐥', kucing: '🐱', anjing: '🐶', kelinci: '🐰', panda: '🐼', rubah: '🦊', unicorn: '🦄', naga: '🐲' };
const LI = { hair: 1, outfit: 2, glasses: 3, hat: 4, frame: 5, pet: 6 };
const avWith = (code, k, id) => { const a = String(code).split('|'); while (a.length < 7) a.push(''); a[LI[k]] = id === 'none' ? '' : id; return a.join('|'); };
function av(code, size = 48) {
  const [b, h = '', o = '', g = '', hat = '', fr = '', pet = ''] = String(code).split('|'), skin = SKIN[+b] || SKIN[0], [hs, hc] = h.split('-'), [os, oc] = o.split('-'), hl = HC[hc] || INK, cos = COS[os], hero = os === 'hero', ol = hero ? OC[oc] : cos ? cos[0] : OC[oc] || '#FACC15';
  const P = (d, f) => `<path d="${d}" fill="${f}" ${ST}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ST}/>`, cap = P('M24 46Q22 18 50 18Q78 18 76 46Q66 32 50 32Q34 32 24 46Z', hl);
  const back = { panjang: P('M22 46Q22 12 50 12Q78 12 78 46L82 94L18 94Z', hl), kuncir: C(18, 54, 10, hl) + C(82, 54, 10, hl), keriting: [[26, 30], [40, 18], [60, 18], [74, 30], [20, 48], [80, 48]].map(([x, y]) => C(x, y, 12, hl)).join('') }[hs] || '';
  const front = { pendek: cap, kuncir: cap, poni: P('M24 46Q22 14 50 14Q78 14 76 46L76 38Q50 44 24 38Z', hl), panjang: P('M24 46Q24 14 50 14Q76 14 76 46Q66 30 46 32Q32 34 24 46Z', hl), keriting: P('M28 40Q50 22 72 40Q50 32 28 40Z', hl), jabrik: P('M24 46L24 22L36 32L42 12L50 30L58 12L64 32L76 22L76 46Q50 30 24 46Z', hl) }[hs] || '';
  const cape = hero ? P('M22 84Q6 112 10 116L90 116Q94 112 78 84Z', oc === 'merah' ? '#3B82F6' : '#EF4444') : '';
  const emblem = hero ? C(50, 98, 8.5, '#FACC15') + '<path d="M50 91.5l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#EF4444"/>' : '';
  const body = P('M18 114Q18 80 50 78Q82 80 82 114Z', ol) + (cos ? cos[1] : hero ? emblem : STY[os] || '');
  const eyes = C(38, 52, 3.4, INK) + C(62, 52, 3.4, INK) + `<circle cx="39.2" cy="50.8" r="1.1" fill="#fff"/><circle cx="63.2" cy="50.8" r="1.1" fill="#fff"/><circle cx="31" cy="61" r="4.5" fill="#FB7185" opacity=".55"/><circle cx="69" cy="61" r="4.5" fill="#FB7185" opacity=".55"/><path d="M43 62Q50 70 57 62" fill="none" ${ST}/>`;
  const frm = FR[fr] ? `<circle cx="50" cy="60" r="52" fill="${FR[fr][0]}" stroke="${FR[fr][1]}" stroke-width="5"/>${fr === 'emas' || fr === 'bintang' ? '<text x="2" y="14" font-size="15">✨</text><text x="82" y="30" font-size="12">✨</text>' : ''}` : '';
  const defs = hc === 'pelangi' ? '<defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#EF4444"/><stop offset=".35" stop-color="#FACC15"/><stop offset=".7" stop-color="#22C55E"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs>' : '';
  return `<svg viewBox="-6 -6 112 120" width="${size}" height="${Math.round(size * 1.07)}" aria-hidden="true">${defs}${frm}${cape}${back}<rect x="44" y="70" width="12" height="12" fill="${skin}" ${ST}/>${body}${C(24, 54, 5, skin)}${C(76, 54, 5, skin)}${C(50, 50, 27, skin)}${front}${eyes}${GL[g] || ''}${HAT[hat] || ''}${PET[pet] ? `<text x="64" y="112" font-size="30">${PET[pet]}</text>` : ''}</svg>`;
}

/* ===== SVG ===== */
const mascot = (m = 'happy', s = 64) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><g stroke="#FACC15" stroke-width="6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="50" y1="6" x2="50" y2="16" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="30" fill="#FACC15" stroke="#1E293B" stroke-width="3"/><circle cx="40" cy="46" r="4" fill="#1E293B"/><circle cx="60" cy="46" r="4" fill="#1E293B"/><circle cx="33" cy="56" r="5" fill="#FB7185" opacity=".7"/><circle cx="67" cy="56" r="5" fill="#FB7185" opacity=".7"/><path d="${m === 'sad' ? 'M40 64 Q50 57 60 64' : 'M38 58 Q50 72 62 58'}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const skyline = () => `<svg viewBox="0 0 400 150" width="420" role="img" aria-label="Kota ceria"><circle cx="345" cy="38" r="24" fill="#FACC15" stroke="#1E293B" stroke-width="3"/><g fill="#fff" stroke="#1E293B" stroke-width="3"><ellipse cx="70" cy="34" rx="30" ry="13"/><ellipse cx="110" cy="42" rx="22" ry="10"/></g><rect x="0" y="128" width="400" height="14" fill="#22C55E" stroke="#1E293B" stroke-width="3"/><g stroke="#1E293B" stroke-width="3"><rect x="22" y="60" width="52" height="68" rx="6" fill="#3B82F6"/><rect x="84" y="38" width="46" height="90" rx="6" fill="#FACC15"/><rect x="140" y="76" width="60" height="52" rx="6" fill="#FB7185"/><path d="M134 78 L170 52 L206 78Z" fill="#E11D48"/><rect x="214" y="52" width="50" height="76" rx="6" fill="#22C55E"/><rect x="276" y="70" width="40" height="58" rx="6" fill="#3B82F6"/><circle cx="352" cy="100" r="22" fill="#16A34A"/><rect x="348" y="112" width="8" height="16" fill="#92400E"/></g><g fill="#fff" opacity=".9"><rect x="32" y="72" width="12" height="12" rx="2"/><rect x="52" y="72" width="12" height="12" rx="2"/><rect x="94" y="52" width="12" height="12" rx="2"/><rect x="94" y="76" width="12" height="12" rx="2"/><rect x="224" y="66" width="12" height="12" rx="2"/><rect x="242" y="66" width="12" height="12" rx="2"/></g></svg>`;

/* ===== state ===== */
let S = { scr: 'home', tab: 'kota', grade: 1, av: 0, off: 0, shop: { hair: {}, outfit: {}, glasses: {}, titles: {} } };
let es;
const OKM = ['Hebat sekali!', 'Kamu pintar!', 'Yeay, benar!', 'Mantap, Warga Kota!'];
const NOM = ['Hampir! Yuk coba lagi, kamu pasti bisa.', 'Tidak apa-apa, salah itu bagian dari belajar!', 'Semangat! Jawaban benarnya sudah ditandai hijau.'];
const tot = r => (r.level - 1) * 50 + 25 * (r.level - 1) * (r.level - 2) / 2 + r.exp;

function connect() {
  if (es) es.close(); S.offline = false;
  const q = S.role === 't' ? `code=${S.code}&key=${S.key}` : `code=${S.code}&sid=${S.sid}`;
  es = new EventSource(U('/api/stream?' + q));
  es.onmessage = e => { S.offline = false; const nd = JSON.parse(e.data), oa = S.data && S.data.ann; S.data = nd; if (nd.grade) S.grade = nd.grade; if (oa && S.role === 's' && nd.ann && nd.ann.length > oa.length) toast('📢 ' + nd.ann[0].title); S.off = S.data.now - Date.now(); S.offline = false; soft(); };
  es.onerror = () => { if (S.unloading) return; // refresh/tutup tab menutup koneksi: jangan dianggap sesi rusak
    if (es.readyState !== 2) { if (Date.now() - (S.lastTo || 0) > 8000) { S.lastTo = Date.now(); toast('Koneksi terputus, menyambung lagi… 🔌'); } return; }
    const ac = new AbortController(); fetch(U('/api/stream?' + q), { signal: ac.signal }).then(r => { ac.abort(); if (r.status === 403) { store.set('kc_s', null); S.err = 'Sesi tidak valid lagi. Silakan masuk ulang.'; S.scr = 'home'; render(); } else setTimeout(connect, 3000); }).catch(() => setTimeout(connect, 3000)); };
}
function soft() {
  const a = document.activeElement; const d = S.data;
  const ev = d.event;
  if (S.role === 's' && S.scr === 'app' && ev && ev.status === 'running' && ev.players.some(p => p.id === S.data.me.pid) && S.tab !== 'acara' && !(S.auto || {})[ev.id]) { (S.auto = S.auto || {})[ev.id] = 1; S.tab = 'acara'; toast('Acara dimulai! 🎉'); }
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
  if (S.scr === 'play') return;
  render();
}
function enter(role, code, k) {
  S.role = role; S.code = code; S.data = null; S.err = ''; S.tab = role === 't' ? 'rank' : 'kota'; S.scr = 'app'; S.fb = null;
  if (role === 't') S.key = k; else { S.sid = k; const m = store.get('kc_sid') || {}; m[code] = k; store.set('kc_sid', m); }
  store.set('kc_s', { role, code, k }); connect(); render();
}

/* ===== komponen ===== */
function lbHtml(rows, meId, limit) {
  const row = r => `<div class="lb ${r.rank <= 3 ? 'r' + r.rank : ''} ${r.id === meId ? 'me' : ''}"><div class="rk">${r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</div><div class="av">${av(r.avatar, 44)}</div><div class="nm"><b>${esc(r.nick)}</b>${r.online ? '<i class="dot" title="online"></i>' : ''}<small>${esc(r.title)}</small><div class="bar"><span style="width:${Math.min(100, 100 * r.exp / r.need)}%"></span></div></div><div class="lv">Lv ${r.level}<small>${r.exp}/${r.need} EXP · ${r.acc}% · ⭐${r.stars}</small></div></div>`;
  if (!rows.length) return '<p>Belum ada murid di kelas ini.</p>';
  let h = rows.slice(0, limit).map(row).join(''); const me = rows.find(r => r.id === meId);
  if (me && me.rank > limit) h += '<div class="gap">⋯</div>' + row(me);
  if (me) { const up = me.rank > 1 ? rows[me.rank - 2] : null;
    h += `<div class="ok">Peringkatmu: <b>#${me.rank}</b> dari ${rows.length}. ${me.need - me.exp} EXP lagi menuju Level ${me.level + 1}.${up ? ` Butuh ${tot(up) - tot(me) + 1} EXP lagi untuk menyalip ${esc(up.nick)}!` : ' Kamu juara satu, pertahankan! 🏆'}</div>`; }
  return h;
}
const meCard = m => `<div class="card y"><div class="me-card"><div class="big">${av(m.avatar, 72)}</div><div class="grow"><b class="fr" style="font-size:1.3rem">${esc(m.nick)}</b> <span class="badge">${esc(m.title)}</span><div class="fr">Level ${m.level} · ${m.exp}/${m.need} EXP</div><div class="bar"><span style="width:${100 * m.exp / m.need}%"></span></div></div><div class="fr" style="text-align:right">🪙 ${m.coins}<br>⭐ ${m.stars}</div></div></div>`;
const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const remain = ev => Math.max(0, Math.round((ev.endsAt - (Date.now() + S.off)) / 1000));

/* ===== layar ===== */
const home = () => `<div class="hero">${skyline()}<h1>KOTA CERIA</h1><p>Belajar seru ala warga kota! Kelas 1–6 🎒</p></div>${S.err ? `<div class="err">${esc(S.err)}</div>` : ''}
<div class="col"><button class="btn g" data-a="go" data-s="acct">🎮 Main! (Masuk / Daftar Akun)</button><button class="btn b" data-a="go" data-s="join">🎒 Aku Murid (kode kelas)</button><button class="btn g" data-a="tgo">🧑‍🏫 Aku Guru</button><button class="btn w" data-a="sandbox">🧪 Try Sandbox Demo</button></div>`;

const join = () => `<div class="card"><h2>Masuk Kelas</h2>
<label for="code">Kode kelas (6 karakter)</label><input id="code" class="code" maxlength="6" autocomplete="off" value="${esc(S.jc || '')}" placeholder="ABC123">
<label for="nick">Nama panggilan</label><input id="nick" maxlength="14" autocomplete="off" value="${esc(S.jn || '')}" placeholder="Contoh: Dito"><small class="mut">🔒 Cukup nama panggilan. Jangan tulis nama lengkap, nomor HP, atau alamat.</small>
<label>Pilih karakter</label><div class="avs">${[0, 1, 2, 3].map(i => `<button class="${S.av === i ? 'on' : ''}" data-a="av" data-v="${i}" aria-label="Karakter ${BN[i]}">${av(starter(i), 56)}<small>${BN[i]}</small></button>`).join('')}</div>
${S.err ? `<div class="err">${mascot('sad', 36)} ${esc(S.err)}</div>` : ''}
<div class="row" style="margin-top:14px"><button class="btn b grow" data-a="join">Masuk Kelas</button><button class="btn w" data-a="go" data-s="home">Kembali</button></div></div>
<div class="card c"><b>Belum punya kode?</b> Minta ke gurumu, atau coba dulu tanpa kelas:<div style="margin-top:8px"><button class="btn s w" data-a="sandbox">🧪 Try Sandbox Demo</button></div></div>`;

const acctScr = () => { const reg = S.am === 'reg';
  return `<div class="card"><h2>${reg ? 'Buat Akun Murid' : 'Masuk Akun'}</h2><div class="chips"><button class="chip ${reg ? '' : 'on'}" data-a="am" data-m="login">Masuk</button><button class="chip ${reg ? 'on' : ''}" data-a="am" data-m="reg">Daftar baru</button></div>
<label for="un">Username</label><input id="un" maxlength="14" autocomplete="username" autocapitalize="none" value="${esc(S.un || '')}" placeholder="contoh: dito_cerdas">
<label for="pin">PIN 4 angka</label><input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" value="${esc(S.pn || '')}" placeholder="••••">
${reg ? `<label for="nick">Nama panggilan</label><input id="nick" maxlength="14" autocomplete="off" value="${esc(S.jn || '')}" placeholder="Contoh: Dito"><small class="mut">🔒 Cukup nama panggilan. Jangan tulis nama lengkap, nomor HP, atau alamat.</small><label for="rg">Kamu kelas berapa?</label><select id="rg">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === (S.rg || 1) ? 'selected' : ''}>Kelas ${g}</option>`).join('')}</select>
<label>Pilih karakter</label><div class="avs">${[0, 1, 2, 3].map(i => `<button class="${S.av === i ? 'on' : ''}" data-a="av" data-v="${i}" aria-label="Karakter ${BN[i]}">${av(starter(i), 56)}<small>${BN[i]}</small></button>`).join('')}</div>` : ''}
${S.err ? `<div class="err">${mascot('sad', 36)} ${esc(S.err)}</div>` : ''}
<div class="row" style="margin-top:14px"><button class="btn b grow" data-a="${reg ? 'register' : 'login'}">${reg ? 'Daftar & Main' : 'Masuk'}</button><button class="btn w" data-a="go" data-s="home">Kembali</button></div></div>
<div class="card c">Main sendiri dulu tanpa kelas. Kapan saja kamu bisa gabung kelas gurumu pakai kode kelas, dan <b>progresmu ikut terbawa</b>! 🎒</div>`; };
const acctCard = d => !S.acct ? '' : `<div class="card c"><b class="fr">👤 ${esc(S.acct.username)}</b><div class="chips" style="margin:8px 0"><button class="chip ${d.solo ? 'on' : ''}" data-a="swclass" data-c="${S.acct.code}">🎮 Mandiri</button>${S.acct.classes.map(c => `<button class="chip ${d.code === c.code ? 'on' : ''}" data-a="swclass" data-c="${c.code}">🏫 ${esc(c.name)}</button>`).join('')}</div>
<div class="row"><input id="jcode" class="code grow" maxlength="6" autocomplete="off" placeholder="Kode kelas"><button class="btn s g" data-a="acjoin">Gabung</button></div>${d.solo ? '' : '<div style="margin-top:8px"><button class="btn s w" data-a="acleave">Keluar dari kelas ini</button></div>'}</div>`;
const dunia = d => { const g = S.g, me = g && g.me, inTop = g && g.lb.some(r => r.id === g.meId);
  const chips = `<div class="chips" style="margin:8px 0">${[0, 1, 2, 3, 4, 5, 6].map(x => `<button class="chip ${S.gw === x ? 'on' : ''}" data-a="gsel" data-g="${x}">${x ? 'Kelas ' + x : 'Semua'}</button>`).join('')}</div>`;
  const body = !g || g.grade !== S.gw ? '<p>Memuat peringkat dunia… 🌍</p>' : !g.lb.length ? '<p>Belum ada pemain di kelas ini. Jadilah yang pertama! 🚀</p>'
    : lbHtml(g.lb, inTop ? g.meId : null, 50) + (!inTop && me ? `<div class="gap">⋯</div><div class="ok">Peringkatmu: <b>#${me.rank}</b> dari ${g.total} · Level ${me.level} · ${me.need - me.exp} EXP lagi ke Level ${me.level + 1}</div>` : '');
  return `<div class="card"><h2>🌍 Peringkat Dunia</h2><small class="mut">Semua pemain akun mandiri · urut level tertinggi</small>${chips}<div style="margin-top:10px">${body}</div><div style="margin-top:10px"><button class="btn s w" data-a="gsel" data-g="${S.gw}">🔄 Segarkan</button></div></div>`; };

const tlist = () => `<div class="card"><h2>Ruang Guru</h2><label for="cname">Buat kelas baru</label><div class="row"><input id="cname" class="grow" maxlength="40" placeholder="Contoh: Kelas 3B"><select id="cgrade" style="width:auto" aria-label="Tingkat kelas">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}">Kelas ${g}</option>`).join('')}</select><button class="btn g" data-a="tnew">Buat Kelas</button></div>${S.err ? `<div class="err">${esc(S.err)}</div>` : ''}</div>
<h3>Kelasku</h3>${(S.tl || []).map(c => `<div class="card b row"><div class="grow"><b class="fr" style="font-size:1.2rem">${esc(c.name)}</b><br><small class="mut">Kelas ${c.grade} · Kode ${c.code} · ${c.students} murid · ${c.open ? 'Terbuka' : 'Ditutup'}</small></div><button class="btn s" data-a="topen" data-c="${c.code}">Buka</button></div>`).join('') || '<p class="mut">Belum ada kelas di perangkat ini.</p>'}
<button class="btn w" data-a="go" data-s="home">← Kembali</button>`;

function tabsNav() {
  const T = S.role === 't' ? [['rank', '🏆', 'Peringkat'], ['murid', '👥', 'Murid'], ['acara', '🎪', 'Acara'], ['soal', '📝', 'Soal'], ['info', '📢', 'Kabar'], ['kelas', '🔑', 'Kelas']] : [['kota', '🏙️', 'Kota'], ['rank', '🏆', 'Peringkat'], ['acara', '🎪', 'Acara'], ['info', '📢', 'Kabar'], ['toko', '🛍️', 'Toko'], ...(S.data && S.data.me && S.data.me.acc ? [['dunia', '🌍', 'Dunia'], ['teman', '👫', 'Teman']] : [])];
  return `<nav class="tabs" aria-label="Menu">${T.map(([k, e, n]) => `<button class="${S.tab === k ? 'on' : ''}" data-a="tab" data-t="${k}"><span>${e}</span>${n}${unread(k)}</button>`).join('')}</nav>`;
}
function appScr() {
  const d = S.data; if (!d) return '<div class="card">Menghubungkan ke kota… 🌤️</div>';
  const t = S.tab; let h = `<div class="row" style="margin-bottom:8px"><span class="badge">${esc(d.name)}</span>${d.grade ? `<span class="badge" style="background:#BFDBFE">Kelas ${d.grade}</span>` : ''}<span class="badge" style="background:#fff">Kode ${d.code}</span><span class="badge" style="background:#BBF7D0">${d.online} online</span>${d.open ? '' : '<span class="badge" style="background:#FECACA">Ditutup</span>'}${d.sandbox ? '<span class="badge" style="background:#E9D5FF">Sandbox</span>' : ''}</div>`;
  if (S.role === 's') h += t === 'kota' ? kota(d) : t === 'rank' ? rank(d) : t === 'acara' ? evPanel(d, false) : t === 'info' ? info(d) : t === 'dunia' ? dunia(d) : t === 'teman' ? teman(d) : toko(d);
  else h += t === 'rank' ? rank(d) : t === 'murid' ? murid(d) + rapor(d) : t === 'acara' ? evPanel(d, true) : t === 'soal' ? soal(d) : t === 'info' ? info(d) : kelas(d);
  return h + tabsNav();
}
const gradeCard = d => d.solo ? `<div class="card"><h3>Kamu kelas berapa?</h3><div class="chips">${[1, 2, 3, 4, 5, 6].map(g => `<button class="chip ${d.grade === g ? 'on' : ''}" data-a="mygrade" data-g="${g}">Kelas ${g}</button>`).join('')}</div><small class="mut">Peringkat dunia dihitung per kelas.</small></div>` : d.grade ? `<div class="card b"><b class="fr" style="font-size:1.3rem">🎓 Kelas ${d.grade}</b><br><small class="mut">Materi ditentukan oleh gurumu.</small></div>` : `<div class="card"><h3>Pilih kelas</h3><div class="chips">${[1, 2, 3, 4, 5, 6].map(g => `<button class="chip ${S.grade === g ? 'on' : ''}" data-a="grade" data-g="${g}">Kelas ${g}</button>`).join('')}</div></div>`;
const prog = (d, c) => { const base = c.id.endsWith('.t') ? 0 : Math.min(c.cap, 25), tot = base + ((d.extra || {})[c.id] || 0), got = Math.min(tot, (((d.me.sub || {})[c.id]) || {}).u || 0); return { got, tot }; };
const kota = d => { const g = d.grade || S.grade, head = meCard(d.me) + acctCard(d) + gradeCard(d), note = '<p class="mut">Soal diacak tiap main. Benar pertama kali = 🪙10 + 20 EXP dan menambah progres; mengulang = 🪙1 + 5 EXP.</p>';
  if (S.dist) { const k = S.dist, s = SUBJ[k], list = catalog(k, g).map(c => Object.assign({ c }, prog(d, c))).filter(x => x.tot > 0);
    return head + coll(k, d.me) + `<div class="row" style="margin-bottom:8px"><button class="btn s w" data-a="distback">← Distrik</button><h2 class="grow" style="margin:0">${s.e} ${s.n}</h2></div>` + list.map(x => `<div class="card ${x.got >= x.tot ? 'g' : ''}"><div class="row"><div class="grow"><b class="fr" style="font-size:1.15rem">${esc(x.c.name)}</b>${x.got >= x.tot ? ' ✅' : ''}<div class="bar"><span style="width:${100 * x.got / x.tot}%"></span></div><small>${x.got}/${x.tot} soal</small></div><button class="btn s g" data-a="play" data-k="${k}" data-s="${x.c.id}">Main</button></div></div>`).join('') + note; }
  return head + `<h2>Pilih distrik</h2><div class="g2">${Object.entries(SUBJ).map(([k, s]) => { const t = catalog(k, g).map(c => prog(d, c)).reduce((a, b) => ({ got: a.got + b.got, tot: a.tot + b.tot }), { got: 0, tot: 0 });
    return `<button class="dist" style="background:${s.c}55" data-a="dist" data-k="${k}"><span class="em">${s.e}</span><b>${s.n}</b><br><small>${s.d} · ${t.got}/${t.tot} soal</small></button>`; }).join('')}</div>` + note; };
const rank = d => `<div class="card"><h2>🏆 Leaderboard Level Tertinggi</h2><small class="mut">Urut: Level → EXP level berjalan → akurasi → bintang</small><div style="margin-top:10px">${lbHtml(d.lb, d.me && d.me.pid, S.role === 't' ? 100 : 10)}</div></div>`;
const KS = [['hair', '💇 Rambut'], ['outfit', '👕 Baju & Kostum'], ['hat', '🎩 Topi & Helm'], ['glasses', '👓 Kacamata & Topeng'], ['frame', '🖼️ Bingkai Avatar'], ['pet', '🐾 Teman Peliharaan']], OPT = ['glasses', 'hat', 'frame', 'pet'], RAR = ['Biasa', 'Langka', 'Epik', 'Legendaris'], DB = [20, 60, 160, 400];
const capw = w => w[0].toUpperCase() + w.slice(1), iname = (k, id) => id === 'none' ? ({ glasses: 'Tanpa kacamata', hat: 'Tanpa topi', frame: 'Tanpa bingkai', pet: 'Tanpa teman' }[k] || 'Tanpa') : id.split('-').map(capw).join(' ');
const today = () => new Date().toISOString().slice(0, 10);
const gachaCard = m => { const td = m.gDay === today(), free = !(td && m.gFree), left = 30 - (td ? m.gToday || 0 : 0), pity = 30 - (m.pity || 0);
  return `<div class="card gacha"><b class="fr" style="font-size:1.3rem">🎰 Gacha Ceria</b><p class="mut">Putar pakai Star Coin untuk kostum langka! Peluang: <b>Biasa 60%</b> · <b>Langka 28%</b> · <b>Epik 10%</b> · <b>Legendaris 2%</b>. Dijamin Epik atau lebih tiap 30 putaran (sisa ${pity}). Item ganda jadi ✨ debu bintang (kamu punya <b>${m.dust || 0}</b>) yang bisa ditukar item.</p>
<div class="row">${free ? '<button class="btn g" data-a="pull" data-n="1" data-f="1">🎁 Gratis Harian</button>' : ''}<button class="btn" data-a="pull" data-n="1" ${m.coins < 50 ? 'disabled' : ''}>Putar x1 · 🪙50</button><button class="btn b" data-a="pull" data-n="10" ${m.coins < 450 ? 'disabled' : ''}>Putar x10 · 🪙450</button></div><small class="mut">Sisa batas putar hari ini: ${left}</small></div>`; };
const gachaOverlay = m => S.gres ? `<div class="ovl"><div class="card"><h2>🎉 Hasil Gacha!</h2><div class="shop-grid">${S.gres.results.map((r, i) => `<div class="item r${r.r + 1}" style="animation:pop .5s ${i * .12}s both"><div class="th">${av(avWith(m.avatar, r.kind, r.item), 64)}</div><div class="nm">${esc(iname(r.kind, r.item))}</div><small class="rb">${RAR[r.r]}</small>${r.dup ? `<small>Ganda → ✨+${r.dust}</small>` : '<small><b>BARU!</b></small>'}</div>`).join('')}</div><button class="btn" style="margin-top:12px" data-a="gclose">Oke!</button></div></div>` : '';
function toko(d) { const m = d.me, L = m.avatar.split('|'), cur = { hair: L[1], outfit: L[2], glasses: L[3] || 'none', hat: L[4] || 'none', frame: L[5] || 'none', pet: L[6] || 'none' }, pool = S.shop.pool || {};
  const tile = (k, id) => { const own = id === 'none' || m.owned.includes(k + ':' + id), pr = (S.shop[k] || {})[id], inPool = (pool[k] || {})[id], r = (inPool || 1) - 1, eq = cur[k] === id;
    const btn = own ? (eq ? (OPT.includes(k) && id !== 'none' ? `<button class="btn s w" data-a="equip" data-k="${k}" data-i="none">Lepas</button>` : '<span class="badge">Dipakai</span>') : `<button class="btn s g" data-a="equip" data-k="${k}" data-i="${id}">Pakai</button>`)
      : pr != null ? `<button class="btn s" data-a="buy" data-k="${k}" data-i="${id}" ${m.coins < pr ? 'disabled' : ''}>🪙 ${pr}</button>` : `<button class="btn s b" data-a="dust" data-k="${k}" data-i="${id}" ${(m.dust || 0) < DB[r] ? 'disabled' : ''}>✨ ${DB[r]}</button>`;
    return `<div class="item r${r + 1} ${own ? '' : 'lock'}"><div class="th">${av(avWith(m.avatar, k, id), 64)}</div><div class="nm">${esc(iname(k, id))}</div><small class="rb">${id === 'none' ? '&nbsp;' : inPool ? RAR[r] : 'Toko'}</small>${btn}</div>`; };
  const sec = ([k, title]) => { const ids = [...new Set([...(OPT.includes(k) ? ['none'] : []), ...m.owned.filter(x => x.startsWith(k + ':')).map(x => x.slice(k.length + 1)), ...Object.keys(S.shop[k] || {}), ...Object.keys(pool[k] || {})])].sort((a, b) => (a === 'none' ? -1 : b === 'none' ? 1 : ((pool[k] || {})[a] || 1) - ((pool[k] || {})[b] || 1)));
    const have = ids.filter(i => i !== 'none' && m.owned.includes(k + ':' + i)).length; return `<h3>${title} <small class="mut">${have}/${ids.filter(i => i !== 'none').length}</small></h3><div class="shop-grid">${ids.map(i => tile(k, i)).join('')}</div>`; };
  const tt = t => { const own = m.ownedTitles.includes(t), pr = S.shop.titles[t] || 0; return `<div class="item r1"><div class="nm" style="min-height:2.6em;display:grid;place-items:center">${esc(t)}</div>${own ? (m.title === t ? '<span class="badge">Dipakai</span>' : `<button class="btn s g" data-a="equip" data-k="title" data-i="${esc(t)}">Pakai</button>`) : `<button class="btn s" data-a="buy" data-k="title" data-i="${esc(t)}" ${m.coins < pr ? 'disabled' : ''}>🪙 ${pr}</button>`}</div>`; };
  return meCard(m) + gachaCard(m) + KS.map(sec).join('') + `<h3>🏷️ Gelar lucu</h3><div class="shop-grid">${['Warga Baru', ...Object.keys(S.shop.titles)].map(tt).join('')}</div>` + gachaOverlay(m); }
function giftPanel(m, left) { const ST0 = new Set(['outfit:kaos-kuning', 'hair:' + BH[m.look.base]]), own = m.owned.filter(x => !ST0.has(x)).map(x => x.split(':')), shop = ['hair', 'outfit', 'glasses', 'hat'].flatMap(k => Object.entries(S.shop[k] || {}).map(([id, p]) => [k, id, p]));
  const row = (k, id, lbl, mode, dis) => `<div class="row" style="margin:6px 0">${av(avWith(m.avatar, k, id), 44)}<span class="grow fr">${esc(iname(k, id))}</span><button class="btn s g" data-a="gsend" data-mode="${mode}" data-k="${k}" data-i="${id}" ${dis ? 'disabled' : ''}>${lbl}</button></div>`;
  return `<div class="card b"><div class="row"><h3 class="grow" style="margin:0">🎁 Kirim ke @${esc(S.giftTo)}</h3><button class="btn s w" data-a="gcancel">Tutup</button></div><small class="mut">Sisa kirim hari ini: ${left}/3. Barang dari koleksimu pindah ke temanmu.</small><h4>Dari koleksimu</h4>${own.map(([k, id]) => row(k, id, 'Kirim', 'own', left < 1)).join('') || '<small class="mut">Belum ada barang yang bisa dikirim.</small>'}<h4>Beli untuk teman (pakai koin)</h4>${shop.map(([k, id, p]) => row(k, id, '🪙 ' + p, 'buy', m.coins < p || left < 1)).join('')}</div>`; }
function teman(d) { const m = d.me, f = S.fr || { friends: [], req: [] }, left = 3 - (m.gfDay === today() ? m.gfN || 0 : 0);
  const reqs = f.req.length ? `<div class="card y"><h3>📬 Permintaan teman</h3>${f.req.map(r => `<div class="row" style="margin:6px 0">${av(r.avatar, 40)}<b class="grow">${esc(r.nick)} <small class="mut">@${esc(r.username)}</small></b><button class="btn s g" data-a="fok" data-u="${esc(r.username)}">Terima</button><button class="btn s w" data-a="fno" data-u="${esc(r.username)}">Tolak</button></div>`).join('')}</div>` : '';
  const list = f.friends.map(x => `<div class="card row">${av(x.avatar, 48)}<div class="grow"><b class="fr">${esc(x.nick)}</b> ${x.online ? '🟢' : '⚪'}<br><small class="mut">Lv ${x.level} · ${esc(x.title)} · @${esc(x.username)}</small></div><button class="btn s" data-a="gift" data-u="${esc(x.username)}" aria-label="Kirim hadiah">🎁</button><button class="btn s w" data-a="frm" data-u="${esc(x.username)}" aria-label="Hapus teman">✕</button></div>`).join('') || '<div class="card">Belum ada teman. Tambahkan username temanmu di atas! 👆</div>';
  const inbox = (m.giftIn || []).slice(0, 5).map(g => `<div class="card g">🎁 <b>${esc(g.from)}</b> mengirim <b>${esc(iname(g.kind, g.item))}</b>!</div>`).join('');
  return `<div class="card c"><h3>👫 Tambah Teman</h3><p class="mut">Masukkan username temanmu. Kalian harus saling setuju dulu.</p><div class="row"><input id="fu" class="grow" maxlength="14" autocapitalize="none" autocomplete="off" placeholder="username teman"><button class="btn s g" data-a="fadd">Tambah</button></div><small class="mut">Usernamemu: <b>@${esc(m.acc)}</b> · bagikan ke temanmu!</small></div>${reqs}${inbox ? '<h3>🎁 Hadiah masuk</h3>' + inbox : ''}${S.giftTo ? giftPanel(m, left) : ''}<h3>Temanku (${f.friends.length})</h3>${list}`; }
async function dlPdf(body, name) { const r = await fetch(U('/api/rapor'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error((await r.json()).error || 'Gagal membuat PDF.'); const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const rapor = d => `<div class="card y"><h3>📋 Rapor & Evaluasi</h3><p class="mut">Ringkasan kelebihan dan kekurangan tiap murid dihitung otomatis (minimal 5 soal per submateri). Tulis catatanmu, lalu unduh PDF untuk dibahas bersama.</p><button class="btn g" data-a="pdfall" ${(d.rapor || []).length ? '' : 'disabled'}>⬇️ Unduh rapor seluruh kelas (PDF)</button></div>`
  + (d.rapor || []).map(r => `<div class="card"><div class="row">${av(r.avatar, 44)}<div class="grow"><b class="fr">${esc(r.nick)}</b> · Level ${r.level}<br><small class="mut">${r.started} dari ${r.nsub} submateri dikerjakan · ${r.done} tuntas · akurasi ${r.acc}%</small></div></div><p>✅ <b>Kelebihan:</b> ${r.strengths.map(esc).join(', ') || 'Belum cukup data'}</p><p>📌 <b>Perlu ditingkatkan:</b> ${r.weak.map(esc).join(', ') || 'Belum ada'}</p><label for="nt-${r.id}">Catatan guru</label><textarea id="nt-${r.id}" rows="2" maxlength="300">${esc(r.note)}</textarea><div class="row" style="margin-top:8px"><button class="btn s g" data-a="notesave" data-i="${r.id}">Simpan catatan</button><button class="btn s b" data-a="pdf" data-i="${r.id}" data-n="${esc(r.nick)}">⬇️ PDF</button></div></div>`).join('');
/* ===== musik latar lucu (chiptune Web Audio, tanpa file; tombol sendiri terpisah dari efek suara) ===== */
let musicOn = !store.get('kc_nomusic'), mSong = null, mTimer = null, mStep = 0, mTouched = false;
const NT = s => s.split(' ').filter(Boolean).map(x => x === '-' ? null : +x);
const SONGS = { kota: { bpm: 126, w: 'square', m: NT('0 4 7 4 9 7 4 2 0 4 7 12 9 7 4 -'), b: NT('-12 - -5 - -12 - -5 - -10 - -3 - -7 - -5 -') }, hitung: { bpm: 150, w: 'square', m: NT('0 2 4 7 4 2 0 - 5 7 9 12 9 7 5 -'), b: NT('-12 -12 - -12 -7 -7 - -7 -5 -5 - -5 -7 -7 - -7') },
  kata: { bpm: 112, w: 'triangle', sw: true, m: NT('4 - 7 9 7 - 4 2 0 - 2 4 2 - 0 -'), b: NT('-8 - -1 - -8 - -1 - -5 - 2 - -5 - 2 -') }, alam: { bpm: 90, w: 'sine', m: NT('0 - 4 - 7 - 9 - 7 - 4 - 2 - 0 -'), b: NT('-12 - - - -8 - - - -5 - - - -8 - - -') },
  rukun: { bpm: 120, w: 'square', m: NT('0 0 4 4 7 7 4 - 5 5 2 2 0 - - -'), b: NT('-12 - -12 - -7 - -7 - -5 - -5 - -12 - - -') }, win: { bpm: 140, w: 'square', m: NT('0 4 7 12 7 12 16 - 14 12 9 12 16 19 - -'), b: NT('-12 - - - -5 - - - -12 - - - -5 - - -') } };
function note(n, dur, type, vol, when = 0) { if (n == null) return; const s = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 261.63 * Math.pow(2, n / 12); g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.0008, s + dur); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + dur + .02); }
function mTick() { const sg = SONGS[mSong]; if (!sg || !ac) return; const i = mStep++ % 16, d = 30 / sg.bpm; try { note(sg.m[i], d * 1.5, sg.w, .026, sg.sw && i % 2 ? d * .33 : 0); note(sg.b[i], d * 1.8, 'triangle', .05); } catch (e) { } }
function syncMusic() { const want = musicOn && AC && mTouched ? (S.scr === 'result' ? 'win' : S.scr === 'play' && S.play ? S.play.k : 'kota') : null; if (want === mSong) return; clearInterval(mTimer); mSong = want;
  mStep = 0; if (want) { try { ac = ac || new AC(); if (ac.state === 'suspended') ac.resume(); mTimer = setInterval(mTick, 30000 / SONGS[want].bpm); } catch (e) { mSong = null; } } }
document.addEventListener('pointerdown', () => { if (!mTouched) { mTouched = true; syncMusic(); } });

/* ===== GAME: tiap distrik punya mekanik sendiri di atas soal yang sama ===== */
const GAME = { hitung: { n: 'Panen Kilat', e: '🍎', limit: 14 }, kata: { n: 'Warung Kata', e: '🏪', limit: 16 }, alam: { n: 'Jejak Petualang', e: '🧭', limit: 0 }, rukun: { n: 'Bangun Desa', e: '🏗️', limit: 0 } };
const DEX = [['🦋', 'Kupu-kupu Biru'], ['🐞', 'Kumbang Koksi'], ['🐸', 'Katak Pohon'], ['🦉', 'Burung Hantu'], ['🦊', 'Rubah Merah'], ['🐿️', 'Tupai Lincah'], ['🦔', 'Landak Mungil'], ['🐢', 'Kura-kura Tua'], ['🦎', 'Cicak Hutan'], ['🍄', 'Jamur Ajaib'], ['🌻', 'Bunga Matahari'], ['🦜', 'Burung Beo']];
const BLD = ['🏠', '🏫', '🏪', '🌳', '⛲', '🏥', '🏛️', '🎪'], FRUIT = ['🍎', '🍊', '🍋', '🍐'], CUST = ['👵', '👨‍🍳', '🧒', '👮', '👩‍🌾', '🧑‍🎨', '👨‍🏫'], ROUND = 10;
const IC = { hitung: FRUIT, kata: ['🫙', '🫙', '🫙', '🫙'], alam: ['🌿', '🍃', '🌲', '🌱'], rukun: ['🧱', '🧱', '🧱', '🧱'] };
const limOf = p => GAME[p.k].limit * (p.g <= 2 ? 2 : 1); // kelas 1-2 dapat waktu 2x lebih lama
let tick;
function gameTick() { clearInterval(tick); const p = S.play; if (S.scr !== 'play' || !p || p.ans != null || !p.q || !GAME[p.k].limit) return; const lim = limOf(p);
  tick = setInterval(() => { const left = lim - (Date.now() - p.t0) / 1000, el = $('#tm'); if (el) { el.style.width = Math.max(0, 100 * left / lim) + '%'; el.className = left < 4 ? 'low' : ''; } if (left <= 0) { clearInterval(tick); act.pick({ i: -1 }); } }, 120); }
const coll = (k, m) => k === 'alam' ? `<div class="card g"><b class="fr">📖 Buku Koleksi Hutan ${(m.dex || []).length}/${DEX.length}</b><div class="dex">${DEX.map(([e, n], i) => { const got = (m.dex || []).includes(i); return `<span class="${got ? 'got' : ''}" title="${got ? n : '???'}">${got ? e : '❔'}</span>`; }).join('')}</div></div>`
  : k === 'rukun' ? `<div class="card y"><b class="fr">🏘️ Desaku (${(m.village || []).length} bangunan)</b><div class="dex">${(m.village || []).slice(-24).map(i => `<span class="got">${BLD[i]}</span>`).join('') || '<small class="mut">Belum ada bangunan. Jawab benar untuk membangun!</small>'}</div></div>` : '';
function result() { const p = S.play, acc = Math.round(100 * p.ok / ROUND), st = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0, sec = Math.round((p.fin - p.t00) / 1000);
  return `<div class="res"><div class="trophy">🏆</div><div class="stars">${[0, 1, 2].map(i => i < st ? '⭐' : '☆').join('')}</div><h1 class="fr">${acc >= 70 ? 'Hebat' : 'Semangat'}, ${esc(S.data.me.nick)}!</h1><p>${esc(GAME[p.k].n)} · ${esc(p.cat.name)}<br>${st ? `Kamu mendapat ${st} bintang!` : 'Ayo berlatih lagi, pasti bisa!'}</p>
<div class="card stats"><div><b>+${p.exp}</b><small>EXP</small></div><div><b>${acc}%</b><small>Akurat</small></div><div><b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b><small>Waktu</small></div><div><b>x${p.best}</b><small>Combo</small></div></div>
<div class="row" style="justify-content:center"><button class="btn w" data-a="again" aria-label="Main lagi">🔁 Lagi</button><button class="btn" data-a="back">Lanjut ➜</button></div></div>`; }
function play() {
  if (!S.play.q) return '<div class="row" style="margin-bottom:8px"><button class="btn s w" data-a="back">✕ Keluar</button></div><div class="card">Menyiapkan soal… 🌤️</div>';
  const p = S.play, q = p.q, g = p.gain, ok = p.ans === q.a, done = p.ans != null && q.a != null, G = GAME[p.k], boss = p.n === ROUND, mood = !done ? '🙂' : ok ? '😋' : p.tmo ? '😤' : '😢';
  const scn = { hitung: `<div class="sc"><span class="tree">🌳</span>${boss ? '<span class="bossm">🐛👑</span>' : ''}<div class="basket">🧺<span>${p.fr.slice(-10).join('')}</span></div></div>`,
    kata: `<div class="sc"><span class="cust">${p.cust}</span><span class="mood">${mood}</span><span class="tipb">🪙 Tip: ${p.tip}</span></div>`,
    alam: `<div class="sc path">${[...Array(8)].map((_, i) => `<i class="${i < p.prog % 8 ? 'on' : ''}">${i === p.prog % 8 ? '🥾' : i < p.prog % 8 ? '🌿' : '·'}</i>`).join('')}<i class="end">❓</i></div>`,
    rukun: `<div class="sc path">${[...Array(5)].map((_, i) => `<i class="${i < p.prog % 5 ? 'on' : ''}">${i < p.prog % 5 ? '🧱' : '▫️'}</i>`).join('')}<i class="end">${BLD[(S.data.me.village || []).length % 8]}</i></div>` }[p.k];
  const rv = p.reveal && p.reveal.id != null ? (p.reveal.k === 'dex' ? `<div class="reveal">🎉 Kamu menemukan <b>${DEX[p.reveal.id][0]} ${DEX[p.reveal.id][1]}</b>!${p.reveal.isNew ? ' Baru di bukumu ✨' : ' Sudah punya, dapat lagi!'}</div>` : `<div class="reveal">🏗️ Bangunan baru di desamu: <b>${BLD[p.reveal.id]}</b>!</div>`) : '';
  return `<div class="row" style="margin-bottom:8px"><button class="btn s w" data-a="back">✕ Keluar</button><span class="badge" style="background:#fff">${SUBJ[p.k].e} ${esc(p.cat.name)}</span><span class="badge" style="background:#fff">Kelas ${p.g}</span></div>
<div class="row hud"><b class="fr">${G.e} ${G.n}</b><span class="badge" style="background:#fff">Soal ${p.n}/${ROUND}</span>${p.combo > 1 ? `<span class="badge hot">🔥 Combo x${p.combo}</span>` : ''}${boss ? '<span class="badge boss">👑 Soal Bos!</span>' : ''}</div>
${G.limit && !done ? '<div class="tm"><span id="tm" style="width:100%"></span></div>' : ''}${scn}
<div class="card ${boss ? 'bossc' : ''}"><div class="q">${esc(q.q)}</div><div class="opts g-${p.k}">${q.opts.map((o, i) => `<button class="opt ${done ? (i === q.a ? 'right' : i === p.ans ? 'wrong' : '') : i === p.ans ? 'sel' : ''}" data-a="pick" data-i="${i}" ${p.ans != null ? 'disabled' : ''}><span class="ic">${IC[p.k][i]}</span> ${esc(o)}</button>`).join('')}</div>
${done ? `${rv}<div class="mas">${av(S.data.me.avatar, 64)}<div class="say"><b>${p.tmo ? 'Waktunya habis! Ayo coba lagi 💪' : ok ? pick(OKM) : pick(NOM)}</b>${g ? `<br>${g.first ? `+🪙${g.coins} +${g.exp} EXP ✨ Pertama kali benar!` : ok ? `Latihan ulang: +🪙${g.coins} +${g.exp} EXP` : `+${g.exp} EXP karena sudah mencoba`}${g.up ? `<div class="lvup badge" style="margin-top:6px">🎉 Naik ke Level ${g.level}!</div>` : ''}` : ''}</div></div><div style="margin-top:12px"><button class="btn b" data-a="next">${p.n >= ROUND ? 'Lihat hasil 🏆' : 'Soal berikutnya ➜'}</button></div>` : ''}</div>`;
}

/* ===== acara ===== */
function scoreboard(ev) {
  const max = Math.max(10, ...ev.players.map(p => p.score));
  return [...ev.players].sort((a, b) => b.score - a.score).map(p => `<div class="row" style="margin:4px 0"><span style="font-size:1.5rem">${av(p.avatar, 44)}</span><b class="grow">${esc(p.nick)}${p.online ? '<i class="dot"></i>' : ''}</b><b class="fr">${p.score}</b></div><div class="bar"><span style="width:${100 * p.score / max}%"></span></div>`).join('') || '<small class="mut">Belum ada pemain.</small>';
}
function resultHtml(ev) {
  const r = ev.result; if (!r) return '';
  let h = '<div class="card y"><h3>🏁 Hasil acara</h3>';
  if (r.type === 'coop') h += `<div class="${r.success ? 'ok' : 'err'}">${r.success ? `Misi berhasil! ${r.coopCorrect}/${r.goal} jawaban benar 🎉` : `Waktu habis di ${r.coopCorrect}/${r.goal}. Coba lagi, kalian pasti bisa! 💪`}${r.boost ? ' 🚀 Tim Boost ×1.5 aktif!' : ''}</div>`;
  h += r.rows.map((x, i) => `<div class="lb ${r.type === 'comp' && i < 3 ? 'r' + (i + 1) : ''} ${x.id === (S.data.me || {}).pid ? 'me' : ''}"><div class="rk">${r.type === 'comp' ? (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) : '⭐'}</div><div class="av">${av(x.avatar, 44)}</div><div class="nm"><b>${esc(x.nick)}</b></div><div class="lv">${x.score} poin<small>+🪙${x.coins} +${x.exp} EXP</small></div></div>`).join('') + '</div>';
  return h;
}
function evForm(d) {
  return `<div class="card"><h3>Buat acara baru</h3><div class="g2">
<div><label for="et">Jenis</label><select id="et"><option value="comp">⚔️ Kompetitif (min. 2 murid aktif)</option><option value="coop">🤝 Kooperatif (min. 1 murid aktif)</option></select></div>
<div><label for="eg">Kelas</label><select id="eg">${(d.grade ? [d.grade] : [1, 2, 3, 4, 5, 6]).map(g => `<option>${g}</option>`).join('')}</select></div>
<div><label for="es">Distrik / topik</label><select id="es">${Object.entries(SUBJ).map(([k, s]) => `<option value="${k}">${s.n}</option>`).join('')}<option value="mix">Campuran</option></select></div>
<div><label for="esrc">Sumber soal</label><select id="esrc"><option value="bank">Bank soal bawaan</option><option value="kelas">Soal buatan guru (${d.custom.length})</option></select></div>
<div><label for="en">Jumlah soal</label><select id="en"><option>5</option><option selected>10</option><option>15</option></select></div>
<div><label for="etm">Timer (detik)</label><input id="etm" type="number" min="30" max="1800" value="120"></div>
<div><label for="eo">Target jawaban benar (kooperatif)</label><input id="eo" type="number" min="3" max="60" value="15"></div>
<div><label for="eti">Judul (opsional)</label><input id="eti" maxlength="40"></div></div>
<button class="btn g" style="margin-top:12px" data-a="evcreate">Buka lobi acara</button></div>`;
}
function evPanel(d, t) {
  const ev = d.event;
  if (!ev) return t ? evForm(d) : `<div class="card">${mascot('happy', 48)} Belum ada acara dari guru. Main solo dulu, ya! 🌤️</div>`;
  const me = !t && ev.players.find(p => p.id === S.data.me.pid), isC = ev.type === 'coop';
  const cnt = isC ? `Peserta aktif: ${ev.active}${ev.active >= 2 ? ' · 🚀 Tim Boost aktif (koin ×1.5)' : ' · ajak 1 teman lagi untuk Tim Boost'}` : `Pemain aktif: ${ev.active} / 2 minimum`;
  let h = `<div class="card b"><div class="row"><h3 class="grow">${isC ? '🤝' : '⚔️'} ${esc(ev.title)}</h3><span class="badge">${isC ? 'Kooperatif' : 'Kompetitif'}</span></div><small class="mut">Kelas ${ev.grade} · ${ev.subject === 'mix' ? 'Campuran' : SUBJ[ev.subject].n} · ${ev.nq} soal${isC ? ` · target ${ev.goal} benar` : ''} · ${fmtT(ev.timer)}</small>`;
  if (ev.status === 'lobby') {
    h += `<div class="${ev.active >= ev.min ? 'ok' : 'err'}" style="margin-top:10px"><b>${cnt}</b></div><div class="chips">${ev.players.map(p => `<span class="chip" style="min-height:0">${av(p.avatar, 44)} ${esc(p.nick)}${p.online ? '<i class="dot"></i>' : ' 💤'}</span>`).join('') || '<small class="mut">Belum ada yang bergabung.</small>'}</div><div class="row" style="margin-top:12px">`;
    if (t) h += `<button class="btn g" data-a="evstart" ${ev.active < ev.min ? 'disabled' : ''}>▶ Mulai acara</button><button class="btn w" data-a="evclose">Batalkan</button>`;
    else h += me ? '<b>Kamu sudah masuk lobi. Menunggu guru memulai… ⏳</b><button class="btn s w" data-a="evleave">Keluar lobi</button>' : '<button class="btn g" data-a="evjoin">Gabung acara!</button>';
    h += '</div></div>';
  } else if (ev.status === 'running') {
    h += `<div class="row" style="margin:8px 0"><span class="timer" id="tmr">${fmtT(remain(ev))}</span>${isC ? `<div class="grow"><b>Tim: ${ev.coopCorrect}/${ev.goal} benar</b>${ev.active >= 2 ? ' 🚀 Tim Boost' : ''}<div class="bar"><span style="width:${Math.min(100, 100 * ev.coopCorrect / ev.goal)}%"></span></div></div>` : ''}${t ? '<button class="btn s c" data-a="evclose">Akhiri sekarang</button>' : ''}</div>${scoreboard(ev)}</div>`;
    if (!t) {
      if (!me) h += isC ? '<div class="card"><button class="btn g" data-a="evjoin">Gabung misi!</button></div>' : '<div class="card">Acara sudah berjalan. Tunggu acara berikutnya ya! 🌈</div>';
      else if (me.done && !S.fb) h += '<div class="card g">Kamu sudah menyelesaikan semua soal! Menunggu teman lain… 🎉</div>';
      else { const q = S.fb ? S.fb.q : ev.qs[me.idx % ev.nq];
        h += `<div class="card"><div class="q">${esc(q.q)}</div><div class="opts">${q.opts.map((o, i) => `<button class="opt ${S.fb && S.fb.a != null ? (i === S.fb.a ? 'right' : i === S.fb.i ? 'wrong' : '') : ''}" data-a="eq" data-i="${i}" ${S.fb ? 'disabled' : ''}>${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div></div>`; }
    }
  } else {
    h += '</div>' + resultHtml(ev) + (t ? '<button class="btn w" data-a="evclose">Tutup hasil & buat acara baru</button>' : '');
    return h + (t ? evForm(d) : '');
  }
  return h;
}

/* ===== guru ===== */
function murid(d) {
  return `<div class="card"><h3>Daftar murid (${d.lb.length})</h3><div style="overflow-x:auto"><table class="tbl"><tr><th>Murid</th><th>Level</th><th>Soal</th><th>Akurasi</th><th></th></tr>${d.lb.map(r => `<tr><td>${av(r.avatar, 44)} ${esc(r.nick)}</td><td>Lv ${r.level} <small>(${r.exp}/${r.need})</small></td><td>${r.total}</td><td>${r.acc}%</td><td>${r.online ? '🟢' : '⚪'}</td></tr>`).join('') || '<tr><td colspan="5">Belum ada murid.</td></tr>'}</table></div></div>
<div class="card c"><h3>Topik dengan akurasi rendah</h3>${d.weak.map(w => `<div class="row"><b class="grow">${esc(topicName(w.t))}</b><span class="badge" style="background:${w.acc < 50 ? '#FECACA' : '#FEF08A'}">${w.acc}% · ${w.n} jawaban</span></div>`).join('') || '<small class="mut">Belum cukup data (minimal 3 jawaban per topik).</small>'}</div>`;
}
const subOpts = d => Object.entries(SUBJ).map(([k, s]) => `<optgroup label="${s.n}">${catalog(k, d.grade || S.grade).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
const soal = d => `<div class="card"><h3>Tambah soal · Kelas ${d.grade || S.grade}</h3><label for="qsub">Submateri</label><select id="qsub">${subOpts(d)}</select>
<div class="card b" style="margin-top:10px"><b class="fr">⚡ Soal otomatis</b><p class="mut">Sistem membuat soal acak. Target submateri bertambah dan murid mendapat kabar.</p><div class="row"><select id="qn" style="width:auto"><option>5</option><option>10</option><option>25</option></select><button class="btn g" data-a="qauto">Tambah soal otomatis</button></div></div>
<div class="card y"><b class="fr">✍️ Soal manual</b><label for="qq">Pertanyaan</label><textarea id="qq" rows="2" maxlength="200"></textarea><label for="qr">Jawaban benar</label><input id="qr" maxlength="80"><label>3 jawaban salah</label><div class="col"><input id="qw1" maxlength="80" placeholder="Salah 1"><input id="qw2" maxlength="80" placeholder="Salah 2"><input id="qw3" maxlength="80" placeholder="Salah 3"></div><button class="btn g" style="margin-top:10px" data-a="qadd">Simpan soal</button></div></div>
<h3>Soal buatan guru (${d.custom.length})</h3>${d.custom.map(c => `<div class="card row"><div class="grow"><small class="mut">Kelas ${c.grade} · ${esc(subName(c.sub || `${c.subject}.${c.grade}.f`))}</small><br><b>${esc(c.q)}</b><br><small>✔ ${esc(c.right)} · ✘ ${c.wrong.map(esc).join(', ')}</small></div><button class="btn s c" data-a="qdel" data-i="${c.id}">Hapus</button></div>`).join('') || '<small class="mut">Belum ada soal buatan.</small>'}`;
const dueTxt = a => { if (!a.due) return ''; const days = Math.ceil((new Date(a.due + 'T23:59:59') - Date.now()) / 864e5), dt = new Date(a.due + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); return `Tenggat ${dt} · ${days < 0 ? 'sudah lewat' : days === 0 ? 'hari ini!' : days + ' hari lagi'}`; };
function info(d) { const t = S.role === 't', ed = t && S.ed && (d.ann || []).find(a => a.id === S.ed);
  const form = t ? `<div class="card y"><h3>${ed ? 'Ubah' : 'Buat'} pengumuman tugas</h3><label for="at">Judul</label><input id="at" maxlength="60" value="${esc(ed ? ed.title : '')}" placeholder="Tugas baru bilangan prima"><label for="ad">Tenggat</label><input id="ad" type="date" value="${ed ? ed.due || '' : ''}"><label for="an">Catatan</label><textarea id="an" rows="2" maxlength="300">${esc(ed ? ed.note : '')}</textarea><div class="row" style="margin-top:10px"><button class="btn g" data-a="annsave">${ed ? 'Simpan perubahan' : 'Kirim ke murid'}</button>${ed ? '<button class="btn w" data-a="anncancel">Batal</button>' : ''}</div></div>` : '';
  const list = (d.ann || []).map(a => `<div class="card ${a.type === 'tugas' ? 'c' : 'g'}"><div class="row"><b class="fr grow">${a.type === 'tugas' ? '📌' : '🆕'} ${esc(a.title)}</b>${t && a.type === 'tugas' ? `<button class="btn s w" data-a="annedit" data-i="${a.id}">Ubah</button>` : ''}${t ? `<button class="btn s c" data-a="anndel" data-i="${a.id}">Hapus</button>` : ''}</div>${a.note ? `<p>${esc(a.note)}</p>` : ''}<small class="mut">${a.type === 'tugas' && a.due ? dueTxt(a) + ' · ' : ''}${new Date(a.created).toLocaleDateString('id-ID')}${a.edited ? ' · diubah' : ''}</small></div>`).join('') || '<div class="card">Belum ada kabar dari guru. 🌤️</div>';
  return form + '<h3>📢 Kabar kelas</h3>' + list; }
const unread = k => { if (k !== 'info' || S.role !== 's' || !S.data) return ''; const seen = store.get('kc_seen_' + S.code) || 0, n = (S.data.ann || []).filter(a => a.created > seen).length; return n ? `<i class="nb">${n}</i>` : ''; };
const kelas = d => `<div class="card y"><h3>Kode kelas</h3><div class="code fr" style="font-size:2.6rem">${d.code}</div><label for="lnk">Tautan undangan (kirim ke murid lewat WhatsApp/grup kelas)</label><div class="row"><input id="lnk" class="grow" readonly value="${location.origin}${location.pathname}?kode=${d.code}" onclick="this.select()"><button class="btn s" data-a="copy">Salin</button></div></div>
<div class="card b"><h3>🎓 Materi untuk Kelas ${d.grade}</h3><p class="mut">Semua murid hanya bisa memainkan materi tingkat ini. Perubahan langsung berlaku di semua perangkat.</p><div class="row"><select id="sg" style="width:auto" aria-label="Tingkat kelas">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === d.grade ? 'selected' : ''}>Kelas ${g}</option>`).join('')}</select><button class="btn g" data-a="setgrade">Simpan</button></div></div>
<div class="card"><h3>Status kelas: ${d.open ? '🟢 Terbuka' : '🔴 Ditutup'}</h3><p class="mut">Kelas yang ditutup menolak murid baru; murid lama tetap bisa masuk lagi.</p><button class="btn ${d.open ? 'c' : 'g'}" data-a="toggle">${d.open ? 'Tutup kelas' : 'Buka kelas'}</button></div>`;

function offlineScr() { const un = /GANTI/i.test(window.KC_API || ''), mixed = location.protocol === 'https:' && /^http:/i.test(window.KC_API || '');
  return `<div class="card"><h2>${un ? '🔧 Alamat server belum diisi' : '😴 Server belum tersambung'}</h2>${un ? '<p>File ini belum diberi alamat server. Jalankan <code>npm run build:publik -- https://alamat-servermu</code> lalu unggah hasilnya.</p>' : mixed ? '<p>Halaman ini memakai HTTPS, tetapi alamat server memakai HTTP sehingga diblokir browser. Pakai alamat server yang berawalan <b>https://</b>.</p>' : '<p>Server mungkin sedang bangun dari tidur (bisa butuh sekitar 1 menit di hosting gratis) atau internetmu putus. Tunggu sebentar lalu coba lagi, ya! 🌤️</p>'}<button class="btn" data-a="retry">🔄 Coba lagi</button></div>`; }
function render() {
  if (S.offline) { $('#app').innerHTML = offlineScr(); return; }
  if (S.role === 's' && S.scr === 'app' && S.tab === 'teman' && S.acct && S.data && S.data.me) { const m = S.data.me, sig = JSON.stringify([m.friends, m.reqIn]);
    if (S.frsig !== sig || Date.now() - (S.frt || 0) > 20000) { S.frsig = sig; S.frt = Date.now(); api('friend/list', { sid: S.acct.sid }).then(r => { S.fr = r; render(); }).catch(() => {}); } }
  if (S.role === 's' && S.scr === 'app' && S.tab === 'dunia' && S.acct) { if (S.gw == null) S.gw = S.acct.grade || 0;
    if (S.gq !== S.gw) { const w = S.gq = S.gw; api('global', { sid: S.acct.sid, grade: w }).then(r => { S.g = r; render(); }).catch(() => {}); } }
  if (S.role === 's' && S.scr === 'app' && S.tab === 'info' && S.data) store.set('kc_seen_' + S.code, S.data.now);
  let h = `<header class="top"><div class="logo">KOTA <b>CERIA</b></div><button class="btn s w" data-a="mute" aria-label="${mute ? 'Nyalakan suara' : 'Matikan suara'}">${mute ? '🔇' : '🔊'}</button><button class="btn s w" data-a="music" aria-label="${musicOn ? 'Matikan musik' : 'Nyalakan musik'}">${musicOn ? '🎵' : '🔕'}</button>${S.scr !== 'home' ? '<button class="btn s w" data-a="exit">Keluar</button>' : ''}</header>`;
  if (location.protocol === 'file:') h += '<div class="err"><b>Server belum berjalan.</b> File ini dibuka langsung dari folder. Jalankan <code>node server.js</code> lalu buka alamat <code>http://localhost:3000</code> (atau alamat LAN yang tampil di terminal).</div>';
  if (S.offline) h += '<div class="off">Koneksi ke server terputus, mencoba tersambung lagi…</div>';
  h += { home, join, acct: acctScr, tlist, app: appScr, play, result }[S.scr]();
  $('#app').innerHTML = h; gameTick(); syncMusic();
}

/* ===== aksi ===== */
const v = id => ($('#' + id) || {}).value || '';
async function run(f) { try { await f(); } catch (e) { S.err = e.message; toast(e.message); if (['join', 'acct', 'tlist', 'home'].includes(S.scr)) render(); } }
function nextQ(retry) { const p = S.play; if (S.data.grade && S.data.grade !== p.g) { S.scr = 'app'; S.tab = 'kota'; S.dist = null; toast('Guru mengganti kelas materi. Pilih materi lagi, ya!'); render(); return; }
  p.q = null; p.ans = null; p.gain = null; p.reveal = null; p.tmo = false; if (!retry) p.n++; render();
  return api('q', { code: S.code, sid: S.sid, sub: p.cat.id }).then(q => { p.q = q; p.t0 = Date.now(); if (p.k === 'kata') p.cust = pick(CUST); render(); }).catch(e => { toast(e.message); S.scr = 'app'; S.tab = 'kota'; render(); }); }
const afterAuth = r => { S.pn = ''; S.acct = r; store.set('kc_acct', { sid: r.sid }); enter('s', r.code, r.sid); };
const claim = (p, kind, n = 0) => api('collect', { code: S.code, sid: S.sid, kind }).then(r => { if (p.reveal && p.reveal.k === kind) { Object.assign(p.reveal, r); render(); } }).catch(() => { if (n < 2) setTimeout(() => claim(p, kind, n + 1), 3000); else if (p.reveal && p.reveal.k === kind) p.reveal = null; });
const act = {
  go: d => { S.scr = d.s; S.err = ''; render(); },
  tab: d => { S.tab = d.t; render(); },
  grade: d => { S.grade = +d.g; render(); },
  am: d => { S.am = d.m; S.err = ''; render(); },
  login: () => run(async () => { S.un = v('un'); afterAuth(await api('account/login', { username: v('un'), pin: v('pin') })); }),
  register: () => run(async () => { S.un = v('un'); S.jn = v('nick'); afterAuth(await api('account/register', { username: v('un'), pin: v('pin'), nick: v('nick'), grade: +v('rg'), base: S.av })); }),
  swclass: d => { S.dist = null; enter('s', d.c, S.acct.sid); },
  acjoin: () => run(async () => { const code = v('jcode').trim().toUpperCase(); S.acct = await api('account/join', { sid: S.acct.sid, code }); S.dist = null; enter('s', code, S.acct.sid); toast('Berhasil gabung kelas! Progresmu ikut terbawa 🎉'); }),
  acleave: () => run(async () => { S.acct = await api('account/leave', { sid: S.acct.sid, code: S.code }); S.dist = null; enter('s', S.acct.code, S.acct.sid); }),
  mygrade: d => run(async () => { S.acct = await api('account/grade', { sid: S.acct.sid, grade: +d.g }); S.dist = null; }),
  retry: () => location.reload(),
  gsel: d => { S.gw = +d.g; S.gq = null; render(); },
  music: () => { musicOn = !musicOn; store.set('kc_nomusic', !musicOn); syncMusic(); render(); },
  pull: d => run(async () => { const r = await api('gacha', { code: S.code, sid: S.sid, n: +d.n, free: !!d.f }); S.gres = r; r.results.some(x => x.r >= 2) ? sfx.up() : sfx.ok(); render(); }),
  gclose: () => { S.gres = null; render(); },
  dust: d => run(async () => { await api('dust', { code: S.code, sid: S.sid, kind: d.k, item: d.i }); toast('Item ditukar dengan debu bintang ✨'); }),
  fadd: () => run(async () => { await api('friend/add', { sid: S.acct.sid, username: v('fu') }); S.frt = 0; toast('Permintaan teman terkirim! 💌'); }),
  fok: d => run(async () => { await api('friend/answer', { sid: S.acct.sid, username: d.u, yes: true }); S.frt = 0; toast('Kalian berteman sekarang! 🎉'); }),
  fno: d => run(async () => { await api('friend/answer', { sid: S.acct.sid, username: d.u, yes: false }); S.frt = 0; }),
  frm: d => run(async () => { await api('friend/remove', { sid: S.acct.sid, username: d.u }); S.frt = 0; }),
  gift: d => { S.giftTo = d.u; render(); }, gcancel: () => { S.giftTo = null; render(); },
  gsend: d => run(async () => { const r = await api('gift', { sid: S.acct.sid, to: S.giftTo, mode: d.mode, kind: d.k, item: d.i }); toast(`Hadiah terkirim! Sisa hari ini: ${r.left} 🎁`); sfx.ok(); }),
  notesave: d => run(async () => { await api('rapor/note', { code: S.code, key: S.key, pid: d.i, note: $('#nt-' + d.i).value }); toast('Catatan tersimpan ✔'); }),
  pdf: d => run(async () => { await dlPdf({ code: S.code, key: S.key, pid: d.i }, 'rapor-' + (d.n || 'murid').replace(/[^\w-]+/g, '_') + '.pdf'); }),
  pdfall: () => run(async () => { await dlPdf({ code: S.code, key: S.key, all: true }, 'rapor-kelas.pdf'); }),
  mute: () => { mute = !mute; store.set('kc_mute', mute); render(); },
  av: d => { S.jc = v('code') || S.jc; S.jn = v('nick'); S.un = v('un') || S.un; S.pn = v('pin'); S.rg = +v('rg') || S.rg; S.av = +d.v; render(); },
  join: () => run(async () => {
    const code = v('code').trim().toUpperCase(); S.jc = code; S.jn = v('nick');
    const sid = (store.get('kc_sid') || {})[code];
    const r = await api('join', { code, nick: v('nick'), base: S.av, sid }); enter('s', code, r.sid);
  }),
  sandbox: () => run(async () => { const r = await api('sandbox', { base: S.av, nick: v('nick') }); enter('s', r.code, r.sid); }),
  tgo: () => run(async () => { const items = store.get('kc_t') || []; S.tl = items.length ? (await api('teacher/list', { items })).rows : []; S.scr = 'tlist'; S.err = ''; render(); }),
  tnew: () => run(async () => { const r = await api('class/create', { name: v('cname'), grade: +v('cgrade') }); const l = store.get('kc_t') || []; l.push({ code: r.code, key: r.key }); store.set('kc_t', l); enter('t', r.code, r.key); }),
  topen: d => { const c = S.tl.find(x => x.code === d.c); enter('t', c.code, c.key); },
  exit: () => { if (es) es.close(); store.set('kc_s', null); store.set('kc_acct', null); S.acct = null; S.g = null; S.gq = null; S.data = null; S.scr = 'home'; S.err = ''; S.play = null; render(); },
  back: () => { S.scr = 'app'; S.tab = 'kota'; render(); },
  dist: d => { S.dist = d.k; render(); }, distback: () => { S.dist = null; render(); },
  play: d => { S.play = { k: d.k, g: S.grade, n: 0, ok: 0, cat: catalog(d.k, S.grade).find(c => c.id === d.s), combo: 0, best: 0, prog: 0, exp: 0, coin: 0, tip: 0, fr: [], t00: Date.now() }; S.scr = 'play'; nextQ(); },
  next: () => { const p = S.play; if (p.n >= ROUND) { p.fin = Date.now(); S.scr = 'result'; sfx.up(); render(); return; } nextQ(); },
  again: () => act.play({ k: S.play.k, s: S.play.cat.id }),
  pick: d => { const p = S.play; if (p.ans != null || !p.q) return; const i = +d.i; p.ans = i; p.tmo = i < 0; render();
    api('answer', { code: S.code, sid: S.sid, tok: p.q.tok, choice: i }).then(r => { const ok = r.ok; p.q.a = r.a; p.gain = r; p.exp += r.exp || 0; p.coin += r.coins || 0;
      if (ok) { p.ok++; p.combo++; p.best = Math.max(p.best, p.combo); p.prog++; sfx.ok(); if (p.k === 'kata') p.tip += 1 + Math.min(p.combo, 5); if (p.k === 'hitung') p.fr.push(FRUIT[p.ok % 4]);
        const kind = p.k === 'alam' && p.prog % 8 === 0 ? 'dex' : p.k === 'rukun' && p.prog % 5 === 0 ? 'village' : null; if (kind) { p.reveal = { k: kind }; claim(p, kind); } } else { p.combo = 0; sfx.no(); }
      if (r.up) sfx.up(); render(); }).catch(e => { toast(e.message); nextQ(true); }); },
  buy: d => run(async () => { await api('buy', { code: S.code, sid: S.sid, kind: d.k, item: d.i }); toast('Berhasil dibeli! 🎉'); sfx.ok(); }),
  equip: d => run(async () => { await api('equip', { code: S.code, sid: S.sid, kind: d.k, item: d.i }); }),
  evjoin: () => run(() => api('event/join', { code: S.code, sid: S.sid })),
  evleave: () => run(() => api('event/leave', { code: S.code, sid: S.sid })),
  eq: d => { if (S.fb) return; const ev = S.data.event, me = ev.players.find(p => p.id === S.data.me.pid), q = ev.qs[me.idx % ev.nq], i = +d.i; S.fb = { q, i }; render();
    api('event/answer', { code: S.code, sid: S.sid, choice: i }).then(r => { S.fb.a = r.a; r.ok ? sfx.ok() : sfx.no(); render(); setTimeout(() => { S.fb = null; render(); }, 900); }).catch(e => { toast(e.message); S.fb = null; render(); }); },
  evcreate: () => run(async () => {
    const g = +v('eg'), sub = v('es'), n = +v('en'), src = v('esrc'), custom = S.data.custom, subs = sub === 'mix' ? Object.keys(SUBJ) : [sub]; let qs = [];
    if (src === 'kelas') { const pool = shuf(custom.filter(c => c.grade === g && subs.includes(c.subject))); if (pool.length < 3) throw new Error('Soal buatanmu untuk kelas/topik ini kurang dari 3. Tambah dulu di tab Soal.'); qs = pool.slice(0, n).map(c => ({ ...mk(c.q, c.right, c.wrong), t: g + '|' + c.subject })); }
    else for (let tries = 0; qs.length < n && tries < 100; tries++) { const q = genQ(pick(subs), g, custom); if (!qs.some(x => x.id === q.id)) qs.push(q); }
    await api('event/create', { code: S.code, key: S.key, type: v('et'), grade: g, subject: sub, title: v('eti'), timer: +v('etm'), goal: +v('eo'), qs: qs.map(q => ({ q: q.q, opts: q.opts, a: q.a, t: q.t })) });
  }),
  evstart: () => run(() => api('event/start', { code: S.code, key: S.key })),
  evclose: () => run(() => api('event/close', { code: S.code, key: S.key })),
  setgrade: () => run(async () => { await api('class/setgrade', { code: S.code, key: S.key, grade: +v('sg') }); toast('Kelas materi diperbarui ✔'); }),
  qadd: () => run(async () => { const sub = v('qsub'), [k, g] = sub.split('.'); await api('class/qadd', { code: S.code, key: S.key, grade: +g, subject: k, sub, subName: subName(sub), q: v('qq'), right: v('qr'), wrong: [v('qw1'), v('qw2'), v('qw3')] }); toast('Soal tersimpan ✔ murid diberi kabar'); ['qq', 'qr', 'qw1', 'qw2', 'qw3'].forEach(i => { const e = $('#' + i); if (e) e.value = ''; }); }),
  qauto: () => run(async () => { const sub = v('qsub'), [k, g] = sub.split('.'), c = catalog(k, +g).find(x => x.id === sub); if (!c.gen || c.cap < 99) throw new Error('Bank soal submateri ini terbatas. Tambahkan soal manual saja, ya.'); await api('class/quota', { code: S.code, key: S.key, sub, n: +v('qn'), subName: subName(sub) }); toast('Soal otomatis ditambahkan ✔ murid diberi kabar'); }),
  annsave: () => run(async () => { const p = { code: S.code, key: S.key, title: v('at'), note: v('an'), due: v('ad') }; await api(S.ed ? 'ann/edit' : 'ann/add', S.ed ? Object.assign(p, { id: S.ed }) : p); S.ed = null; toast('Pengumuman tersimpan ✔'); render(); }),
  annedit: d => { S.ed = d.i; render(); }, anncancel: () => { S.ed = null; render(); },
  anndel: d => run(() => api('ann/del', { code: S.code, key: S.key, id: d.i })),
  qdel: d => run(() => api('class/qdel', { code: S.code, key: S.key, id: d.i })),
  toggle: () => run(() => api('class/toggle', { code: S.code, key: S.key, open: !S.data.open })),
  copy: () => { const e = $('#lnk'); e.select(); try { navigator.clipboard.writeText(e.value).then(() => toast('Tautan disalin ✔'), () => { document.execCommand('copy'); toast('Tautan disalin ✔'); }); } catch (x) { try { document.execCommand('copy'); toast('Tautan disalin ✔'); } catch (y) { toast('Tekan lama pada tautan untuk menyalin.'); } } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && act[b.dataset.a]) act[b.dataset.a](b.dataset, b); });
document.addEventListener('input', e => { if (e.target.id === 'code') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
setInterval(() => { const el = $('#tmr'), ev = S.data && S.data.event; if (el && ev && ev.endsAt) el.textContent = fmtT(remain(ev)); }, 500);

addEventListener('pagehide', () => { S.unloading = true; }); addEventListener('beforeunload', () => { S.unloading = true; });
/* ===== mulai ===== */
(async () => {
  try { S.shop = await api('shop'); } catch (e) { S.offline = true; }
  const kode = (new URLSearchParams(location.search).get('kode') || '').toUpperCase().slice(0, 6);
  const ac = store.get('kc_acct'); if (ac) { try { S.acct = await api('account/me', { sid: ac.sid }); } catch (e) { store.set('kc_acct', null); } }
  const ss = store.get('kc_s');
  if (ss && ss.code) { S.role = ss.role; S.code = ss.code; if (ss.role === 't') S.key = ss.k; else S.sid = ss.k; S.scr = 'app'; S.tab = ss.role === 't' ? 'rank' : 'kota'; connect(); }
  else if (kode) { S.jc = kode; S.scr = 'join'; }
  render();
})();

