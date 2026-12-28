/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL GUGUS FUNGSI                 #
   #  Tiga eksperimen: penyusun molekul (alkohol, eter,         #
   #  aldehida, keton, asam karboksilat, ester), penjelajah     #
   #  isomer fungsi dengan titik didih, dan uji Tollens,        #
   #  Fehling, natrium, serta natrium bikarbonat.               #
   ############################################################## */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = n => n > 1 ? String(n).split('').map(d => SUBS[+d]).join('') : '';
const STEM = ['', 'met', 'et', 'prop', 'but', 'pent'];
const ALK = ['', 'metil', 'etil', 'propil', 'butil', 'pentil'];

/* ---------- Data: keluarga senyawa ---------- */
const FAM = {
  alkohol:  { nm:'Alkohol',          g:'–OH',   col:'#FFB27A', nmin:1, nmax:5, umum:'CₙH₂ₙ₊₂O' },
  eter:     { nm:'Eter',             g:'–O–',   col:'#C79CFF', nmin:2, nmax:5, umum:'CₙH₂ₙ₊₂O' },
  aldehida: { nm:'Aldehida',         g:'–CHO',  col:'#4ADE80', nmin:1, nmax:5, umum:'CₙH₂ₙO' },
  keton:    { nm:'Keton',            g:'–CO–',  col:'#6FA8FF', nmin:3, nmax:5, umum:'CₙH₂ₙO' },
  asam:     { nm:'Asam karboksilat', g:'–COOH', col:'#FF8A7A', nmin:1, nmax:5, umum:'CₙH₂ₙO₂' },
  ester:    { nm:'Ester',            g:'–COO–', col:'#3FD0D8', nmin:2, nmax:5, umum:'CₙH₂ₙO₂' }
};
const FAM_IDS = Object.keys(FAM);
const UMUM = ['format', 'asetat', 'propionat', 'butirat', 'valerat'];
function varianList(fam, n){
  if (fam === 'alkohol') { const r = []; if (n < 3) return [{ p:1 }]; for (let p = 1; p <= Math.ceil(n / 2); p++) r.push({ p:p }); return r; }
  if (fam === 'eter') { const r = []; for (let a = 1; a <= Math.floor(n / 2); a++) r.push({ a:a, b:n - a }); return r; }
  if (fam === 'keton') { return n === 5 ? [{ p:2 }, { p:3 }] : [{ p:2 }]; }
  if (fam === 'ester') { const r = []; for (let a = 1; a < n; a++) r.push({ a:a, b:n - a }); return r; }
  return [{}];
}
function alkilKond(k){ return k < 1 ? 'H' : Array.from({ length:k }, (_, i) => i === 0 ? 'CH₃' : 'CH₂').join('–'); }
function alkilKondR(k){ return k < 1 ? 'H' : Array.from({ length:k }, (_, i) => i === k - 1 ? 'CH₃' : 'CH₂').join('–'); }
function senyawa(fam, n, v){
  let nm = '', umum = '', kond = '', nodes = [], subs = {};
  const H = fam === 'alkohol' || fam === 'eter' ? 2 * n + 2 : (fam === 'aldehida' || fam === 'keton' ? 2 * n : 2 * n);
  const O = (fam === 'asam' || fam === 'ester') ? 2 : 1;
  if (fam === 'alkohol') {
    nm = n === 1 ? 'metanol' : (n === 2 ? 'etanol' : v.p + '-' + STEM[n] + 'anol');
    nodes = Array(n).fill(''); subs = { [v.p - 1]:['OH'] };
    const parts = []; for (let i = 0; i < n; i++) parts.push(i === v.p - 1 ? (v.p === 1 || v.p === n ? (n === 1 ? 'CH₃OH' : 'CH₂OH') : 'CH(OH)') : (i === 0 || i === n - 1 ? 'CH₃' : 'CH₂'));
    kond = v.p === 1 && n > 1 ? parts.slice().reverse().join('–') : parts.join('–');
    if (n === 1) kond = 'CH₃OH';
  } else if (fam === 'eter') {
    const a = Math.min(v.a, v.b), b = Math.max(v.a, v.b);
    nm = STEM[a] + 'oksi' + STEM[b] + 'ana';
    const ka = ALK[a], kb = ALK[b]; umum = ka === kb ? 'di' + ka + ' eter' : [ka, kb].sort().join(' ') + ' eter';
    nodes = Array(a).fill('').concat(['O']).concat(Array(b).fill(''));
    kond = alkilKond(v.a) + '–O–' + alkilKondR(v.b);
  } else if (fam === 'aldehida') {
    nm = STEM[n] + 'anal'; nodes = Array(n).fill(''); subs = { [n - 1]:['=O', 'H'] };
    kond = n === 1 ? 'HCHO' : alkilKond(n - 1) + '–CHO';
  } else if (fam === 'keton') {
    nm = n === 3 ? 'propanon' : (n === 4 ? '2-butanon' : v.p + '-pentanon');
    nodes = Array(n).fill(''); subs = { [v.p - 1]:['=O'] };
    kond = alkilKond(v.p - 1) + '–CO–' + alkilKondR(n - v.p);
  } else if (fam === 'asam') {
    nm = 'asam ' + STEM[n] + 'anoat'; umum = 'asam ' + UMUM[n - 1]; nodes = Array(n).fill(''); subs = { [n - 1]:['=O', 'OH'] };
    kond = n === 1 ? 'HCOOH' : alkilKond(n - 1) + '–COOH';
  } else {
    nm = ALK[v.b] + ' ' + STEM[v.a] + 'anoat'; nodes = Array(v.a).fill('').concat(['O']).concat(Array(v.b).fill('')); subs = { [v.a - 1]:['=O'] };
    kond = (v.a === 1 ? 'H' : alkilKond(v.a - 1) + '–') + 'COO–' + alkilKondR(v.b);
  }
  const rumus = 'C' + sub(n) + 'H' + sub(H) + 'O' + sub(O);
  return { fam:fam, n:n, v:v, nm:nm, umum:umum, rumus:rumus, kond:kond, nodes:nodes, subs:subs, Mr:12 * n + H + 16 * O, key:fam + '|' + n + '|' + JSON.stringify(v) };
}
const KAT = [];
FAM_IDS.forEach(f => { for (let n = FAM[f].nmin; n <= FAM[f].nmax; n++) varianList(f, n).forEach(v => KAT.push(senyawa(f, n, v))); });
function hubungan(a, b){
  if (a.key === b.key) return { t:'identik', d:'senyawa yang sama' };
  if (a.rumus !== b.rumus) return { t:'bukan isomer', d:'rumus molekul berbeda' };
  if (a.fam !== b.fam) return { t:'isomer fungsi', d:'rumus molekul sama, gugus fungsi berbeda' };
  return { t:'isomer posisi', d:'gugus fungsi sama, letak gugus atau rantai berbeda' };
}
const BP = { 'etanol':78.4, 'metoksimetana':-24.8, '1-propanol':97.2, '2-propanol':82.5, 'metoksietana':7.4, 'propanal':48, 'propanon':56, 'asam etanoat':118, 'metil metanoat':32, 'asam propanoat':141, 'metil etanoat':57, 'etil metanoat':54, 'butanal':75, '2-butanon':79.6, '1-butanol':117.7, '2-butanol':99.5, 'etoksietana':34.6, 'metoksipropana':39 };
const ISO_F = ['C₂H₆O', 'C₃H₈O', 'C₄H₁₀O', 'C₃H₆O', 'C₄H₈O', 'C₂H₄O₂', 'C₃H₆O₂'];
const isoDaftar = f => KAT.filter(s => s.rumus === f && BP[s.nm] !== undefined);

/* ---------- Data: uji ---------- */
const SAMP = [
  { id:'butanol',  nm:'1-butanol',     fam:'alkohol' }, { id:'propanol2', nm:'2-propanol', fam:'alkohol' }, { id:'dietileter', nm:'Dietil eter', fam:'eter' },
  { id:'etanal',   nm:'Etanal',        fam:'aldehida' }, { id:'propanal', nm:'Propanal', fam:'aldehida' }, { id:'propanon', nm:'Propanon', fam:'keton' },
  { id:'butanon',  nm:'2-butanon',     fam:'keton' }, { id:'asampro', nm:'Asam propanoat', fam:'asam' }, { id:'asametanoat', nm:'Asam etanoat', fam:'asam' }, { id:'metiletanoat', nm:'Metil etanoat', fam:'ester' }
];
const SAMP_MAP = {}; SAMP.forEach(s => { SAMP_MAP[s.id] = s; });
const MIS_POOL = ['butanol', 'propanal', 'propanon', 'asampro', 'dietileter', 'metiletanoat'];
const TES = {
  tollens: { nm:'Tollens',     T:3.6, pos:f => f === 'aldehida', eq:'R–CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R–COO⁻ + 2Ag + 4NH₃ + 2H₂O', hasil:'cermin perak' },
  fehling: { nm:'Fehling',     T:4.2, pos:f => f === 'aldehida', eq:'R–CHO + 2Cu²⁺ + 5OH⁻ → R–COO⁻ + Cu₂O + 3H₂O', hasil:'endapan merah bata' },
  na:      { nm:'Logam Na',    T:2.8, pos:f => f === 'alkohol' || f === 'asam', eq:'2R–OH + 2Na → 2R–ONa + H₂   (asam: 2R–COOH + 2Na → 2R–COONa + H₂)', hasil:'gas H₂' },
  nahco3:  { nm:'NaHCO₃',      T:2.8, pos:f => f === 'asam', eq:'R–COOH + NaHCO₃ → R–COONa + H₂O + CO₂', hasil:'gas CO₂' }
};
const TES_IDS = Object.keys(TES);
const LAB_MODE = [ { id:'s', nama:'Susun Molekul' }, { id:'i', nama:'Isomer Fungsi' }, { id:'u', nama:'Uji Gugus' } ];

const labS = {
  mode:'s',
  s:{ fam:'alkohol', n:2, vi:0, made:[] },
  i:{ f:'C₃H₈O', a:0, b:2, pairs:[], last:null, hb:false },
  u:{ samp:'propanal', test:'tollens', run:false, t:0, started:false, res:{}, mis:MIS_POOL[Math.floor(Math.random() * MIS_POOL.length)] },
  mikro:false, catatNo:0, tick:0,
  misi:[false,false,false,false,false], skor:0, m1opt:null, m3opt:null, m3key:'', m4opt:null, m4key:'', m5opt:null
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
function labKlem(v, a, b){ return Math.max(a, Math.min(b, v)); }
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
function gambarMol(g, S, cx, cy, o){
  o = o || {};
  const nodes = S.nodes, subs = S.subs, n = nodes.length, sp = o.sp || 46, h = o.h || 15, lw = o.lw || 4.5, fs = o.fs || 13, sl = o.sl || 30, gc = FAM[S.fam].col;
  const flip = Object.keys(subs).length > 0 && Math.min(...Object.keys(subs).map(Number)) % 2 === 0;
  const pts = nodes.map((_, i) => [cx - (n - 1) * sp / 2 + i * sp, cy + ((flip ? (i % 2 ? -h : h) : (i % 2 ? h : -h)))]);
  for (let i = 0; i < n - 1; i++) { const hl = nodes[i] === 'O' || nodes[i + 1] === 'O'; svEl('line', { x1:pts[i][0], y1:pts[i][1], x2:pts[i + 1][0], y2:pts[i + 1][1], stroke:hl ? gc : '#DDE5F4', 'stroke-width':lw, 'stroke-linecap':'round' }, g); }
  Object.keys(subs).forEach(k => {
    const i = +k, x = pts[i][0], y = pts[i][1], out = y >= cy ? 1 : -1;
    subs[k].forEach((t, j) => {
      const ex = j === 0 ? x : x + (i === n - 1 ? sl * 0.9 : -sl * 0.9), ey = j === 0 ? y + out * sl : y + out * sl * 0.62;
      const dx = ex - x, dy = ey - y, L = Math.hypot(dx, dy), px = -dy / L * 3.2, py = dx / L * 3.2;
      const tx = ex + (j === 0 ? 0 : (i === n - 1 ? 9 : -9)), ty = ey + out * (out > 0 ? fs * 0.95 : fs * 0.4);
      if (t === '=O') { svEl('line', { x1:x + px, y1:y + py, x2:ex + px, y2:ey + py, stroke:gc, 'stroke-width':lw }, g); svEl('line', { x1:x - px, y1:y - py, x2:ex - px, y2:ey - py, stroke:gc, 'stroke-width':lw }, g); teks(g, tx, ty, 'O', { s:fs, c:gc, a:'middle' }); }
      else if (t === 'OH') { svEl('line', { x1:x, y1:y, x2:ex, y2:ey, stroke:gc, 'stroke-width':lw }, g); teks(g, tx, ty, 'OH', { s:fs, c:gc, a:'middle' }); }
      else { svEl('line', { x1:x, y1:y, x2:ex, y2:ey, stroke:'#DDE5F4', 'stroke-width':lw - 1 }, g); teks(g, tx, ty, 'H', { s:fs, c:'#DDE5F4', a:'middle' }); }
    });
  });
  pts.forEach((p, i) => { if (nodes[i] === 'O') { svEl('circle', { cx:p[0], cy:p[1], r:12, fill:'#0E2240', stroke:gc, 'stroke-width':2.5 }, g); teks(g, p[0], p[1] + 5, 'O', { s:fs, c:gc, a:'middle' }); } else svEl('circle', { cx:p[0], cy:p[1], r:4.8, fill:'#fff', stroke:'#0E2240', 'stroke-width':1.6 }, g); });
}

/* ---------- Susun molekul ---------- */
function sSen(){ const S = labS.s; const vl = varianList(S.fam, S.n); return senyawa(S.fam, S.n, vl[Math.min(S.vi, vl.length - 1)]); }
function labSSet(k, v){
  const S = labS.s; S[k] = v;
  if (k === 'fam') { S.n = Math.max(FAM[v].nmin, Math.min(S.n, FAM[v].nmax)); S.vi = 0; }
  if (k === 'n') { S.n = v; S.vi = 0; }
  const s = sSen(); if (!S.made.includes(s.fam)) S.made.push(s.fam);
  if (!labS.misi[1] && S.made.length >= 4) { labS.misi[1] = true; labRender(); labSkor(20, '🎉 Misi 2 selesai! Empat golongan senyawa berhasil disusun.'); return; }
  labRender();
}
function sDraw(){
  const S = sSen(), F = FAM[S.fam], g = $L('sDraw'); g.innerHTML = '';
  if (!labS.s.made.includes(S.fam)) labS.s.made.push(S.fam);
  teks(g, 190, 102, S.nm, { s:20, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:340 });
  teks(g, 190, 124, F.nm + (S.umum ? ' · ' + S.umum : ''), { s:11.5, c:F.col, a:'middle' });
  svEl('rect', { x:30, y:138, width:320, height:160, rx:14, fill:'rgba(255,255,255,.06)', stroke:F.col, 'stroke-width':2.5 }, g);
  gambarMol(g, S, 190, 214, { sp:Math.min(50, 270 / Math.max(S.nodes.length - 1, 1)), h:16, fs:13.5, sl:32 });
  teks(g, 190, 324, S.kond, { s:15, c:'#fff', a:'middle', f:'Fraunces,Georgia,serif', maxW:330 });
  teks(g, 190, 350, S.rumus + ' · Mr = ' + S.Mr, { s:12.5, c:'#4ADE80', a:'middle' });
  teks(g, 190, 376, 'gugus fungsi ' + F.g + ' (' + F.nm.toLowerCase() + ')', { s:11.5, c:'#AEC0E0', a:'middle', w:700 });
  const r = $L('sRows'); r.innerHTML = '';
  baris(r, 100, 'Golongan', F.nm, F.col);
  baris(r, 122, 'Gugus fungsi', F.g, F.col);
  baris(r, 144, 'Rumus umum', F.umum);
  baris(r, 166, 'Rumus molekul', S.rumus, '#4ADE80');
  baris(r, 188, 'Massa molekul relatif', String(S.Mr));
  const iso = KAT.filter(x => x.rumus === S.rumus && x.fam !== S.fam);
  svEl('line', { x1:392, y1:202, x2:696, y2:202, stroke:'rgba(255,255,255,.14)' }, r);
  teks(r, 392, 224, 'Isomer fungsi (' + iso.length + ' senyawa)', { s:11.5, c:'#AEC0E0', w:700 });
  iso.slice(0, 5).forEach((x, i) => { teks(r, 392, 246 + i * 20, x.nm, { s:11.5, c:FAM[x.fam].col, maxW:150 }); teks(r, 696, 246 + i * 20, FAM[x.fam].nm, { s:10.5, c:'#AEC0E0', a:'end' }); });
  if (!iso.length) teks(r, 544, 270, 'tidak ada isomer fungsi pada katalog', { s:10.5, c:'#8FA3C7', a:'middle', w:700 });
  teks(r, 544, 366, 'Golongan yang sudah disusun: ' + labS.s.made.length + ' dari 6', { s:10.5, c:'#FFE29A', a:'middle', w:700 });
  FAM_IDS.forEach((f, i) => svEl('circle', { cx:464 + i * 22, cy:384, r:6, fill:labS.s.made.includes(f) ? FAM[f].col : 'rgba(255,255,255,.15)', stroke:'#fff', 'stroke-width':labS.s.made.includes(f) ? 1.5 : 0 }, r));
  if (labS.mikro) teks(r, 544, 402, 'nama: ' + (S.fam === 'asam' ? 'asam alkanoat' : (S.fam === 'ester' ? 'alkil alkanoat' : (S.fam === 'eter' ? 'alkoksi alkana' : (S.fam === 'alkohol' ? 'alkanol' : (S.fam === 'aldehida' ? 'alkanal' : 'alkanon'))))), { s:10, c:'#8FA3C7', a:'middle', w:700 });
  $L('lPillT').textContent = S.rumus + ' · ' + S.nm;
  $L('lInfo1').textContent = 'Nama: ' + S.nm;
  $L('lInfo2').textContent = iso.length ? 'Isomer fungsi: ' + iso.slice(0, 2).map(x => x.nm).join(', ') + (iso.length > 2 ? ', ...' : '') : 'Rumus ' + F.umum;
  const st = $L('lab-status'); st.textContent = F.nm; st.className = 'lab-status on';
}

/* ---------- Isomer fungsi ---------- */
function iCatat(){
  const I = labS.i, D = isoDaftar(I.f), A = D[I.a], B = D[I.b];
  if (!A || !B || A.key === B.key) return;
  const rel = hubungan(A, B), key = [A.key, B.key].sort().join('~');
  if (!I.pairs.some(p => p.key === key)) I.pairs.push({ key:key, rel:rel.t });
  I.last = { a:A, b:B, rel:rel.t };
  const gu = x => x.fam === 'alkohol' || x.fam === 'asam';
  if (rel.t === 'isomer fungsi' && ((gu(A) && !gu(B) && (B.fam === 'eter' || B.fam === 'ester')) || (gu(B) && !gu(A) && (A.fam === 'eter' || A.fam === 'ester')))) I.hb = true;
}
function labIFormula(f){ const I = labS.i; I.f = f; const D = isoDaftar(f); I.a = 0; I.b = Math.min(1, D.length - 1); iCatat(); labRender(); }
function labIPilih(k, v){ labS.i[k] = v; iCatat(); labRender(); }
function iDraw(){
  const I = labS.i, D = isoDaftar(I.f), g = $L('iDraw'); g.innerHTML = '';
  [[I.a, 96, '#FFB27A', 'A'], [I.b, 250, '#8EC1FF', 'B']].forEach(([k, y, col, lb]) => {
    const S = D[k]; if (!S) return;
    svEl('rect', { x:24, y:y, width:332, height:142, rx:14, fill:'rgba(255,255,255,.06)', stroke:col, 'stroke-width':2 }, g);
    teks(g, 40, y + 22, 'Senyawa ' + lb, { s:12, c:col }); teks(g, 340, y + 22, BP[S.nm] + ' °C', { s:11.5, c:'#FFE29A', a:'end' });
    gambarMol(g, S, 190, y + 66, { sp:Math.min(44, 240 / Math.max(S.nodes.length - 1, 1)), h:13, fs:11.5, sl:26, lw:4 });
    teks(g, 190, y + 128, S.nm + (S.umum ? ' (' + S.umum + ')' : ''), { s:13, c:FAM[S.fam].col, a:'middle', f:'Fraunces,Georgia,serif', maxW:300 });
  });
  const r = $L('iRows'); r.innerHTML = '';
  baris(r, 100, 'Rumus molekul', I.f, '#4ADE80');
  const mx = Math.max(...D.map(x => BP[x.nm])), mn = Math.min(...D.map(x => BP[x.nm])), rg = Math.max(mx - mn, 1);
  D.forEach((s, k) => {
    const y = 126 + k * 26, sel = k === I.a ? '#FFB27A' : (k === I.b ? '#8EC1FF' : '#fff'), bp = BP[s.nm];
    teks(r, 392, y, 'ABCDEF'[k] + '. ' + s.nm, { s:11, c:sel, maxW:120 });
    svEl('rect', { x:520, y:y - 11, width:120, height:11, rx:5, fill:'rgba(255,255,255,.1)' }, r);
    svEl('rect', { x:520, y:y - 11, width:Math.max(6, 120 * (bp - mn + 6) / (rg + 6)), height:11, rx:5, fill:FAM[s.fam].col }, r);
    teks(r, 696, y, fm(bp, 1) + ' °C', { s:11, c:'#FFE29A', a:'end' });
  });
  const yy = 126 + D.length * 26 + 4;
  svEl('line', { x1:392, y1:yy - 14, x2:696, y2:yy - 14, stroke:'rgba(255,255,255,.14)' }, r);
  const A = D[I.a], B = D[I.b], rel = A && B ? hubungan(A, B) : { t:'-', d:'' };
  teks(r, 544, yy + 10, 'A dan B:', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(r, 544, yy + 34, rel.t.toUpperCase(), { s:18, c:rel.t === 'identik' ? '#8FA3C7' : '#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(r, 544, yy + 52, rel.d, { s:9.5, c:'#AEC0E0', a:'middle', w:700, maxW:310 });
  if (A && B && A.key !== B.key) { const tinggi = BP[A.nm] > BP[B.nm] ? A : B; teks(r, 544, yy + 72, 'titik didih lebih tinggi: ' + tinggi.nm + (labS.mikro ? ' (ikatan hidrogen: ' + (tinggi.fam === 'alkohol' || tinggi.fam === 'asam' ? 'ya' : 'tidak') + ')' : ''), { s:10, c:'#FFE29A', a:'middle', w:700, maxW:320 }); }
  $L('lPillT').textContent = I.f + ' · ' + D.length + ' isomer';
  $L('lInfo1').textContent = A && B && A.key !== B.key ? 'A dan B: ' + rel.t : 'Pilih dua senyawa yang berbeda';
  $L('lInfo2').textContent = 'Gugus fungsi menentukan titik didih';
  const st = $L('lab-status'); st.textContent = A && B && A.key !== B.key ? rel.t : 'Pilih A ≠ B'; st.className = 'lab-status on';
}

/* ---------- Uji gugus fungsi ---------- */
function uSampEff(){ const U = labS.u; return U.samp === 'misteri' ? SAMP_MAP[U.mis] : SAMP_MAP[U.samp]; }
function labUSet(k, v){ const U = labS.u; U[k] = v; U.run = false; U.t = 0; U.started = false; labRender(); }
function labUJalan(){ const U = labS.u; if (U.run) return; U.t = 0; U.run = true; U.started = true; labRenderPanel(); sfx('click'); }
function uSelesai(){ const U = labS.u, S = uSampEff(); (U.res[U.samp] = U.res[U.samp] || {})[U.test] = TES[U.test].pos(S.fam); }
function mixC(c1, c2, t){ t = labKlem(t, 0, 1); const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; const a = p(c1), b = p(c2); return '#' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0')).join(''); }
let uTubeN = 0;
function uDraw(){
  const U = labS.u, S = uSampEff(), T = TES[U.test], g = $L('uDraw'); g.innerHTML = '';
  const pos = T.pos(S.fam), f = U.started ? labKlem(U.t / T.T, 0, 1) : 0;
  teks(g, 190, 100, (U.samp === 'misteri' ? 'Sampel ? (misteri)' : S.nm) + ' + ' + T.nm, { s:15, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  const cx = 190, y0 = 124, h = 210, w = 70, r = w / 2, id = 'ut' + (++uTubeN);
  const hangat = U.test === 'tollens' || U.test === 'fehling';
  if (hangat) { svEl('rect', { x:80, y:250, width:220, height:100, rx:12, fill:'rgba(255,170,100,.22)', stroke:'#FFB27A', 'stroke-width':2.5 }, g); teks(g, 190, 368, f > 0.15 ? 'penangas air hangat' : 'penangas air', { s:10.5, c:'#AEC0E0', a:'middle', w:700 }); }
  let warna = 'rgba(200,225,255,.45)';
  if (U.test === 'fehling' && U.started) warna = pos ? mixC('#2F6FD0', '#B73F2D', labKlem((f - 0.3) / 0.6, 0, 1)) : '#2F6FD0'; else if (U.test === 'fehling') warna = '#2F6FD0';
  const d = 'M' + (cx - r) + ',' + y0 + ' V' + (y0 + h - r) + ' A' + r + ',' + r + ' 0 0 0 ' + (cx + r) + ',' + (y0 + h - r) + ' V' + y0;
  const cp = svEl('clipPath', { id:id }, g); svEl('path', { d:d + ' Z' }, cp);
  const gg = svEl('g', { 'clip-path':'url(#' + id + ')' }, g);
  svEl('rect', { x:cx - r, y:y0 + h * 0.42, width:w, height:h, fill:warna }, gg);
  if (U.test === 'fehling' && pos && f > 0.65) for (let k = 0; k < 16; k++) svEl('circle', { cx:cx - r + 8 + (k * 37) % (w - 16), cy:y0 + h - 8 - (k * 53) % 22, r:3 + k % 3, fill:'#D9593F' }, gg);
  if (U.test === 'tollens' && pos && f > 0.3) svEl('rect', { x:cx - r + 4, y:y0 + h * 0.5, width:w - 8, height:h * 0.55, rx:10, fill:'none', stroke:'#EAF0FA', 'stroke-width':8 * labKlem((f - 0.3) / 0.6, 0, 1), opacity:.95 }, gg);
  if (U.test === 'na') { svEl('rect', { x:cx - 9, y:y0 + h - 40, width:18, height:14, rx:3, fill:'#B7C2D6', stroke:'#6B7C99', 'stroke-width':1.5 }, gg); }
  if (U.test === 'nahco3') for (let k = 0; k < 8; k++) svEl('circle', { cx:cx - 20 + (k * 11) % 40, cy:y0 + h - 22 - (k % 3) * 4, r:2.4, fill:'#F4F6FA' }, gg);
  if ((U.test === 'na' || U.test === 'nahco3') && pos && f > 0.15) for (let k = 0; k < 9; k++) svEl('circle', { cx:cx - 24 + (k * 13) % 48 + Math.sin(labS.tick * 0.2 + k) * 3, cy:y0 + h - 30 - ((labS.tick * 2.2 + k * 23) % 100), r:3 + k % 3, fill:'rgba(255,255,255,.85)', stroke:'#6B7C99', 'stroke-width':1 }, gg);
  svEl('path', { d:d, fill:'none', stroke:'#B7C9E8', 'stroke-width':4, 'stroke-linecap':'round' }, g); svEl('line', { x1:cx - r - 5, y1:y0, x2:cx + r + 5, y2:y0, stroke:'#B7C9E8', 'stroke-width':4, 'stroke-linecap':'round' }, g);
  teks(g, 190, 394, !U.started ? 'pilih sampel dan uji, lalu jalankan' : (f < 1 ? 'bereaksi...' : (pos ? 'POSITIF: ' + T.hasil : 'negatif: tidak ada perubahan')), { s:12, c:f >= 1 && U.started ? (pos ? '#4ADE80' : '#FF9A8A') : '#AEC0E0', a:'middle' });
  const r2 = $L('uRows'); r2.innerHTML = '';
  teks(r2, 392, 98, 'Sampel', { s:9.5, c:'#AEC0E0', w:700 }); [['tollens', 'Tollens', 544], ['fehling', 'Fehling', 590], ['na', 'Na', 635], ['nahco3', 'NaHCO₃', 680]].forEach(([k, nm, x]) => teks(r2, x, 98, nm, { s:9, c:'#AEC0E0', a:'middle', w:700 }));
  SAMP.concat([{ id:'misteri', nm:'❓ Sampel ?', fam:'?' }]).forEach((sm, i) => {
    const y = 118 + i * 21, sel = sm.id === U.samp;
    if (sel) svEl('rect', { x:380, y:y - 13, width:328, height:18, rx:6, fill:'rgba(255,226,154,.16)' }, r2);
    teks(r2, 392, y, sm.nm, { s:10.5, c:sel ? '#FFE29A' : '#fff' });
    [['tollens', 544], ['fehling', 590], ['na', 635], ['nahco3', 680]].forEach(([k, x]) => { const v = (U.res[sm.id] || {})[k]; teks(r2, x, y + 1, v === undefined ? '·' : (v ? '+' : '−'), { s:v === undefined ? 12 : 14, c:v === undefined ? '#5C7096' : (v ? '#4ADE80' : '#FF9A8A'), a:'middle', f:'Consolas,monospace' }); });
  });
  const rs = U.res[U.samp] || {}, dn = ['tollens', 'fehling', 'na', 'nahco3'].filter(k => rs[k] !== undefined).length;
  let sim = 'Jalankan uji untuk menyimpulkan golongan';
  if (rs.tollens || rs.fehling) sim = 'Dugaan golongan: aldehida'; else if (rs.nahco3) sim = 'Dugaan golongan: asam karboksilat'; else if (rs.na) sim = 'Dugaan golongan: alkohol'; else if (dn === 4) sim = 'Dugaan: eter, keton, atau ester (tidak bereaksi)'; else if (dn > 0) sim = 'Belum cukup: lanjutkan uji lain';
  teks(r2, 544, 392, sim, { s:10.5, c:dn ? '#FFB27A' : '#8FA3C7', a:'middle', w:700, maxW:330 });
  if (labS.mikro) teks(r2, 544, 408, T.eq, { s:8.5, c:'#8FA3C7', a:'middle', w:700, maxW:330 });
  $L('lPillT').textContent = (U.samp === 'misteri' ? 'Sampel ?' : S.nm) + ' · ' + T.nm;
  $L('lInfo1').textContent = U.started && f >= 1 ? 'Uji ' + T.nm + ': ' + (pos ? 'positif (' + T.hasil + ')' : 'negatif') : 'Pilih sampel dan pereaksi';
  $L('lInfo2').textContent = 'Tollens dan Fehling: aldehida (+), keton (−)';
  const st = $L('lab-status'); st.textContent = U.run ? 'Menguji...' : (U.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (U.run || U.started ? 'on' : 'off');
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
  b.textContent = '🔬 Mode Rinci: ' + (labS.mikro ? 'hidup' : 'mati');
  if (labS.mikro) labToast('🔬 Persamaan dan penjelasan rinci ditampilkan.');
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
function labGantiMode(id){ labS.mode = id; if (id === 'i') iCatat(); if (id === 's') { const s = sSen(); if (!labS.s.made.includes(s.fam)) labS.s.made.push(s.fam); } labRender(); }
function varianLabel(fam, v, n){ if (fam === 'alkohol' || fam === 'keton') return 'posisi C-' + v.p; return senyawa(fam, n, v).nm; }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  const rb = $L('run-btn'); rb.style.display = 'none';
  if (labS.mode === 's') {
    const S = labS.s;
    const g1 = labSec('🧪 Golongan', '', 'rx-grid cols3');
    FAM_IDS.forEach(f => labChip(g1, FAM[f].nm.replace('Asam karboksilat', 'Asam karb.'), FAM[f].g, S.fam === f, () => labSSet('fam', f)));
    const g2 = labSec('📏 Jumlah atom C', '', 'rx-grid cols5');
    for (let n = 1; n <= 5; n++) labChip(g2, String(n), '', S.n === n, () => labSSet('n', n), false, n < FAM[S.fam].nmin || n > FAM[S.fam].nmax);
    const vl = varianList(S.fam, S.n);
    if (vl.length > 1) { const g3 = labSec('🔀 Variasi', S.fam === 'alkohol' || S.fam === 'keton' ? 'posisi gugus' : 'susunan alkil', 'rx-grid cols2'); vl.forEach((v, i) => labChip(g3, varianLabel(S.fam, v, S.n), '', S.vi === i, () => labSSet('vi', i))); }
  } else if (labS.mode === 'i') {
    const I = labS.i, D = isoDaftar(I.f);
    const g1 = labSec('🧪 Rumus molekul', '', 'rx-grid cols4');
    ISO_F.forEach(f => labChip(g1, f, '', I.f === f, () => labIFormula(f)));
    const ga = labSec('Senyawa A', '', 'rx-grid cols4'); D.forEach((s, k) => labChip(ga, 'ABCD'[k], '', I.a === k, () => labIPilih('a', k)));
    const gb = labSec('Senyawa B', '', 'rx-grid cols4'); D.forEach((s, k) => labChip(gb, 'ABCD'[k], '', I.b === k, () => labIPilih('b', k)));
  } else {
    const U = labS.u;
    rb.style.display = ''; rb.disabled = U.run; rb.textContent = U.run ? '⏳ Menguji...' : '▶ Jalankan uji';
    const g1 = labSec('🧫 Sampel', '', 'rx-grid cols3');
    SAMP.forEach(s => labChip(g1, s.nm, '', U.samp === s.id, () => labUSet('samp', s.id)));
    labChip(g1, '❓ Sampel ?', 'misteri', U.samp === 'misteri', () => labUSet('samp', 'misteri'));
    const g2 = labSec('⚗️ Pereaksi', '', 'rx-grid cols2');
    TES_IDS.forEach(t => labChip(g2, TES[t].nm, '', U.test === t, () => labUSet('test', t)));
  }
}
function labRender(){
  const m = labS.mode;
  $L('scS').style.display = m === 's' ? '' : 'none';
  $L('scI').style.display = m === 'i' ? '' : 'none';
  $L('scU').style.display = m === 'u' ? '' : 'none';
  labRenderPanel();
  labDrawMode();
  labIsiData(); labRenderMisi();
}
function labDrawMode(){ const m = labS.mode; if (m === 's') sDraw(); else if (m === 'i') iDraw(); else uDraw(); }
function labJalankan(){ if (labS.mode === 'u') labUJalan(); }

setInterval(() => {
  if (!labAktif()) return;
  labS.tick++;
  const U = labS.u;
  if (U.run) { U.t += 0.04; if (U.t >= TES[U.test].T) { U.t = TES[U.test].T; U.run = false; uSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'u') uDraw(); }
  else if (labS.mode === 'u' && U.started && labS.tick % 3 === 0) uDraw();
}, 40);

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 's') {
    const S = sSen();
    it.textContent = '🧪 Senyawa'; ht.textContent = '🧮 Analisis';
    info.innerHTML = '<div class="hasil-baris">' + S.nm + '<br>' + S.kond + '</div>';
    hit.innerHTML = '<div class="hasil-baris">Golongan: ' + FAM[S.fam].nm + ' (' + FAM[S.fam].g + ')<br>' + S.rumus + ' · Mr ' + S.Mr + '</div>';
    a.push('Rumus umum ' + FAM[S.fam].nm.toLowerCase() + ': ' + FAM[S.fam].umum + '.');
    a.push('Alkohol-eter, aldehida-keton, dan asam-ester berisomer fungsi.');
  } else if (labS.mode === 'i') {
    const I = labS.i, D = isoDaftar(I.f), A = D[I.a], B = D[I.b];
    it.textContent = '🧪 Pasangan'; ht.textContent = '🧮 Hubungan';
    info.innerHTML = '<div class="hasil-baris">A: ' + A.nm + ' (' + BP[A.nm] + ' °C)<br>B: ' + B.nm + ' (' + BP[B.nm] + ' °C)</div>';
    hit.innerHTML = '<div class="hasil-baris">' + hubungan(A, B).t + '</div>';
    a.push('Isomer fungsi: rumus sama, gugus fungsi berbeda.');
    a.push('Alkohol dan asam karboksilat bertitik didih tinggi karena ikatan hidrogen.');
  } else {
    const U = labS.u, S = uSampEff(), rs = U.res[U.samp] || {};
    it.textContent = '🧫 Percobaan'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">' + (U.samp === 'misteri' ? 'Sampel ?' : S.nm) + '<br>Pereaksi ' + TES[U.test].nm + '</div>';
    hit.innerHTML = '<div class="hasil-baris">' + TES_IDS.map(t => TES[t].nm + ': ' + (rs[t] === undefined ? 'belum' : (rs[t] ? 'positif' : 'negatif'))).join('<br>') + '</div>';
    a.push('Tollens dan Fehling positif hanya untuk aldehida.');
    a.push('Na bereaksi dengan alkohol dan asam; NaHCO₃ hanya dengan asam.');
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
  const U = labS.u, I = labS.i, rm = U.res.misteri || {};
  // M1
  const benarFam = SAMP_MAP[U.mis].fam;
  if (!labS.m1opt) labS.m1opt = labAcak(FAM_IDS.map(f => ({ t:FAM[f].nm + ' (' + FAM[f].g + ')', b:f === benarFam })));
  const ok1 = Object.keys(rm).length >= 3;
  labKuis('m1-quiz', labS.misi[0], 'Kombinasi hasil uji menentukan golongan senyawa.', ok1, 'Jalankan minimal tiga uji berbeda pada Sampel ?.', 'Berdasarkan hasil ujimu (Tollens, Fehling, Na, NaHCO₃), sampel misteri tergolong ...', labS.m1opt, 'labJawabM1', 'm1', 'm1');
  // M3
  const fungsi = I.pairs.filter(p => p.rel === 'isomer fungsi');
  if (fungsi.length >= 2 && I.last) {
    const key = I.last.a.key + '~' + I.last.b.key + '~' + I.pairs.length;
    if (labS.m3key !== key) {
      labS.m3key = key; const rel = I.last.rel;
      labS.m3opt = labAcak(['isomer fungsi', 'isomer posisi', 'bukan isomer', 'senyawa identik'].map(t => ({ t:t, b:t === rel })));
      labS.m3tanya = I.last.a.nm + ' dan ' + I.last.b.nm + ' (' + I.last.a.rumus + ' dan ' + I.last.b.rumus + ') merupakan ...';
    }
  }
  labS.m3kuis = labKuis('m3-quiz', labS.misi[2], 'Isomer fungsi: rumus sama, gugus fungsi berbeda.', fungsi.length >= 2 && !!I.last, 'Bandingkan dua pasangan berbeda golongan (misalnya etanol-dimetil eter).', labS.m3tanya || '', labS.m3opt || [], 'labJawabM3', labS.m3key, labS.m3kuis);
  // M4
  if (!labS.m4opt) labS.m4opt = labAcak([
    { t:'Alkohol dan asam karboksilat membentuk ikatan hidrogen antarmolekul, sedangkan eter dan ester tidak', b:true },
    { t:'Alkohol memiliki massa molekul jauh lebih besar', b:false }, { t:'Eter dan ester memiliki ikatan ion', b:false }, { t:'Titik didih tidak bergantung pada gugus fungsi', b:false }]);
  labKuis('m4-quiz', labS.misi[3], 'Ikatan hidrogen menaikkan titik didih alkohol dan asam.', I.hb, 'Bandingkan alkohol atau asam dengan eter atau ester isomernya.', 'Isomer fungsi bermassa molekul sama, tetapi titik didih alkohol dan asam jauh lebih tinggi daripada eter dan ester. Penyebabnya ...', labS.m4opt, 'labJawabM4', 'm4', 'm4');
  // M5
  if (!labS.m5opt) labS.m5opt = labAcak([
    { t:'Aldehida mudah dioksidasi menjadi asam karboksilat sehingga mereduksi Ag⁺ dan Cu²⁺, sedangkan keton sukar dioksidasi', b:true },
    { t:'Keton tidak larut dalam air sehingga tidak bereaksi', b:false }, { t:'Propanon memiliki massa molekul lebih kecil', b:false }, { t:'Propanal tidak memiliki gugus karbonil', b:false }]);
  const ok5 = ['propanal', 'propanon'].every(s => ((U.res[s] || {}).tollens !== undefined || (U.res[s] || {}).fehling !== undefined));
  labKuis('m5-quiz', labS.misi[4], 'Aldehida bersifat pereduksi, keton tidak.', ok5, 'Uji propanal dan propanon dengan Tollens atau Fehling.', 'Propanal membentuk cermin perak (Tollens) dan endapan merah bata (Fehling), tetapi propanon tidak. Penyebabnya ...', labS.m5opt, 'labJawabM5', 'm5', 'm5');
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
function labJawabM1(i){ labJawab('m1-quiz', labS.m1opt, i, 'm1-fb', 'Tepat! Hasil uji mengungkap golongan sampel.', 'Belum tepat. Cocokkan hasil Tollens, Fehling, Na, dan NaHCO₃ dengan tabel.', 0, '🎉 Misi 1 selesai! Sampel misteri teridentifikasi.'); }
function labJawabM3(i){ labJawab('m3-quiz', labS.m3opt, i, 'm3-fb', 'Benar! Rumus sama, gugus fungsi berbeda.', 'Belum tepat. Bandingkan rumus molekul dan golongan kedua senyawa.', 2, '🎉 Misi 3 selesai! Kamu menentukan jenis isomer.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Tepat! Ikatan hidrogen memperkuat gaya antarmolekul.', 'Belum tepat. Massa molekul keduanya sama.', 3, '🎉 Misi 4 selesai! Kamu menjelaskan titik didih isomer fungsi.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Benar! Aldehida mudah dioksidasi, keton tidak.', 'Belum tepat. Pikirkan gugus karbonil di ujung dan di tengah rantai.', 4, '🎉 Misi 5 selesai! Kamu membedakan aldehida dari keton.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 's') { const S = sSen(); isi = '<b>Susun molekul</b> · ' + S.nm + '<br>' + S.kond + ' · ' + S.rumus; }
  else if (labS.mode === 'i') { const I = labS.i, D = isoDaftar(I.f); isi = '<b>Isomer fungsi</b> · ' + I.f + '<br>' + D[I.a].nm + ' dan ' + D[I.b].nm + ': ' + hubungan(D[I.a], D[I.b]).t; }
  else { const U = labS.u, S = uSampEff(), rs = U.res[U.samp] || {}; isi = '<b>Uji gugus</b> · ' + (U.samp === 'misteri' ? 'Sampel ?' : S.nm) + '<br>' + TES_IDS.filter(t => rs[t] !== undefined).map(t => TES[t].nm + (rs[t] ? ' (+)' : ' (−)')).join(', '); }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 's';
  labS.s = { fam:'alkohol', n:2, vi:0, made:[] };
  labS.i = { f:'C₃H₈O', a:0, b:2, pairs:[], last:null, hb:false };
  labS.u = { samp:'propanal', test:'tollens', run:false, t:0, started:false, res:{}, mis:labS.u.mis };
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
  else if (s >= 60) kal = 'Bagus! Terus berlatih mengenali gugus fungsi.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
