/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL MAKROMOLEKUL                 #
   #  Tiga eksperimen: uji bahan makanan (Biuret, Fehling,      #
   #  Lugol, hidrolisis asam), perakit polimer (adisi dan       #
   #  kondensasi), dan kerja enzim amilase terhadap suhu.       #
   ############################################################## */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);

/* ---------- Data ---------- */
const SAMP = {
  nasi:   { nm:'Nasi',          ico:'🍚', col:'#F3EBD3', biuret:false, fehling:false, lugol:true,  hidro:true,  label:'Amilum (karbohidrat polisakarida)' },
  kentang:{ nm:'Kentang',       ico:'🥔', col:'#EFE2B8', biuret:false, fehling:false, lugol:true,  hidro:true,  label:'Amilum (karbohidrat polisakarida)' },
  madu:   { nm:'Madu',          ico:'🍯', col:'#E3A92C', biuret:false, fehling:true,  lugol:false, hidro:false, label:'Gula pereduksi (glukosa dan fruktosa)' },
  gula:   { nm:'Gula pasir',    ico:'🧂', col:'#F7F7F2', biuret:false, fehling:false, lugol:false, hidro:true,  label:'Sukrosa (gula non-pereduksi)' },
  susu:   { nm:'Susu',          ico:'🥛', col:'#F6F3EA', biuret:true,  fehling:true,  lugol:false, hidro:false, label:'Protein dan laktosa' },
  telur:  { nm:'Putih telur',   ico:'🥚', col:'#F2EFD8', biuret:true,  fehling:false, lugol:false, hidro:false, label:'Protein' },
  tahu:   { nm:'Tahu',          ico:'⬜', col:'#F1ECD3', biuret:true,  fehling:false, lugol:false, hidro:false, label:'Protein' },
  minyak: { nm:'Minyak goreng', ico:'🫒', col:'#EBD06A', biuret:false, fehling:false, lugol:false, hidro:false, label:'Lemak (ketiga uji negatif)' }
};
const SAMP_IDS = ['nasi','kentang','madu','gula','susu','telur','tahu','minyak'];
const MISTERI = ['nasi','telur','madu','minyak'];
const MIS_LABEL = { nasi:'Amilum', telur:'Protein', madu:'Gula pereduksi', minyak:'Lemak (tidak ada uji positif)' };
const TES = {
  biuret:   { nm:'Biuret',         pereaksi:'NaOH + CuSO₄', awal:'#4FA3E0', pos:'#8E5FD0', neg:'#4FA3E0', T:3.2, arti:'ungu = protein (ikatan peptida)' },
  fehling:  { nm:'Fehling',        pereaksi:'Fehling A + B', awal:'#2F6FD0', pos:'#B73F2D', neg:'#2F6FD0', T:5.0, arti:'merah bata = gula pereduksi' },
  fehling_h:{ nm:'Fehling + HCl',  pereaksi:'HCl panas, netralkan, Fehling', awal:'#2F6FD0', pos:'#B73F2D', neg:'#2F6FD0', T:6.5, arti:'merah bata setelah hidrolisis' },
  lugol:    { nm:'Lugol',          pereaksi:'I₂ / KI', awal:'#D49A3A', pos:'#1C2152', neg:'#D49A3A', T:3.2, arti:'biru-hitam = amilum' }
};
const POL = {
  amilum:   { nm:'Amilum',      mon:'Glukosa',   Mm:180,  jenis:'kondensasi', ikat:'glikosida α-1,4', rumus:'(C₆H₁₀O₅)ₙ', contoh:'nasi, kentang, jagung', bentuk:'hex',  ico:'G',   w:'#FFE29A' },
  selulosa: { nm:'Selulosa',    mon:'Glukosa',   Mm:180,  jenis:'kondensasi', ikat:'glikosida β-1,4', rumus:'(C₆H₁₀O₅)ₙ', contoh:'kayu, kapas, kertas', bentuk:'hex',  ico:'G',   w:'#E4EAF5' },
  protein:  { nm:'Protein (poliglisina)', mon:'Glisina', Mm:75, jenis:'kondensasi', ikat:'peptida –CO–NH–', rumus:'[–NH–CH₂–CO–]ₙ', contoh:'telur, daging, sutra', bentuk:'rect', ico:'Gly', w:'#BFE3FF' },
  polietena:{ nm:'Polietena',   mon:'Etena',     Mm:28,   jenis:'adisi',      ikat:'C–C',            rumus:'[–CH₂–CH₂–]ₙ', contoh:'kantong plastik, botol', bentuk:'circ', ico:'E',   w:'#CDE7B5' },
  pvc:      { nm:'PVC',         mon:'Kloroetena',Mm:62.5, jenis:'adisi',      ikat:'C–C',            rumus:'[–CH₂–CHCl–]ₙ', contoh:'pipa, kabel', bentuk:'circ', ico:'VC',  w:'#FFD0B0' },
  polistirena:{ nm:'Polistirena',mon:'Stirena',  Mm:104,  jenis:'adisi',      ikat:'C–C',            rumus:'[–CH₂–CH(C₆H₅)–]ₙ', contoh:'styrofoam', bentuk:'circ', ico:'St',  w:'#E4C9F5' }
};
const POL_IDS = ['amilum','selulosa','protein','polietena','pvc','polistirena'];
const AKT = T => Math.exp(-Math.pow((T - 37) / 18, 2));
const T_ENZ = [4, 25, 37, 50, 60, 100];
const LAB_MODE = [ { id:'u', nama:'Uji Makanan' }, { id:'p', nama:'Polimer' }, { id:'e', nama:'Enzim' } ];
const T_E = 4.0;

const labS = {
  mode:'u',
  u:{ samp:'nasi', hidro:false, run:false, t:0, test:null, key:null, res:{}, mis:null },
  p:{ pol:'amilum', n:3, hist:null },
  e:{ T:37, run:false, t:0, started:false, tested:[] },
  mikro:false, catatNo:0, tick:0,
  misi:[false,false,false,false,false], skor:0, m1opt:null, m2opt:null, m3opt:null, m4opt:null, m4key:'', m5opt:null
};
labS.u.mis = MISTERI[Math.floor(Math.random() * MISTERI.length)];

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
function hx(c){ return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function mix(c1, c2, t){ t = labKlem(t, 0, 1); const a = hx(c1), b = hx(c2); return '#' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0')).join(''); }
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
let tubeN = 0;
function tabung(g, cx, y0, h, w, warna, level, precip, fcp){
  tubeN++; const id = 'tbm' + tubeN, r = w / 2;
  const d = 'M' + (cx - r) + ',' + y0 + ' V' + (y0 + h - r) + ' A' + r + ',' + r + ' 0 0 0 ' + (cx + r) + ',' + (y0 + h - r) + ' V' + y0;
  const cp = svEl('clipPath', { id:id }, g); svEl('path', { d:d + ' Z' }, cp);
  const gg = svEl('g', { 'clip-path':'url(#' + id + ')' }, g);
  svEl('rect', { x:cx - r, y:y0 + h * (1 - level), width:w, height:h, fill:warna }, gg);
  if (precip > 0) for (let k = 0; k < Math.round(18 * precip); k++) { const a = (k * 97) % 100 / 100, b = (k * 53) % 100 / 100; svEl('circle', { cx:cx - r + 6 + a * (w - 12), cy:y0 + h - 8 - b * 20, r:3 + (k % 3), fill:fcp || '#D9593F' }, gg); }
  svEl('path', { d:d, fill:'none', stroke:'#B7C9E8', 'stroke-width':4, 'stroke-linecap':'round' }, g);
  svEl('line', { x1:cx - r - 5, y1:y0, x2:cx + r + 5, y2:y0, stroke:'#B7C9E8', 'stroke-width':4, 'stroke-linecap':'round' }, g);
}

/* ---------- Uji makanan ---------- */
function sampEff(){ const U = labS.u; return U.samp === 'misteri' ? SAMP[U.mis] : SAMP[U.samp]; }
function hasilUji(S, key){
  if (key === 'biuret') return S.biuret;
  if (key === 'fehling') return S.fehling;
  if (key === 'fehling_h') return S.fehling || S.hidro;
  return S.lugol;
}
function labUjiSamp(id){ const U = labS.u; U.samp = id; U.run = false; U.test = null; U.t = 0; labRender(); }
function labUjiHidro(v){ labS.u.hidro = v; labRender(); }
function labUjiJalan(test){
  const U = labS.u; if (U.run) return;
  U.test = test; U.key = (test === 'fehling' && U.hidro) ? 'fehling_h' : test; U.t = 0; U.run = true; labRenderPanel(); sfx('click');
}
function ujiSelesai(){
  const U = labS.u, S = sampEff();
  (U.res[U.samp] = U.res[U.samp] || {})[U.key] = hasilUji(S, U.key);
}
function warnaTabung(S, key, f){
  const T = TES[key], pos = hasilUji(S, key), akhir = pos ? T.pos : T.neg;
  const dasar = mix('#EAF1FF', S.col, 0.45);
  if (f < 0.2) return mix(dasar, T.awal, f / 0.2 * 0.6);
  if (key === 'fehling' || key === 'fehling_h') {
    const g = labKlem((f - 0.3) / 0.6, 0, 1);
    if (!pos) return T.awal;
    return g < 0.4 ? mix(T.awal, '#3C9A5A', g / 0.4) : (g < 0.7 ? mix('#3C9A5A', '#D79A2A', (g - 0.4) / 0.3) : mix('#D79A2A', T.pos, (g - 0.7) / 0.3));
  }
  return mix(mix(dasar, T.awal, 0.6), akhir, labKlem((f - 0.25) / 0.6, 0, 1));
}
function ujiDraw(){
  const U = labS.u, S = sampEff(), g = $L('uDraw'); g.innerHTML = '';
  const t = U.test ? U.key : null, f = t ? labKlem(U.t / TES[t].T, 0, 1) : 0;
  teks(g, 190, 108, U.samp === 'misteri' ? 'Sampel ? (misteri)' : S.ico + ' ' + S.nm, { s:17, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  const cx = 190, y0 = 150, h = 190, w = 66;
  // penangas
  const panas = t && (t === 'fehling' || t === 'fehling_h') && f > 0.2;
  if (t === 'fehling' || t === 'fehling_h') {
    svEl('rect', { x:96, y:262, width:188, height:90, rx:12, fill:'rgba(120,180,255,.28)', stroke:'#8EC1FF', 'stroke-width':2.5 }, g);
    teks(g, 190, 372, panas ? 'penangas air mendidih' : 'penangas air', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
    if (panas) for (let k = 0; k < 7; k++) svEl('circle', { cx:112 + k * 25 + Math.sin(labS.tick * 0.2 + k) * 3, cy:340 - ((labS.tick * 1.6 + k * 17) % 70), r:3.5, fill:'rgba(255,255,255,.7)' }, g);
  }
  const warna = t ? warnaTabung(S, t, f) : mix('#EAF1FF', S.col, 0.45);
  const pre = (t === 'fehling' || t === 'fehling_h') && hasilUji(S, t) ? labKlem((f - 0.7) / 0.3, 0, 1) : 0;
  tabung(g, cx, y0, h, w, warna, 0.55, pre, '#D9593F');
  if (t && f < 0.25) { for (let k = 0; k < 3; k++) { const yy = 100 + ((labS.tick * 3 + k * 20) % 60); svEl('circle', { cx:cx, cy:yy, r:5, fill:TES[t].awal, opacity:.9 }, g); } svEl('rect', { x:cx - 6, y:86, width:12, height:16, rx:4, fill:'#8795AD' }, g); }
  const msg = !t ? 'pilih uji lalu jalankan' : (f < 0.25 ? 'menambahkan pereaksi ' + TES[t].nm + '...' : (f < 1 ? (t === 'fehling_h' && f < 0.5 ? 'hidrolisis dengan HCl dipanaskan...' : (panas ? 'dipanaskan di penangas air...' : 'bereaksi...')) : 'hasil: ' + (hasilUji(S, t) ? 'POSITIF' : 'negatif')));
  teks(g, 190, 398, msg, { s:11.5, c:f >= 1 ? (hasilUji(S, t) ? '#4ADE80' : '#FF9A8A') : '#AEC0E0', a:'middle' });
  // matriks
  const r = $L('uRows'); r.innerHTML = '';
  const kolom = [['biuret', 'Biuret', 530], ['fehling', 'Fehling', 580], ['lugol', 'Lugol', 630], ['fehling_h', 'Feh.+HCl', 680]];
  kolom.forEach(([k, nm, x]) => teks(r, x, 98, nm, { s:9.5, c:'#AEC0E0', a:'middle', w:700 }));
  const baru = SAMP_IDS.concat(['misteri']);
  baru.forEach((id, i) => {
    const y = 126 + i * 26, sel = id === U.samp;
    if (sel) svEl('rect', { x:380, y:y - 15, width:328, height:22, rx:7, fill:'rgba(255,226,154,.16)' }, r);
    teks(r, 392, y, id === 'misteri' ? '❓ Sampel ?' : SAMP[id].ico + ' ' + SAMP[id].nm, { s:11.5, c:sel ? '#FFE29A' : '#fff' });
    kolom.forEach(([k, nm, x]) => {
      const v = (U.res[id] || {})[k];
      teks(r, x, y + 1, v === undefined ? '·' : (v ? '+' : '−'), { s:v === undefined ? 12 : 15, c:v === undefined ? '#5C7096' : (v ? '#4ADE80' : '#FF9A8A'), a:'middle', f:'Consolas,monospace' });
    });
  });
  const rs = U.res[U.samp] || {}, duga = [];
  if (rs.biuret) duga.push('protein');
  if (rs.fehling) duga.push('gula pereduksi');
  if (rs.lugol) duga.push('amilum');
  if (rs.fehling_h && rs.fehling === false) duga.push('karbohidrat yang menghasilkan gula pereduksi setelah hidrolisis');
  const ada = Object.keys(rs).length;
  teks(r, 544, 376, ada ? 'Dugaan: ' + (duga.length ? duga.join(', ') : 'ketiga uji negatif') : 'Jalankan uji untuk melihat dugaan', { s:10.5, c:ada ? '#FFB27A' : '#8FA3C7', a:'middle', w:700, maxW:320 });
  teks(r, 544, 396, 'Uji + (hijau) · uji − (merah) · · belum diuji', { s:9, c:'#8FA3C7', a:'middle', w:700 });
  $L('lPillT').textContent = (U.samp === 'misteri' ? 'Sampel ?' : S.nm) + (t ? ' · uji ' + TES[t].nm : '');
  $L('lInfo1').textContent = t && f >= 1 ? 'Hasil uji ' + TES[t].nm + ': ' + (hasilUji(S, t) ? 'positif' : 'negatif') : 'Pilih sampel dan jalankan uji';
  $L('lInfo2').textContent = t ? TES[t].arti : 'Biuret: protein · Fehling: gula pereduksi · Lugol: amilum';
  const st = $L('lab-status'); st.textContent = U.run ? 'Menguji...' : (t && f >= 1 ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (U.run || (t && f >= 1) ? 'on' : 'off');
}

/* ---------- Polimer ---------- */
function polHitung(){
  const P = labS.p, B = POL[P.pol], n = P.n, kond = B.jenis === 'kondensasi';
  return { B:B, n:n, kond:kond, ikat:n - 1, air:kond ? n - 1 : 0, Mr:n * B.Mm - (kond ? (n - 1) * 18 : 0) };
}
function labPolSet(k, v){ labS.p[k] = v; const H = polHitung(); if (H.kond && H.n >= 3) labS.p.hist = { pol:labS.p.pol, n:H.n }; labRender(); }
function polDraw(){
  const H = polHitung(), B = H.B, g = $L('pDraw'); g.innerHTML = '';
  teks(g, 190, 108, B.nm, { s:18, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(g, 190, 130, 'monomer: ' + B.mon + ' · polimerisasi ' + B.jenis, { s:11.5, c:'#AEC0E0', a:'middle', w:700 });
  const sp = Math.min(56, 310 / H.n), x0 = 190 - (H.n - 1) * sp / 2, y = 230;
  for (let i = 0; i < H.n; i++) {
    const x = x0 + i * sp;
    if (i) {
      svEl('line', { x1:x - sp + 18, y1:y, x2:x - 18, y2:y, stroke:'#FFB27A', 'stroke-width':5, 'stroke-linecap':'round' }, g);
      if (H.kond) { const yy = y - 38 - Math.sin(labS.tick * 0.12 + i) * 4; svEl('path', { d:'M' + (x - sp / 2) + ',' + (yy - 9) + ' C' + (x - sp / 2 - 7) + ',' + (yy + 1) + ' ' + (x - sp / 2 - 6) + ',' + (yy + 9) + ' ' + (x - sp / 2) + ',' + (yy + 9) + ' C' + (x - sp / 2 + 6) + ',' + (yy + 9) + ' ' + (x - sp / 2 + 7) + ',' + (yy + 1) + ' ' + (x - sp / 2) + ',' + (yy - 9) + ' Z', fill:'#8EC1FF', stroke:'#4F83C2', 'stroke-width':1.5 }, g); if (H.n <= 6) teks(g, x - sp / 2, yy - 14, 'H₂O', { s:9, c:'#8EC1FF', a:'middle' }); }
    }
    if (B.bentuk === 'hex') { const pts = []; for (let k = 0; k < 6; k++) pts.push((x + 20 * Math.cos((60 * k - 30) * Math.PI / 180)).toFixed(1) + ',' + (y + 20 * Math.sin((60 * k - 30) * Math.PI / 180)).toFixed(1)); svEl('polygon', { points:pts.join(' '), fill:B.w, stroke:'#B27A00', 'stroke-width':2.5, 'stroke-linejoin':'round' }, g); }
    else if (B.bentuk === 'rect') svEl('rect', { x:x - 20, y:y - 15, width:40, height:30, rx:9, fill:B.w, stroke:'#3B6FE0', 'stroke-width':2.5 }, g);
    else svEl('circle', { cx:x, cy:y, r:18, fill:B.w, stroke:'#3B7A2E', 'stroke-width':2.5 }, g);
    teks(g, x, y + 5, B.ico, { s:B.ico.length > 2 ? 11 : 14, c:'#0E2240', a:'middle' });
  }
  if (!H.kond) { teks(g, x0 - sp / 2 - 6, y + 8, '[', { s:46, c:'#FFB27A', a:'middle', w:300 }); teks(g, x0 + (H.n - 1) * sp + sp / 2 + 6, y + 8, ']ₙ', { s:34, c:'#FFB27A', a:'middle', w:300 }); }
  teks(g, 190, 300, H.n + ' × ' + B.mon + (H.kond ? ' → ' + B.nm.split(' ')[0] + ' + ' + H.air + ' H₂O' : ' → ' + B.nm), { s:13.5, c:'#fff', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(g, 190, 328, 'ikatan terbentuk: ' + H.ikat + ' (' + B.ikat + ')', { s:11.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(g, 190, 358, 'Mr polimer = ' + fm(H.Mr, 1), { s:22, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(g, 190, 388, 'contoh: ' + B.contoh, { s:11, c:'#8FA3C7', a:'middle', w:700 });
  const r = $L('pRows'); r.innerHTML = '';
  baris(r, 100, 'Polimer', B.nm, '#FFE29A');
  baris(r, 124, 'Monomer (Mr)', B.mon + ' (' + fm(B.Mm, 1) + ')');
  baris(r, 148, 'Jenis polimerisasi', B.jenis, H.kond ? '#8EC1FF' : '#4ADE80');
  baris(r, 172, 'Jenis ikatan', B.ikat);
  baris(r, 196, 'Jumlah monomer (n)', String(H.n));
  baris(r, 220, 'Ikatan terbentuk', 'n − 1 = ' + H.ikat);
  baris(r, 244, 'Molekul H₂O dilepas', H.kond ? H.air + ' (Mr 18)' : '0 (tidak ada)', H.kond ? '#8EC1FF' : '#8FA3C7');
  svEl('line', { x1:392, y1:260, x2:696, y2:260, stroke:'rgba(255,255,255,.14)' }, r);
  teks(r, 544, 282, 'Perhitungan Mr polimer', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(r, 544, 306, H.kond ? H.n + ' × ' + fm(B.Mm, 1) + ' − ' + H.ikat + ' × 18' : H.n + ' × ' + fm(B.Mm, 1), { s:13, c:'#fff', a:'middle', maxW:300 });
  teks(r, 544, 332, '= ' + fm(H.Mr, 1), { s:19, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(r, 544, 362, 'rumus: ' + B.rumus, { s:11.5, c:'#FFB27A', a:'middle', maxW:300 });
  teks(r, 544, 388, H.kond ? 'kondensasi: Mr = n·Mm − (n − 1)·18' : 'adisi: Mr = n·Mm (tanpa molekul yang lepas)', { s:10, c:'#8FA3C7', a:'middle', w:700, maxW:310 });
  $L('lPillT').textContent = B.nm + ' · n = ' + H.n;
  $L('lInfo1').textContent = 'Mr polimer = ' + fm(H.Mr, 1);
  $L('lInfo2').textContent = H.kond ? 'Kondensasi: tiap ikatan melepas 1 H₂O' : 'Adisi: tidak ada molekul kecil yang lepas';
  const st = $L('lab-status'); st.textContent = B.jenis; st.className = 'lab-status on';
}

/* ---------- Enzim ---------- */
function labEnzSet(T){ const E = labS.e; E.T = T; E.run = false; E.started = false; E.t = 0; labRender(); }
function labEnzJalan(){ const E = labS.e; E.t = 0; E.run = true; E.started = true; labRenderPanel(); sfx('click'); }
function enzSelesai(){ const E = labS.e; if (!E.tested.includes(E.T)) E.tested.push(E.T); }
function pati(T, m){ return 100 * Math.exp(-0.5 * AKT(T) * m); }
function enzDraw(){
  const E = labS.e, g = $L('eDraw'); g.innerHTML = '';
  const m = E.started ? labKlem(E.t / T_E, 0, 1) * 10 : 0, S = pati(E.T, m), konv = 100 - S;
  teks(g, 190, 108, 'Suhu penangas: ' + E.T + ' °C', { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  svEl('rect', { x:36, y:250, width:308, height:96, rx:14, fill:E.T >= 60 ? 'rgba(255,140,100,.25)' : (E.T <= 25 ? 'rgba(120,180,255,.28)' : 'rgba(120,220,160,.22)'), stroke:E.T >= 60 ? '#FF9A7A' : (E.T <= 25 ? '#8EC1FF' : '#4ADE80'), 'stroke-width':2.5 }, g);
  teks(g, 190, 384, 'waktu: menit ke-' + fm(m, 1) + ' · aktivitas enzim ' + fm(AKT(E.T) * 100, 0) + '%', { s:11, c:'#AEC0E0', a:'middle', w:700 });
  [[110, 'Uji Lugol', mix('#D49A3A', '#1C2152', S / 100), 0], [270, 'Uji Fehling', mix('#2F6FD0', '#B73F2D', konv / 100), konv > 55 ? (konv - 55) / 45 : 0]].forEach(([cx, nm, col, pre]) => {
    tabung(g, cx, 140, 190, 58, col, 0.5, pre, '#D9593F');
    teks(g, cx, 362, nm, { s:11.5, c:'#fff', a:'middle' });
  });
  teks(g, 110, 128, 'amilum ' + fm(S, 0) + '%', { s:12, c:'#9CC2F5', a:'middle' }); teks(g, 270, 128, 'gula pereduksi ' + fm(konv, 0) + '%', { s:12, c:'#FF9A8A', a:'middle' });
  const r = $L('eRows'); r.innerHTML = '';
  const x0 = 420, x1 = 700, y0 = 350, y1 = 104, X = mm => x0 + mm / 10 * (x1 - x0 - 10), Y = v => y0 - v / 100 * (y0 - y1);
  svEl('line', { x1:x0, y1:y0, x2:x1, y2:y0, stroke:'#AEC0E0', 'stroke-width':2 }, r); svEl('line', { x1:x0, y1:y0, x2:x0, y2:y1 - 4, stroke:'#AEC0E0', 'stroke-width':2 }, r);
  [0, 25, 50, 75, 100].forEach(v => teks(r, x0 - 6, Y(v) + 4, String(v), { s:9, c:'#AEC0E0', a:'end', w:700 }));
  [0, 2, 4, 6, 8, 10].forEach(v => teks(r, X(v), y0 + 14, String(v), { s:9, c:'#AEC0E0', a:'middle', w:700 }));
  teks(r, 560, y0 + 28, 'waktu (menit)', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
  const WARNA = { 4:'#8EC1FF', 25:'#7FD6C2', 37:'#4ADE80', 50:'#FFD27A', 60:'#FFB27A', 100:'#FF7A7A' };
  E.tested.concat(E.started && !E.tested.includes(E.T) ? [E.T] : []).forEach(T => {
    const pts = []; for (let k = 0; k <= 20; k++) pts.push((k === 0 ? 'M' : 'L') + X(k / 2).toFixed(1) + ',' + Y(pati(T, k / 2)).toFixed(1));
    svEl('path', { d:pts.join(' '), fill:'none', stroke:WARNA[T], 'stroke-width':T === E.T ? 3.5 : 2, opacity:T === E.T ? 1 : 0.7 }, r);
  });
  if (E.started) svEl('circle', { cx:X(m), cy:Y(S), r:6, fill:WARNA[E.T], stroke:'#fff', 'stroke-width':2 }, r);
  E.tested.forEach((T, i) => { const y = 380 + (i % 2) * 14, x = 400 + Math.floor(i / 2) * 100; teks(r, x, y, '● ' + T + ' °C: ' + fm(pati(T, 10), 0) + '%', { s:9.5, c:WARNA[T], w:800 }); });
  if (!E.tested.length) teks(r, 544, 388, 'jalankan percobaan untuk menggambar kurva', { s:10, c:'#8FA3C7', a:'middle', w:700 });
  $L('lPillT').textContent = 'Amilase · ' + E.T + ' °C';
  $L('lInfo1').textContent = E.started ? 'Amilum tersisa ' + fm(S, 0) + '% pada menit ke-' + fm(m, 1) : 'Pilih suhu lalu jalankan hidrolisis';
  $L('lInfo2').textContent = 'Model ilustratif: aktivitas maksimum ≈ 37 °C';
  const st = $L('lab-status'); st.textContent = E.run ? 'Hidrolisis...' : (E.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (E.run || E.started ? 'on' : 'off');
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
  b.textContent = '🔬 Mode Rumus: ' + (labS.mikro ? 'hidup' : 'mati');
  if (labS.mikro) labToast('🔬 Rumus dan reaksi ditampilkan.');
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
function labGantiMode(id){ labS.mode = id; labRender(); }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  const rb = $L('run-btn'); rb.style.display = 'none';
  if (labS.mode === 'u') {
    const U = labS.u;
    const g1 = labSec('🧫 Sampel bahan makanan', '', 'rx-grid cols4');
    SAMP_IDS.forEach(id => labChip(g1, SAMP[id].ico + ' ' + SAMP[id].nm, '', U.samp === id, () => labUjiSamp(id)));
    labChip(g1, '❓ Sampel ?', 'misteri', U.samp === 'misteri', () => labUjiSamp('misteri'));
    const g2 = labSec('⚗️ Uji yang dijalankan', U.run ? 'sedang berjalan...' : '', 'rx-grid cols3');
    ['biuret', 'fehling', 'lugol'].forEach(k => labChip(g2, TES[k].nm, '', U.test === k && !!U.run, () => labUjiJalan(k), true, U.run));
    const g3 = labSec('🧪 Hidrolisis asam (untuk Fehling)', '', 'rx-grid cols2');
    labChip(g3, 'Tanpa hidrolisis', '', !U.hidro, () => labUjiHidro(false));
    labChip(g3, 'Hidrolisis HCl', 'panaskan dulu', U.hidro, () => labUjiHidro(true));
  } else if (labS.mode === 'p') {
    const P = labS.p;
    const g1 = labSec('🔗 Polimer', '', 'rx-grid cols3');
    POL_IDS.forEach(id => labChip(g1, POL[id].nm.split(' ')[0], POL[id].jenis, P.pol === id, () => labPolSet('pol', id)));
    const g2 = labSec('Jumlah monomer (n)', '', 'rx-grid cols7');
    [2, 3, 4, 5, 6, 7, 8].forEach(n => labChip(g2, String(n), '', P.n === n, () => labPolSet('n', n)));
  } else {
    const E = labS.e;
    const g1 = labSec('🌡️ Suhu penangas', '°C', 'rx-grid cols3');
    T_ENZ.forEach(T => labChip(g1, T + ' °C', '', E.T === T, () => labEnzSet(T)));
    rb.style.display = ''; rb.disabled = E.run; rb.textContent = E.run ? '⏳ Hidrolisis...' : '▶ Jalankan hidrolisis (10 menit)';
  }
}
function labRender(){
  const m = labS.mode;
  $L('scU').style.display = m === 'u' ? '' : 'none';
  $L('scP').style.display = m === 'p' ? '' : 'none';
  $L('scE').style.display = m === 'e' ? '' : 'none';
  labRenderPanel();
  labDrawMode();
  labIsiData(); labRenderMisi();
}
function labDrawMode(){ const m = labS.mode; if (m === 'u') ujiDraw(); else if (m === 'p') polDraw(); else enzDraw(); }
function labJalankan(){ if (labS.mode === 'e') labEnzJalan(); }

setInterval(() => {
  if (!labAktif()) return;
  labS.tick++;
  const U = labS.u, E = labS.e;
  if (U.run) { U.t += 0.04; if (U.t >= TES[U.key].T) { U.t = TES[U.key].T; U.run = false; ujiSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'u') ujiDraw(); }
  else if (labS.mode === 'u' && U.test && labS.tick % 3 === 0) ujiDraw();
  if (E.run) { E.t += 0.04; if (E.t >= T_E) { E.t = T_E; E.run = false; enzSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'e') enzDraw(); }
  if (labS.mode === 'p' && labS.tick % 3 === 0) polDraw();
}, 40);

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 'u') {
    const U = labS.u, rs = U.res[U.samp] || {};
    it.textContent = '🧫 Sampel'; ht.textContent = '🧮 Hasil uji';
    info.innerHTML = '<div class="hasil-baris">' + (U.samp === 'misteri' ? 'Sampel ? (misteri)' : SAMP[U.samp].nm) + '<br>Hidrolisis asam: ' + (U.hidro ? 'ya' : 'tidak') + '</div>';
    hit.innerHTML = '<div class="hasil-baris">' + ['biuret', 'fehling', 'fehling_h', 'lugol'].map(k => TES[k].nm + ': ' + (rs[k] === undefined ? 'belum' : (rs[k] ? 'positif' : 'negatif'))).join('<br>') + '</div>';
    a.push('Biuret: protein → ungu. Fehling: gula pereduksi → endapan merah bata. Lugol: amilum → biru-hitam.');
    a.push('Sukrosa dan amilum baru memberi Fehling positif setelah hidrolisis asam.');
  } else if (labS.mode === 'p') {
    const H = polHitung();
    it.textContent = '🔗 Polimer'; ht.textContent = '🧮 Perhitungan';
    info.innerHTML = '<div class="hasil-baris">' + H.B.nm + ' dari ' + H.n + ' × ' + H.B.mon + '<br>Jenis: ' + H.B.jenis + '</div>';
    hit.innerHTML = '<div class="hasil-baris">Ikatan: ' + H.ikat + ' · H₂O dilepas: ' + H.air + '<br>Mr polimer = ' + fm(H.Mr, 1) + '</div>';
    a.push('Kondensasi: setiap ikatan baru melepas 1 H₂O. Adisi: tidak ada yang lepas.');
    a.push('Amilum dan selulosa sama-sama polimer glukosa, tetapi ikatan glikosidanya berbeda (α dan β).');
  } else {
    const E = labS.e;
    it.textContent = '🌡️ Percobaan'; ht.textContent = '🧮 Hasil';
    info.innerHTML = '<div class="hasil-baris">Hidrolisis amilum oleh amilase pada ' + E.T + ' °C</div>';
    hit.innerHTML = '<div class="hasil-baris">Aktivitas relatif: ' + fm(AKT(E.T) * 100, 0) + '%<br>Amilum tersisa menit ke-10: ' + fm(pati(E.T, 10), 0) + '%</div>';
    a.push('Aktivitas enzim maksimum pada suhu optimum (± 37 °C).');
    a.push('Suhu tinggi mendenaturasi enzim (protein) sehingga hidrolisis berhenti.');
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
  const U = labS.u, P = labS.p, E = labS.e, rm = U.res.misteri || {};
  // M1
  if (!labS.m1opt) labS.m1opt = labAcak(['nasi', 'telur', 'madu', 'minyak'].map(k => ({ t:MIS_LABEL[k], b:k === U.mis })));
  const ok1 = rm.biuret !== undefined && rm.fehling !== undefined && rm.lugol !== undefined;
  labKuis('m1-quiz', labS.misi[0], 'Kamu menyimpulkan isi sampel dari warna pereaksi.', ok1, 'Uji Sampel ? dengan Biuret, Fehling, dan Lugol.', 'Berdasarkan ketiga hasil uji, sampel misteri terutama mengandung ...', labS.m1opt, 'labJawabM1', 'm1', 'm1');
  // M2
  if (!labS.m2opt) labS.m2opt = labAcak([
    { t:'Sukrosa tidak memiliki gugus aldehida atau keton bebas sehingga bukan gula pereduksi', b:true },
    { t:'Sukrosa tidak larut dalam air', b:false },
    { t:'Sukrosa adalah protein', b:false },
    { t:'Fehling hanya mendeteksi amilum', b:false }]);
  const ok2 = (U.res.madu || {}).fehling === true && (U.res.gula || {}).fehling === false;
  labKuis('m2-quiz', labS.misi[1], 'Hanya gula pereduksi yang mereduksi Cu²⁺ menjadi Cu₂O.', ok2, 'Uji Fehling pada madu dan gula pasir (tanpa hidrolisis).', 'Madu Fehling positif, tetapi gula pasir negatif. Mengapa?', labS.m2opt, 'labJawabM2', 'm2', 'm2');
  // M3
  if (!labS.m3opt) labS.m3opt = labAcak([
    { t:'Hidrolisis asam memecah sukrosa menjadi glukosa dan fruktosa yang bersifat pereduksi', b:true },
    { t:'Asam klorida mengubah sukrosa menjadi protein', b:false },
    { t:'Pemanasan menghilangkan semua gula', b:false },
    { t:'Fehling selalu positif bila ada asam', b:false }]);
  const ok3 = (U.res.gula || {}).fehling_h === true;
  labKuis('m3-quiz', labS.misi[2], 'Hidrolisis menghasilkan monosakarida pereduksi.', ok3, 'Aktifkan hidrolisis HCl, lalu uji Fehling pada gula pasir.', 'Setelah dihidrolisis dengan HCl, gula pasir memberi Fehling positif. Penyebabnya adalah ...', labS.m3opt, 'labJawabM3', 'm3', 'm3');
  // M4
  if (P.hist) {
    const key = P.hist.pol + '|' + P.hist.n;
    if (labS.m4key !== key) {
      labS.m4key = key; const B = POL[P.hist.pol], n = P.hist.n, benar = fm(n * B.Mm - (n - 1) * 18, 1);
      const salah = uniq([fm(n * B.Mm, 1), fm(n * B.Mm - n * 18, 1), fm(n * B.Mm - (n + 1) * 18, 1), fm((n - 1) * B.Mm, 1)]).filter(x => x !== benar).slice(0, 3);
      labS.m4opt = labAcak([{ t:benar, b:true }].concat(salah.map(t => ({ t, b:false }))));
      labS.m4tanya = n + ' molekul ' + B.mon.toLowerCase() + ' (Mr ' + fm(B.Mm, 1) + ') berpolimerisasi kondensasi menjadi ' + B.nm.split(' ')[0].toLowerCase() + ' (tiap ikatan melepas H₂O, Mr 18). Berapa Mr polimernya?';
    }
  }
  labS.m4kuis = labKuis('m4-quiz', labS.misi[3], 'Mr = n·Mm − (n − 1)·18.', !!P.hist, 'Rakit polimer kondensasi dari 3 monomer atau lebih.', labS.m4tanya || '', labS.m4opt || [], 'labJawabM4', labS.m4key, labS.m4kuis);
  // M5
  if (!labS.m5opt) labS.m5opt = labAcak([
    { t:'Pada 100 °C enzim amilase terdenaturasi sehingga tidak dapat menghidrolisis amilum', b:true },
    { t:'Pada 100 °C amilum berubah menjadi protein', b:false },
    { t:'Pada 100 °C enzim bekerja paling cepat', b:false },
    { t:'Suhu tidak memengaruhi enzim', b:false }]);
  labKuis('m5-quiz', labS.misi[4], 'Enzim adalah protein: suhu tinggi mendenaturasinya.', E.tested.includes(37) && E.tested.includes(100), 'Jalankan hidrolisis pada 37 °C dan 100 °C.', 'Pada 37 °C amilum cepat habis, pada 100 °C hampir tidak berubah. Penyebabnya ...', labS.m5opt, 'labJawabM5', 'm5', 'm5');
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
function labJawabM1(i){ labJawab('m1-quiz', labS.m1opt, i, 'm1-fb', 'Tepat! Kombinasi hasil uji menunjukkan kandungan utama sampel.', 'Belum tepat. Cocokkan hasil Biuret, Fehling, dan Lugol dengan tabel.', 0, '🎉 Misi 1 selesai! Sampel misteri teridentifikasi.'); }
function labJawabM2(i){ labJawab('m2-quiz', labS.m2opt, i, 'm2-fb', 'Benar! Gula pereduksi memiliki gugus aldehida atau keton bebas.', 'Belum tepat. Pikirkan gugus fungsi yang mereduksi Cu²⁺.', 1, '🎉 Misi 2 selesai! Kamu memahami gula pereduksi.'); }
function labJawabM3(i){ labJawab('m3-quiz', labS.m3opt, i, 'm3-fb', 'Tepat! Hasil hidrolisis adalah gula pereduksi.', 'Belum tepat. Apa produk hidrolisis sukrosa?', 2, '🎉 Misi 3 selesai! Kamu memahami hidrolisis karbohidrat.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Tepat! Setiap ikatan baru melepas 1 H₂O.', 'Belum tepat. n monomer membentuk (n − 1) ikatan, tiap ikatan melepas 18.', 3, '🎉 Misi 4 selesai! Kamu menghitung Mr polimer.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Benar! Suhu tinggi merusak struktur 3D enzim.', 'Belum tepat. Enzim adalah protein: apa yang terjadi pada protein bila dipanaskan?', 4, '🎉 Misi 5 selesai! Kamu memahami denaturasi enzim.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 'u') { const U = labS.u, rs = U.res[U.samp] || {}; isi = '<b>Uji makanan</b> · ' + (U.samp === 'misteri' ? 'Sampel ?' : SAMP[U.samp].nm) + '<br>' + ['biuret', 'fehling', 'fehling_h', 'lugol'].filter(k => rs[k] !== undefined).map(k => TES[k].nm + (rs[k] ? ' (+)' : ' (−)')).join(', '); }
  else if (labS.mode === 'p') { const H = polHitung(); isi = '<b>Polimer</b> · ' + H.B.nm + '<br>n = ' + H.n + ', ' + H.B.jenis + ', Mr = ' + fm(H.Mr, 1); }
  else { const E = labS.e; isi = '<b>Enzim amilase</b> · ' + E.T + ' °C<br>amilum tersisa menit 10: ' + fm(pati(E.T, 10), 0) + '%'; }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 'u';
  labS.u = { samp:'nasi', hidro:false, run:false, t:0, test:null, key:null, res:{}, mis:labS.u.mis };
  labS.p = { pol:'amilum', n:3, hist:null };
  labS.e = { T:37, run:false, t:0, started:false, tested:[] };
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
  else if (s >= 60) kal = 'Bagus! Terus berlatih mengidentifikasi senyawa organik.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
