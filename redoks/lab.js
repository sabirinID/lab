/* ##############################################################
   #  LAB MAYA — PRAKTIKUM VIRTUAL REAKSI REDOKS                #
   #  Empat eksperimen: penentuan bilangan oksidasi, penyetaraan #
   #  reaksi redoks, logam dengan asam atau garam (deret Volta  #
   #  dan E° sel), serta tata nama senyawa ion dan kovalen.     #
   ############################################################## */
const LAB_NS = 'http://www.w3.org/2000/svg';
const $L = id => document.getElementById(id);
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = n => n > 1 ? String(n).split('').map(d => SUBS[+d]).join('') : '';
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a * b / gcd(a, b);
const MUAT = { 1:'⁺', 2:'²⁺', 3:'³⁺' };
const sg = v => (v > 0 ? '+' + v : (v < 0 ? '−' + Math.abs(v) : '0'));

/* ---------- Data: bilangan oksidasi ---------- */
const BIL = {
  h2o:   { f:'H₂O',      q:0,  el:[['H',2,1], ['O',1,null]],  t:'O',  a:-2, nm:'air' },
  co2:   { f:'CO₂',      q:0,  el:[['C',1,null], ['O',2,-2]], t:'C',  a:4,  nm:'karbon dioksida' },
  ch4:   { f:'CH₄',      q:0,  el:[['C',1,null], ['H',4,1]],  t:'C',  a:-4, nm:'metana' },
  nh3:   { f:'NH₃',      q:0,  el:[['N',1,null], ['H',3,1]],  t:'N',  a:-3, nm:'amonia' },
  hno3:  { f:'HNO₃',     q:0,  el:[['H',1,1], ['N',1,null], ['O',3,-2]], t:'N', a:5, nm:'asam nitrat' },
  no2:   { f:'NO₂',      q:0,  el:[['N',1,null], ['O',2,-2]], t:'N',  a:4,  nm:'nitrogen dioksida' },
  h2so4: { f:'H₂SO₄',    q:0,  el:[['H',2,1], ['S',1,null], ['O',4,-2]], t:'S', a:6, nm:'asam sulfat' },
  so2:   { f:'SO₂',      q:0,  el:[['S',1,null], ['O',2,-2]], t:'S',  a:4,  nm:'belerang dioksida' },
  kmno4: { f:'KMnO₄',    q:0,  el:[['K',1,1], ['Mn',1,null], ['O',4,-2]], t:'Mn', a:7, nm:'kalium permanganat' },
  k2cr2o7:{ f:'K₂Cr₂O₇', q:0,  el:[['K',2,1], ['Cr',2,null], ['O',7,-2]], t:'Cr', a:6, nm:'kalium dikromat' },
  fe2o3: { f:'Fe₂O₃',    q:0,  el:[['Fe',2,null], ['O',3,-2]], t:'Fe', a:3, nm:'besi(III) oksida' },
  h2o2:  { f:'H₂O₂',     q:0,  el:[['H',2,1], ['O',2,null]],  t:'O',  a:-1, nm:'hidrogen peroksida' },
  nah:   { f:'NaH',      q:0,  el:[['Na',1,1], ['H',1,null]], t:'H',  a:-1, nm:'natrium hidrida' },
  nh4:   { f:'NH₄⁺',     q:1,  el:[['N',1,null], ['H',4,1]],  t:'N',  a:-3, nm:'ion amonium' },
  so4:   { f:'SO₄²⁻',    q:-2, el:[['S',1,null], ['O',4,-2]], t:'S',  a:6,  nm:'ion sulfat' },
  mno4:  { f:'MnO₄⁻',    q:-1, el:[['Mn',1,null], ['O',4,-2]], t:'Mn', a:7, nm:'ion permanganat' },
  cr2o7: { f:'Cr₂O₇²⁻',  q:-2, el:[['Cr',2,null], ['O',7,-2]], t:'Cr', a:6, nm:'ion dikromat' },
  mno2:  { f:'MnO₂',     q:0,  el:[['Mn',1,null], ['O',2,-2]], t:'Mn', a:4, nm:'mangan(IV) oksida' },
  cl2:   { f:'Cl₂',      q:0,  el:[['Cl',2,null]],            t:'Cl', a:0,  nm:'klorin (unsur bebas)' },
  feso4: { f:'FeSO₄',    q:0,  el:[['Fe',1,null], ['S',1,6], ['O',4,-2]], t:'Fe', a:2, nm:'besi(II) sulfat' }
};
const BIL_IDS = Object.keys(BIL);
const BIL_PIL = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
const WARNA_EL = { H:'#8EC1FF', O:'#FF8A7A', C:'#9AA4B5', N:'#7AA8FF', S:'#F2C94C', K:'#C79CFF', Mn:'#E58AD2', Cr:'#6BD6A6', Fe:'#C97A4A', Na:'#C79CFF', Cl:'#7AE0A0' };
function biloksHit(id){
  const B = BIL[id], tot = B.el.filter(e => e[0] !== B.t).reduce((s, e) => s + e[1] * e[2], 0);
  const n = B.el.find(e => e[0] === B.t)[1];
  return { tot:tot, n:n, x:(B.q - tot) / n };
}

/* ---------- Data: penyetaraan ---------- */
const RX = {
  r1:{ nm:'Fe + Ag⁺',   L:[['Fe',{Fe:1},0],['Ag⁺',{Ag:1},1]], P:[['Fe²⁺',{Fe:1},2],['Ag',{Ag:1},0]], c:[1,2,1,2],
       ch:[['Fe',0,2,'oks'],['Ag',1,0,'red']], oks:'Ag⁺', red:'Fe' },
  r2:{ nm:'Zn + HCl',   L:[['Zn',{Zn:1},0],['HCl',{H:1,Cl:1},0]], P:[['ZnCl₂',{Zn:1,Cl:2},0],['H₂',{H:2},0]], c:[1,2,1,1],
       ch:[['Zn',0,2,'oks'],['H',1,0,'red']], oks:'HCl', red:'Zn' },
  r3:{ nm:'Al + Cu²⁺',  L:[['Al',{Al:1},0],['Cu²⁺',{Cu:1},2]], P:[['Al³⁺',{Al:1},3],['Cu',{Cu:1},0]], c:[2,3,2,3],
       ch:[['Al',0,3,'oks'],['Cu',2,0,'red']], oks:'Cu²⁺', red:'Al' },
  r4:{ nm:'Fe₂O₃ + CO', L:[['Fe₂O₃',{Fe:2,O:3},0],['CO',{C:1,O:1},0]], P:[['Fe',{Fe:1},0],['CO₂',{C:1,O:2},0]], c:[1,3,2,3],
       ch:[['Fe',3,0,'red'],['C',2,4,'oks']], oks:'Fe₂O₃', red:'CO' },
  r5:{ nm:'MnO₄⁻ + Fe²⁺', L:[['MnO₄⁻',{Mn:1,O:4},-1],['Fe²⁺',{Fe:1},2],['H⁺',{H:1},1]], P:[['Mn²⁺',{Mn:1},2],['Fe³⁺',{Fe:1},3],['H₂O',{H:2,O:1},0]], c:[1,5,8,1,5,4],
       ch:[['Mn',7,2,'red'],['Fe',2,3,'oks']], oks:'MnO₄⁻', red:'Fe²⁺' },
  r6:{ nm:'Cr₂O₇²⁻ + Fe²⁺', L:[['Cr₂O₇²⁻',{Cr:2,O:7},-2],['Fe²⁺',{Fe:1},2],['H⁺',{H:1},1]], P:[['Cr³⁺',{Cr:1},3],['Fe³⁺',{Fe:1},3],['H₂O',{H:2,O:1},0]], c:[1,6,14,2,6,7],
       ch:[['Cr',6,3,'red'],['Fe',2,3,'oks']], oks:'Cr₂O₇²⁻', red:'Fe²⁺' },
  r7:{ nm:'Cu + HNO₃',  L:[['Cu',{Cu:1},0],['HNO₃',{H:1,N:1,O:3},0]], P:[['Cu(NO₃)₂',{Cu:1,N:2,O:6},0],['NO',{N:1,O:1},0],['H₂O',{H:2,O:1},0]], c:[3,8,3,2,4],
       ch:[['Cu',0,2,'oks'],['N',5,2,'red']], oks:'HNO₃', red:'Cu' },
  r8:{ nm:'Mg + O₂',    L:[['Mg',{Mg:1},0],['O₂',{O:2},0]], P:[['MgO',{Mg:1,O:1},0]], c:[2,1,2],
       ch:[['Mg',0,2,'oks'],['O',0,-2,'red']], oks:'O₂', red:'Mg' }
};
const RX_IDS = Object.keys(RX);

/* ---------- Data: deret Volta ---------- */
const VOLTA = [['Li',-3.04],['K',-2.93],['Ba',-2.91],['Ca',-2.87],['Na',-2.71],['Mg',-2.37],['Al',-1.66],['Zn',-0.76],['Fe',-0.44],['Ni',-0.25],['Sn',-0.14],['Pb',-0.13],['H',0],['Cu',0.34],['Ag',0.80],['Au',1.50]];
const LOGAM = {
  mg:{ nm:'Mg', z:2, E:-2.37, col:'#C9D3E6' }, al:{ nm:'Al', z:3, E:-1.66, col:'#D5DAE3' }, zn:{ nm:'Zn', z:2, E:-0.76, col:'#9FB0C8' },
  fe:{ nm:'Fe', z:2, E:-0.44, col:'#6B7585' }, cu:{ nm:'Cu', z:2, E:0.34, col:'#D98A47' }, ag:{ nm:'Ag', z:1, E:0.80, col:'#E6EAF0' }
};
const LAR = {
  hcl:  { nm:'HCl encer', ion:'H',  z:1, E:0,     col:'rgba(200,225,255,.30)', koag:'#C9D3E6', rumus:'HCl' },
  mgso4:{ nm:'MgSO₄',     ion:'Mg', z:2, E:-2.37, col:'rgba(200,225,255,.30)', koag:'#C9D3E6', rumus:'MgSO₄' },
  znso4:{ nm:'ZnSO₄',     ion:'Zn', z:2, E:-0.76, col:'rgba(200,225,255,.30)', koag:'#9FB0C8', rumus:'ZnSO₄' },
  feso4:{ nm:'FeSO₄',     ion:'Fe', z:2, E:-0.44, col:'rgba(150,215,150,.45)', koag:'#6B7585', rumus:'FeSO₄' },
  cuso4:{ nm:'CuSO₄',     ion:'Cu', z:2, E:0.34,  col:'rgba(70,150,230,.65)',  koag:'#D98A47', rumus:'CuSO₄' },
  agno3:{ nm:'AgNO₃',     ion:'Ag', z:1, E:0.80,  col:'rgba(200,225,255,.30)', koag:'#F4F6FA', rumus:'AgNO₃' }
};
const LOGAM_IDS = Object.keys(LOGAM), LAR_IDS = Object.keys(LAR);

/* ---------- Data: tata nama ---------- */
const CAT = {
  na:{ f:'Na', q:1, nm:'natrium' }, k:{ f:'K', q:1, nm:'kalium' }, ag:{ f:'Ag', q:1, nm:'perak' }, nh4:{ f:'NH₄', q:1, poly:true, nm:'amonium' },
  mg:{ f:'Mg', q:2, nm:'magnesium' }, ca:{ f:'Ca', q:2, nm:'kalsium' }, zn:{ f:'Zn', q:2, nm:'seng' },
  fe2:{ f:'Fe', q:2, nm:'besi(II)', dasar:'besi', angka:'II', alt:'III', var:true }, cu2:{ f:'Cu', q:2, nm:'tembaga(II)', dasar:'tembaga', angka:'II', alt:'I', var:true },
  al:{ f:'Al', q:3, nm:'aluminium' }, fe3:{ f:'Fe', q:3, nm:'besi(III)', dasar:'besi', angka:'III', alt:'II', var:true }, cu1:{ f:'Cu', q:1, nm:'tembaga(I)', dasar:'tembaga', angka:'I', alt:'II', var:true }
};
const CAT_IDS = ['na','k','ag','nh4','mg','ca','zn','fe2','cu2','al','fe3','cu1'];
const ANI = {
  cl:{ f:'Cl', q:1, nm:'klorida' }, oh:{ f:'OH', q:1, poly:true, nm:'hidroksida' }, no3:{ f:'NO₃', q:1, poly:true, nm:'nitrat' },
  o:{ f:'O', q:2, nm:'oksida' }, s:{ f:'S', q:2, nm:'sulfida' }, so4:{ f:'SO₄', q:2, poly:true, nm:'sulfat' },
  co3:{ f:'CO₃', q:2, poly:true, nm:'karbonat' }, po4:{ f:'PO₄', q:3, poly:true, nm:'fosfat' }
};
const ANI_IDS = Object.keys(ANI);
const AWAL = ['', 'mono', 'di', 'tri', 'tetra', 'penta'];
const KOV = {
  co:  { f:'CO',   e1:'karbon',   n1:1, e2:'oksida',   n2:1 }, co2: { f:'CO₂',  e1:'karbon',   n1:1, e2:'oksida',   n2:2 },
  so2: { f:'SO₂',  e1:'belerang', n1:1, e2:'oksida',   n2:2 }, so3: { f:'SO₃',  e1:'belerang', n1:1, e2:'oksida',   n2:3 },
  no:  { f:'NO',   e1:'nitrogen', n1:1, e2:'oksida',   n2:1 }, no2: { f:'NO₂',  e1:'nitrogen', n1:1, e2:'oksida',   n2:2 },
  n2o4:{ f:'N₂O₄', e1:'nitrogen', n1:2, e2:'oksida',   n2:4 }, n2o5:{ f:'N₂O₅', e1:'nitrogen', n1:2, e2:'oksida',   n2:5 },
  p2o5:{ f:'P₂O₅', e1:'fosforus', n1:2, e2:'oksida',   n2:5 }, pcl3:{ f:'PCl₃', e1:'fosforus', n1:1, e2:'klorida',  n2:3 },
  pcl5:{ f:'PCl₅', e1:'fosforus', n1:1, e2:'klorida',  n2:5 }, ccl4:{ f:'CCl₄', e1:'karbon',   n1:1, e2:'klorida',  n2:4 }
};
const KOV_IDS = Object.keys(KOV);
function awalan(n, kata){ const a = AWAL[n]; if (a === 'mono' && kata.startsWith('o')) return 'mon'; return a; }
function namaKov(k){ const K = KOV[k]; return (K.n1 > 1 ? AWAL[K.n1] : '') + K.e1 + ' ' + awalan(K.n2, K.e2) + K.e2; }
function rumusIon(c, a){
  const C = CAT[c], A = ANI[a], g = gcd(C.q, A.q), nc = A.q / g, na = C.q / g;
  const bag = (X, n) => n === 1 ? X.f : (X.poly ? '(' + X.f + ')' + sub(n) : X.f + sub(n));
  return { nc:nc, na:na, f:bag(C, nc) + bag(A, na), nm:C.nm + ' ' + A.nm };
}
const LAB_MODE = [ { id:'b', nama:'Bilangan Oksidasi' }, { id:'s', nama:'Penyetaraan' }, { id:'v', nama:'Deret Volta' }, { id:'t', nama:'Tata Nama' } ];
const T_V = 3.4;

const labS = {
  mode:'b',
  b:{ sp:'h2so4', pilih:null, msg:'', benar:[], salah:0 },
  s:{ rx:'r1', c:RX.r1.c.map(() => 1), solved:[] },
  v:{ m:'zn', s:'cuso4', run:false, t:0, started:false, res:{} },
  t:{ jenis:'ion', kat:'na', an:'cl', kov:'co2', hist:[], lastVar:null },
  mikro:false, catatNo:0, tick:0,
  misi:[false,false,false,false,false], skor:0, m3opt:null, m3key:'', m4opt:null, m5opt:null, m5key:''
};

/* ---------- Utilitas ---------- */
function svEl(tag, attrs, parent){
  const e = document.createElementNS(LAB_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function labAcak(arr){ for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function labAktif(){ const s = $L('scr-lab'); return s && s.classList.contains('active'); }
function uniq(a){ return [...new Set(a)]; }
function labKlem(v, a, b){ return Math.max(a, Math.min(b, v)); }
function fm(v, d){ d = d === undefined ? 2 : d; return String(Number(Number(v).toFixed(d))).replace('.', ','); }
function hx(c){ return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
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
function koef(n, f){ return (n > 1 ? n : '') + f; }
function ionStr(f, z){ return f + MUAT[z]; }

/* ---------- Bilangan oksidasi ---------- */
function labBPilih(id){ labS.b.sp = id; labS.b.pilih = null; labS.b.msg = ''; labRender(); }
function labBJawab(v){
  const B = labS.b, H = biloksHit(B.sp);
  B.pilih = v;
  if (v === H.x) {
    B.msg = 'benar';
    if (!B.benar.includes(B.sp)) B.benar.push(B.sp);
    if (!labS.misi[0] && B.benar.length >= 5) { labS.misi[0] = true; labSkor(20, '🎉 Misi 1 selesai! Lima biloks berhasil ditentukan.'); }
    else sfx('click');
  } else { B.msg = 'salah'; B.salah++; sfx('salah'); }
  labRender();
}
function bDraw(){
  const B = labS.b, S = BIL[B.sp], H = biloksHit(B.sp), g = $L('bDraw'); g.innerHTML = '';
  const sudah = B.benar.includes(B.sp) && B.msg === 'benar';
  teks(g, 190, 112, S.f, { s:34, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  teks(g, 190, 134, S.nm + (S.q ? ' · muatan ' + sg(S.q) : ' · senyawa netral'), { s:11.5, c:'#AEC0E0', a:'middle', w:700 });
  const n = S.el.length, w = Math.min(96, 320 / n), x0 = 190 - (n - 1) * w / 2;
  S.el.forEach((e, i) => {
    const x = x0 + i * w, ut = e[0] === S.t, warna = WARNA_EL[e[0]] || '#C9D3E6';
    svEl('rect', { x:x - 40, y:158, width:80, height:104, rx:14, fill:'rgba(255,255,255,.08)', stroke:ut ? '#FFB27A' : warna, 'stroke-width':ut ? 3.5 : 2.5 }, g);
    teks(g, x, 192, e[0], { s:26, c:warna, a:'middle', f:'Fraunces,Georgia,serif' });
    teks(g, x, 212, '× ' + e[1], { s:12, c:'#AEC0E0', a:'middle' });
    const val = ut ? (B.msg === 'benar' || B.pilih !== null && B.pilih === H.x ? sg(H.x) : (B.pilih !== null ? sg(B.pilih) + '?' : '?')) : sg(e[2]);
    teks(g, x, 244, val, { s:ut ? 20 : 17, c:ut ? (B.msg === 'benar' ? '#4ADE80' : (B.msg === 'salah' ? '#FF9A8A' : '#FFD27A')) : '#fff', a:'middle' });
  });
  // neraca muatan
  const kiri = H.tot + (B.pilih !== null ? B.pilih * H.n : 0);
  svEl('rect', { x:40, y:284, width:300, height:58, rx:12, fill:'rgba(255,255,255,.06)', stroke:'rgba(255,255,255,.22)' }, g);
  teks(g, 190, 304, 'Σ biloks = muatan zat', { s:10.5, c:'#AEC0E0', a:'middle', w:700 });
  teks(g, 190, 328, (B.pilih !== null ? fm(kiri, 0) : '?') + '  =  ' + sg(S.q).replace('+0', '0'), { s:18, c:B.pilih !== null && kiri === S.q ? '#4ADE80' : (B.pilih !== null ? '#FF9A8A' : '#fff'), a:'middle', f:'Fraunces,Georgia,serif' });
  // langkah
  const ek = S.el.map(e => e[0] === S.t ? (e[1] > 1 ? e[1] : '') + 'x' : e[1] + '(' + sg(e[2]) + ')').join(' + ');
  if (sudah || labS.mikro) {
    teks(g, 190, 366, ek + ' = ' + sg(S.q).replace('+0', '0'), { s:13, c:'#fff', a:'middle', w:700, maxW:330 });
    if (sudah) teks(g, 190, 390, H.n > 1 ? H.n + 'x = ' + sg(S.q - H.tot) + '  →  x = ' + sg(H.x) : 'x = ' + sg(H.x), { s:15, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
  } else teks(g, 190, 372, 'tentukan biloks ' + S.t + ' (pilih angka di panel)', { s:12, c:'#AEC0E0', a:'middle' });
  const r = $L('bRows'); r.innerHTML = '';
  teks(r, 392, 100, 'Spesies yang sudah dijawab benar', { s:11, c:'#AEC0E0', w:700 });
  BIL_IDS.forEach((id, i) => {
    const x = 392 + (i % 4) * 78, y = 122 + Math.floor(i / 4) * 26, ok = B.benar.includes(id), sel = id === B.sp;
    svEl('rect', { x:x - 4, y:y - 15, width:74, height:22, rx:7, fill:sel ? 'rgba(255,226,154,.18)' : 'rgba(255,255,255,.05)', stroke:ok ? '#4ADE80' : 'transparent' }, r);
    teks(r, x + 2, y, BIL[id].f, { s:10.5, c:ok ? '#4ADE80' : '#fff', maxW:62 });
  });
  teks(r, 392, 270, 'Benar: ' + B.benar.length + ' spesies · salah: ' + B.salah, { s:11.5, c:'#FFE29A' });
  teks(r, 392, 296, 'Aturan: unsur bebas 0 · H +1 (hidrida −1)', { s:10.5, c:'#AEC0E0', w:700 });
  teks(r, 392, 314, 'O −2 (peroksida −1) · IA +1 · IIA +2 · F −1', { s:10.5, c:'#AEC0E0', w:700 });
  teks(r, 392, 332, 'jumlah biloks = muatan zat atau ion', { s:10.5, c:'#AEC0E0', w:700 });
  teks(r, 544, 372, B.msg === 'benar' ? 'Tepat! ' + S.t + ' = ' + sg(H.x) : (B.msg === 'salah' ? 'Belum tepat, hitung ulang Σ biloks' : 'Pilih nilai biloks untuk ' + S.t), { s:12, c:B.msg === 'benar' ? '#4ADE80' : (B.msg === 'salah' ? '#FF9A8A' : '#8FA3C7'), a:'middle' });
  $L('lPillT').textContent = S.f + ' · biloks ' + S.t;
  $L('lInfo1').textContent = B.msg === 'benar' ? 'Biloks ' + S.t + ' dalam ' + S.f + ' = ' + sg(H.x) : 'Tentukan biloks ' + S.t + ' dalam ' + S.f;
  $L('lInfo2').textContent = 'Jumlah biloks seluruh atom = muatan zat';
  const st = $L('lab-status'); st.textContent = B.benar.length + '/5 benar'; st.className = 'lab-status on';
}

/* ---------- Penyetaraan ---------- */
function sHitung(){
  const S = labS.s, R = RX[S.rx], sp = R.L.concat(R.P), nL = R.L.length;
  const kiri = {}, kanan = {}; let qL = 0, qR = 0, aL = 0, aR = 0;
  sp.forEach((s, i) => { const c = S.c[i], tgt = i < nL ? kiri : kanan; for (const e in s[1]) { tgt[e] = (tgt[e] || 0) + s[1][e] * c; if (i < nL) aL += s[1][e] * c; else aR += s[1][e] * c; } if (i < nL) qL += s[2] * c; else qR += s[2] * c; });
  const els = uniq(Object.keys(kiri).concat(Object.keys(kanan))), okA = els.every(e => (kiri[e] || 0) === (kanan[e] || 0)), g = S.c.reduce((a, b) => gcd(a, b));
  return { R:R, sp:sp, nL:nL, kiri:kiri, kanan:kanan, qL:qL, qR:qR, aL:aL, aR:aR, els:els, okA:okA, okQ:qL === qR, g:g, setara:okA && qL === qR, sederhana:g === 1 };
}
function labSRx(id){ labS.s.rx = id; labS.s.c = RX[id].c.map(() => 1); labRender(); }
function labSKoef(i, d){
  const S = labS.s; S.c[i] = labKlem(S.c[i] + d, 1, 16);
  const H = sHitung();
  if (H.setara && H.sederhana && !S.solved.includes(S.rx)) { S.solved.push(S.rx); sfx('win'); if (!labS.misi[1] && S.solved.length >= 3) { labS.misi[1] = true; labRender(); labSkor(20, '🎉 Misi 2 selesai! Tiga reaksi berhasil disetarakan.'); return; } }
  labRender();
}
function sDraw(){
  const S = labS.s, H = sHitung(), R = H.R, g = $L('sDraw'); g.innerHTML = '';
  const OK = H.setara && H.sederhana;
  const sisi = (lst, off) => lst.map((s, i) => koef(S.c[off + i], s[0])).join(' + ');
  teks(g, 190, 104, sisi(R.L, 0) + ' → ' + sisi(R.P, H.nL), { s:12.5, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:340 });
  const sel = H.aL === H.aR ? 0 : Math.max(-14, Math.min(14, (H.aR - H.aL) * 1.4));
  const cx = 190, cy = 176, Lb = 104;
  svEl('polygon', { points:(cx - 14) + ',250 ' + (cx + 14) + ',250 ' + cx + ',' + (cy + 4), fill:'#8B95A8', stroke:'#5C6B85', 'stroke-width':2 }, g);
  svEl('rect', { x:cx - 40, y:246, width:80, height:10, rx:5, fill:'#34425F' }, g);
  const gb = svEl('g', { transform:'rotate(' + sel + ' ' + cx + ' ' + cy + ')' }, g);
  svEl('rect', { x:cx - Lb, y:cy - 5, width:Lb * 2, height:10, rx:5, fill:OK ? '#4ADE80' : '#C9D3E6', stroke:'#5C6B85', 'stroke-width':2 }, gb);
  svEl('circle', { cx:cx, cy:cy, r:8, fill:'#FFB27A', stroke:'#fff', 'stroke-width':2 }, g);
  const rad = sel * Math.PI / 180;
  [[-1, R.L, 0], [1, R.P, H.nL]].forEach(([s, lst, off]) => {
    const px = cx + s * Lb * Math.cos(rad), py = cy + s * Lb * Math.sin(rad);
    svEl('line', { x1:px, y1:py, x2:px, y2:py + 36, stroke:'#8B95A8', 'stroke-width':2 }, g);
    svEl('path', { d:'M' + (px - 50) + ',' + (py + 36) + ' Q' + px + ',' + (py + 70) + ' ' + (px + 50) + ',' + (py + 36) + ' Z', fill:OK ? 'rgba(74,222,128,.25)' : 'rgba(143,201,255,.22)', stroke:'#B7C9E8', 'stroke-width':2.5 }, g);
    lst.forEach((sp, i) => teks(g, px, py + 52 + i * 14 - lst.length * 3, koef(S.c[off + i], sp[0]), { s:11, c:'#fff', a:'middle', maxW:100 }));
    teks(g, px, py + 100, (s < 0 ? H.aL : H.aR) + ' atom', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  });
  teks(g, 190, 286, OK ? 'SETARA ✔ (koefisien paling sederhana)' : (H.setara ? 'setara, tetapi belum sederhana (bagi ' + H.g + ')' : (H.okA ? 'atom setara, muatan belum' : 'atom belum setara')), { s:12.5, c:OK ? '#4ADE80' : '#FFD27A', a:'middle' });
  teks(g, 190, 310, 'muatan kiri ' + sg(H.qL).replace('+0', '0') + ' · muatan kanan ' + sg(H.qR).replace('+0', '0'), { s:11.5, c:H.okQ ? '#4ADE80' : '#FF9A8A', a:'middle', w:700 });
  if (OK || labS.mikro) R.ch.forEach((c, i) => teks(g, 190, 340 + i * 20, c[0] + ': ' + sg(c[1]) + ' → ' + sg(c[2]) + (c[3] === 'oks' ? ' (oksidasi, ' + Math.abs(c[2] - c[1]) + 'e⁻ dilepas)' : ' (reduksi, ' + Math.abs(c[2] - c[1]) + 'e⁻ diterima)'), { s:11.5, c:c[3] === 'oks' ? '#FFB27A' : '#8EC1FF', a:'middle', w:700, maxW:330 }));
  const r = $L('sRows'); r.innerHTML = '';
  teks(r, 392, 100, 'Unsur', { s:10, c:'#AEC0E0', w:700 }); teks(r, 520, 100, 'Kiri', { s:10, c:'#AEC0E0', a:'middle', w:700 }); teks(r, 590, 100, 'Kanan', { s:10, c:'#AEC0E0', a:'middle', w:700 }); teks(r, 660, 100, 'Status', { s:10, c:'#AEC0E0', a:'middle', w:700 });
  H.els.concat(['muatan']).forEach((e, i) => {
    const y = 124 + i * 24, l = e === 'muatan' ? H.qL : (H.kiri[e] || 0), rr = e === 'muatan' ? H.qR : (H.kanan[e] || 0), ok = l === rr;
    teks(r, 392, y, e === 'muatan' ? 'muatan' : e, { s:12, c:'#fff' }); teks(r, 520, y, e === 'muatan' ? sg(l).replace('+0', '0') : String(l), { s:12, c:'#fff', a:'middle' }); teks(r, 590, y, e === 'muatan' ? sg(rr).replace('+0', '0') : String(rr), { s:12, c:'#fff', a:'middle' });
    teks(r, 660, y, ok ? '✔' : '✘', { s:14, c:ok ? '#4ADE80' : '#FF9A8A', a:'middle', f:'Consolas,monospace' });
  });
  const ye = 124 + (H.els.length + 1) * 24 + 12;
  svEl('line', { x1:392, y1:ye - 16, x2:696, y2:ye - 16, stroke:'rgba(255,255,255,.14)' }, r);
  if (OK) {
    teks(r, 392, ye + 6, 'Oksidator', { s:11.5, w:700, c:'#AEC0E0' }); teks(r, 696, ye + 6, R.oks, { s:12.5, c:'#8EC1FF', a:'end' });
    teks(r, 392, ye + 28, 'Reduktor', { s:11.5, w:700, c:'#AEC0E0' }); teks(r, 696, ye + 28, R.red, { s:12.5, c:'#FFB27A', a:'end' });
    const e = R.ch.reduce((a, c) => a + 0, 0); const ek = R.ch[0][3] === 'oks' ? Math.abs(R.ch[0][2] - R.ch[0][1]) * (S.c[R.L.findIndex(s => s[0] === R.ch[0][0]) >= 0 ? R.L.findIndex(s => s[0] === R.ch[0][0]) : 0]) : 0;
    teks(r, 544, ye + 54, 'Elektron dilepas = elektron diterima', { s:10.5, c:'#4ADE80', a:'middle', w:700 });
  } else teks(r, 544, ye + 12, 'Atur koefisien hingga semua ✔', { s:11, c:'#8FA3C7', a:'middle', w:700 });
  teks(r, 544, 394, 'Terselesaikan: ' + S.solved.length + ' dari ' + RX_IDS.length + ' reaksi', { s:10.5, c:'#FFE29A', a:'middle', w:700 });
  $L('lPillT').textContent = R.nm;
  $L('lInfo1').textContent = OK ? 'Persamaan reaksi telah setara' : 'Setarakan atom dan muatan';
  $L('lInfo2').textContent = 'Elektron dilepas = elektron diterima';
  const st = $L('lab-status'); st.textContent = OK ? 'Setara' : 'Belum setara'; st.className = 'lab-status ' + (OK ? 'on' : 'off');
}

/* ---------- Deret Volta ---------- */
function vHit(){
  const V = labS.v, M = LOGAM[V.m], L = LAR[V.s], sama = L.ion === M.nm, Es = L.E - M.E, bereaksi = !sama && Es > 1e-6;
  let eq = '', oks = '', red = '';
  if (bereaksi) {
    if (L.ion === 'H') { const e = lcm(M.z, 2); eq = koef(e / M.z, M.nm) + ' + ' + koef(e, 'H⁺') + ' → ' + koef(e / M.z, ionStr(M.nm, M.z)) + ' + ' + koef(e / 2, 'H₂'); red = '2H⁺ + 2e⁻ → H₂'; }
    else { const n = lcm(M.z, L.z); eq = koef(n / M.z, M.nm) + ' + ' + koef(n / L.z, ionStr(L.ion, L.z)) + ' → ' + koef(n / M.z, ionStr(M.nm, M.z)) + ' + ' + koef(n / L.z, L.ion); red = ionStr(L.ion, L.z) + ' + ' + (L.z > 1 ? L.z : '') + 'e⁻ → ' + L.ion; }
    oks = M.nm + ' → ' + ionStr(M.nm, M.z) + ' + ' + (M.z > 1 ? M.z : '') + 'e⁻';
  }
  return { M:M, L:L, sama:sama, Es:Es, bereaksi:bereaksi, eq:eq, oks:oks, red:red };
}
function labVSet(k, v){ const V = labS.v; V[k] = v; V.run = false; V.t = 0; V.started = false; labRender(); }
function labVJalan(){ const V = labS.v; if (V.run) return; V.t = 0; V.run = true; V.started = true; labRenderPanel(); sfx('click'); }
function vSelesai(){ const V = labS.v, H = vHit(); V.res[V.m + '|' + V.s] = H.bereaksi; }
function mixC(c1, c2, t){ t = labKlem(t, 0, 1); const a = hx(c1), b = hx(c2); return '#' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0')).join(''); }
function vDraw(){
  const V = labS.v, H = vHit(), M = H.M, L = H.L, g = $L('vDraw'); g.innerHTML = '';
  const f = V.started ? labKlem(V.t / T_V, 0, 1) : 0, a = H.bereaksi ? f : 0;
  teks(g, 190, 100, M.nm + ' dalam ' + L.nm, { s:16, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif' });
  const cx = 190, y0 = 124, w = 190, h = 230, lvl = 0.72;
  let warna = L.col;
  if (L.ion === 'Cu' && H.bereaksi) warna = 'rgba(' + Math.round(70 + 130 * a) + ',' + Math.round(150 + 75 * a) + ',' + Math.round(230 + 0 * a) + ',' + (0.65 - 0.35 * a).toFixed(2) + ')';
  svEl('path', { d:'M' + (cx - w / 2 + 1) + ',' + (y0 + h * (1 - lvl)) + ' L' + (cx - w / 2 + 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 1) + ',' + (y0 + h * (1 - lvl)) + ' Z', fill:warna }, g);
  svEl('path', { d:'M' + (cx - w / 2) + ',' + y0 + ' L' + (cx - w / 2 + 6) + ',' + (y0 + h) + ' L' + (cx + w / 2 - 6) + ',' + (y0 + h) + ' L' + (cx + w / 2) + ',' + y0, fill:'none', stroke:'#B7C9E8', 'stroke-width':4, 'stroke-linejoin':'round', 'stroke-linecap':'round' }, g);
  // lempeng
  const sh = 170 * (1 - 0.35 * a), sy = y0 + 14;
  svEl('rect', { x:cx - 14, y:sy, width:28, height:sh, rx:3, fill:M.col, stroke:'#5C6B85', 'stroke-width':2 }, g);
  if (H.bereaksi && L.ion !== 'H') svEl('rect', { x:cx - 14 - 3 * a, y:sy + 80, width:28 + 6 * a, height:Math.max(0, (sh - 90)) * a, rx:3, fill:L.koag, opacity:0.9 }, g);
  svEl('line', { x1:cx, y1:sy - 30, x2:cx, y2:sy, stroke:'#8B95A8', 'stroke-width':3 }, g);
  if (H.bereaksi && L.ion === 'H' && f > 0.05) { const nb = Math.round(3 + H.Es * 3); for (let k = 0; k < nb; k++) svEl('circle', { cx:cx + (k % 2 ? 16 : -16) + Math.sin(labS.tick * 0.1 + k) * 4, cy:y0 + h - 20 - ((labS.tick * (1 + H.Es * 0.6) + k * 23) % 160), r:3 + (k % 3), fill:'rgba(255,255,255,.8)', stroke:'#6B7C99', 'stroke-width':1 }, g); }
  if (H.bereaksi && L.ion === 'Ag' && a > 0.3) for (let k = 0; k < 7; k++) svEl('line', { x1:cx + 14, y1:sy + 90 + k * 12, x2:cx + 14 + 12 * a, y2:sy + 86 + k * 12, stroke:'#F4F6FA', 'stroke-width':2 }, g);
  teks(g, 190, 384, !V.started ? 'tekan Celupkan logam' : (f < 1 ? 'bereaksi...' : (H.sama ? 'zat sama: tidak ada perubahan' : (H.bereaksi ? 'REAKSI BERLANGSUNG' : 'TIDAK BEREAKSI'))), { s:12.5, c:f >= 1 && V.started ? (H.bereaksi ? '#4ADE80' : '#FF9A8A') : '#AEC0E0', a:'middle' });
  // kartu
  const r = $L('vRows'); r.innerHTML = '';
  VOLTA.forEach((v, i) => {
    const x = 384 + (i % 8) * 40, y = 98 + Math.floor(i / 8) * 34, isM = v[0] === M.nm, isI = v[0] === L.ion;
    svEl('rect', { x:x, y:y, width:36, height:28, rx:7, fill:isM ? 'rgba(255,178,122,.35)' : (isI ? 'rgba(142,193,255,.35)' : 'rgba(255,255,255,.07)'), stroke:isM ? '#FFB27A' : (isI ? '#8EC1FF' : 'rgba(255,255,255,.22)'), 'stroke-width':isM || isI ? 2.5 : 1 }, r);
    teks(r, x + 18, y + 19, v[0], { s:12, c:v[0] === 'H' ? '#FFB27A' : '#fff', a:'middle' });
  });
  teks(r, 392, 176, 'makin kiri: reduktor makin kuat', { s:9.5, c:'#AEC0E0', w:700 }); teks(r, 696, 176, '■ logam  ■ ion', { s:9.5, c:'#8EC1FF', a:'end', w:700 });
  baris(r, 204, 'E° ' + (L.ion === 'H' ? '2H⁺/H₂' : ionStr(L.ion, L.z) + '/' + L.ion) + ' (direduksi)', fm(L.E) + ' V', '#8EC1FF');
  baris(r, 226, 'E° ' + ionStr(M.nm, M.z) + '/' + M.nm + ' (dioksidasi)', fm(M.E) + ' V', '#FFB27A');
  baris(r, 252, 'E° sel = E°(reduksi) − E°(oksidasi)', H.sama ? '–' : (H.Es >= 0 ? '+' : '') + fm(H.Es) + ' V', H.bereaksi ? '#4ADE80' : '#FF9A8A');
  svEl('line', { x1:392, y1:264, x2:696, y2:264, stroke:'rgba(255,255,255,.14)' }, r);
  if (V.started && f >= 1 || labS.mikro) {
    teks(r, 544, 284, H.sama ? 'logam dan ion sama: tidak ada reaksi' : (H.bereaksi ? 'Spontan: ' + M.nm + ' mereduksi ' + (L.ion === 'H' ? 'H⁺' : ionStr(L.ion, L.z)) : 'Tidak spontan: ' + M.nm + ' di kanan ' + L.ion + ' dalam deret'), { s:11, c:H.bereaksi ? '#4ADE80' : '#FF9A8A', a:'middle', maxW:320 });
    if (H.bereaksi) {
      teks(r, 544, 310, H.eq, { s:13.5, c:'#fff', a:'middle', f:'Fraunces,Georgia,serif', maxW:330 });
      teks(r, 544, 334, 'oksidasi: ' + H.oks, { s:10.5, c:'#FFB27A', a:'middle', w:700, maxW:330 });
      teks(r, 544, 352, 'reduksi: ' + H.red, { s:10.5, c:'#8EC1FF', a:'middle', w:700, maxW:330 });
    }
  } else teks(r, 544, 300, 'Celupkan logam untuk melihat hasilnya', { s:11, c:'#8FA3C7', a:'middle', w:700 });
  teks(r, 544, 394, 'Diuji: ' + Object.keys(V.res).length + ' kombinasi', { s:10.5, c:'#FFE29A', a:'middle', w:700 });
  $L('lPillT').textContent = M.nm + ' + ' + L.nm;
  $L('lInfo1').textContent = V.started && f >= 1 ? (H.sama ? 'Zat sama: tidak ada perubahan' : (H.bereaksi ? 'Reaksi berlangsung: E° sel +' + fm(H.Es) + ' V' : 'Tidak bereaksi: E° sel ' + fm(H.Es) + ' V')) : 'Pilih logam dan larutan, lalu celupkan';
  $L('lInfo2').textContent = 'Logam di kiri mendesak ion logam di kanannya';
  const st = $L('lab-status'); st.textContent = V.run ? 'Bereaksi...' : (V.started ? 'Selesai' : 'Siap'); st.className = 'lab-status ' + (V.run || V.started ? 'on' : 'off');
}

/* ---------- Tata nama ---------- */
function tCatat(){
  const T = labS.t;
  if (T.jenis !== 'ion') return;
  const k = T.kat + '|' + T.an; if (!T.hist.includes(k)) T.hist.push(k);
  if (CAT[T.kat].var) T.lastVar = k;
}
function labTSet(k, v){ const T = labS.t; T[k] = v; tCatat(); labRender(); }
function tDraw(){
  const T = labS.t, g = $L('tDraw'); g.innerHTML = ''; const r = $L('tRows'); r.innerHTML = '';
  if (T.jenis === 'ion') {
    const C = CAT[T.kat], A = ANI[T.an], X = rumusIon(T.kat, T.an);
    teks(g, 190, 104, 'Senyawa ion: silang muatan', { s:13, c:'#AEC0E0', a:'middle', w:700 });
    [[90, C, ionStr(C.f, C.q), '#FFB27A'], [290, A, A.f + (A.q > 1 ? A.q + '−' : '−').replace('1', ''), '#8EC1FF']].forEach(([x, Z, lb, col]) => {
      svEl('rect', { x:x - 64, y:124, width:128, height:70, rx:14, fill:'rgba(255,255,255,.08)', stroke:col, 'stroke-width':3 }, g);
      teks(g, x, 170, lb, { s:Z.f.length > 3 ? 20 : 26, c:col, a:'middle', f:'Fraunces,Georgia,serif', maxW:116 });
    });
    svEl('line', { x1:90, y1:200, x2:290, y2:236, stroke:'#FF8A7A', 'stroke-width':3 }, g); svEl('line', { x1:290, y1:200, x2:90, y2:236, stroke:'#FF8A7A', 'stroke-width':3 }, g);
    teks(g, 190, 224, 'q' + '(kation) → indeks anion', { s:9.5, c:'#8FA3C7', a:'middle', w:700 });
    teks(g, 190, 272, X.f, { s:36, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
    teks(g, 190, 304, X.nm, { s:18, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:340 });
    teks(g, 190, 336, X.nc + '(' + sg(C.q) + ') + ' + X.na + '(−' + A.q + ') = ' + (X.nc * C.q - X.na * A.q), { s:12.5, c:'#fff', a:'middle', w:700 });
    teks(g, 190, 360, C.var ? 'logam berbiloks variabel: angka Romawi = muatan kation' : 'logam berbiloks tunggal: tanpa angka Romawi', { s:10.5, c:'#AEC0E0', a:'middle', w:700, maxW:340 });
    if (A.poly && X.na > 1) teks(g, 190, 380, 'ion poliatom diberi kurung bila indeks lebih dari 1', { s:10.5, c:'#FFB27A', a:'middle', w:700, maxW:340 });
    teks(r, 392, 100, 'Rumus dan nama yang sudah dibuat', { s:11, c:'#AEC0E0', w:700 });
    T.hist.slice(-12).forEach((k, i) => { const [c, a] = k.split('|'), x = rumusIon(c, a); teks(r, 392, 124 + i * 22, x.f, { s:12, c:'#fff', maxW:90 }); teks(r, 696, 124 + i * 22, x.nm, { s:11.5, c:'#FFE29A', a:'end', maxW:200 }); });
    if (!T.hist.length) teks(r, 544, 200, 'belum ada senyawa disusun', { s:11, c:'#8FA3C7', a:'middle', w:700 });
    teks(r, 544, 394, T.hist.length + ' senyawa · variabel: ' + (T.hist.some(k => CAT[k.split('|')[0]].var) ? 'ya' : 'belum'), { s:10.5, c:'#FFE29A', a:'middle', w:700 });
    $L('lPillT').textContent = X.f + ' · ' + X.nm;
    $L('lInfo1').textContent = 'Nama: ' + X.nm;
    $L('lInfo2').textContent = 'Nama kation + nama anion';
  } else {
    const K = KOV[T.kov], nm = namaKov(T.kov);
    teks(g, 190, 104, 'Senyawa kovalen biner', { s:13, c:'#AEC0E0', a:'middle', w:700 });
    teks(g, 190, 170, K.f, { s:46, c:'#4ADE80', a:'middle', f:'Fraunces,Georgia,serif' });
    teks(g, 190, 214, nm, { s:20, c:'#FFE29A', a:'middle', f:'Fraunces,Georgia,serif', maxW:340 });
    [[110, 'unsur pertama', K.n1 > 1 ? AWAL[K.n1] + '-' + K.e1 : K.e1 + ' (tanpa mono)'], [270, 'unsur kedua', awalan(K.n2, K.e2) + '-' + K.e2]].forEach(([x, jd, v], i) => {
      svEl('rect', { x:x - 76, y:250, width:152, height:70, rx:12, fill:'rgba(255,255,255,.07)', stroke:'rgba(255,255,255,.25)' }, g);
      teks(g, x, 272, jd, { s:10.5, c:'#AEC0E0', a:'middle', w:700 }); teks(g, x, 298, v, { s:13, c:'#fff', a:'middle', maxW:140 });
    });
    teks(g, 190, 346, 'mono = 1 · di = 2 · tri = 3 · tetra = 4 · penta = 5', { s:11, c:'#AEC0E0', a:'middle', w:700 });
    teks(g, 190, 370, 'unsur kedua berakhiran -ida', { s:11, c:'#FFB27A', a:'middle', w:700 });
    teks(r, 392, 100, 'Daftar senyawa kovalen', { s:11, c:'#AEC0E0', w:700 });
    KOV_IDS.forEach((id, i) => { const y = 124 + i * 22, sel = id === T.kov; if (sel) svEl('rect', { x:380, y:y - 14, width:328, height:19, rx:6, fill:'rgba(255,226,154,.16)' }, r); teks(r, 392, y, KOV[id].f, { s:12, c:sel ? '#FFE29A' : '#fff' }); teks(r, 696, y, namaKov(id), { s:11.5, c:sel ? '#FFE29A' : '#AEC0E0', a:'end', maxW:200 }); });
    $L('lPillT').textContent = K.f + ' · ' + nm;
    $L('lInfo1').textContent = 'Nama: ' + nm;
    $L('lInfo2').textContent = 'Awalan angka Yunani; mono tidak untuk unsur pertama';
  }
  const st = $L('lab-status'); st.textContent = T.jenis === 'ion' ? 'Senyawa ion' : 'Senyawa kovalen'; st.className = 'lab-status on';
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
  b.textContent = '🔬 Mode Langkah: ' + (labS.mikro ? 'hidup' : 'mati');
  if (labS.mikro) labToast('🔬 Langkah perhitungan ditampilkan.');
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
function labGantiMode(id){ labS.mode = id; if (id === 't') tCatat(); labRender(); }
function labRenderPanel(){
  const gm = $L('grid-mode'); gm.innerHTML = '';
  LAB_MODE.forEach(m => labChip(gm, m.nama, '', labS.mode === m.id, () => labGantiMode(m.id)));
  $L('rakit-dyn').innerHTML = '';
  const rb = $L('run-btn'); rb.style.display = 'none';
  if (labS.mode === 'b') {
    const B = labS.b;
    const g1 = labSec('🧪 Spesies', 'pilih satu', 'rx-grid cols5');
    BIL_IDS.forEach(id => labChip(g1, BIL[id].f, '', B.sp === id, () => labBPilih(id)));
    const g2 = labSec('🎯 Biloks ' + BIL[B.sp].t, 'pilih jawabanmu', 'rx-grid cols6');
    BIL_PIL.forEach(v => labChip(g2, sg(v), '', B.pilih === v, () => labBJawab(v)));
  } else if (labS.mode === 's') {
    const S = labS, R = RX[S.s.rx];
    const g1 = labSec('⚗️ Reaksi', '', 'rx-grid cols4');
    RX_IDS.forEach(id => labChip(g1, RX[id].nm, S.s.solved.includes(id) ? '✔' : '', S.s.rx === id, () => labSRx(id)));
    R.L.concat(R.P).forEach((sp, i) => { const g = labSec('Koefisien ' + sp[0], i < R.L.length ? 'pereaksi' : 'produk', 'rx-grid cols3'); labChip(g, '−', '', false, () => labSKoef(i, -1), true, S.s.c[i] <= 1); labChip(g, String(S.s.c[i]), '', true, () => {}, false, false); labChip(g, '+', '', false, () => labSKoef(i, 1), true, S.s.c[i] >= 16); });
  } else if (labS.mode === 'v') {
    const V = labS.v;
    rb.style.display = ''; rb.disabled = V.run; rb.textContent = V.run ? '⏳ Bereaksi...' : '▶ Celupkan logam';
    const g1 = labSec('🔩 Lempeng logam', '', 'rx-grid cols3');
    LOGAM_IDS.forEach(id => labChip(g1, LOGAM[id].nm, '', V.m === id, () => labVSet('m', id)));
    const g2 = labSec('🧪 Larutan', '', 'rx-grid cols3');
    LAR_IDS.forEach(id => labChip(g2, LAR[id].nm, '', V.s === id, () => labVSet('s', id)));
  } else {
    const T = labS.t;
    const g0 = labSec('📚 Jenis senyawa', '', 'rx-grid cols2');
    labChip(g0, 'Senyawa ion', '', T.jenis === 'ion', () => labTSet('jenis', 'ion')); labChip(g0, 'Senyawa kovalen', '', T.jenis === 'kov', () => labTSet('jenis', 'kov'));
    if (T.jenis === 'ion') {
      const g1 = labSec('➕ Kation', '', 'rx-grid cols4');
      CAT_IDS.forEach(id => labChip(g1, ionStr(CAT[id].f, CAT[id].q), '', T.kat === id, () => labTSet('kat', id)));
      const g2 = labSec('➖ Anion', '', 'rx-grid cols4');
      ANI_IDS.forEach(id => labChip(g2, ANI[id].f + (ANI[id].q > 1 ? ANI[id].q : '') + '⁻', '', T.an === id, () => labTSet('an', id)));
    } else {
      const g3 = labSec('🔤 Senyawa', '', 'rx-grid cols4');
      KOV_IDS.forEach(id => labChip(g3, KOV[id].f, '', T.kov === id, () => labTSet('kov', id)));
    }
  }
}
function labRender(){
  const m = labS.mode;
  $L('scB').style.display = m === 'b' ? '' : 'none';
  $L('scS').style.display = m === 's' ? '' : 'none';
  $L('scV').style.display = m === 'v' ? '' : 'none';
  $L('scT').style.display = m === 't' ? '' : 'none';
  labRenderPanel();
  labDrawMode();
  labIsiData(); labRenderMisi();
}
function labDrawMode(){ const m = labS.mode; if (m === 'b') bDraw(); else if (m === 's') sDraw(); else if (m === 'v') vDraw(); else tDraw(); }
function labJalankan(){ if (labS.mode === 'v') labVJalan(); }

setInterval(() => {
  if (!labAktif()) return;
  labS.tick++;
  const V = labS.v;
  if (V.run) { V.t += 0.04; if (V.t >= T_V) { V.t = T_V; V.run = false; vSelesai(); labRenderPanel(); labIsiData(); labRenderMisi(); } if (labS.mode === 'v') vDraw(); }
  else if (labS.mode === 'v' && V.started && labS.tick % 2 === 0) vDraw();
}, 40);

/* ---------- Tab Data ---------- */
function labIsiData(){
  const info = $L('d-info'), hit = $L('d-hitung'), it = $L('d-info-t'), ht = $L('d-hitung-t'), am = $L('d-amati');
  const a = [];
  if (labS.mode === 'b') {
    const B = labS.b, S = BIL[B.sp], H = biloksHit(B.sp);
    it.textContent = '🧪 Spesies'; ht.textContent = '🧮 Perhitungan';
    info.innerHTML = '<div class="hasil-baris">' + S.f + ' (' + S.nm + ')<br>Muatan: ' + sg(S.q).replace('+0', '0') + '</div>';
    hit.innerHTML = '<div class="hasil-baris">Biloks ' + S.t + (B.benar.includes(B.sp) ? ' = ' + sg(H.x) : ' = ?') + '<br>Dijawab benar: ' + B.benar.length + ' spesies</div>';
    a.push('Jumlah biloks semua atom sama dengan muatan zat atau ion.');
    a.push('H +1 (hidrida −1), O −2 (peroksida −1), logam IA +1, IIA +2.');
  } else if (labS.mode === 's') {
    const H = sHitung();
    it.textContent = '⚗️ Reaksi'; ht.textContent = '🧮 Status';
    info.innerHTML = '<div class="hasil-baris">' + H.R.nm + '</div>';
    hit.innerHTML = '<div class="hasil-baris">' + (H.setara && H.sederhana ? 'Setara · oksidator ' + H.R.oks + ' · reduktor ' + H.R.red : 'Belum setara') + '</div>';
    a.push('Setarakan jumlah atom dan juga muatan.');
    a.push('Elektron yang dilepas reduktor sama dengan yang diterima oksidator.');
  } else if (labS.mode === 'v') {
    const H = vHit();
    it.textContent = '🔩 Percobaan'; ht.textContent = '🧮 Prediksi';
    info.innerHTML = '<div class="hasil-baris">' + H.M.nm + ' dalam ' + H.L.nm + '</div>';
    hit.innerHTML = '<div class="hasil-baris">E° sel = ' + (H.sama ? '–' : (H.Es >= 0 ? '+' : '') + fm(H.Es) + ' V') + '<br>' + (H.sama ? 'tidak ada reaksi' : (H.bereaksi ? 'reaksi berlangsung' : 'tidak berlangsung')) + '</div>';
    a.push('Logam yang lebih ke kiri dalam deret Volta mereduksi ion logam di kanannya.');
    a.push('Logam di kiri H menghasilkan gas H₂ dengan asam encer.');
  } else {
    const T = labS.t;
    it.textContent = '🔤 Senyawa'; ht.textContent = '🧮 Nama';
    if (T.jenis === 'ion') { const X = rumusIon(T.kat, T.an); info.innerHTML = '<div class="hasil-baris">' + X.f + '</div>'; hit.innerHTML = '<div class="hasil-baris">' + X.nm + '</div>'; }
    else { info.innerHTML = '<div class="hasil-baris">' + KOV[T.kov].f + '</div>'; hit.innerHTML = '<div class="hasil-baris">' + namaKov(T.kov) + '</div>'; }
    a.push('Senyawa ion: nama kation lalu anion; angka Romawi untuk logam berbiloks variabel.');
    a.push('Senyawa kovalen: awalan angka Yunani; mono tidak dipakai untuk unsur pertama.');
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
  const S = labS.s, V = labS.v, T = labS.t;
  // M3
  const rk = S.solved.includes('r5') ? 'r5' : (S.solved.includes('r6') ? 'r6' : null);
  if (rk && labS.m3key !== rk) {
    labS.m3key = rk; const R = RX[rk];
    labS.m3opt = labAcak([{ t:R.oks, b:true }, { t:R.red, b:false }, { t:'H⁺', b:false }, { t:'H₂O', b:false }]);
    labS.m3tanya = 'Pada reaksi ' + R.nm + ' dalam suasana asam, zat yang bertindak sebagai OKSIDATOR (mengalami reduksi) adalah ...';
  }
  labS.m3kuis = labKuis('m3-quiz', labS.misi[2], 'Oksidator adalah zat yang tereduksi: biloksnya turun.', !!rk, 'Setarakan MnO₄⁻ + Fe²⁺ atau Cr₂O₇²⁻ + Fe²⁺.', labS.m3tanya || '', labS.m3opt || [], 'labJawabM3', labS.m3key, labS.m3kuis);
  // M4
  if (!labS.m4opt) labS.m4opt = labAcak([
    { t:'Zn berada di kiri Cu dalam deret Volta (E° lebih negatif), sedangkan Cu di kanan Zn sehingga tidak dapat mereduksi Zn²⁺', b:true },
    { t:'Cu tidak larut dalam air', b:false }, { t:'ZnSO₄ adalah asam kuat', b:false }, { t:'Zn²⁺ lebih mudah direduksi daripada Cu²⁺', b:false }]);
  const ok4 = V.res['zn|cuso4'] === true && V.res['cu|znso4'] === false;
  labKuis('m4-quiz', labS.misi[3], 'Reaksi spontan hanya bila E° sel positif.', ok4, 'Uji Zn dalam CuSO₄ dan Cu dalam ZnSO₄.', 'Zn dapat mendesak Cu²⁺ dari CuSO₄, tetapi Cu tidak dapat mendesak Zn²⁺ dari ZnSO₄. Penyebabnya ...', labS.m4opt, 'labJawabM4', 'm4', 'm4');
  // M5
  const ok5 = T.hist.length >= 3 && !!T.lastVar;
  if (ok5 && T.lastVar) {
    const key = T.lastVar + '|' + T.hist.length;
    if (labS.m5key !== key) {
      labS.m5key = key; const [c, a] = T.lastVar.split('|'), C = CAT[c], A = ANI[a], X = rumusIon(c, a);
      const prefix = (n) => AWAL[n] || '';
      const salah = uniq([C.dasar + '(' + C.alt + ') ' + A.nm, C.dasar + ' ' + A.nm, prefix(X.nc === 1 ? 2 : X.nc) + C.dasar + ' ' + prefix(X.na === 1 ? 2 : X.na) + A.nm]).filter(x => x !== X.nm);
      labS.m5opt = labAcak([{ t:X.nm, b:true }].concat(salah.slice(0, 3).map(t => ({ t, b:false }))));
      labS.m5tanya = 'Senyawa <b>' + X.f + '</b> bernama ...';
    }
  }
  labS.m5kuis = labKuis('m5-quiz', labS.misi[4], 'Angka Romawi menyatakan muatan logam.', ok5, 'Susun 3 senyawa ion, termasuk satu logam besi atau tembaga.', labS.m5tanya || '', labS.m5opt || [], 'labJawabM5', labS.m5key, labS.m5kuis);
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
function labJawabM3(i){ labJawab('m3-quiz', labS.m3opt, i, 'm3-fb', 'Tepat! Oksidator tereduksi dan biloksnya turun.', 'Belum tepat. Cari zat yang biloksnya turun.', 2, '🎉 Misi 3 selesai! Kamu menentukan oksidator.'); }
function labJawabM4(i){ labJawab('m4-quiz', labS.m4opt, i, 'm4-fb', 'Benar! E° sel Zn–Cu²⁺ positif, Cu–Zn²⁺ negatif.', 'Belum tepat. Bandingkan posisi Zn dan Cu dalam deret Volta.', 3, '🎉 Misi 4 selesai! Kamu menerapkan deret Volta.'); }
function labJawabM5(i){ labJawab('m5-quiz', labS.m5opt, i, 'm5-fb', 'Tepat! Angka Romawi sama dengan muatan kation.', 'Belum tepat. Hitung muatan logam dari rumusnya.', 4, '🎉 Misi 5 selesai! Kamu memberi nama senyawa.'); }

/* ---------- LKPD, reset, toast, selesai ---------- */
function labCatat(){
  labS.catatNo++;
  const item = document.createElement('div'); item.className = 'lab-log-item';
  let isi = '';
  if (labS.mode === 'b') { const B = labS.b, H = biloksHit(B.sp); isi = '<b>Biloks</b> · ' + BIL[B.sp].f + '<br>biloks ' + BIL[B.sp].t + ' = ' + sg(H.x); }
  else if (labS.mode === 's') { const H = sHitung(), S = labS.s; isi = '<b>Penyetaraan</b> · ' + H.R.nm + '<br>' + H.R.L.map((s, i) => koef(S.c[i], s[0])).join(' + ') + ' → ' + H.R.P.map((s, i) => koef(S.c[H.nL + i], s[0])).join(' + ') + (H.setara ? ' (setara)' : ' (belum)'); }
  else if (labS.mode === 'v') { const H = vHit(); isi = '<b>Deret Volta</b> · ' + H.M.nm + ' dalam ' + H.L.nm + '<br>' + (H.sama ? 'tidak ada reaksi' : (H.bereaksi ? 'berlangsung: ' + H.eq : 'tidak berlangsung')) + ', E° sel ' + (H.sama ? '–' : fm(H.Es) + ' V'); }
  else { const T = labS.t; isi = T.jenis === 'ion' ? '<b>Tata nama</b> · ' + rumusIon(T.kat, T.an).f + '<br>' + rumusIon(T.kat, T.an).nm : '<b>Tata nama</b> · ' + KOV[T.kov].f + '<br>' + namaKov(T.kov); }
  item.innerHTML = '<b>No. ' + labS.catatNo + '</b> · ' + isi;
  const log = $L('lab-log'); log.insertBefore(item, log.firstChild);
  while (log.children.length > 10) log.removeChild(log.lastChild);
  labToast('📓 Pengamatan berhasil dicatat ke LKPD!');
}
function labReset(){
  labS.mode = 'b';
  labS.b = { sp:'h2so4', pilih:null, msg:'', benar:[], salah:0 };
  labS.s = { rx:'r1', c:RX.r1.c.map(() => 1), solved:[] };
  labS.v = { m:'zn', s:'cuso4', run:false, t:0, started:false, res:{} };
  labS.t = { jenis:'ion', kat:'na', an:'cl', kov:'co2', hist:[], lastVar:null };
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
  else if (s >= 60) kal = 'Bagus! Terus berlatih menyetarakan reaksi redoks.';
  else kal = 'Ayo selesaikan semua misi untuk meraih skor penuh!';
  $L('lab-akhir-kal').textContent = kal;
  openModal('modal-lab'); sfx('win');
}

(function labInit(){
  if (!$L('scr-lab')) return;
  labRender(); labUpdateMisiCount();
})();
