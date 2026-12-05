/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL LARUTAN ELEKTROLIT           #
   #  Tiga eksperimen: uji daya hantar (lampu dan gelembung),   #
   #  derajat ionisasi elektrolit lemah, serta daya hantar zat  #
   #  ion dan kovalen pada fase padat, lelehan, dan larutan.    #
   #  Kecerahan lampu: model B = I ÷ (I + 0,02), I = ion (M).   #
   ############################################################## */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);

/* ---------- Data ---------- */
const SOL = {
  aqua:    { nm:'Air suling',  tipe:'non',   I0:0.00001, ket:'hampir tanpa ion' },
  keran:   { nm:'Air keran',   tipe:'non',   I0:0.0004,  ket:'ion mineral sangat sedikit' },
  nacl:    { nm:'NaCl',        tipe:'kuat',  nu:2, ion:'Na⁺ + Cl⁻', warna:'rgba(143,201,255,.45)' },
  hcl:     { nm:'HCl',         tipe:'kuat',  nu:2, ion:'H⁺ + Cl⁻', warna:'rgba(143,201,255,.45)' },
  naoh:    { nm:'NaOH',        tipe:'kuat',  nu:2, ion:'Na⁺ + OH⁻', warna:'rgba(143,201,255,.45)' },
  mgcl2:   { nm:'MgCl₂',       tipe:'kuat',  nu:3, ion:'Mg²⁺ + 2Cl⁻', warna:'rgba(143,201,255,.45)' },
  cuso4:   { nm:'CuSO₄',       tipe:'kuat',  nu:2, ion:'Cu²⁺ + SO₄²⁻', warna:'rgba(70,150,230,.6)' },
  cuka:    { nm:'CH₃COOH',     tipe:'lemah', nu:2, K:1.8e-5, ion:'H⁺ + CH₃COO⁻', warna:'rgba(143,201,255,.45)' },
  nh3:     { nm:'NH₃',         tipe:'lemah', nu:2, K:1.8e-5, ion:'NH₄⁺ + OH⁻', basa:true, warna:'rgba(143,201,255,.45)' },
  hf:      { nm:'HF',          tipe:'lemah', nu:2, K:6.8e-4, ion:'H⁺ + F⁻', warna:'rgba(143,201,255,.45)' },
  glukosa: { nm:'Glukosa',     tipe:'non',   I0:0, ket:'C₆H₁₂O₆' },
  sukrosa: { nm:'Sukrosa',     tipe:'non',   I0:0, ket:'C₁₂H₂₂O₁₁' },
  etanol:  { nm:'Etanol',      tipe:'non',   I0:0, ket:'C₂H₅OH' },
  urea:    { nm:'Urea',        tipe:'non',   I0:0, ket:'CO(NH₂)₂' }
};
const SOL_IDS = ['aqua','keran','nacl','hcl','naoh','mgcl2','cuso4','cuka','nh3','hf','glukosa','sukrosa','etanol','urea'];
const NON_ASLI = ['glukosa','sukrosa','etanol','urea'];
const KONS = [0.01, 0.1, 1.0];
const KONS_D = [0.001, 0.01, 0.1, 1.0];
const WEAK = ['cuka','nh3','hf'];
const FASE = {
  nacl:   { nm:'NaCl',      ikat:'ion',     fase:['padat','lelehan','larutan'], on:{ padat:0, lelehan:1, larutan:1 } },
  naoh:   { nm:'NaOH',      ikat:'ion',     fase:['padat','lelehan','larutan'], on:{ padat:0, lelehan:1, larutan:1 } },
  hcl:    { nm:'HCl',       ikat:'kovalen polar', fase:['murni','larutan'], on:{ murni:0, larutan:1 } },
  cuka:   { nm:'CH₃COOH',   ikat:'kovalen polar', fase:['murni','larutan'], on:{ murni:0, larutan:0.15 } },
  glukosa:{ nm:'Glukosa',   ikat:'kovalen', fase:['padat','lelehan','larutan'], on:{ padat:0, lelehan:0, larutan:0 } }
};
const FASE_IDS = ['nacl','naoh','hcl','cuka','glukosa'];
const FASE_NM = { padat:'padat', lelehan:'lelehan', murni:'murni (cair)', larutan:'larutan' };
const LAB_MODE = [ { id:'u', nama:'Uji Daya Hantar' }, { id:'d', nama:'Derajat Ionisasi' }, { id:'k', nama:'Ikatan dan Fase' } ];
const T_U = 1.8, T_K = 1.6;

const labS = {
  mode:'u',
  u:{ z:'nacl', c:0.1, run:false, t:0, started:false, res:{}, hist:[] },
  d:{ z:'cuka', c:0.1, seen:[] },
  k:{ z:'nacl', f:'padat', run:false, t:0, started:false, res:{} },
  mikro:false, catatNo:0, tick:0,
  misi:[false,false,false,false,false], skor:0, m1opt:null, m2opt:null, m3opt:null, m4opt:null, m5opt:null
};

/* ---------- Model ---------- */
function alfa(z, c){
  const S = SOL[z];
  if (S.tipe === 'kuat') return 1;
  if (S.tipe === 'non') return 0;
  const K = S.K; return (-K + Math.sqrt(K * K + 4 * K * c)) / (2 * c);
}
function ionTotal(z, c){
  const S = SOL[z];
  if (S.tipe === 'non') return S.I0 || 0;
  return c * alfa(z, c) * S.nu;
}
const kecerahan = I => I / (I + 0.02);
function labLampu(B){ return B >= 0.6 ? 'terang' : (B >= 0.25 ? 'sedang' : (B >= 0.03 ? 'redup' : 'padam')); }
function labGel(B){ return B >= 0.6 ? 'banyak' : (B >= 0.25 ? 'sedang' : (B >= 0.03 ? 'sedikit' : 'tidak ada')); }
function namaTipe(t){ return t === 'kuat' ? 'elektrolit kuat' : (t === 'lemah' ? 'elektrolit lemah' : 'nonelektrolit'); }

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
function pseudo(i, m){ const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return (s - Math.floor(s)) * m; }
function ionDot(g, x, y, sign, r){
  svEl('circle', { cx:x, cy:y, r:r, fill:sign > 0 ? '#E8453C' : '#2E9BD6', stroke:'#fff', 'stroke-width':1.3 }, g);
  teks(g, x, y + r * 0.38, sign > 0 ? '+' : '−', { s:r * 1.3, c:'#fff', a:'middle' });
}
function molDot(g, x, y, r, col){
  svEl('circle', { cx:x, cy:y, r:r, fill:col || '#B7C2D6', stroke:'#6B7C99', 'stroke-width':1.2 }, g);
  svEl('circle', { cx:x + r * 0.9, cy:y - r * 0.5, r:r * 0.45, fill:'#E4EAF5', stroke:'#6B7C99', 'stroke-width':.8 }, g);
}
function lampu(g, cx, cy, r, B){
  if (B > 0.02) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, l = r * (0.3 + 0.6 * B); svEl('line', { x1:cx + (r + 4) * Math.cos(a), y1:cy + (r + 4) * Math.sin(a), x2:cx + (r + 4 + l) * Math.cos(a), y2:cy + (r + 4 + l) * Math.sin(a), stroke:'#FFD34A', 'stroke-width':2 + 2 * B, 'stroke-linecap':'round', opacity:0.35 + 0.65 * B }, g); }
  svEl('circle', { cx:cx, cy:cy, r:r, fill:B > 0.6 ? '#FFE066' : (B > 0.03 ? '#FFF0B0' : '#E4E8F0'), stroke:'#6B7C99', 'stroke-width':3 }, g);
  svEl('path', { d:'M' + (cx - r * 0.45) + ',' + (cy + r * 0.2) + ' q' + r * 0.2 + ',' + (-r * 0.7) + ' ' + r * 0.45 + ',0 q' + r * 0.25 + ',' + (-r * 0.7) + ' ' + r * 0.45 + ',0', fill:'none', stroke:B > 0.03 ? '#B27A00' : '#8795AD', 'stroke-width':2.5 }, g);
  svEl('rect', { x:cx - r * 0.45, y:cy + r * 0.85, width:r * 0.9, height:r * 0.5, rx:3, fill:'#8795AD', stroke:'#5C6B85', 'stroke-width':2 }, g);
}
function kabel(g, pts){ svEl('polyline', { points:pts.map(p => p.join(',')).join(' '), fill:'none', stroke:'#C9D3E6', 'stroke-width':3.5, 'stroke-linejoin':'round', 'stroke-linecap':'round' }, g); }
function gelas(g, cx, y0, w, h, warna, lvl){
  const top = y0 + h * (1 - lvl);
  svEl('path', { d:'M' + (cx - w / 2 + 1) + ',' + top + ' L' + (cx - w / 2 + 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 1) + ',' + top + ' Z', fill:warna }, g);
  svEl('path', { d:'M' + (cx - w / 2) + ',' + y0 + ' L' + (cx - w / 2 + 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 6) + ',' + (y0 + h) + ' L' + (cx + w / 2) + ',' + y0, fill:'none', stroke:'#B7C9E8', 'stroke-width':3.5, 'stroke-linejoin':'round', 'stroke-linecap':'round' }, g);
}

/* ---------- Uji daya hantar ---------- */
function ujiB(){ const U = labS.u; return kecerahan(ionTotal(U.z, U.c)); }
function labUjiSet(k, v){ const U = labS.u; U[k] = v; U.run = false; U.t = 0; U.started = false; labRender(); }
function labUjiJalan(){ const U = labS.u; if (U.run) return; U.t = 0; U.run = true; U.started = true; labRenderPanel(); sfx('click'); }
function ujiSelesai(){
  const U = labS.u, B = ujiB();
  U.res[U.z] = { c:U.c, B:B, lampu:labLampu(B), gel:labGel(B) };
  U.hist.push({ z:U.z, c:U.c });
}
function ujiDraw(){
  const U = labS.u, S = SOL[U.z], g = $L('uDraw'); g.innerHTML = '';
  const Bt = ujiB(), f = U.started ? labKlem(U.t / T_U, 0, 1) : 0, B = Bt * (U.started ? labKlem(f * 1.6, 0, 1) : 0);
  teks(g, 190, 100, S.nm + (S.tipe === 'non' && S.ket && !S.ket.startsWith('C') ? '' : '') + ' · ' + (S.tipe === 'non' ? '' : fm(U.c, 2) + ' M'), { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  // rangkaian
  lampu(g, 190, 150, 26, B);
  svEl('rect', { x:36, y:150, width:70, height:30, rx:6, fill:'#34425F', stroke:'#1D2740', 'stroke-width':3 }, g); svEl('rect', { x:106, y:158, width:8, height:14, rx:2, fill:'#8795AD' }, g);
  teks(g, 54, 171, '−', { s:18, a:'middle' }); teks(g, 90, 171, '+', { s:18, a:'middle' });
  kabel(g, [[114, 165], [140, 165], [140, 118], [190, 118], [190, 124]]);
  kabel(g, [[216, 150], [262, 150], [262, 226]]);
  kabel(g, [[36, 165], [20, 165], [20, 226], [118, 226]]);
  // gelas
  const cx = 190, y0 = 214, w = 270, h = 130;
  gelas(g, cx, y0, w, h, S.warna || 'rgba(143,201,255,.4)', 0.72);
  [118, 262].forEach((x, i) => svEl('rect', { x:x - 5, y:y0 - 10, width:10, height:h - 20, rx:3, fill:'#8B95A8', stroke:'#5C6B85', 'stroke-width':2 }, g));
  teks(g, 118, y0 + h + 18, 'katoda (−)', { s:10, c:'#2E9BD6', a:'middle' }); teks(g, 262, y0 + h + 18, 'anoda (+)', { s:10, c:'#FF9A8A', a:'middle' });
  // gelembung
  const nb = Math.round(Bt * 6 * (U.started ? labKlem((f - 0.25) * 2, 0, 1) : 0));
  for (let e = 0; e < 2; e++) for (let k = 0; k < nb; k++) svEl('circle', { cx:(e ? 262 : 118) + (k % 2 ? 9 : -9), cy:y0 + h - 14 - ((labS.tick * 1.6 + k * 17) % 90), r:3 + (k % 3), fill:'rgba(255,255,255,.75)', stroke:'#6B7C99', 'stroke-width':1 }, g);
  // partikel
  if (labS.mikro) {
    const I = ionTotal(U.z, U.c), a = alfa(U.z, U.c), n = 16;
    for (let k = 0; k < n; k++) {
      const bx = 150 + pseudo(k, 90) - 0, by = y0 + 24 + pseudo(k + 40, h * 0.55), dr = U.started && f > 0.3 ? Math.sin(labS.tick * 0.07 + k) * 6 : Math.sin(labS.tick * 0.03 + k) * 2;
      const ionz = S.tipe === 'kuat' || (S.tipe === 'lemah' && (k === 3 || k === 11));
      if (ionz) { const s = k % 2 ? -1 : 1; ionDot(g, labKlem(bx - 30 + pseudo(k + 7, 160) + (U.started && f > 0.3 ? s * -14 * Math.sin(labS.tick * 0.05) : 0), 128, 252), by, s, 6.5); }
      else molDot(g, labKlem(bx - 30 + pseudo(k + 7, 160) + dr, 128, 252), by, 6);
    }
    teks(g, 190, y0 + h - 8, 'α = ' + fm(a, a < 0.1 ? 3 : 2) + ' · ion total ≈ ' + fm(I, 4) + ' M', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  }
  teks(g, 190, 392, !U.started ? 'tekan Hubungkan arus untuk menguji' : (f < 1 ? 'mengukur...' : 'lampu ' + labLampu(Bt) + ' · gelembung ' + labGel(Bt)), { s:12, c:f >= 1 && U.started ? '#FFE29A' : '#AEC0E0', a:'middle' });
  // tabel
  const r = $L('uRows'); r.innerHTML = '';
  teks(r, 392, 98, 'Larutan', { s:9.5, c:'#AEC0E0', w:700 }); teks(r, 540, 98, 'M', { s:9.5, c:'#AEC0E0', a:'middle', w:700 }); teks(r, 600, 98, 'Lampu', { s:9.5, c:'#AEC0E0', a:'middle', w:700 }); teks(r, 670, 98, 'Gelembung', { s:9.5, c:'#AEC0E0', a:'middle', w:700 });
  SOL_IDS.forEach((id, i) => {
    const y = 116 + i * 19.6, res = U.res[id], sel = id === U.z;
    if (sel) svEl('rect', { x:380, y:y - 13, width:328, height:18, rx:6, fill:'rgba(255,226,154,.16)' }, r);
    teks(r, 392, y, SOL[id].nm, { s:10.5, c:sel ? '#FFE29A' : '#fff' });
    if (res) {
      const col = res.lampu === 'terang' ? '#4ADE80' : (res.lampu === 'padam' ? '#FF9A8A' : '#FFD27A');
      teks(r, 540, y, SOL[id].tipe === 'non' ? '-' : fm(res.c, 2), { s:10, c:'#AEC0E0', a:'middle' });
      teks(r, 600, y, res.lampu, { s:10.5, c:col, a:'middle' }); teks(r, 670, y, res.gel, { s:10.5, c:col, a:'middle' });
    } else teks(r, 635, y, 'belum diuji', { s:9.5, c:'#5C7096', a:'middle', w:600 });
  });
  const hs = U.res[U.z];
  teks(r, 544, 400, hs ? 'Penggolongan: ' + namaTipe(S.tipe) + (S.ion ? ' (' + S.ion + ')' : '') : 'Hubungkan arus untuk menguji larutan', { s:10.5, c:hs ? '#FFB27A' : '#8FA3C7', a:'middle', w:700, maxW:330 });
  $L('lPillT').textContent = S.nm + (S.tipe === 'non' ? '' : ' ' + fm(U.c, 2) + ' M');
  $L('lInfo1').textContent = U.started && f >= 1 ? 'Lampu ' + labLampu(Bt) + ', gelembung ' + labGel(Bt) : 'Pilih larutan lalu hubungkan arus';
  $L('lInfo2').textContent = U.started && f >= 1 ? namaTipe(S.tipe) + (S.tipe === 'kuat' ? ' (α = 1)' : (S.tipe === 'lemah' ? ' (0 < α < 1)' : ' (α = 0)')) : 'Bandingkan pada konsentrasi yang sama';
  const st = $L('lab-status'); st.textContent = U.run ? 'Mengukur...' : (U.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (U.run || U.started ? 'on' : 'off');
}

/* ---------- Derajat ionisasi ---------- */
function labDSet(k, v){
  const D = labS.d; D[k] = v;
  const key = D.z + '|' + D.c; if (!D.seen.includes(key)) D.seen.push(key);
  labRender();
}
function dDraw(){
  const D = labS.d, S = SOL[D.z], a = alfa(D.z, D.c), g = $L('dDraw'); g.innerHTML = '';
  const N = 200, ni = a > 0 ? Math.max(1, Math.round(N * a)) : 0;
  teks(g, 190, 100, S.nm + ' ' + fm(D.c, 3) + ' M', { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  svEl('rect', { x:30, y:116, width:320, height:176, rx:12, fill:'rgba(255,255,255,.05)', stroke:'rgba(255,255,255,.25)' }, g);
  const idx = []; for (let i = 0; i < N; i++) idx.push(i);
  const pilih = new Set(); for (let k = 0; k < ni; k++) pilih.add(Math.floor(k * N / ni + 0.5 * N / ni) % N);
  for (let i = 0; i < N; i++) {
    const x = 44 + (i % 20) * 15.2, y = 130 + Math.floor(i / 20) * 15.4;
    if (pilih.has(i)) { svEl('circle', { cx:x, cy:y, r:5.4, fill:'#E8453C', stroke:'#fff', 'stroke-width':1 }, g); svEl('circle', { cx:x + 5, cy:y + 4, r:3.6, fill:'#2E9BD6', stroke:'#fff', 'stroke-width':1 }, g); }
    else svEl('circle', { cx:x, cy:y, r:4.4, fill:'#B7C2D6', stroke:'#6B7C99', 'stroke-width':1 }, g);
  }
  teks(g, 190, 312, N + ' molekul mula-mula · terionisasi ≈ ' + ni + (a * N < 1 && a > 0 ? ' (dibulatkan)' : ''), { s:11.5, c:'#fff', a:'middle' });
  teks(g, 190, 336, 'α = ' + fm(a, 4) + ' = ' + fm(a * 100, 2) + '%', { s:20, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  const basa = S.basa, ionK = D.c * a, pH = basa ? 14 + Math.log10(ionK) : -Math.log10(ionK);
  teks(g, 190, 362, (basa ? '[OH⁻] = ' : '[H⁺] = ') + ionK.toExponential(2).replace('e-', ' × 10⁻').replace('.', ',') + ' M · pH = ' + fm(pH, 2), { s:11.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(g, 190, 386, '● molekul utuh   ● terionisasi (H⁺/OH⁻ dan anion)', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
  // grafik
  const r = $L('dRows'); r.innerHTML = '';
  const x0 = 420, x1 = 700, y0 = 352, y1 = 104, X = lg => x0 + (lg + 3) / 3 * (x1 - x0 - 14) + 7, Y = v => y0 - v / 60 * (y0 - y1);
  svEl('line', { x1:x0, y1:y0, x2:x1, y2:y0, stroke:'#AEC0E0', 'stroke-width':2 }, r); svEl('line', { x1:x0, y1:y0, x2:x0, y2:y1 - 4, stroke:'#AEC0E0', 'stroke-width':2 }, r);
  [0, 20, 40, 60].forEach(v => teks(r, x0 - 6, Y(v) + 4, v + '%', { s:9, c:'#AEC0E0', a:'end', w:700 }));
  KONS_D.forEach(c => teks(r, X(Math.log10(c)), y0 + 14, fm(c, 3), { s:9, c:'#AEC0E0', a:'middle', w:700 }));
  teks(r, 560, y0 + 30, 'konsentrasi (mol/L)', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
  const WR = { cuka:'#FFB27A', nh3:'#8EC1FF', hf:'#4ADE80' };
  WEAK.forEach(z => {
    const pts = []; for (let k = 0; k <= 30; k++) { const lg = -3 + k * 0.1; pts.push((k ? 'L' : 'M') + X(lg).toFixed(1) + ',' + Y(alfa(z, Math.pow(10, lg)) * 100).toFixed(1)); }
    svEl('path', { d:pts.join(' '), fill:'none', stroke:WR[z], 'stroke-width':z === D.z ? 4 : 2, opacity:z === D.z ? 1 : 0.55 }, r);
  });
  svEl('circle', { cx:X(Math.log10(D.c)), cy:Y(a * 100), r:7, fill:WR[D.z], stroke:'#fff', 'stroke-width':2 }, r);
  [['cuka', 'CH₃COOH'], ['nh3', 'NH₃ (sama)'], ['hf', 'HF']].forEach(([z, nm], i) => { svEl('rect', { x:410 + i * 100, y:374, width:10, height:10, rx:3, fill:WR[z] }, r); teks(r, 424 + i * 100, 383, nm, { s:9.5, c:'#fff', w:700 }); });
  teks(r, 544, 402, 'Elektrolit kuat: α = 100% pada semua konsentrasi', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
  $L('lPillT').textContent = S.nm + ' ' + fm(D.c, 3) + ' M';
  $L('lInfo1').textContent = 'α = ' + fm(a * 100, 2) + '% · pH = ' + fm(pH, 2);
  $L('lInfo2').textContent = 'Pengenceran memperbesar derajat ionisasi';
  const st = $L('lab-status'); st.textContent = 'α = ' + fm(a * 100, 1) + '%'; st.className = 'lab-status on';
}

/* ---------- Ikatan dan fase ---------- */
function labKSet(k, v){
  const K = labS.k; K[k] = v;
  if (k === 'z') K.f = FASE[v].fase[0];
  K.run = false; K.t = 0; K.started = false; labRender();
}
function labKJalan(){ const K = labS.k; if (K.run) return; K.t = 0; K.run = true; K.started = true; labRenderPanel(); sfx('click'); }
function kSelesai(){ const K = labS.k; K.res[K.z + '|' + K.f] = FASE[K.z].on[K.f]; }
function kDraw(){
  const K = labS.k, Z = FASE[K.z], g = $L('kDraw'); g.innerHTML = '';
  const on = Z.on[K.f], f = K.started ? labKlem(K.t / T_K, 0, 1) : 0, B = K.started ? on * labKlem(f * 1.6, 0, 1) : 0;
  teks(g, 190, 100, Z.nm + ' · ' + FASE_NM[K.f], { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  lampu(g, 190, 148, 24, B);
  kabel(g, [[166, 148], [60, 148], [60, 206]]); kabel(g, [[214, 148], [320, 148], [320, 206]]);
  const x0 = 70, y0 = 200, w = 240, h = 150;
  svEl('rect', { x:x0, y:y0, width:w, height:h, rx:10, fill:K.f === 'larutan' ? 'rgba(143,201,255,.28)' : (K.f === 'lelehan' ? 'rgba(255,150,90,.3)' : 'rgba(255,255,255,.08)'), stroke:'#B7C9E8', 'stroke-width':3 }, g);
  [x0 + 18, x0 + w - 18].forEach(x => svEl('rect', { x:x - 5, y:y0 - 6, width:10, height:h - 24, rx:3, fill:'#8B95A8', stroke:'#5C6B85', 'stroke-width':2 }, g));
  const ionik = Z.ikat === 'ion', t = labS.tick * 0.05, geser = (i, a) => Math.sin(t * 1.3 + i) * a;
  const ar = ionik ? (Z.nm === 'NaCl' ? ['Na⁺', 'Cl⁻'] : ['Na⁺', 'OH⁻']) : ['H⁺', 'A⁻'];
  if (K.f === 'padat') {
    for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 7; c2++) { const x = x0 + 50 + c2 * 24, y = y0 + 34 + r2 * 24; if (ionik) ionDot(g, x, y, (r2 + c2) % 2 ? -1 : 1, 9); else molDot(g, x, y, 8); }
    teks(g, 190, y0 + h - 8, ionik ? 'ion terkunci dalam kisi kristal' : 'molekul tersusun teratur', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  } else if (K.f === 'lelehan') {
    for (let i = 0; i < 20; i++) { const x = x0 + 40 + pseudo(i, w - 80) + geser(i, 8), y = y0 + 26 + pseudo(i + 30, h - 70) + geser(i + 5, 8); if (ionik) ionDot(g, x, y, i % 2 ? -1 : 1, 8); else molDot(g, x, y, 7); }
    teks(g, 190, y0 + h - 8, ionik ? 'ion bebas bergerak (lelehan)' : 'molekul bergerak, tidak ada ion', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  } else if (K.f === 'murni') {
    for (let i = 0; i < 14; i++) { const x = x0 + 40 + pseudo(i, w - 80) + geser(i, 6), y = y0 + 26 + pseudo(i + 30, h - 70) + geser(i + 5, 6); molDot(g, x, y, 8, K.z === 'hcl' ? '#CDE7B5' : '#B7C2D6'); }
    teks(g, 190, y0 + h - 8, 'molekul utuh tanpa ion', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  } else {
    for (let i = 0; i < 18; i++) { const x = x0 + 34 + pseudo(i + 60, w - 68) + geser(i, 5), y = y0 + 22 + pseudo(i + 90, h - 60) + geser(i + 2, 5); svEl('circle', { cx:x, cy:y, r:4, fill:'#8EC1FF', opacity:.55 }, g); }
    const nIon = K.z === 'cuka' ? 2 : (K.z === 'glukosa' ? 0 : 12), nMol = K.z === 'cuka' ? 10 : (K.z === 'glukosa' ? 10 : 0), geserI = K.started && f > 0.4 ? Math.sin(labS.tick * 0.05) * 14 : 0;
    for (let i = 0; i < nIon; i++) { const s = i % 2 ? -1 : 1; ionDot(g, labKlem(x0 + 40 + pseudo(i, w - 80) - s * geserI, x0 + 30, x0 + w - 30), y0 + 30 + pseudo(i + 20, h - 70), s, 8); }
    for (let i = 0; i < nMol; i++) molDot(g, x0 + 40 + pseudo(i + 33, w - 80) + geser(i, 5), y0 + 30 + pseudo(i + 55, h - 70) + geser(i, 4), 8);
    teks(g, 190, y0 + h - 8, K.z === 'glukosa' ? 'molekul glukosa tersebar (tanpa ion)' : (K.z === 'cuka' ? 'sebagian kecil terionisasi' : 'terionisasi menjadi ion'), { s:10, c:'#AEC0E0', a:'middle', w:700 });
  }
  teks(g, 190, 386, !K.started ? 'tekan Hubungkan arus untuk menguji' : (f < 1 ? 'mengukur...' : 'hasil: ' + (on >= 0.6 ? 'menghantarkan (terang)' : (on > 0.03 ? 'menghantarkan (redup)' : 'tidak menghantarkan'))), { s:12, c:f >= 1 && K.started ? '#FFE29A' : '#AEC0E0', a:'middle' });
  // tabel
  const r = $L('kRows'); r.innerHTML = '';
  const kol = [['padat', 'Padat', 520], ['lelehan', 'Lelehan', 580], ['murni', 'Murni', 636], ['larutan', 'Larutan', 686]];
  teks(r, 392, 98, 'Zat (ikatan)', { s:9.5, c:'#AEC0E0', w:700 }); kol.forEach(([k, nm, x]) => teks(r, x, 98, nm, { s:9.5, c:'#AEC0E0', a:'middle', w:700 }));
  FASE_IDS.forEach((id, i) => {
    const y = 130 + i * 40, sel = id === K.z, Zi = FASE[id];
    if (sel) svEl('rect', { x:380, y:y - 22, width:328, height:34, rx:8, fill:'rgba(255,226,154,.16)' }, r);
    teks(r, 392, y - 4, Zi.nm, { s:12, c:sel ? '#FFE29A' : '#fff' }); teks(r, 392, y + 9, Zi.ikat, { s:9, c:'#8FA3C7', w:700 });
    kol.forEach(([k, nm, x]) => {
      if (Zi.on[k] === undefined) { teks(r, x, y + 3, '–', { s:12, c:'#3F5280', a:'middle' }); return; }
      const v = K.res[id + '|' + k];
      teks(r, x, y + 3, v === undefined ? '·' : (v >= 0.6 ? '✔' : (v > 0.03 ? '✔' : '✘')), { s:v === undefined ? 14 : 15, c:v === undefined ? '#5C7096' : (v > 0.03 ? '#4ADE80' : '#FF9A8A'), a:'middle', f:'Consolas,monospace' });
      if (v !== undefined && v > 0.03 && v < 0.6) teks(r, x, y + 15, 'redup', { s:8, c:'#FFD27A', a:'middle' });
    });
  });
  teks(r, 544, 350, '✔ menghantarkan   ✘ tidak   · belum diuji   – tidak ada', { s:9, c:'#8FA3C7', a:'middle', w:700 });
  teks(r, 544, 376, ionik ? 'Senyawa ion: menghantar saat lelehan atau larutan' : (Z.ikat === 'kovalen' ? 'Kovalen tak berion: tidak pernah menghantarkan' : 'Kovalen polar: menghantar setelah terionisasi di air'), { s:10, c:'#FFB27A', a:'middle', w:700, maxW:330 });
  $L('lPillT').textContent = Z.nm + ' · ' + FASE_NM[K.f];
  $L('lInfo1').textContent = K.started && f >= 1 ? (on > 0.03 ? 'Menghantarkan listrik' : 'Tidak menghantarkan listrik') : 'Pilih zat dan fase, lalu uji';
  $L('lInfo2').textContent = 'Ion bebas bergerak membawa muatan';
  const st = $L('lab-status'); st.textContent = K.run ? 'Mengukur...' : (K.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (K.run || K.started ? 'on' : 'off');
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
  b.textContent = '🔬 Mode Partikel: ' + (labS.mikro ? 'hidup' : 'mati');
  if (labS.mikro) labToast('🔬 Partikel dalam larutan ditampilkan.');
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
function labGantiMode(id){ labS.mode = id; if (id === 'd') { const D = labS.d, key = D.z + '|' + D.c; if (!D.seen.includes(key)) D.seen.push(key); } labRender(); }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  const rb = $L('run-btn');
  if (labS.mode === 'u') {
    const U = labS.u;
    rb.style.display = ''; rb.disabled = U.run; rb.textContent = U.run ? '⏳ Mengukur...' : '▶ Hubungkan arus';
    const g1 = labSec('🧪 Larutan', '', 'rx-grid cols4');
    SOL_IDS.forEach(id => labChip(g1, SOL[id].nm, '', U.z === id, () => labUjiSet('z', id)));
    const g2 = labSec('📏 Konsentrasi', 'mol/L', 'rx-grid cols3');
    KONS.forEach(c => labChip(g2, fm(c, 2) + ' M', '', U.c === c, () => labUjiSet('c', c), false, SOL[U.z].tipe === 'non'));
  } else if (labS.mode === 'd') {
    const D = labS.d; rb.style.display = 'none';
    const g1 = labSec('🧪 Elektrolit lemah', '', 'rx-grid cols3');
    WEAK.forEach(z => labChip(g1, SOL[z].nm, '', D.z === z, () => labDSet('z', z)));
    const g2 = labSec('📏 Konsentrasi', 'mol/L', 'rx-grid cols4');
    KONS_D.forEach(c => labChip(g2, fm(c, 3), '', D.c === c, () => labDSet('c', c)));
  } else {
    const K = labS.k;
    rb.style.display = ''; rb.disabled = K.run; rb.textContent = K.run ? '⏳ Mengukur...' : '▶ Hubungkan arus';
    const g1 = labSec('🧪 Zat', '', 'rx-grid cols3');
    FASE_IDS.forEach(id => labChip(g1, FASE[id].nm, FASE[id].ikat, K.z === id, () => labKSet('z', id)));
    const g2 = labSec('🌡️ Fase', '', 'rx-grid cols3');
    FASE[K.z].fase.forEach(f => labChip(g2, FASE_NM[f], '', K.f === f, () => labKSet('f', f)));
  }
}
function labRender(){
  const m = labS.mode;
  $L('scU').style.display = m === 'u' ? '' : 'none';
  $L('scD').style.display = m === 'd' ? '' : 'none';
  $L('scK').style.display = m === 'k' ? '' : 'none';
  labRenderPanel();
  labDrawMode();
  labIsiData(); labRenderMisi();
}
function labDrawMode(){ const m = labS.mode; if (m === 'u') ujiDraw(); else if (m === 'd') dDraw(); else kDraw(); }
function labJalankan(){ if (labS.mode === 'u') labUjiJalan(); else if (labS.mode === 'k') labKJalan(); }

setInterval(() => {
  if (!labAktif()) return;
  labS.tick++;
  const U = labS.u, K = labS.k;
  if (U.run) { U.t += 0.04; if (U.t >= T_U) { U.t = T_U; U.run = false; ujiSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'u') ujiDraw(); }
  else if (labS.mode === 'u' && (U.started || labS.mikro) && labS.tick % 2 === 0) ujiDraw();
  if (K.run) { K.t += 0.04; if (K.t >= T_K) { K.t = T_K; K.run = false; kSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'k') kDraw(); }
  else if (labS.mode === 'k' && labS.tick % 2 === 0) kDraw();
}, 40);

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 'u') {
    const U = labS.u, S = SOL[U.z], I = ionTotal(U.z, U.c), B = kecerahan(I);
    it.textContent = '🧪 Larutan'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">' + S.nm + (S.tipe === 'non' ? '' : ' ' + fm(U.c, 2) + ' M') + '<br>' + (S.ion ? 'Ion: ' + S.ion : (S.ket || '')) + '</div>';
    hit.innerHTML = '<div class="hasil-baris">Derajat ionisasi α = ' + fm(alfa(U.z, U.c), 3) + '<br>Ion total ≈ ' + fm(I, 4) + ' M<br>Lampu ' + labLampu(B) + ' · gelembung ' + labGel(B) + '</div>';
    a.push('Lampu terang dan gelembung banyak: ion berlimpah (elektrolit kuat).');
    a.push('Lampu redup dan gelembung sedikit: sebagian kecil terionisasi (elektrolit lemah).');
    a.push('Lampu padam tanpa gelembung: tidak ada ion (nonelektrolit).');
  } else if (labS.mode === 'd') {
    const D = labS.d, S = SOL[D.z], al = alfa(D.z, D.c);
    it.textContent = '🧪 Elektrolit lemah'; ht.textContent = '🧮 Derajat ionisasi';
    info.innerHTML = '<div class="hasil-baris">' + S.nm + ' ' + fm(D.c, 3) + ' M<br>Ka atau Kb = ' + S.K.toExponential(1).replace('e-', ' × 10⁻').replace('.', ',') + '</div>';
    hit.innerHTML = '<div class="hasil-baris">α = ' + fm(al, 4) + ' (' + fm(al * 100, 2) + '%)<br>dari 200 molekul ≈ ' + Math.max(1, Math.round(200 * al)) + ' terionisasi</div>';
    a.push('Pengenceran memperbesar α: makin encer, makin besar bagian molekul yang terionisasi.');
    a.push('Walau α membesar, ion total per liter justru berkurang karena larutan makin encer.');
  } else {
    const K = labS.k, Z = FASE[K.z], on = Z.on[K.f];
    it.textContent = '🧪 Zat dan fase'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">' + Z.nm + ' (' + Z.ikat + ')<br>Fase: ' + FASE_NM[K.f] + '</div>';
    hit.innerHTML = '<div class="hasil-baris">' + (on > 0.03 ? 'Menghantarkan listrik' : 'Tidak menghantarkan listrik') + '</div>';
    a.push('Padatan ionik: ion terkunci dalam kisi sehingga tidak menghantarkan.');
    a.push('Lelehan dan larutan ionik: ion bebas bergerak sehingga menghantarkan.');
    a.push('Kovalen polar (HCl) baru menghantar setelah terionisasi dalam air.');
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
  const U = labS.u, D = labS.d, K = labS.k, H = U.hist;
  const ada = t => H.some(h => SOL[h.z].tipe === t);
  // M1
  if (!labS.m1opt) labS.m1opt = labAcak([
    { t:'elektrolit lemah (terionisasi sebagian)', b:true }, { t:'elektrolit kuat', b:false }, { t:'nonelektrolit', b:false }, { t:'air murni', b:false }]);
  labKuis('m1-quiz', labS.misi[0], 'Redup dan gelembung sedikit menandakan ion sedikit: elektrolit lemah.', ada('kuat') && ada('lemah') && ada('non'), 'Uji satu elektrolit kuat, satu lemah, dan satu nonelektrolit.', 'Larutan yang membuat lampu menyala redup dengan gelembung sedikit tergolong ...', labS.m1opt, 'labJawabM1', 'm1', 'm1');
  // M2
  if (!labS.m2opt) labS.m2opt = labAcak([
    { t:'Larutan 1 M mengandung ion lebih banyak per liter sehingga arus lebih besar', b:true }, { t:'Larutan 1 M mengandung molekul air lebih banyak', b:false }, { t:'NaCl 0,01 M adalah nonelektrolit', b:false }, { t:'Kecerahan tidak bergantung pada konsentrasi', b:false }]);
  const ok2 = H.some(h => h.z === 'nacl' && h.c === 0.01) && H.some(h => h.z === 'nacl' && h.c === 1);
  labKuis('m2-quiz', labS.misi[1], 'Daya hantar sebanding dengan konsentrasi ion.', ok2, 'Uji NaCl 0,01 M dan 1 M.', 'NaCl 1 M membuat lampu lebih terang daripada NaCl 0,01 M. Penyebabnya ...', labS.m2opt, 'labJawabM2', 'm2', 'm2');
  // M3
  if (!labS.m3opt) labS.m3opt = labAcak([
    { t:'Zat larut sebagai molekul utuh sehingga tidak ada ion pembawa muatan', b:true }, { t:'Zat tidak larut sama sekali dalam air', b:false }, { t:'Larutan terlalu encer untuk diukur', b:false }, { t:'Ion saling menetralkan muatan', b:false }]);
  const ok3 = uniq(H.filter(h => NON_ASLI.includes(h.z)).map(h => h.z)).length >= 2;
  labKuis('m3-quiz', labS.misi[2], 'Tanpa ion bebas, tidak ada arus listrik.', ok3, 'Uji dua nonelektrolit berbeda.', 'Larutan glukosa dan etanol tidak menyalakan lampu karena ...', labS.m3opt, 'labJawabM3', 'm3', 'm3');
  // M4
  if (!labS.m4opt) labS.m4opt = labAcak([
    { t:'bertambah (makin encer, α makin besar)', b:true }, { t:'berkurang', b:false }, { t:'tetap', b:false }, { t:'selalu sama dengan 1', b:false }]);
  const ok4 = D.seen.includes('cuka|0.001') && D.seen.includes('cuka|1');
  labKuis('m4-quiz', labS.misi[3], 'Pengenceran menggeser ionisasi ke arah ion (α membesar).', ok4, 'Amati CH₃COOH 0,001 M dan 1 M.', 'Jika larutan CH₃COOH diencerkan, derajat ionisasinya ...', labS.m4opt, 'labJawabM4', 'm4', 'm4');
  // M5
  if (!labS.m5opt) labS.m5opt = labAcak([
    { t:'Ion terkunci pada padatan, tetapi bebas bergerak pada lelehan dan larutan', b:true }, { t:'Padatan NaCl tidak mengandung ion', b:false }, { t:'Lelehan NaCl berubah menjadi molekul', b:false }, { t:'Larutan NaCl mengandung elektron bebas', b:false }]);
  const ok5 = ['padat', 'lelehan', 'larutan'].every(f => K.res['nacl|' + f] !== undefined);
  labKuis('m5-quiz', labS.misi[4], 'Daya hantar ionik bergantung pada kebebasan gerak ion.', ok5, 'Uji NaCl padat, lelehan, dan larutan.', 'NaCl padat tidak menghantarkan listrik, tetapi lelehan dan larutannya menghantarkan. Penyebabnya ...', labS.m5opt, 'labJawabM5', 'm5', 'm5');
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
function labJawabM1(i){ labJawab('m1-quiz', labS.m1opt, i, 'm1-fb', 'Tepat! Ion sedikit membuat arus kecil.', 'Belum tepat. Bandingkan dengan lampu terang dan lampu padam.', 0, '🎉 Misi 1 selesai! Kamu membedakan tiga golongan larutan.'); }
function labJawabM2(i){ labJawab('m2-quiz', labS.m2opt, i, 'm2-fb', 'Benar! Ion lebih banyak berarti arus lebih besar.', 'Belum tepat. Pikirkan jumlah ion per liter.', 1, '🎉 Misi 2 selesai! Kamu memahami pengaruh konsentrasi.'); }
function labJawabM3(i){ labJawab('m3-quiz', labS.m3opt, i, 'm3-fb', 'Tepat! Molekul netral tidak membawa muatan.', 'Belum tepat. Apa pembawa muatan dalam larutan?', 2, '🎉 Misi 3 selesai! Kamu menjelaskan nonelektrolit.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Benar! α CH₃COOH: 0,42% (1 M) menjadi 12,6% (0,001 M).', 'Belum tepat. Bandingkan α pada 1 M dan 0,001 M di grafik.', 3, '🎉 Misi 4 selesai! Kamu memahami pengenceran.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Tepat! Kebebasan gerak ion menentukan daya hantar.', 'Belum tepat. Lihat posisi ion pada padatan dan lelehan.', 4, '🎉 Misi 5 selesai! Kamu menghubungkan fase dan daya hantar.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 'u') { const U = labS.u, S = SOL[U.z], B = kecerahan(ionTotal(U.z, U.c)); isi = '<b>Daya hantar</b> · ' + S.nm + (S.tipe === 'non' ? '' : ' ' + fm(U.c, 2) + ' M') + '<br>lampu ' + labLampu(B) + ', gelembung ' + labGel(B) + ' → ' + namaTipe(S.tipe); }
  else if (labS.mode === 'd') { const D = labS.d; isi = '<b>Derajat ionisasi</b> · ' + SOL[D.z].nm + ' ' + fm(D.c, 3) + ' M<br>α = ' + fm(alfa(D.z, D.c) * 100, 2) + '%'; }
  else { const K = labS.k, on = FASE[K.z].on[K.f]; isi = '<b>Ikatan dan fase</b> · ' + FASE[K.z].nm + ' ' + FASE_NM[K.f] + '<br>' + (on > 0.03 ? 'menghantarkan' : 'tidak menghantarkan'); }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 'u';
  labS.u = { z:'nacl', c:0.1, run:false, t:0, started:false, res:{}, hist:[] };
  labS.d = { z:'cuka', c:0.1, seen:[] };
  labS.k = { z:'nacl', f:'padat', run:false, t:0, started:false, res:{} };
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
  else if (s >= 60) kal = 'Bagus! Terus berlatih menggolongkan larutan elektrolit.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
