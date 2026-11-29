/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL HIDROKARBON                  #
   #  Tiga eksperimen: penyusun rantai karbon dengan tata nama  #
   #  IUPAC otomatis, penjelajah isomer (rantai, posisi, cis-   #
   #  trans), dan deret homolog beserta titik didih.            #
   ############################################################## */
/* ---------- Inti kimia organik: graf, rumus, dan tata nama IUPAC ---------- */
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = n => n > 1 ? String(n).split('').map(d => SUBS[+d]).join('') : '';
const STEM = ['', 'met', 'et', 'prop', 'but', 'pent', 'heks', 'hept', 'okt', 'non', 'dek'];
const ALKIL = ['', 'metil', 'etil', 'propil', 'butil', 'pentil'];
const MULT = ['', '', 'di', 'tri', 'tetra', 'penta'];
// spec: { n, bonds:[orde antar C_i dan C_i+1], br:[{pos,len}], stereo:null|'cis'|'trans' }
function bangunGraf(spec){
  const E = []; let N = spec.n;
  for (let i = 0; i < spec.n - 1; i++) E.push([i, i + 1, (spec.bonds && spec.bonds[i]) || 1]);
  (spec.br || []).forEach(b => { let prev = b.pos; for (let k = 0; k < b.len; k++) { E.push([prev, N, 1]); prev = N; N++; } });
  const adj = Array.from({ length:N }, () => []);
  E.forEach(([a, b, o]) => { adj[a].push([b, o]); adj[b].push([a, o]); });
  const val = adj.map(l => l.reduce((s, x) => s + x[1], 0));
  return { N:N, E:E, adj:adj, val:val, H:val.map(v => 4 - v) };
}
function validValensi(G){ return G.val.every(v => v <= 4); }
function jenisSenyawa(G){ return G.E.some(e => e[2] === 3) ? 'alkuna' : (G.E.some(e => e[2] === 2) ? 'alkena' : 'alkana'); }
function rumusMolekul(G){ const H = G.H.reduce((a, b) => a + b, 0); return 'C' + sub(G.N) + 'H' + sub(H); }
function massaRelatif(G){ return 12 * G.N + G.H.reduce((a, b) => a + b, 0); }
function sigSub(G, node, parent){
  const kids = G.adj[node].filter(x => x[0] !== parent).map(x => x[1] + sigSub(G, x[0], node));
  return '(' + kids.sort().join('') + ')';
}
function bisaCisTrans(G){
  const e = G.E.find(x => x[2] === 2); if (!e) return false;
  return [[e[0], e[1]], [e[1], e[0]]].every(([a, b]) => {
    const nb = G.adj[a].filter(x => x[0] !== b);
    if (nb.length === 0) return false;
    if (nb.length === 1) return true;
    return sigSub(G, nb[0][0], a) !== sigSub(G, nb[1][0], a);
  });
}
function jalurDaun(G){
  const leaves = []; for (let i = 0; i < G.N; i++) if (G.adj[i].length <= 1) leaves.push(i);
  if (G.N === 1) return [[0]];
  const out = [];
  leaves.forEach(u => {
    const par = Array(G.N).fill(-2); par[u] = -1; const q = [u];
    while (q.length) { const x = q.shift(); G.adj[x].forEach(([y]) => { if (par[y] === -2) { par[y] = x; q.push(y); } }); }
    leaves.forEach(v => { if (v > u) { const p = []; let c = v; while (c !== -1) { p.push(c); c = par[c]; } out.push(p.reverse()); } });
  });
  return out;
}
function namaIUPAC(G, stereo){
  const multi = G.E.find(e => e[2] > 1);
  let cand = jalurDaun(G);
  if (multi) cand = cand.filter(p => { const i = p.indexOf(multi[0]), j = p.indexOf(multi[1]); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; });
  const hasil = [];
  cand.forEach(p => [p, p.slice().reverse()].forEach(P => {
    const pos = {}; P.forEach((n, i) => { pos[n] = i + 1; });
    const subs = [];
    P.forEach(n => G.adj[n].forEach(([m]) => { if (pos[m] === undefined) {
      // ukur subpohon
      let linear = true, len = 0, cur = m, par = n;
      while (true) { len++; const kids = G.adj[cur].filter(x => x[0] !== par); if (kids.length > 1) { linear = false; break; } if (kids.length === 0) break; par = cur; cur = kids[0][0]; }
      subs.push({ loc:pos[n], nama:linear ? (ALKIL[len] || 'alkil') : 'alkil-bercabang', len:len });
    } }));
    let ml = 0; if (multi) ml = Math.min(pos[multi[0]], pos[multi[1]]);
    const locs = subs.map(s => s.loc).sort((a, b) => a - b);
    hasil.push({ P:P, pos:pos, subs:subs, ml:ml, locs:locs, L:P.length });
  }));
  const cmp = (a, b) => {
    if (a.L !== b.L) return b.L - a.L;
    if (a.subs.length !== b.subs.length) return b.subs.length - a.subs.length;
    if (a.ml !== b.ml) return a.ml - b.ml;
    for (let i = 0; i < Math.min(a.locs.length, b.locs.length); i++) if (a.locs[i] !== b.locs[i]) return a.locs[i] - b.locs[i];
    return 0;
  };
  hasil.sort(cmp); const best = hasil[0];
  const grup = {}; best.subs.forEach(s => { (grup[s.nama] = grup[s.nama] || []).push(s.loc); });
  const prefix = Object.keys(grup).sort().map(n => { const l = grup[n].sort((a, b) => a - b); return l.join(',') + '-' + MULT[l.length] + n; }).join('-');
  const L = best.L, stem = STEM[L] || 'alk', jenis = jenisSenyawa(G);
  let induk;
  if (jenis === 'alkana') induk = stem + 'ana';
  else { const suf = jenis === 'alkena' ? 'ena' : 'una'; induk = (L >= 4 ? best.ml + '-' : '') + stem + suf; }
  const adaLokan = jenis !== 'alkana' && L >= 4;
  let nama = prefix ? ((jenis === 'alkana' || !adaLokan) ? prefix + induk : prefix + '-' + induk) : induk;
  if (stereo && bisaCisTrans(G)) nama = stereo + '-' + nama;
  return { nama:nama, ...best, jenis:jenis };
}
const SUBP = { 0:'', 1:'' };
function kondensasi(G, info){
  // rumus struktur kondensasi di sepanjang rantai induk
  const P = info.P, pos = info.pos;
  const hh = n => { const h = G.H[n]; return 'C' + (h > 0 ? 'H' + (h > 1 ? sub(h) : '') : ''); };
  const cabang = (m, par) => { let s = ''; let cur = m, p = par; while (true) { s += hh(cur); const kids = G.adj[cur].filter(x => x[0] !== p); if (!kids.length) break; p = cur; cur = kids[0][0]; } return s; };
  let out = '';
  P.forEach((n, i) => {
    out += hh(n);
    const cb = G.adj[n].filter(([m]) => pos[m] === undefined).map(([m]) => cabang(m, n));
    if (cb.length) out += cb.map(c => '(' + c + ')').join('');
    if (i < P.length - 1) { const o = G.adj[n].find(x => x[0] === P[i + 1])[1]; out += o === 1 ? '–' : (o === 2 ? '=' : '≡'); }
  });
  return out;
}

/* ---------- Data ---------- */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);
const S_ = (n, bonds, br, stereo) => ({ n:n, bonds:bonds, br:br || [], stereo:stereo || null });
const MT = p => ({ pos:p, len:1 }), ET = p => ({ pos:p, len:2 });
const BP = { alkana:[-162,-89,-42,-0.5,36,69,98,126], alkena:[null,-104,-48,-6,30,63,94,121], alkuna:[null,-84,-23,8,40,71,100,126] };
const SERI_WARNA = { alkana:'#F26A21', alkena:'#4FB3FF', alkuna:'#B58CFF' };
const SERI_NAMA = { alkana:'Alkana', alkena:'Alkena', alkuna:'Alkuna' };
const SERI_UMUM = { alkana:'CₙH₂ₙ₊₂', alkena:'CₙH₂ₙ', alkuna:'CₙH₂ₙ₋₂' };
function namaDeret(seri, n){
  const s = STEM[n];
  if (seri === 'alkana') return s + 'ana';
  const suf = seri === 'alkena' ? 'ena' : 'una';
  return n <= 3 ? s + suf : '1-' + s + suf;
}
function specDeret(seri, n){
  if (seri === 'alkana') return S_(n, Array(n - 1).fill(1));
  const b = Array(n - 1).fill(1); b[0] = seri === 'alkena' ? 2 : 3; return S_(n, b);
}
const ISO = {
  c4h10:{ f:'C₄H₁₀', daftar:[
    { spec:S_(4,[1,1,1]), rangka:'butana', pos:'-', st:null, bp:-0.5 },
    { spec:S_(3,[1,1],[MT(1)]), rangka:'metilpropana', pos:'2', st:null, bp:-11.7 }] },
  c5h12:{ f:'C₅H₁₂', daftar:[
    { spec:S_(5,[1,1,1,1]), rangka:'pentana', pos:'-', st:null, bp:36.1 },
    { spec:S_(4,[1,1,1],[MT(1)]), rangka:'metilbutana', pos:'2', st:null, bp:27.8 },
    { spec:S_(3,[1,1],[MT(1),MT(1)]), rangka:'dimetilpropana', pos:'2,2', st:null, bp:9.5 }] },
  c6h14:{ f:'C₆H₁₄', daftar:[
    { spec:S_(6,[1,1,1,1,1]), rangka:'heksana', pos:'-', st:null, bp:68.7 },
    { spec:S_(5,[1,1,1,1],[MT(1)]), rangka:'metilpentana', pos:'2', st:null, bp:60.3 },
    { spec:S_(5,[1,1,1,1],[MT(2)]), rangka:'metilpentana', pos:'3', st:null, bp:63.3 },
    { spec:S_(4,[1,1,1],[MT(1),MT(1)]), rangka:'dimetilbutana', pos:'2,2', st:null, bp:49.7 },
    { spec:S_(4,[1,1,1],[MT(1),MT(2)]), rangka:'dimetilbutana', pos:'2,3', st:null, bp:58.0 }] },
  c4h8:{ f:'C₄H₈', daftar:[
    { spec:S_(4,[2,1,1]), rangka:'butena', pos:'1', st:null, bp:-6.3 },
    { spec:S_(4,[1,2,1],[],'cis'), rangka:'butena', pos:'2', st:'cis', bp:3.7 },
    { spec:S_(4,[1,2,1],[],'trans'), rangka:'butena', pos:'2', st:'trans', bp:0.9 },
    { spec:S_(3,[2,1],[MT(1)]), rangka:'metilpropena', pos:'2', st:null, bp:-6.9 }] },
  c5h10:{ f:'C₅H₁₀', daftar:[
    { spec:S_(5,[2,1,1,1]), rangka:'pentena', pos:'1', st:null, bp:30 },
    { spec:S_(5,[1,2,1,1],[],'cis'), rangka:'pentena', pos:'2', st:'cis', bp:37 },
    { spec:S_(5,[1,2,1,1],[],'trans'), rangka:'pentena', pos:'2', st:'trans', bp:36 },
    { spec:S_(4,[2,1,1],[MT(1)]), rangka:'metilbutena', pos:'1-2m', st:null, bp:31 },
    { spec:S_(4,[2,1,1],[MT(2)]), rangka:'metilbutena', pos:'1-3m', st:null, bp:20 },
    { spec:S_(4,[1,2,1],[MT(1)]), rangka:'metilbutena', pos:'2-2m', st:null, bp:38.5 }] },
  c4h6:{ f:'C₄H₆', daftar:[
    { spec:S_(4,[3,1,1]), rangka:'butuna', pos:'1', st:null, bp:8.1 },
    { spec:S_(4,[1,3,1]), rangka:'butuna', pos:'2', st:null, bp:27 }] },
  c5h8:{ f:'C₅H₈', daftar:[
    { spec:S_(5,[3,1,1,1]), rangka:'pentuna', pos:'1', st:null, bp:40.2 },
    { spec:S_(5,[1,3,1,1]), rangka:'pentuna', pos:'2', st:null, bp:56 },
    { spec:S_(4,[3,1,1],[MT(2)]), rangka:'metilbutuna', pos:'1', st:null, bp:29 }] }
};
const ISO_IDS = ['c4h10','c5h12','c6h14','c4h8','c5h10','c4h6','c5h8'];
const ABJAD = 'ABCDEF';
const LAB_MODE = [ { id:'b', nama:'Susun Rantai' }, { id:'i', nama:'Isomer' }, { id:'d', nama:'Deret Homolog' } ];

const labS = {
  mode:'b',
  b:{ n:4, dbl:0, jenis:2, br:[], sel:1, stereo:'trans', histAlkana:[], histJenis:[] },
  i:{ f:'c4h8', a:0, b:1, pairs:[], last:null },
  d:{ seri:'alkana', n:4, lihat:'deret', cn:5, cabangDilihat:false },
  mikro:false, catatNo:0,
  misi:[false,false,false,false,false], skor:0, m1opt:null, m1key:'', m3opt:null, m4opt:null, m4key:'', m5opt:null
};

/* ---------- Utilitas ---------- */
function svEl(tag, attrs, parent){
  const e = document.createElementNS(LAB_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function fm(v, d){ d = d === undefined ? 1 : d; return String(Number(Number(v).toFixed(d))).replace('.', ','); }
function labAcak(arr){ for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function labAktif(){ const s = $L('scr-lab'); return s && s.classList.contains('active'); }
function uniq(a){ return [...new Set(a)]; }
function teks(g, x, y, str, o){
  o = o || {};
  const a = { x:x, y:y, 'text-anchor':o.a || 'start', 'font-size':o.s || 12, 'font-weight':o.w || 800, fill:o.c || '#fff', 'font-family':o.f || 'Figtree,sans-serif' };
  if (o.maxW) { a.textLength = Math.min(o.maxW, (o.s || 12) * 0.62 * str.length); a.lengthAdjust = 'spacingAndGlyphs'; }
  const t = svEl('text', a, g); t.textContent = str; return t;
}
function baris(g, y, label, nilai, warna){
  teks(g, 392, y, label, { s:11.5, w:700, c:'#AEC0E0' });
  teks(g, 696, y, nilai, { s:12.5, c:warna || '#fff', a:'end' });
}

/* ---------- Penggambar struktur ---------- */
function posGraf(spec, sp, h, cx, cy, bl){
  const n = spec.n; let dbl = -1;
  for (let i = 0; i < n - 1; i++) if (spec.bonds[i] === 2) dbl = i;
  const off = k => { const flip = (spec.stereo === 'cis' && dbl >= 0 && k >= dbl + 2) ? 1 : 0; return ((k + flip) % 2 ? 1 : -1) * h; };
  const pts = {};
  for (let i = 0; i < n; i++) pts[i] = [cx - (n - 1) * sp / 2 + i * sp, cy + off(i)];
  let idx = n; const used = {};
  spec.br.forEach(b => {
    const node = b.pos; let d = off(node) < 0 ? -1 : 1; const c = used[node] || 0; if (c === 1) d = -d; used[node] = c + 1;
    const [x0, y0] = pts[node];
    for (let k = 0; k < b.len; k++) { pts[idx] = [x0, y0 + d * (bl + k * (bl + 4))]; idx++; }
  });
  return pts;
}
function gambar(g, spec, cx, cy, o){
  o = o || {};
  const sp = o.sp || 40, h = o.h || 13, lw = o.lw || 4, bl = o.bl || 26, font = o.font || 11.5;
  const G = bangunGraf(spec), pts = posGraf(spec, sp, h, cx, cy, bl);
  const info = o.info || null, inChain = info ? new Set(info.P) : null;
  G.E.forEach(([a, b, od]) => {
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
    const offs = { 1:[0], 2:[-3, 3], 3:[-5, 0, 5] }[od];
    const hl = info && inChain.has(a) && inChain.has(b);
    offs.forEach(f => svEl('line', { x1:x1 + px * f, y1:y1 + py * f, x2:x2 + px * f, y2:y2 + py * f, stroke:hl ? '#FFB27A' : '#DDE5F4', 'stroke-width':lw, 'stroke-linecap':'round' }, g));
  });
  for (let i = 0; i < G.N; i++) {
    const [x, y] = pts[i], hc = G.H[i];
    if (o.labels) {
      const t = 'C' + (hc > 0 ? 'H' + (hc > 1 ? sub(hc) : '') : ''), w = 10 + font * 0.62 * t.length, hh = font * 1.85;
      svEl('rect', { x:x - w / 2, y:y - hh / 2, width:w, height:hh, rx:hh / 3, fill:(o.warna && o.warna[i]) || '#F4F6FA', stroke:'#0E2240', 'stroke-width':1.6 }, g);
      teks(g, x, y + font * 0.38, t, { s:font, c:'#0E2240', a:'middle' });
    } else svEl('circle', { cx:x, cy:y, r:4.8, fill:'#fff', stroke:'#0E2240', 'stroke-width':1.6 }, g);
    if (o.nomor && info && info.pos[i] !== undefined) teks(g, x, y + (y <= cy ? -font * 1.2 : font * 2), String(info.pos[i]), { s:Math.max(11, font * 0.9), c:'#FFB27A', a:'middle' });
  }
  return { G:G, pts:pts };
}

/* ---------- Susun rantai ---------- */
function specB(){
  const B = labS.b, bonds = Array(B.n - 1).fill(1);
  if (B.dbl > 0 && B.dbl <= B.n - 1) bonds[B.dbl - 1] = B.jenis;
  return { n:B.n, bonds:bonds, br:B.br.map(b => ({ pos:b.pos, len:b.len })), stereo:null };
}
function cabangBoleh(B, pos, len){
  if (B.br.length >= 3) return false;
  if (len === 1 && !(pos >= 1 && pos <= B.n - 2)) return false;
  if (len === 2 && !(pos >= 2 && pos <= B.n - 3)) return false;
  const sp = specB(); sp.br.push({ pos:pos, len:len });
  return validValensi(bangunGraf(sp));
}
function bersihB(){
  const B = labS.b;
  if (B.dbl > B.n - 1) B.dbl = 0;
  if (B.sel > B.n - 1) B.sel = Math.max(1, B.n - 2);
  const keep = [];
  B.br.forEach(b => { const tmp = { n:B.n, dbl:B.dbl, jenis:B.jenis, br:keep }; const sp = specB(); sp.br = keep.concat([b]); const G = bangunGraf(sp);
    const okPos = b.len === 1 ? (b.pos >= 1 && b.pos <= B.n - 2) : (b.pos >= 2 && b.pos <= B.n - 3);
    if (okPos && validValensi(G)) keep.push(b); });
  B.br = keep;
}
function stereoBoleh(){
  const B = labS.b, sp = specB(), G = bangunGraf(sp);
  if (!(B.dbl >= 2 && B.dbl <= B.n - 2 && B.jenis === 2)) return false;
  if (B.br.some(b => b.pos === B.dbl - 1 || b.pos === B.dbl)) return false;
  return bisaCisTrans(G);
}
function analisisB(){
  const B = labS.b, sp = specB(), G = bangunGraf(sp), st = stereoBoleh() ? B.stereo : null;
  sp.stereo = st;
  const info = namaIUPAC(G, st);
  return { sp:sp, G:G, info:info, st:st };
}
function catatB(){
  const B = labS.b, A = analisisB();
  const f = rumusMolekul(A.G);
  if (A.info.jenis === 'alkana' && !B.histAlkana.includes(f)) B.histAlkana.push(f);
  if (!B.histJenis.includes(A.info.jenis)) B.histJenis.push(A.info.jenis);
  if (!labS.misi[1] && A.info.nama === '2-metilbutana') { labS.misi[1] = true; labSkor(20, '🎉 Misi 2 selesai! Kamu menyusun 2-metilbutana.'); }
}
function labBSet(k, v){ const B = labS.b; B[k] = v; if (k === 'n' || k === 'dbl' || k === 'jenis') bersihB(); catatB(); labRender(); }
function labBTambah(len){ const B = labS.b; if (cabangBoleh(B, B.sel, len)) { B.br.push({ pos:B.sel, len:len }); catatB(); labRender(); } else labToast('Cabang tidak dapat dipasang di posisi ini.'); }
function labBHapus(i){ labS.b.br.splice(i, 1); catatB(); labRender(); }
function labBKosong(){ labS.b.br = []; labRender(); }
const KATA_ABJ = { 1:'metil', 2:'etil' };
function bDraw(){
  const B = labS.b, A = analisisB(), g = $L('bDraw'); g.innerHTML = '';
  const cx = 190, cy = 240, sp = Math.min(46, 270 / Math.max(B.n - 1, 1));
  gambar(g, A.sp, cx, cy, { sp:sp, h:15, lw:4.5, labels:true, font:B.n > 6 ? 10 : 11.5, info:A.info, nomor:labS.mikro, bl:34 });
  teks(g, 190, 108, A.info.nama, { s:18, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:330 });
  teks(g, 190, 392, 'rantai induk ditandai oranye' + (labS.mikro ? ' · angka = nomor IUPAC' : ''), { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  const r = $L('bRows'); r.innerHTML = '';
  const f = rumusMolekul(A.G), c = A.G.N, hH = A.G.H.reduce((a, b) => a + b, 0), jenis = A.info.jenis;
  teks(r, 544, 106, A.info.nama, { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:300 });
  baris(r, 134, 'Golongan', SERI_NAMA[jenis] + ' (' + (jenis === 'alkana' ? 'jenuh' : 'tak jenuh') + ')', SERI_WARNA[jenis]);
  baris(r, 158, 'Rumus molekul', f, '#4ADE80');
  baris(r, 182, 'Mr (C = 12, H = 1)', String(massaRelatif(A.G)));
  baris(r, 206, 'Jumlah atom C · H', c + ' · ' + hH);
  baris(r, 230, 'Rantai induk', A.info.L + ' C (' + (STEM[A.info.L] || '') + ')');
  const harap = jenis === 'alkana' ? 2 * c + 2 : (jenis === 'alkena' ? 2 * c : 2 * c - 2);
  baris(r, 254, 'Rumus umum ' + SERI_UMUM[jenis], 'n = ' + c + ' → H = ' + harap + (harap === hH ? ' ✓' : ''), '#FFB27A');
  svEl('line', { x1:392, y1:268, x2:696, y2:268, stroke:'rgba(255,255,255,.14)' }, r);
  teks(r, 544, 288, 'Rumus struktur kondensasi', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(r, 544, 310, kondensasi(A.G, A.info), { s:13, a:'middle', f:'Figtree,sans-serif', maxW:300 });
  const cb = B.br.map(b => (b.pos + 1) + '-' + KATA_ABJ[b.len]).join(', ');
  teks(r, 392, 340, 'Cabang terpasang', { s:11.5, w:700, c:'#AEC0E0' }); teks(r, 696, 340, cb || 'belum ada', { s:12, a:'end', c:cb ? '#fff' : '#8FA3C7' });
  teks(r, 392, 364, 'Isomer geometri', { s:11.5, w:700, c:'#AEC0E0' });
  teks(r, 696, 364, bisaCisTrans(A.G) ? (A.st ? A.st : 'dapat cis/trans') : 'tidak ada', { s:12, a:'end', c:bisaCisTrans(A.G) ? '#FFB27A' : '#8FA3C7' });
  const maxSuf = (B.dbl > 0 ? 'ikatan rangkap pada C' + B.dbl + '–C' + (B.dbl + 1) : 'semua ikatan tunggal');
  teks(r, 544, 392, maxSuf, { s:10.5, c:'#8FA3C7', a:'middle', w:700 });
  $L('lPillT').textContent = f + ' · ' + A.info.nama;
  $L('lInfo1').textContent = 'Nama IUPAC: ' + A.info.nama;
  $L('lInfo2').textContent = 'Rantai induk = rantai terpanjang yang memuat ikatan rangkap';
  const st = $L('lab-status'); st.textContent = SERI_NAMA[jenis] + ' ' + f; st.className = 'lab-status on';
}

/* ---------- Isomer ---------- */
function isoRel(a, b){
  if (a === b) return { t:'identik', d:'struktur yang sama' };
  if (a.rangka === b.rangka) {
    if (a.pos === b.pos && a.st !== b.st) return { t:'isomer geometri', d:'struktur dan posisi sama, tetapi letak gugus (cis-trans) berbeda' };
    return { t:'isomer posisi', d:'kerangka karbon sama, posisi ikatan rangkap atau cabang berbeda' };
  }
  return { t:'isomer rantai', d:'kerangka karbon (rantai) berbeda' };
}
function isoNama(it){ const G = bangunGraf(it.spec); return namaIUPAC(G, it.spec.stereo).nama; }
function labIsoF(id){ const I = labS.i; I.f = id; I.a = 0; I.b = Math.min(1, ISO[id].daftar.length - 1); labRender(); }
function labIsoPilih(k, v){ const I = labS.i; I[k] = v; labRender(); }
function catatIso(){
  const I = labS.i; if (I.a === I.b) return;
  const key = I.f + '|' + Math.min(I.a, I.b) + '-' + Math.max(I.a, I.b);
  if (!I.pairs.includes(key)) I.pairs.push(key);
  I.last = { f:I.f, a:I.a, b:I.b };
}
function iDraw(){
  const I = labS.i, D = ISO[I.f].daftar, g = $L('iDraw'); g.innerHTML = '';
  [[I.a, 96, '#FFB27A', 'A'], [I.b, 250, '#8EC1FF', 'B']].forEach(([k, y, col, lb]) => {
    const it = D[k]; if (!it) return;
    svEl('rect', { x:24, y:y, width:332, height:142, rx:14, fill:'rgba(255,255,255,.06)', stroke:col, 'stroke-width':2 }, g);
    teks(g, 40, y + 24, 'Struktur ' + lb, { s:12, c:col });
    teks(g, 340, y + 24, 'titik didih ' + fm(it.bp) + ' °C', { s:11, c:'#AEC0E0', a:'end', w:700 });
    const sp = Math.min(44, 270 / Math.max(it.spec.n - 1, 1));
    gambar(g, it.spec, 190, y + 78, { sp:sp, h:13, lw:4, labels:true, font:10.5, bl:26 });
    teks(g, 190, y + 134, isoNama(it), { s:14, a:'middle', f:'Fraunces,Georgia,serif', c:'#FFE29A', maxW:300 });
  });
  const r = $L('iRows'); r.innerHTML = '';
  baris(r, 100, 'Rumus molekul', ISO[I.f].f, '#4ADE80');
  baris(r, 124, 'Jumlah isomer pada daftar', String(D.length), '#FFE29A');
  D.forEach((it, k) => {
    const y = 148 + k * 22, sel = k === I.a ? '#FFB27A' : (k === I.b ? '#8EC1FF' : '#fff');
    teks(r, 392, y, ABJAD[k] + '. ' + isoNama(it), { s:11.5, c:sel, maxW:200 });
    teks(r, 696, y, fm(it.bp) + ' °C', { s:11.5, c:'#AEC0E0', a:'end' });
  });
  const yy = 148 + D.length * 22 + 8;
  svEl('line', { x1:392, y1:yy - 6, x2:696, y2:yy - 6, stroke:'rgba(255,255,255,.14)' }, r);
  const rel = isoRel(D[I.a], D[I.b]);
  teks(r, 544, yy + 18, 'A dan B:', { s:11, c:'#AEC0E0', a:'middle', w:700 });
  teks(r, 544, yy + 42, rel.t.toUpperCase(), { s:19, c:rel.t === 'identik' ? '#8FA3C7' : '#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(r, 544, yy + 62, rel.d, { s:10, c:'#AEC0E0', a:'middle', w:700, maxW:300 });
  if (labS.mikro) teks(r, 544, yy + 82, 'rangka: ' + D[I.a].rangka + ' / ' + D[I.b].rangka + ' · posisi: ' + D[I.a].pos + ' / ' + D[I.b].pos, { s:9.5, c:'#8FA3C7', a:'middle', w:700, maxW:300 });
  $L('lPillT').textContent = ISO[I.f].f + ' · ' + D.length + ' isomer';
  $L('lInfo1').textContent = I.a === I.b ? 'Pilih dua struktur yang berbeda' : 'A dan B: ' + rel.t;
  $L('lInfo2').textContent = 'Isomer: rumus molekul sama, struktur berbeda';
  const st = $L('lab-status'); st.textContent = I.a === I.b ? 'Pilih A ≠ B' : rel.t; st.className = 'lab-status on';
}

/* ---------- Deret homolog ---------- */
function labDSet(k, v){
  const D = labS.d; D[k] = v;
  if (k === 'seri' && v !== 'alkana' && D.n < 2) D.n = 2;
  if (k === 'lihat' && v === 'cabang') D.cabangDilihat = true;
  labRender();
}
function dDraw(){
  const D = labS.d, g = $L('dDraw'); g.innerHTML = '';
  const r = $L('dRows'); r.innerHTML = '';
  if (D.lihat === 'deret') {
    const spec = specDeret(D.seri, D.n), G = bangunGraf(spec), info = namaIUPAC(G, null);
    gambar(g, spec, 190, 214, { sp:Math.min(42, 290 / Math.max(D.n - 1, 1)), h:14, lw:4.5, labels:true, font:D.n > 6 ? 10 : 11.5, info:info, nomor:labS.mikro, bl:30 });
    teks(g, 190, 120, namaDeret(D.seri, D.n), { s:20, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
    teks(g, 190, 300, rumusMolekul(G), { s:22, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
    teks(g, 190, 330, 'Mr = ' + massaRelatif(G) + ' · rumus umum ' + SERI_UMUM[D.seri], { s:12, c:'#AEC0E0', a:'middle' });
    const bp = BP[D.seri][D.n - 1];
    teks(g, 190, 362, 'titik didih ' + bp + ' °C · wujud (25 °C): ' + (bp < 25 ? 'gas' : 'cair'), { s:12.5, c:'#FFB27A', a:'middle' });
    // grafik
    const x0 = 420, x1 = 700, y0 = 360, y1 = 106, Y = v => y0 - (v + 170) / 300 * (y0 - y1), X = n => x0 + 12 + (n - 1) * (x1 - x0 - 24) / 7;
    svEl('line', { x1:x0, y1:y0, x2:x1, y2:y0, stroke:'#AEC0E0', 'stroke-width':2 }, r); svEl('line', { x1:x0, y1:y0, x2:x0, y2:y1 - 6, stroke:'#AEC0E0', 'stroke-width':2 }, r);
    svEl('line', { x1:x0, y1:Y(0), x2:x1, y2:Y(0), stroke:'rgba(255,255,255,.25)', 'stroke-dasharray':'4 3' }, r);
    [-150, -100, -50, 0, 50, 100].forEach(v => teks(r, x0 - 6, Y(v) + 4, String(v), { s:9, c:'#AEC0E0', a:'end', w:700 }));
    for (let n = 1; n <= 8; n++) teks(r, X(n), y0 + 16, 'C' + n, { s:9.5, c:'#AEC0E0', a:'middle', w:700 });
    ['alkana', 'alkena', 'alkuna'].forEach(sr => {
      const pts = BP[sr].map((v, i) => v === null ? null : [X(i + 1), Y(v), i + 1, v]).filter(Boolean);
      svEl('path', { d:pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), fill:'none', stroke:SERI_WARNA[sr], 'stroke-width':sr === D.seri ? 3.5 : 1.8, opacity:sr === D.seri ? 1 : 0.55 }, r);
      pts.forEach(p => svEl('circle', { cx:p[0], cy:p[1], r:sr === D.seri && p[2] === D.n ? 7 : 3, fill:SERI_WARNA[sr], stroke:'#fff', 'stroke-width':sr === D.seri && p[2] === D.n ? 2 : 0 }, r));
    });
    teks(r, 544, 388, '● alkana   ● alkena   ● alkuna (n = jumlah atom C)', { s:9.5, c:'#AEC0E0', a:'middle', w:700 });
    $L('lPillT').textContent = namaDeret(D.seri, D.n) + ' · ' + rumusMolekul(G);
    $L('lInfo1').textContent = 'Makin panjang rantai, makin tinggi titik didih';
    $L('lInfo2').textContent = 'Mr bertambah 14 untuk setiap tambahan CH₂';
  } else {
    const dl = D.cn === 4 ? ISO.c4h10.daftar : (D.cn === 5 ? ISO.c5h12.daftar : ISO.c6h14.daftar), urut = dl.slice().sort((a, b) => b.bp - a.bp);
    const tinggi = Math.min(62, 300 / dl.length);
    dl.forEach((it, k) => {
      const y = 100 + k * (tinggi + 4);
      svEl('rect', { x:24, y:y, width:332, height:tinggi, rx:10, fill:'rgba(255,255,255,.06)', stroke:'rgba(255,255,255,.2)' }, g);
      gambar(g, it.spec, 100, y + tinggi / 2, { sp:22, h:6, lw:2.6, bl:14 });
      teks(g, 340, y + tinggi / 2 + 4, isoNama(it), { s:11, a:'end', maxW:190 });
    });
    urut.forEach((it, k) => {
      const y = 110 + k * 44, w = 150 * (it.bp + 20) / (Math.max(...dl.map(x => x.bp)) + 20);
      teks(r, 392, y, isoNama(it), { s:11.5, maxW:150 });
      svEl('rect', { x:392, y:y + 6, width:240, height:12, rx:6, fill:'rgba(255,255,255,.1)' }, r);
      svEl('rect', { x:392, y:y + 6, width:Math.max(8, 240 * (it.bp + 20) / (Math.max(...dl.map(x => x.bp)) + 20)), height:12, rx:6, fill:k === 0 ? '#F26A21' : (k === urut.length - 1 ? '#4FB3FF' : '#8EA6D8') }, r);
      teks(r, 696, y + 16, fm(it.bp) + ' °C', { s:12, c:'#FFE29A', a:'end' });
    });
    teks(r, 544, 388, 'makin bercabang: luas permukaan kecil, gaya London lemah, titik didih turun', { s:9.5, c:'#AEC0E0', a:'middle', w:700, maxW:310 });
    $L('lPillT').textContent = 'Pengaruh cabang · C' + D.cn;
    $L('lInfo1').textContent = 'Tertinggi: ' + isoNama(urut[0]) + ' · terendah: ' + isoNama(urut[urut.length - 1]);
    $L('lInfo2').textContent = 'Isomer lurus memiliki titik didih tertinggi';
  }
  const st = $L('lab-status'); st.textContent = D.lihat === 'deret' ? namaDeret(D.seri, D.n) : 'Cabang C' + D.cn; st.className = 'lab-status on';
}

/* ---------- Navigasi dan panel ---------- */
function startLabMaya(){ showScreen('scr-lab'); labRender(); }
function labTab(nama){
  document.querySelectorAll('.lab-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === nama));
  ['rakit','data','misi'].forEach(n => { $L('tab-' + n).style.display = (n === nama) ? 'flex' : 'none'; });
}
function labToggleMikro(){
  labS.mikro = !labS.mikro;
  const b = $L('lab-mode');
  b.classList.toggle('on', labS.mikro);
  b.setAttribute('aria-pressed', String(labS.mikro));
  b.textContent = '🔬 Mode Penomoran: ' + (labS.mikro ? 'hidup' : 'mati');
  if (labS.mikro) labToast('🔬 Nomor rantai induk ditampilkan.');
  labRender();
}
function labChip(wadah, teksx, subx, aktif, onclick, aksi, nonaktif){
  const b = document.createElement('button');
  b.className = 'el-chip' + (aktif ? ' aktif' : '') + (aksi ? ' aksi' : '');
  b.setAttribute('data-sfx', '');
  b.innerHTML = teksx + (subx ? '<small>' + subx + '</small>' : '');
  if (nonaktif) { b.disabled = true; b.style.opacity = '.35'; b.style.cursor = 'not-allowed'; } else b.onclick = onclick;
  wadah.appendChild(b);
}
function labSec(judul, ket, kelas){
  const s = document.createElement('div'); s.className = 'lab-sec';
  s.innerHTML = '<div class="lab-sec-title">' + judul + (ket ? ' <span class="lab-sec-note">' + ket + '</span>' : '') + '</div>';
  const g = document.createElement('div'); g.className = kelas; s.appendChild(g);
  $L('rakit-dyn').appendChild(s);
  return g;
}
function labGantiMode(id){ labS.mode = id; if (id === 'i') catatIso(); labRender(); }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  $L('run-btn').style.display = 'none';
  if (labS.mode === 'b') {
    const B = labS.b;
    const g1 = labSec('📏 Panjang rantai utama', 'atom C', 'rx-grid cols7');
    [2, 3, 4, 5, 6, 7, 8].forEach(n => labChip(g1, String(n), '', B.n === n, () => labBSet('n', n)));
    const g2 = labSec('⛓️ Ikatan rangkap', 'pada ikatan C–C ke-', 'rx-grid cols8');
    labChip(g2, '—', '', B.dbl === 0, () => labBSet('dbl', 0));
    for (let i = 1; i <= 7; i++) labChip(g2, String(i), '', B.dbl === i, () => labBSet('dbl', i), false, i > B.n - 1);
    const g3 = labSec('Jenis ikatan rangkap', '', 'rx-grid cols2');
    labChip(g3, 'Rangkap dua', 'alkena', B.dbl > 0 && B.jenis === 2, () => labBSet('jenis', 2), false, B.dbl === 0);
    labChip(g3, 'Rangkap tiga', 'alkuna', B.dbl > 0 && B.jenis === 3, () => labBSet('jenis', 3), false, B.dbl === 0);
    const g4 = labSec('🌿 Posisi cabang', 'pada atom C ke-', 'rx-grid cols8');
    for (let i = 1; i <= 8; i++) labChip(g4, String(i), '', B.sel === i - 1, () => labBSet('sel', i - 1), false, i > B.n);
    const g5 = labSec('➕ Tambah cabang', B.br.length + '/3', 'rx-grid cols2');
    labChip(g5, 'Metil', '–CH₃', false, () => labBTambah(1), true, !cabangBoleh(B, B.sel, 1));
    labChip(g5, 'Etil', '–CH₂CH₃', false, () => labBTambah(2), true, !cabangBoleh(B, B.sel, 2));
    if (B.br.length) {
      const g6 = labSec('Cabang terpasang', '', 'rx-grid cols3');
      B.br.forEach((b, i) => labChip(g6, '✕ ' + (b.pos + 1) + '-' + KATA_ABJ[b.len], '', false, () => labBHapus(i), true));
      labChip(g6, 'Kosongkan', '', false, labBKosong, true);
    }
    if (stereoBoleh()) {
      const g7 = labSec('🔀 Konfigurasi', 'isomer geometri', 'rx-grid cols2');
      ['cis', 'trans'].forEach(s => labChip(g7, s, '', B.stereo === s, () => labBSet('stereo', s)));
    }
  } else if (labS.mode === 'i') {
    const I = labS.i, D = ISO[I.f].daftar;
    const g1 = labSec('🧪 Rumus molekul', '', 'rx-grid cols4');
    ISO_IDS.forEach(id => labChip(g1, ISO[id].f, '', I.f === id, () => labIsoF(id)));
    const ga = labSec('Struktur A', '', 'rx-grid cols6');
    D.forEach((it, k) => labChip(ga, ABJAD[k], '', I.a === k, () => { labIsoPilih('a', k); catatIso(); labRender(); }));
    const gb = labSec('Struktur B', '', 'rx-grid cols6');
    D.forEach((it, k) => labChip(gb, ABJAD[k], '', I.b === k, () => { labIsoPilih('b', k); catatIso(); labRender(); }));
  } else {
    const Dd = labS.d;
    const g1 = labSec('🔬 Tampilan', '', 'rx-grid cols2');
    labChip(g1, 'Deret homolog', '', Dd.lihat === 'deret', () => labDSet('lihat', 'deret'));
    labChip(g1, 'Pengaruh cabang', '', Dd.lihat === 'cabang', () => labDSet('lihat', 'cabang'));
    if (Dd.lihat === 'deret') {
      const g2 = labSec('📚 Golongan', '', 'rx-grid cols3');
      ['alkana', 'alkena', 'alkuna'].forEach(s => labChip(g2, SERI_NAMA[s], '', Dd.seri === s, () => labDSet('seri', s)));
      const g3 = labSec('Jumlah atom C', '', 'rx-grid cols8');
      for (let n = 1; n <= 8; n++) labChip(g3, String(n), '', Dd.n === n, () => labDSet('n', n), false, n < 2 && Dd.seri !== 'alkana');
    } else {
      const g4 = labSec('Isomer dengan jumlah C', '', 'rx-grid cols3');
      [4, 5, 6].forEach(n => labChip(g4, 'C' + n, '', Dd.cn === n, () => labDSet('cn', n)));
    }
  }
}
function labRender(){
  const m = labS.mode;
  $L('scB').style.display = m === 'b' ? '' : 'none';
  $L('scI').style.display = m === 'i' ? '' : 'none';
  $L('scD').style.display = m === 'd' ? '' : 'none';
  if (m === 'b') catatB();
  labRenderPanel();
  if (m === 'b') bDraw(); else if (m === 'i') iDraw(); else dDraw();
  labIsiData(); labRenderMisi();
}
function labJalankan(){}

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 'b') {
    const A = analisisB();
    it.textContent = '🧪 Struktur'; ht.textContent = '🧮 Analisis';
    info.innerHTML = '<div class="hasil-baris">' + A.info.nama + '<br>' + kondensasi(A.G, A.info) + '</div>';
    hit.innerHTML = '<div class="hasil-baris">Golongan: <b>' + SERI_NAMA[A.info.jenis] + '</b><br>Rumus molekul: <b>' + rumusMolekul(A.G) + '</b> · Mr ' + massaRelatif(A.G) + '<br>Rantai induk: ' + A.info.L + ' atom C</div>';
    a.push('Atom C selalu memiliki 4 ikatan: sisanya diisi atom H.');
    a.push('Rantai induk adalah rantai terpanjang yang memuat ikatan rangkap.');
  } else if (labS.mode === 'i') {
    const I = labS.i, D = ISO[I.f].daftar, rel = isoRel(D[I.a], D[I.b]);
    it.textContent = '🧪 Pasangan'; ht.textContent = '🧮 Hubungan';
    info.innerHTML = '<div class="hasil-baris">A: ' + isoNama(D[I.a]) + ' (' + fm(D[I.a].bp) + ' °C)<br>B: ' + isoNama(D[I.b]) + ' (' + fm(D[I.b].bp) + ' °C)</div>';
    hit.innerHTML = '<div class="hasil-baris">Jenis: <b>' + rel.t + '</b><br>' + rel.d + '</div>';
    a.push('Isomer rantai: kerangka berbeda; isomer posisi: posisi ikatan rangkap atau cabang; isomer geometri: cis-trans.');
    a.push('Isomer memiliki rumus molekul sama tetapi sifat fisik berbeda.');
  } else {
    const D = labS.d;
    it.textContent = '🧪 Deret'; ht.textContent = '🧮 Sifat';
    if (D.lihat === 'deret') { const bp = BP[D.seri][D.n - 1]; info.innerHTML = '<div class="hasil-baris">' + SERI_NAMA[D.seri] + ' · n = ' + D.n + ' · ' + namaDeret(D.seri, D.n) + '</div>'; hit.innerHTML = '<div class="hasil-baris">Titik didih ' + bp + ' °C → ' + (bp < 25 ? 'gas' : 'cair') + ' pada 25 °C</div>'; }
    else { info.innerHTML = '<div class="hasil-baris">Isomer C' + D.cn + 'H' + (2 * D.cn + 2) + '</div>'; hit.innerHTML = '<div class="hasil-baris">Isomer lurus: titik didih tertinggi; makin bercabang, makin rendah.</div>'; }
    a.push('Titik didih naik dengan bertambahnya Mr (gaya London makin kuat).');
    a.push('Cabang mengurangi luas permukaan sentuh antarmolekul.');
  }
  am.innerHTML = a.map(x => '• ' + x).join('<br>');
}

/* ---------- Misi ---------- */
function labSkor(p, msg){
  labS.skor += p;
  $L('lab-skor-angka').textContent = labS.skor;
  labUpdateMisiCount(); labRenderMisi(); labToast(msg);
  confettiBurst(400, 280, 26, $L('scr-lab')); sfx('win');
  if (labS.misi.every(x => x)) {
    $L('lab-selesai-btn').disabled = false;
    setTimeout(() => { if ($L('scr-lab').classList.contains('active')) labSelesai(); }, 1000);
  }
}
function labUpdateMisiCount(){ $L('lab-misi-count').textContent = labS.misi.filter(x => x).length + '/5'; }
function labKuis(idKotak, selesai, pesanOk, bisa, kunci, tanya, opsi, fnJawab, kunciState, kunciLama){
  const q = $L(idKotak); if (!q) return kunciLama;
  if (selesai) { q.innerHTML = '<div class="misi-hint ok">✅ ' + pesanOk + '</div>'; return kunciLama; }
  if (!bisa) { q.innerHTML = '<div class="misi-hint">🔒 ' + kunci + '</div>'; return kunciLama; }
  if (kunciLama !== kunciState || !q.querySelector('.m-nota')) {
    q.innerHTML = '<div class="m4-tanya">' + tanya + '</div>' + opsi.map((o, i) => '<button class="m-nota" style="font-family:inherit" data-sfx onclick="' + fnJawab + '(' + i + ')">' + o.t + '</button>').join('') + '<div class="feedback" id="' + idKotak.replace('-quiz', '-fb') + '"></div>';
  }
  return kunciState;
}
function labRenderMisi(){
  ['st-m1','st-m2','st-m3','st-m4','st-m5'].forEach((id, i) => {
    const el = $L(id); if (el) el.textContent = labS.misi[i] ? '✅ Selesai (+20)' : '⬜ Belum selesai';
    const card = $L('misi-' + (i + 1)); if (card) card.classList.toggle('done', labS.misi[i]);
  });
  const B = labS.b, I = labS.i, D = labS.d;
  // M1
  const ok1 = B.histAlkana.length >= 2;
  if (ok1 && !labS.m1opt) {
    const n = [6, 7, 5][B.histAlkana.length % 3], benar = 'C' + sub(n) + 'H' + sub(2 * n + 2);
    const salah = uniq(['C' + sub(n) + 'H' + sub(2 * n), 'C' + sub(n) + 'H' + sub(2 * n - 2), 'C' + sub(n) + 'H' + sub(2 * n + 4), 'C' + sub(n) + 'H' + sub(n + 2)]).filter(x => x !== benar).slice(0, 3);
    labS.m1opt = labAcak([{ t:benar, b:true }].concat(salah.map(t => ({ t, b:false })))); labS.m1tanya = 'Berapa rumus molekul alkana dengan ' + n + ' atom karbon (CₙH₂ₙ₊₂)?';
  }
  labKuis('m1-quiz', labS.misi[0], 'Alkana: CₙH₂ₙ₊₂.', ok1, 'Susun dua alkana yang berbeda.', labS.m1tanya || '', labS.m1opt || [], 'labJawabM1', 'm1', 'm1');
  // M3
  if (!labS.m3opt) labS.m3opt = labAcak([{ t:'CₙH₂ₙ₋₂', b:true }, { t:'CₙH₂ₙ', b:false }, { t:'CₙH₂ₙ₊₂', b:false }, { t:'CₙHₙ', b:false }]);
  const ok3 = B.histJenis.includes('alkena') && B.histJenis.includes('alkuna');
  labKuis('m3-quiz', labS.misi[2], 'Alkuna: CₙH₂ₙ₋₂.', ok3, 'Susun satu alkena dan satu alkuna.', 'Etuna C₂H₂, propuna C₃H₄, dan butuna C₄H₆ termasuk alkuna. Rumus umum alkuna adalah ...', labS.m3opt, 'labJawabM3', 'm3', 'm3');
  // M4
  if (I.pairs.length >= 3 && I.last) {
    const key = I.last.f + '|' + I.last.a + '|' + I.last.b + '|' + I.pairs.length;
    if (labS.m4key !== key) {
      labS.m4key = key; const Dl = ISO[I.last.f].daftar, rel = isoRel(Dl[I.last.a], Dl[I.last.b]);
      const semua = ['isomer rantai', 'isomer posisi', 'isomer geometri', 'identik'];
      const benar = rel.t, salah = semua.filter(x => x !== benar && x !== 'identik').slice(0, 2).concat(['bukan isomer']);
      labS.m4opt = labAcak([{ t:benar, b:true }].concat(salah.map(t => ({ t, b:false }))));
      labS.m4tanya = isoNama(Dl[I.last.a]) + ' dan ' + isoNama(Dl[I.last.b]) + ' merupakan ...';
    }
  }
  labS.m4kuis = labKuis('m4-quiz', labS.misi[3], 'Jenis isomer ditentukan oleh kerangka, posisi, atau letak gugus.', I.pairs.length >= 3 && !!I.last, 'Bandingkan tiga pasangan berbeda.', labS.m4tanya || '', labS.m4opt || [], 'labJawabM4', labS.m4key, labS.m4kuis);
  // M5
  if (!labS.m5opt) labS.m5opt = labAcak([
    { t:'Cabang memperkecil luas permukaan sentuh sehingga gaya London melemah dan titik didih turun', b:true },
    { t:'Cabang memperbesar Mr sehingga titik didih turun', b:false },
    { t:'Isomer bercabang memiliki ikatan C–H yang lebih lemah', b:false },
    { t:'Titik didih semua isomer pasti sama', b:false }]);
  labKuis('m5-quiz', labS.misi[4], 'Isomer lurus: titik didih tertinggi.', D.cabangDilihat, 'Buka tampilan Pengaruh cabang pada Deret Homolog.', 'Pentana (36 °C) bertitik didih lebih tinggi daripada 2,2-dimetilpropana (9,5 °C), padahal rumusnya sama. Mengapa?', labS.m5opt, 'labJawabM5', 'm5', 'm5');
}
function labJawab(idKuis, opsi, i, fbId, okMsg, noMsg, idx, skorMsg){
  if (labS.misi[idx] || !opsi) return;
  const o = opsi[i], btns = document.querySelectorAll('#' + idKuis + ' .m-nota'), fb = $L(fbId);
  if (o.b) {
    btns[i].classList.add('benar');
    if (fb) { fb.className = 'feedback show ok'; fb.textContent = okMsg; }
    labS.misi[idx] = true; labSkor(20, skorMsg);
  } else {
    btns[i].classList.add('salah'); btns[i].disabled = true;
    if (fb) { fb.className = 'feedback show no'; fb.textContent = noMsg; }
    sfx('salah'); efekSalahFlash();
  }
}
function labJawabM1(i){ labJawab('m1-quiz', labS.m1opt, i, 'm1-fb', 'Tepat! Jumlah H = 2n + 2.', 'Belum tepat. Alkana memiliki rumus CₙH₂ₙ₊₂.', 0, '🎉 Misi 1 selesai! Kamu menentukan rumus alkana.'); }
function labJawabM3(i){ labJawab('m3-quiz', labS.m3opt, i, 'm3-fb', 'Benar! Alkuna: CₙH₂ₙ₋₂.', 'Belum tepat. Bandingkan jumlah H pada alkuna yang kamu susun dengan 2n.', 2, '🎉 Misi 3 selesai! Kamu memahami hidrokarbon tak jenuh.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Tepat! Kamu mengenali jenis isomernya.', 'Belum tepat. Bandingkan kerangka karbon, posisi, lalu letak gugus.', 3, '🎉 Misi 4 selesai! Kamu menentukan jenis isomer.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Benar! Luas permukaan sentuh menentukan gaya London.', 'Belum tepat. Pikirkan bentuk molekul dan gaya antarmolekul.', 4, '🎉 Misi 5 selesai! Kamu menghubungkan struktur dan titik didih.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 'b') { const A = analisisB(); isi = '<b>Susun rantai</b> · ' + A.info.nama + '<br>' + rumusMolekul(A.G) + ' · ' + SERI_NAMA[A.info.jenis] + ' · ' + kondensasi(A.G, A.info); }
  else if (labS.mode === 'i') { const I = labS.i, Dl = ISO[I.f].daftar, rel = isoRel(Dl[I.a], Dl[I.b]); isi = '<b>Isomer</b> · ' + ISO[I.f].f + '<br>' + isoNama(Dl[I.a]) + ' dan ' + isoNama(Dl[I.b]) + ': ' + rel.t; }
  else { const D = labS.d; isi = D.lihat === 'deret' ? '<b>Deret homolog</b> · ' + namaDeret(D.seri, D.n) + '<br>titik didih ' + BP[D.seri][D.n - 1] + ' °C' : '<b>Pengaruh cabang</b> · isomer C' + D.cn; }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 'b';
  labS.b = { n:4, dbl:0, jenis:2, br:[], sel:1, stereo:'trans', histAlkana:[], histJenis:[] };
  labS.i = { f:'c4h8', a:0, b:1, pairs:[], last:null };
  labS.d = { seri:'alkana', n:4, lihat:'deret', cn:5, cabangDilihat:false };
  labRender();
  labToast('🔄 Praktikum dikembalikan ke kondisi awal.');
}
let labToastT = null;
function labToast(msg){
  const t = $L('lab-toast');
  if (!t) { showToast(msg); return; }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(labToastT); labToastT = setTimeout(() => t.classList.remove('show'), 2800);
}
function labSelesai(){
  if (!labS.misi.every(x => x)) { labToast('Selesaikan kelima misi dulu ya! 💪'); return; }
  $L('lab-akhir-skor').textContent = labS.skor;
  const s = labS.skor;
  let kal;
  if (s >= 100) kal = 'Luar biasa! Kamu layak menyandang gelar Kimiawan Muda. ⚗️';
  else if (s >= 80) kal = 'Sangat baik! Sedikit lagi menuju sempurna.';
  else if (s >= 60) kal = 'Bagus! Terus berlatih menyusun dan menamai struktur karbon.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
