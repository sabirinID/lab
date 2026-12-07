/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL MINYAK BUMI DAN ENERGI       #
   #  Tiga eksperimen: distilasi bertingkat tiga jenis minyak   #
   #  mentah, bilangan oktan dan ketukan mesin, serta           #
   #  pembakaran sempurna dan tidak sempurna dengan entalpi.    #
   #  Model dan rentang fraksi: penyederhanaan untuk belajar.   #
   ############################################################## */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);

/* ---------- Data: distilasi ---------- */
const FR = [
  { nm:'Gas (LPG)', c:'C₁–C₄',   lo:0,   hi:30,  bp:'< 30 °C',    use:'bahan bakar rumah tangga', col:'#8EC1FF' },
  { nm:'Bensin',    c:'C₅–C₁₀',  lo:30,  hi:180, bp:'30–180 °C',  use:'bahan bakar kendaraan',    col:'#4ADE80' },
  { nm:'Kerosin',   c:'C₁₁–C₁₃', lo:180, hi:250, bp:'180–250 °C', use:'minyak tanah, avtur',      col:'#FFD27A' },
  { nm:'Solar',     c:'C₁₄–C₂₀', lo:250, hi:350, bp:'250–350 °C', use:'mesin diesel',             col:'#FFB27A' },
  { nm:'Pelumas',   c:'C₂₀–C₃₀', lo:350, hi:450, bp:'350–450 °C', use:'oli dan parafin',          col:'#E58A5A' },
  { nm:'Residu',    c:'> C₃₀',   lo:450, hi:1e9, bp:'> 450 °C',   use:'aspal dan lilin',          col:'#B08A6E' }
];
const MINYAK = {
  ringan: { nm:'Ringan', y:[4, 28, 15, 23, 16, 14] },
  sedang: { nm:'Sedang', y:[3, 20, 12, 22, 20, 23] },
  berat:  { nm:'Berat',  y:[2, 10, 8, 18, 24, 38] }
};
const MINYAK_IDS = ['ringan', 'sedang', 'berat'];
const T_SET = [100, 200, 300, 400, 500];
function distilasi(crude, Tc){
  const y = MINYAK[crude].y, out = [];
  for (let i = 0; i < 5; i++) out.push(y[i] * Math.max(0, Math.min(1, (Tc - FR[i].lo) / (FR[i].hi - FR[i].lo))));
  out.push(100 - out.reduce((a, b) => a + b, 0));
  return out;
}

/* ---------- Data: oktan ---------- */
const BBM = {
  nheptana:  { nm:'n-Heptana',       ron:0,   ket:'rantai lurus, mudah mengetuk' },
  premium:   { nm:'Premium',         ron:88,  ket:'RON 88' },
  pertalite: { nm:'Pertalite',       ron:90,  ket:'RON 90' },
  pertamax:  { nm:'Pertamax',        ron:92,  ket:'RON 92' },
  turbo:     { nm:'Pertamax Turbo',  ron:98,  ket:'RON 98' },
  isooktana: { nm:'Isooktana',       ron:100, ket:'bercabang, tahan ketukan' },
  campuran:  { nm:'Campuran sendiri', ron:null, ket:'isooktana + n-heptana' }
};
const BBM_IDS = Object.keys(BBM);
const ISO_PIL = [50, 60, 70, 80, 90, 95];
const CR_PIL = [8, 9, 10, 11, 12];

/* ---------- Data: pembakaran ---------- */
const BAKAR = {
  ch4:    { nm:'Metana',             f:'CH₄',    x:1, y:4,  z:0, hf:-74.8 },
  c3h8:   { nm:'Propana',            f:'C₃H₈',   x:3, y:8,  z:0, hf:-103.8 },
  c4h10:  { nm:'Butana (LPG)',       f:'C₄H₁₀',  x:4, y:10, z:0, hf:-125.7 },
  c8h18:  { nm:'Oktana (bensin)',    f:'C₈H₁₈',  x:8, y:18, z:0, hf:-250.1 },
  etanol: { nm:'Etanol (bioetanol)', f:'C₂H₅OH', x:2, y:6,  z:1, hf:-277.7 }
};
const BAKAR_IDS = Object.keys(BAKAR);
const O2_PIL = [120, 100, 80, 65, 50];
const HF = { CO2:-393.5, CO:-110.5, H2O:-285.8, C:0 };
function bakar(id, f){
  const B = BAKAR[id], stoich = B.x + B.y / 4 - B.z / 2, netH = B.y / 4 - B.z / 2, O2 = f * stoich, n = O2 - netH;
  let a, b, c;
  if (f >= 1 || n >= B.x) { a = B.x; b = 0; c = 0; }
  else if (n >= B.x / 2) { a = 2 * n - B.x; b = 2 * (B.x - n); c = 0; }
  else { a = 0; b = 2 * n; c = B.x - 2 * n; }
  const air = B.y / 2, dH = a * HF.CO2 + b * HF.CO + c * HF.C + air * HF.H2O - B.hf;
  const dHL = B.x * HF.CO2 + air * HF.H2O - B.hf;
  return { B:B, stoich:stoich, netH:netH, O2:O2, O2pakai:Math.min(O2, stoich), sisaO2:Math.max(0, O2 - stoich), a:a, b:b, c:c, air:air, dH:dH, dHL:dHL, rasio:dH / dHL,
           jenis:(f >= 1 || n >= B.x) ? 'sempurna' : (n >= B.x / 2 ? 'sebagian' : 'jelaga') };
}

const LAB_MODE = [ { id:'d', nama:'Distilasi' }, { id:'o', nama:'Bilangan Oktan' }, { id:'p', nama:'Pembakaran' } ];
const T_D = 4.5;

const labS = {
  mode:'d',
  d:{ crude:'sedang', T:500, run:false, t:0, started:false, res:{} },
  o:{ fuel:'pertamax', iso:80, CR:10, seen:[], bebas:false },
  p:{ fuel:'ch4', f:1.0, seen:[] },
  mikro:false, catatNo:0, tick:0,
  misi:[false,false,false,false,false], skor:0, m1opt:null, m2opt:null, m2key:'', m4opt:null, m5opt:null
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
function labEase(f){ f = labKlem(f, 0, 1); return f * f * (3 - 2 * f); }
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
function api(g, cx, y, w, h, col, dalam){
  svEl('path', { d:'M' + cx + ',' + (y - h) + ' C' + (cx + w * 0.9) + ',' + (y - h * 0.4) + ' ' + (cx + w * 0.7) + ',' + y + ' ' + cx + ',' + y + ' C' + (cx - w * 0.7) + ',' + y + ' ' + (cx - w * 0.9) + ',' + (y - h * 0.4) + ' ' + cx + ',' + (y - h) + ' Z', fill:col }, g);
  if (dalam) svEl('path', { d:'M' + cx + ',' + (y - h * 0.65) + ' C' + (cx + w * 0.45) + ',' + (y - h * 0.3) + ' ' + (cx + w * 0.35) + ',' + y + ' ' + cx + ',' + y + ' C' + (cx - w * 0.35) + ',' + y + ' ' + (cx - w * 0.45) + ',' + (y - h * 0.3) + ' ' + cx + ',' + (y - h * 0.65) + ' Z', fill:dalam }, g);
}

/* ---------- Distilasi ---------- */
function labDSet(k, v){ const D = labS.d; D[k] = v; D.run = false; D.t = 0; D.started = false; labRender(); }
function labDJalan(){ const D = labS.d; if (D.run) return; D.t = 0; D.run = true; D.started = true; labRenderPanel(); sfx('click'); }
function dSelesai(){ const D = labS.d; D.res[D.crude + '|' + D.T] = distilasi(D.crude, D.T); }
function dDraw(){
  const D = labS.d, g = $L('dDraw'); g.innerHTML = '';
  const f = D.started ? labKlem(D.t / T_D, 0, 1) : 0, Tc = 25 + (D.T - 25) * labEase(f), out = distilasi(D.crude, Tc), pot = MINYAK[D.crude].y;
  teks(g, 190, 100, 'Minyak mentah ' + MINYAK[D.crude].nm.toLowerCase() + ' · ' + Math.round(Tc) + ' °C', { s:14, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  const tx = 40, ty = 112, tw = 96, th = 272;
  svEl('rect', { x:tx, y:ty, width:tw, height:th, rx:12, fill:'rgba(255,255,255,.1)', stroke:'#B7C9E8', 'stroke-width':3.5 }, g);
  svEl('rect', { x:tx + 4, y:ty + 4, width:tw - 8, height:th - 8, rx:9, fill:'url(#gradMenara)' }, g);
  FR.forEach((fr, i) => {
    const y = ty + 28 + i * 46, ak = Tc >= fr.lo + 1;
    svEl('line', { x1:tx + 4, y1:y, x2:tx + tw - 4, y2:y, stroke:'rgba(255,255,255,.4)', 'stroke-width':2, 'stroke-dasharray':'6 4' }, g);
    svEl('line', { x1:tx + tw, y1:y, x2:186, y2:y, stroke:fr.col, 'stroke-width':ak ? 5 : 2, opacity:ak ? 1 : 0.35 }, g);
    svEl('rect', { x:186, y:y - 19, width:162, height:38, rx:9, fill:'rgba(255,255,255,.07)', stroke:fr.col, 'stroke-width':ak ? 2.5 : 1.2 }, g);
    teks(g, 194, y - 4, fr.nm, { s:11.5, c:'#fff' }); teks(g, 194, y + 11, fr.c + ' · ' + fr.bp, { s:9, c:'#AEC0E0', w:700 });
    const frac = pot[i] > 0 ? out[i] / pot[i] : 0;
    svEl('rect', { x:290, y:y + 3, width:52, height:8, rx:4, fill:'rgba(255,255,255,.12)' }, g); svEl('rect', { x:290, y:y + 3, width:52 * (i === 5 ? out[5] / 100 : frac), height:8, rx:4, fill:fr.col }, g);
    teks(g, 344, y - 5, fm(out[i], 1) + ' L', { s:10.5, c:fr.col, a:'end' });
    if (ak && i < 5 && f > 0 && f < 1) for (let k = 0; k < 3; k++) svEl('circle', { cx:tx + 14 + k * 28, cy:ty + th - 14 - ((labS.tick * 1.8 + k * 31) % (th - 14 - (y - ty))) , r:3.4, fill:fr.col, opacity:.85 }, g);
    teks(g, tx + tw / 2, y - 6, (i === 5 ? '> 450' : fr.hi) + ' °C', { s:8.5, c:'#fff', a:'middle', w:700 });
  });
  svEl('rect', { x:30, y:388, width:116, height:24, rx:8, fill:'#34425F', stroke:'#1D2740', 'stroke-width':2.5 }, g);
  teks(g, 88, 405, 'tungku ' + Math.round(Tc) + ' °C', { s:10.5, a:'middle' });
  if (D.started) [-36, 0, 36].forEach((dx, k) => api(g, 88 + dx, 388, 8, 12 + (k === 1 ? 6 : 0) + Math.sin(labS.tick * 0.3 + k) * 3, '#FF8A3A', '#FFD34A'));
  const r = $L('dRows'); r.innerHTML = '';
  teks(r, 392, 98, 'Fraksi', { s:9.5, c:'#AEC0E0', w:700 }); teks(r, 482, 98, 'Rantai C', { s:9.5, c:'#AEC0E0', w:700 }); teks(r, 548, 98, 'Titik didih', { s:9.5, c:'#AEC0E0', w:700 }); teks(r, 696, 98, 'Volume', { s:9.5, c:'#AEC0E0', a:'end', w:700 });
  FR.forEach((fr, i) => {
    const y = 120 + i * 25;
    svEl('circle', { cx:384, cy:y - 4, r:3.5, fill:fr.col }, r);
    teks(r, 392, y, fr.nm, { s:11.5, c:'#fff' }); teks(r, 482, y, fr.c, { s:10, c:'#AEC0E0', w:700 }); teks(r, 548, y, fr.bp, { s:10, c:'#AEC0E0', w:700 });
    teks(r, 696, y, fm(out[i], 1) + ' L', { s:12, c:fr.col, a:'end' });
  });
  const tot = out.slice(0, 5).reduce((a, b) => a + b, 0);
  svEl('line', { x1:392, y1:268, x2:696, y2:268, stroke:'rgba(255,255,255,.14)' }, r);
  baris(r, 288, 'Sudah tersuling', fm(tot, 1) + ' L (' + fm(tot, 0) + '%)', '#4ADE80');
  baris(r, 310, 'Tertinggal di dasar (residu)', fm(out[5], 1) + ' L', '#B08A6E');
  baris(r, 332, 'Hasil bensin dari 100 L', fm(out[1], 1) + ' L', '#4ADE80');
  teks(r, 544, 360, labS.mikro ? 'Rantai C makin panjang: gaya London makin kuat, titik didih makin tinggi' : 'Makin tinggi suhu tungku, makin banyak fraksi yang menguap', { s:9.5, c:'#8FA3C7', a:'middle', w:700, maxW:320 });
  teks(r, 544, 388, 'Total 100 L = tersuling + residu', { s:9.5, c:'#FFE29A', a:'middle', w:700 });
  $L('lPillT').textContent = MINYAK[D.crude].nm + ' · ' + D.T + ' °C';
  $L('lInfo1').textContent = D.started && f >= 1 ? 'Bensin ' + fm(out[1], 1) + ' L · residu ' + fm(out[5], 1) + ' L' : 'Pilih minyak mentah dan suhu tungku';
  $L('lInfo2').textContent = 'Fraksi dipisahkan berdasarkan titik didih';
  const st = $L('lab-status'); st.textContent = D.run ? 'Menyuling...' : (D.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (D.run || D.started ? 'on' : 'off');
}

/* ---------- Bilangan oktan ---------- */
function ronSkrg(){ const O = labS.o; return O.fuel === 'campuran' ? O.iso : BBM[O.fuel].ron; }
function oHit(){
  const O = labS.o, ron = ronSkrg(), req = 60 + 3 * O.CR, def = req - ron;
  const lv = def <= 0 ? 'aman' : (def <= 4 ? 'ringan' : (def <= 8 ? 'sedang' : 'berat'));
  return { ron:ron, req:req, def:def, lv:lv, tenaga:Math.max(60, 100 - Math.max(0, def) * 2) };
}
function labOSet(k, v){
  const O = labS.o; O[k] = v;
  const key = O.fuel; if (!O.seen.includes(key)) O.seen.push(key);
  const H = oHit();
  if (!labS.misi[2] && O.CR >= 11 && H.lv === 'aman') { labS.misi[2] = true; labRender(); labSkor(20, '🎉 Misi 3 selesai! Mesin berkompresi tinggi berjalan tanpa ketukan.'); return; }
  labRender();
}
function oDraw(){
  const O = labS.o, H = oHit(), g = $L('oDraw'); g.innerHTML = '';
  teks(g, 190, 100, BBM[O.fuel].nm + (O.fuel === 'campuran' ? ' (' + O.iso + '% isooktana)' : ''), { s:14, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  svEl('rect', { x:50, y:122, width:130, height:150, rx:8, fill:'rgba(255,255,255,.08)', stroke:'#B7C9E8', 'stroke-width':3.5 }, g);
  svEl('rect', { x:60, y:196 + Math.sin(labS.tick * 0.25) * 6, width:110, height:60, rx:6, fill:'#8B95A8', stroke:'#5C6B85', 'stroke-width':2.5 }, g);
  svEl('rect', { x:108, y:104, width:14, height:26, rx:3, fill:'#C9D3E6', stroke:'#6B7C99', 'stroke-width':2 }, g); teks(g, 115, 98, 'busi', { s:8.5, c:'#AEC0E0', a:'middle', w:700 });
  const rr = 22 + (labS.tick % 40) * 0.7;
  if (H.lv === 'aman') { svEl('circle', { cx:115, cy:134, r:rr, fill:'none', stroke:'#FFB27A', 'stroke-width':3, opacity:1 - rr / 52 }, g); svEl('circle', { cx:115, cy:134, r:12, fill:'#FFD34A' }, g); }
  else {
    const n = H.lv === 'ringan' ? 2 : (H.lv === 'sedang' ? 4 : 7);
    svEl('circle', { cx:115, cy:134, r:rr * 0.7, fill:'none', stroke:'#FFB27A', 'stroke-width':3, opacity:.6 }, g);
    for (let k = 0; k < n; k++) { const x = 70 + ((labS.tick * 7 + k * 53) % 100), y = 150 + ((labS.tick * 5 + k * 37) % 90); svEl('circle', { cx:x, cy:y, r:6 + (labS.tick + k) % 5, fill:'#FF4A2A', stroke:'#FFE29A', 'stroke-width':2 }, g); }
    teks(g, 115 + Math.sin(labS.tick) * 3, 298, 'KETUK!', { s:14, c:'#FF7A6A', a:'middle' });
  }
  // kurva tekanan
  svEl('rect', { x:204, y:122, width:146, height:150, rx:8, fill:'rgba(255,255,255,.05)', stroke:'rgba(255,255,255,.2)' }, g);
  teks(g, 277, 140, 'tekanan silinder', { s:9.5, c:'#AEC0E0', a:'middle', w:700 });
  const pts = []; for (let k = 0; k <= 40; k++) { const x = 212 + k * 3.3, base = 250 - 80 * Math.exp(-Math.pow((k - 20) / 8, 2)); const noise = H.lv === 'aman' ? 0 : ((k * 37 % 11) - 5) * (H.lv === 'ringan' ? 1.2 : (H.lv === 'sedang' ? 2.6 : 4.4)) * (k > 17 && k < 30 ? 1 : 0.1); pts.push((k ? 'L' : 'M') + x.toFixed(1) + ',' + (base + noise).toFixed(1)); }
  svEl('path', { d:pts.join(' '), fill:'none', stroke:H.lv === 'aman' ? '#4ADE80' : '#FF7A6A', 'stroke-width':3.5, 'stroke-linejoin':'round' }, g);
  // komposisi
  teks(g, 190, 322, 'Setara campuran:', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  svEl('rect', { x:50, y:332, width:280, height:22, rx:11, fill:'#FF7A6A' }, g); svEl('rect', { x:50, y:332, width:280 * H.ron / 100, height:22, rx:11, fill:'#4ADE80' }, g);
  teks(g, 190, 348, H.ron + '% isooktana + ' + (100 - H.ron) + '% n-heptana', { s:11, c:'#0E2240', a:'middle' });
  teks(g, 190, 378, 'isooktana (bercabang)  vs  n-heptana (lurus)', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
  const r = $L('oRows'); r.innerHTML = '';
  ['nheptana', 'premium', 'pertalite', 'pertamax', 'turbo', 'isooktana'].forEach((id, i) => {
    const y = 120 + i * 24, B = BBM[id], sel = O.fuel === id, ok = B.ron >= H.req;
    if (sel) svEl('rect', { x:380, y:y - 14, width:328, height:19, rx:6, fill:'rgba(255,226,154,.16)' }, r);
    teks(r, 392, y, B.nm, { s:11.5, c:sel ? '#FFE29A' : '#fff' }); teks(r, 560, y, 'RON ' + B.ron, { s:11, c:'#AEC0E0', a:'middle', w:700 });
    teks(r, 696, y, ok ? 'tanpa ketukan' : 'mengetuk', { s:10.5, c:ok ? '#4ADE80' : '#FF9A8A', a:'end' });
  });
  svEl('line', { x1:392, y1:262, x2:696, y2:262, stroke:'rgba(255,255,255,.14)' }, r);
  baris(r, 282, 'Bilangan oktan bahan bakar', 'RON ' + H.ron, '#4ADE80');
  baris(r, 304, 'Kebutuhan mesin (CR ' + O.CR + ':1)', 'RON ' + H.req, '#FFB27A');
  baris(r, 326, 'Selisih', (H.def <= 0 ? '+' : '−') + Math.abs(H.def) + ' · ' + (H.lv === 'aman' ? 'aman' : 'ketukan ' + H.lv), H.lv === 'aman' ? '#4ADE80' : '#FF9A8A');
  baris(r, 348, 'Tenaga relatif', fm(H.tenaga, 0) + '%', H.lv === 'aman' ? '#4ADE80' : '#FFD27A');
  teks(r, 544, 376, labS.mikro ? 'RON diperlukan = 60 + 3 × rasio kompresi (model)' : 'Makin tinggi kompresi, makin tinggi oktan yang diperlukan', { s:9.5, c:'#8FA3C7', a:'middle', w:700, maxW:320 });
  teks(r, 544, 396, 'Dicoba: ' + O.seen.length + ' bahan bakar', { s:9.5, c:'#FFE29A', a:'middle', w:700 });
  $L('lPillT').textContent = BBM[O.fuel].nm + ' · CR ' + O.CR + ':1';
  $L('lInfo1').textContent = H.lv === 'aman' ? 'Pembakaran halus, tanpa ketukan' : 'Ketukan ' + H.lv + ': oktan kurang ' + H.def + ' satuan';
  $L('lInfo2').textContent = 'Oktan rendah pada kompresi tinggi menimbulkan ketukan';
  const st = $L('lab-status'); st.textContent = H.lv === 'aman' ? 'Aman' : 'Ketukan ' + H.lv; st.className = 'lab-status ' + (H.lv === 'aman' ? 'on' : 'off');
}

/* ---------- Pembakaran ---------- */
function labPSet(k, v){
  const P = labS.p; P[k] = v;
  const key = P.fuel + '|' + P.f; if (!P.seen.includes(key)) P.seen.push(key);
  labRender();
}
function persamaan(H){
  const B = H.B, bag = [];
  if (H.a > 1e-9) bag.push(fm(H.a, 2) + ' CO₂'); if (H.b > 1e-9) bag.push(fm(H.b, 2) + ' CO'); if (H.c > 1e-9) bag.push(fm(H.c, 2) + ' C'); bag.push(fm(H.air, 1) + ' H₂O');
  return '1 ' + B.f + ' + ' + fm(H.O2pakai, 2) + ' O₂ → ' + bag.join(' + ');
}
function pDraw(){
  const P = labS.p, H = bakar(P.fuel, P.f), B = H.B, g = $L('pDraw'); g.innerHTML = '';
  teks(g, 190, 100, B.nm + ' (' + B.f + ') · O₂ ' + Math.round(P.f * 100) + '%', { s:14, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  svEl('rect', { x:140, y:330, width:100, height:22, rx:8, fill:'#34425F', stroke:'#1D2740', 'stroke-width':2.5 }, g); svEl('rect', { x:178, y:300, width:24, height:34, rx:5, fill:'#8B95A8' }, g);
  const sw = Math.sin(labS.tick * 0.3);
  if (H.jenis === 'sempurna') api(g, 190, 300, 26, 84 + sw * 3, '#4F8CFF', '#B7D4FF');
  else if (H.jenis === 'sebagian') api(g, 190, 300, 32, 104 + sw * 5, '#FFB02E', '#FFE29A');
  else { api(g, 190, 300, 36, 122 + sw * 6, '#FF8A1E', '#FFD27A'); for (let k = 0; k < 10; k++) svEl('circle', { cx:150 + ((labS.tick * 2 + k * 31) % 90) * 0.9, cy:190 - ((labS.tick * 1.6 + k * 17) % 90), r:3 + (k % 3), fill:'#2B2B2B', opacity:.85 }, g); }
  if (H.b > 0.02) for (let k = 0; k < 4; k++) teks(g, 120 + k * 36 + Math.sin(labS.tick * 0.1 + k) * 4, 176 - ((labS.tick + k * 20) % 60), 'CO', { s:11, c:'#FF9A8A', a:'middle' });
  teks(g, 190, 376, H.jenis === 'sempurna' ? 'api biru · pembakaran sempurna' : (H.jenis === 'sebagian' ? 'api kuning · CO terbentuk' : 'api kuning-oranye · jelaga dan CO'), { s:12, c:H.jenis === 'sempurna' ? '#8EC1FF' : '#FFB27A', a:'middle' });
  teks(g, 190, 396, 'O₂ tersedia ' + fm(H.O2, 2) + ' mol · diperlukan ' + fm(H.stoich, 2) + ' mol', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  const r = $L('pRows'); r.innerHTML = '';
  teks(r, 544, 100, persamaan(H), { s:11.5, c:'#fff', a:'middle', f:'Fraunces,Georgia,serif', maxW:330 });
  const prod = [['CO₂', H.a, '#8EC1FF'], ['CO', H.b, '#FF9A8A'], ['C (jelaga)', H.c, '#9AA4B5'], ['H₂O', H.air, '#4FA3E0'], ['O₂ sisa', H.sisaO2, '#4ADE80']];
  const mx = Math.max(H.x || 1, H.B.x, H.air, 1);
  prod.forEach(([nm, v, col], i) => {
    const y = 126 + i * 26;
    teks(r, 392, y, nm, { s:11.5, c:'#fff' });
    svEl('rect', { x:480, y:y - 11, width:150, height:12, rx:6, fill:'rgba(255,255,255,.1)' }, r); svEl('rect', { x:480, y:y - 11, width:Math.max(0, 150 * v / mx), height:12, rx:6, fill:col }, r);
    teks(r, 696, y, fm(v, 2) + ' mol', { s:11.5, c:col, a:'end' });
  });
  svEl('line', { x1:392, y1:258, x2:696, y2:258, stroke:'rgba(255,255,255,.14)' }, r);
  baris(r, 278, 'Energi dilepas (ΔH)', fm(Math.abs(H.dH), 1) + ' kJ', '#FFD27A');
  baris(r, 300, 'Dibanding pembakaran sempurna', fm(H.rasio * 100, 0) + '%', H.rasio > 0.995 ? '#4ADE80' : '#FF9A8A');
  baris(r, 322, 'Gas CO terbentuk', fm(H.b, 2) + ' mol', H.b > 0.02 ? '#FF9A8A' : '#4ADE80');
  baris(r, 344, 'Jelaga terbentuk', fm(H.c, 2) + ' mol', H.c > 0.02 ? '#FF9A8A' : '#4ADE80');
  teks(r, 544, 372, labS.mikro ? 'ΔH = Σ ΔHf(produk) − ΔHf(' + B.f + '); CO₂ −393,5 · CO −110,5 · H₂O −285,8 kJ/mol' : (H.jenis === 'sempurna' ? 'Oksigen cukup: hanya CO₂ dan H₂O' : 'Oksigen kurang: CO beracun dan jelaga'), { s:9.5, c:'#8FA3C7', a:'middle', w:700, maxW:330 });
  teks(r, 544, 394, 'ΔH pembakaran sempurna ' + fm(Math.abs(H.dHL), 1) + ' kJ/mol', { s:9.5, c:'#FFE29A', a:'middle', w:700 });
  $L('lPillT').textContent = B.f + ' · O₂ ' + Math.round(P.f * 100) + '%';
  $L('lInfo1').textContent = H.jenis === 'sempurna' ? 'Pembakaran sempurna: CO₂ dan H₂O' : 'Pembakaran tidak sempurna: CO ' + fm(H.b, 2) + ' mol, jelaga ' + fm(H.c, 2) + ' mol';
  $L('lInfo2').textContent = 'Energi tinggal ' + fm(H.rasio * 100, 0) + '% dari pembakaran sempurna';
  const st = $L('lab-status'); st.textContent = H.jenis === 'sempurna' ? 'Sempurna' : 'Tidak sempurna'; st.className = 'lab-status ' + (H.jenis === 'sempurna' ? 'on' : 'off');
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
  if (labS.mikro) labToast('🔬 Rumus dan penjelasan rinci ditampilkan.');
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
function labGantiMode(id){ labS.mode = id; if (id === 'o') { const O = labS.o; if (!O.seen.includes(O.fuel)) O.seen.push(O.fuel); } if (id === 'p') { const P = labS.p, key = P.fuel + '|' + P.f; if (!P.seen.includes(key)) P.seen.push(key); } labRender(); }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  const rb = $L('run-btn');
  if (labS.mode === 'd') {
    const D = labS.d;
    rb.style.display = ''; rb.disabled = D.run; rb.textContent = D.run ? '⏳ Menyuling...' : '▶ Panaskan minyak mentah';
    const g1 = labSec('🛢️ Minyak mentah', '', 'rx-grid cols3');
    MINYAK_IDS.forEach(id => labChip(g1, MINYAK[id].nm, '', D.crude === id, () => labDSet('crude', id)));
    const g2 = labSec('🔥 Suhu tungku', '°C', 'rx-grid cols5');
    T_SET.forEach(T => labChip(g2, String(T), '', D.T === T, () => labDSet('T', T)));
  } else if (labS.mode === 'o') {
    rb.style.display = 'none'; const O = labS.o;
    const g1 = labSec('⛽ Bahan bakar', '', 'rx-grid cols4');
    BBM_IDS.forEach(id => labChip(g1, BBM[id].nm.replace('Pertamax Turbo', 'Turbo').replace('Campuran sendiri', 'Campuran'), '', O.fuel === id, () => labOSet('fuel', id)));
    if (O.fuel === 'campuran') { const g2 = labSec('🧪 Isooktana dalam campuran', '%', 'rx-grid cols6'); ISO_PIL.forEach(v => labChip(g2, String(v), '', O.iso === v, () => labOSet('iso', v))); }
    const g3 = labSec('⚙️ Rasio kompresi mesin', ':1', 'rx-grid cols5');
    CR_PIL.forEach(v => labChip(g3, String(v), '', O.CR === v, () => labOSet('CR', v)));
  } else {
    rb.style.display = 'none'; const P = labS.p;
    const g1 = labSec('🔥 Bahan bakar', '', 'rx-grid cols3');
    BAKAR_IDS.forEach(id => labChip(g1, BAKAR[id].f, BAKAR[id].nm.split(' ')[0], P.fuel === id, () => labPSet('fuel', id)));
    const g2 = labSec('💨 Pasokan oksigen', '% dari kebutuhan', 'rx-grid cols5');
    O2_PIL.forEach(v => labChip(g2, v + '%', '', Math.round(P.f * 100) === v, () => labPSet('f', v / 100)));
  }
}
function labRender(){
  const m = labS.mode;
  $L('scD').style.display = m === 'd' ? '' : 'none';
  $L('scO').style.display = m === 'o' ? '' : 'none';
  $L('scP').style.display = m === 'p' ? '' : 'none';
  labRenderPanel();
  labDrawMode();
  labIsiData(); labRenderMisi();
}
function labDrawMode(){ const m = labS.mode; if (m === 'd') dDraw(); else if (m === 'o') oDraw(); else pDraw(); }
function labJalankan(){ if (labS.mode === 'd') labDJalan(); }

setInterval(() => {
  if (!labAktif()) return;
  labS.tick++;
  const D = labS.d;
  if (D.run) { D.t += 0.04; if (D.t >= T_D) { D.t = T_D; D.run = false; dSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'd') dDraw(); }
  else if (labS.mode === 'd' && D.started && labS.tick % 3 === 0) dDraw();
  if (labS.mode === 'o' && labS.tick % 2 === 0) oDraw();
  if (labS.mode === 'p' && labS.tick % 2 === 0) pDraw();
}, 40);

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 'd') {
    const D = labS.d, out = distilasi(D.crude, D.started ? D.T : 25);
    it.textContent = '🛢️ Percobaan'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">Minyak mentah ' + MINYAK[D.crude].nm.toLowerCase() + '<br>Suhu tungku ' + D.T + ' °C</div>';
    const o = D.started && !D.run ? distilasi(D.crude, D.T) : out;
    hit.innerHTML = '<div class="hasil-baris">' + FR.map((f, i) => f.nm + ': ' + fm(o[i], 1) + ' L').join('<br>') + '</div>';
    a.push('Fraksi dengan titik didih rendah keluar di puncak menara.');
    a.push('Minyak berat menghasilkan lebih banyak residu, minyak ringan lebih banyak bensin.');
  } else if (labS.mode === 'o') {
    const O = labS.o, H = oHit();
    it.textContent = '⛽ Bahan bakar'; ht.textContent = '🧮 Ketukan';
    info.innerHTML = '<div class="hasil-baris">' + BBM[O.fuel].nm + ' (RON ' + H.ron + ')<br>Rasio kompresi ' + O.CR + ':1</div>';
    hit.innerHTML = '<div class="hasil-baris">Kebutuhan RON ' + H.req + '<br>' + (H.lv === 'aman' ? 'Tanpa ketukan' : 'Ketukan ' + H.lv) + '</div>';
    a.push('Bilangan oktan = persentase isooktana dalam campuran dengan n-heptana.');
    a.push('Mesin berkompresi tinggi memerlukan bensin beroktan tinggi.');
  } else {
    const P = labS.p, H = bakar(P.fuel, P.f);
    it.textContent = '🔥 Pembakaran'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">' + H.B.nm + ' (' + H.B.f + ')<br>O₂ ' + Math.round(P.f * 100) + '% dari kebutuhan</div>';
    hit.innerHTML = '<div class="hasil-baris">' + persamaan(H) + '<br>ΔH = ' + fm(H.dH, 1) + ' kJ</div>';
    a.push('Oksigen cukup menghasilkan CO₂ dan H₂O dengan energi terbesar.');
    a.push('Oksigen kurang menghasilkan CO beracun dan jelaga, dengan energi lebih kecil.');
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
  const D = labS.d, O = labS.o, P = labS.p;
  // M1
  if (!labS.m1opt) labS.m1opt = labAcak([
    { t:'Tiap fraksi memiliki titik didih berbeda sehingga menguap dan mengembun pada suhu yang berbeda', b:true },
    { t:'Tiap fraksi memiliki warna yang berbeda', b:false }, { t:'Tiap fraksi memiliki massa jenis yang sama', b:false }, { t:'Tiap fraksi larut dalam air pada suhu berbeda', b:false }]);
  const ok1 = Object.keys(D.res).some(k => +k.split('|')[1] >= 450);
  labKuis('m1-quiz', labS.misi[0], 'Distilasi bertingkat memanfaatkan perbedaan titik didih.', ok1, 'Panaskan minyak mentah hingga 450 °C atau lebih.', 'Mengapa fraksi-fraksi minyak bumi dapat dipisahkan dengan distilasi bertingkat?', labS.m1opt, 'labJawabM1', 'm1', 'm1');
  // M2
  const ok2 = D.res['ringan|500'] && D.res['berat|500'];
  if (!labS.m2opt) labS.m2opt = labAcak([
    { t:'Minyak berat menghasilkan lebih banyak residu (aspal) dan lebih sedikit bensin', b:true },
    { t:'Minyak berat menghasilkan lebih banyak bensin', b:false }, { t:'Kedua minyak menghasilkan fraksi yang sama banyak', b:false }, { t:'Minyak berat tidak menghasilkan residu', b:false }]);
  labKuis('m2-quiz', labS.misi[1], 'Komposisi minyak mentah menentukan hasil fraksinya.', !!ok2, 'Suling minyak ringan dan minyak berat hingga 500 °C.', ok2 ? 'Minyak ringan menghasilkan bensin ' + fm(D.res['ringan|500'][1], 0) + ' L dan residu ' + fm(D.res['ringan|500'][5], 0) + ' L; minyak berat menghasilkan bensin ' + fm(D.res['berat|500'][1], 0) + ' L dan residu ' + fm(D.res['berat|500'][5], 0) + ' L. Simpulan yang tepat adalah ...' : '', labS.m2opt, 'labJawabM2', 'm2', 'm2');
  // M4
  if (!labS.m4opt) labS.m4opt = labAcak([
    { t:'Bensin beroktan 92 setara campuran 92% isooktana dan 8% n-heptana dalam menahan ketukan', b:true },
    { t:'Bensin beroktan 92 mengandung 92% oktana murni', b:false }, { t:'Bensin beroktan 92 membakar 92 kali lebih cepat', b:false }, { t:'Bensin beroktan 92 hanya mengandung n-heptana', b:false }]);
  labKuis('m4-quiz', labS.misi[3], 'Bilangan oktan = persentase isooktana pada campuran standar.', O.seen.includes('nheptana') && O.seen.includes('isooktana'), 'Pilih n-heptana dan isooktana pada Bilangan Oktan.', 'n-Heptana berbilangan oktan 0 dan isooktana 100. Arti bensin beroktan 92 adalah ...', labS.m4opt, 'labJawabM4', 'm4', 'm4');
  // M5
  if (!labS.m5opt) labS.m5opt = labAcak([
    { t:'Menghasilkan CO yang beracun dan jelaga, serta melepaskan energi lebih sedikit', b:true },
    { t:'Menghasilkan lebih banyak CO₂ dan energi lebih besar', b:false }, { t:'Tidak menghasilkan zat berbahaya', b:false }, { t:'Mengubah bahan bakar menjadi oksigen', b:false }]);
  const ok5 = P.seen.some(k => { const [fu, ff] = k.split('|'); return +ff >= 1 && P.seen.some(k2 => k2.split('|')[0] === fu && +k2.split('|')[1] < 1); });
  labKuis('m5-quiz', labS.misi[4], 'CO beracun dan jelaga adalah ciri pembakaran tidak sempurna.', ok5, 'Bakar satu bahan bakar dengan O₂ 100% atau lebih, lalu dengan O₂ di bawah 100%.', 'Mengapa pembakaran tidak sempurna berbahaya dan merugikan?', labS.m5opt, 'labJawabM5', 'm5', 'm5');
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
function labJawabM1(i){ labJawab('m1-quiz', labS.m1opt, i, 'm1-fb', 'Tepat! Perbedaan titik didih adalah dasar pemisahan.', 'Belum tepat. Pikirkan sifat fisik yang berbeda antarfraksi.', 0, '🎉 Misi 1 selesai! Kamu memahami distilasi bertingkat.'); }
function labJawabM2(i){ labJawab('m2-quiz', labS.m2opt, i, 'm2-fb', 'Benar! Minyak berat kaya fraksi bertitik didih tinggi.', 'Belum tepat. Bandingkan angka bensin dan residu kedua minyak.', 1, '🎉 Misi 2 selesai! Kamu membandingkan dua jenis minyak mentah.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Tepat! Oktan = persentase isooktana.', 'Belum tepat. Ingat: isooktana = 100 dan n-heptana = 0.', 3, '🎉 Misi 4 selesai! Kamu memahami bilangan oktan.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Benar! CO mengikat hemoglobin dan jelaga mencemari udara.', 'Belum tepat. Bandingkan hasil pembakaran dengan oksigen cukup dan kurang.', 4, '🎉 Misi 5 selesai! Kamu membedakan jenis pembakaran.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 'd') { const D = labS.d, o = distilasi(D.crude, D.started && !D.run ? D.T : 25); isi = '<b>Distilasi</b> · minyak ' + MINYAK[D.crude].nm.toLowerCase() + ' ' + D.T + ' °C<br>bensin ' + fm(o[1], 1) + ' L, residu ' + fm(o[5], 1) + ' L'; }
  else if (labS.mode === 'o') { const O = labS.o, H = oHit(); isi = '<b>Oktan</b> · ' + BBM[O.fuel].nm + ' (RON ' + H.ron + ') pada CR ' + O.CR + ':1<br>' + (H.lv === 'aman' ? 'tanpa ketukan' : 'ketukan ' + H.lv); }
  else { const P = labS.p, H = bakar(P.fuel, P.f); isi = '<b>Pembakaran</b> · ' + H.B.f + ' O₂ ' + Math.round(P.f * 100) + '%<br>' + persamaan(H) + '; ΔH ' + fm(H.dH, 1) + ' kJ'; }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 'd';
  labS.d = { crude:'sedang', T:500, run:false, t:0, started:false, res:{} };
  labS.o = { fuel:'pertamax', iso:80, CR:10, seen:[], bebas:false };
  labS.p = { fuel:'ch4', f:1.0, seen:[] };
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
  else if (s >= 60) kal = 'Bagus! Terus berlatih memahami minyak bumi dan pembakaran.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
