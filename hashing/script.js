/* =========================================================
   HashLab — Hash Tabloları & Double Hashing
   Hiçbir kütüphane gerektirmez; index.html'i açmanız yeterli.
   ========================================================= */
'use strict';

/* ---------------- Yardımcılar ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(res => setTimeout(res, ms));
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const largestPrimeBelow = n => { for (let p = n - 1; p >= 2; p--) if (isPrime(p)) return p; return 2; };
const primesBelow = n => { const r = []; for (let p = 2; p < n; p++) if (isPrime(p)) r.push(p); return r; };
const mod = (a, m) => ((a % m) + m) % m;

function centerIn(el, container) {
  const a = el.getBoundingClientRect(), b = container.getBoundingClientRect();
  return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
}
function placeAt(token, container, el) {
  const p = centerIn(el, container);
  token.style.transitionDuration = '0ms';
  token.style.left = p.x + 'px';
  token.style.top = p.y + 'px';
  void token.offsetWidth; // reflow
}
async function flyTo(token, container, el, dur) {
  const p = centerIn(el, container);
  token.style.transitionDuration = dur + 'ms';
  token.style.left = p.x + 'px';
  token.style.top = p.y + 'px';
  await sleep(dur + 20);
}
function retrigger(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}
function confetti(n = 60) {
  const colors = ['#22d3ee', '#f472b6', '#a78bfa', '#34d399', '#fbbf24'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
    c.style.animationDelay = Math.random() * 0.4 + 's';
    c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4200);
  }
}

/* ---------------- Sayfa genel: reveal & nav ---------------- */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08 });
$$('.reveal').forEach(el => revealObs.observe(el));

const navObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('section[id]').forEach(s => navObs.observe(s));

/* =========================================================
   HERO: uçuşan sayılar + canlı mini tablo
   ========================================================= */
(function hero() {
  const box = $('#floatingKeys');
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span');
    s.textContent = randInt(1, 999);
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = 14 + Math.random() * 26 + 'px';
    s.style.animationDuration = 9 + Math.random() * 12 + 's';
    s.style.animationDelay = -Math.random() * 20 + 's';
    box.appendChild(s);
  }

  const M = 7, table = $('#heroTable'), cap = $('#heroCaption');
  const vals = Array(M).fill(null);
  for (let i = 0; i < M; i++) {
    table.insertAdjacentHTML('beforeend',
      `<div class="hero-col"><div class="hero-cell" data-i="${i}"></div><div class="hero-idx">${i}</div></div>`);
  }
  const cols = $$('.hero-col', table);
  let filledRounds = 0;

  setInterval(() => {
    if (document.hidden) return;
    if (vals.every(v => v !== null)) {
      filledRounds++;
      if (filledRounds > 2) {
        vals.fill(null);
        $$('.hero-cell', table).forEach(c => { c.textContent = ''; c.classList.remove('filled'); });
        cap.textContent = 'Tablo temizlendi, yeniden başlıyoruz…';
        filledRounds = 0;
        return;
      }
    }
    const k = randInt(10, 99), idx = k % M;
    const drop = document.createElement('div');
    drop.className = 'hero-drop';
    drop.textContent = k;
    cols[idx].appendChild(drop);
    setTimeout(() => {
      drop.remove();
      const cell = cols[idx].querySelector('.hero-cell');
      if (vals[idx] !== null) {
        retrigger(cell, 'hit', 500);
        cap.innerHTML = `${k} mod 7 = ${idx} → <span class="c-red">ÇAKIŞMA!</span> (${vals[idx]} zaten orada)`;
      } else {
        vals[idx] = k;
        cell.textContent = k;
        cell.classList.add('filled');
        cap.innerHTML = `${k} mod 7 = <span class="c-green">${idx}</span> → yerleşti`;
      }
    }, 780);
  }, 1500);
})();

/* =========================================================
   01: HASH MAKİNESİ
   ========================================================= */
const machine = { busy: false };
function buildMachineTable() {
  const m = +$('#mSize').value, t = $('#mTable');
  t.innerHTML = '';
  for (let i = 0; i < m; i++) t.insertAdjacentHTML('beforeend', `<div class="m-cell" data-i="${i}"><span class="m-val"></span><span class="m-idx">${i}</span></div>`);
  $('#mFormula').textContent = `h(k) = k mod ${m}`;
}
$('#mSize').addEventListener('change', () => { if (!machine.busy) buildMachineTable(); });
buildMachineTable();

$('#mRun').addEventListener('click', async () => {
  if (machine.busy) return;
  const k = parseInt($('#mKeyInput').value, 10);
  if (isNaN(k) || k < 0) { retrigger($('#mKeyInput'), 'wrong', 500); return; }
  machine.busy = true;
  const stage = $('#machineStage'), key = $('#mKey'), mach = $('#machine'), msg = $('#mMsg');
  const m = +$('#mSize').value;

  key.textContent = k;
  key.className = 'm-key';
  placeAt(key, stage, $('#mStart'));
  key.classList.add('show');
  msg.innerHTML = `${k} anahtarı hash fonksiyonuna giriyor…`;
  await sleep(350);
  await flyTo(key, stage, mach, 700);
  key.classList.add('inside');
  mach.classList.add('working');
  $('#mFormula').innerHTML = `h(${k}) = ${k} mod ${m}`;
  await sleep(1000);
  const idx = k % m;
  $('#mFormula').innerHTML = `h(${k}) = ${k} mod ${m} = <b>${idx}</b>`;
  mach.classList.remove('working');
  key.classList.remove('inside');
  msg.innerHTML = `${k} ÷ ${m} işleminden kalan <b>${idx}</b> → anahtar ${idx} numaralı hücreye gidiyor.`;
  await sleep(500);
  const cell = $(`#mTable .m-cell[data-i="${idx}"]`);
  await flyTo(key, stage, cell, 750);
  const val = cell.querySelector('.m-val');
  if (val.textContent !== '' && val.textContent !== String(k)) {
    key.classList.add('bad');
    retrigger(cell, 'hit', 700);
    cell.style.animation = 'shake .5s';
    setTimeout(() => (cell.style.animation = ''), 520);
    msg.innerHTML = `⚠️ <span class="c-red"><b>Çakışma!</b></span> ${idx}. hücrede zaten <b>${val.textContent}</b> var. Bunu bir sonraki bölümde çözeceğiz.`;
    await sleep(1100);
  } else {
    val.textContent = k;
    cell.style.animation = 'pop .5s';
    setTimeout(() => (cell.style.animation = ''), 520);
    msg.innerHTML = `✅ <b>${k}</b> anahtarı <b>${idx}</b>. hücreye yerleşti. Şimdi aynı hücreye düşecek başka bir sayı dene (ör. ${k + m}).`;
    await sleep(300);
  }
  key.className = 'm-key';
  $('#mKeyInput').value = randInt(1, 99);
  machine.busy = false;
});

/* =========================================================
   02: ÇAKIŞMA DEMOSU
   ========================================================= */
(function collision() {
  const M = 11, t = $('#colTable');
  const build = () => {
    t.innerHTML = '';
    for (let i = 0; i < M; i++) t.insertAdjacentHTML('beforeend', `<div class="m-cell" data-i="${i}"><span class="m-val"></span><span class="m-idx">${i}</span></div>`);
  };
  build();
  let busy = false;
  $('#colRun').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    build();
    const stage = $('#colStage'), tok = $('#colKey'), f = $('#colFormula'), msg = $('#colMsg'), boom = $('#colBoom');
    for (const k of [15, 26]) {
      const idx = k % M;
      tok.textContent = k;
      tok.className = 'token';
      placeAt(tok, stage, $('#colStart'));
      tok.classList.add('show');
      f.innerHTML = `h(${k}) = ${k} mod ${M} = ?`;
      await sleep(700);
      f.innerHTML = `h(${k}) = ${k} mod ${M} = <span class="c-amber"><b>${idx}</b></span>`;
      await sleep(600);
      const cell = $(`.m-cell[data-i="${idx}"]`, t);
      await flyTo(tok, stage, cell, 800);
      const v = cell.querySelector('.m-val');
      if (v.textContent === '') {
        v.textContent = k;
        cell.style.animation = 'pop .5s';
        msg.innerHTML = `✅ 15 → 4. hücreye yerleşti.`;
        tok.classList.remove('show');
        await sleep(700);
        cell.style.animation = '';
      } else {
        tok.classList.add('bad');
        const p = centerIn(cell, stage);
        boom.style.left = p.x + 'px';
        boom.style.top = p.y + 'px';
        retrigger(boom, 'go');
        cell.style.animation = 'shake .5s';
        cell.style.borderColor = 'var(--red)';
        cell.style.boxShadow = '0 0 26px rgba(248,113,113,.8)';
        msg.innerHTML = `💥 <span class="c-red"><b>ÇAKIŞMA!</b></span> 26 da 4. hücreye gitmek istiyor ama orada 15 var. <b>26 nereye gitmeli?</b> → Çakışma çözüm yöntemleri!`;
        await sleep(1600);
        tok.classList.remove('show');
        cell.style.animation = '';
      }
    }
    busy = false;
  });
})();

/* =========================================================
   03: YÖNTEM KARTLARINDAKİ MİNİ ANİMASYONLAR
   ========================================================= */
(function minis() {
  const N = 7;
  const defs = {
    miniLinear: { occ: [2, 3, 4], seq: [2, 3, 4, 5] },
    miniQuad: { occ: [2, 3, 6], seq: [2, 3, 6, 4] },   // 2, 2+1, 2+4, 2+9=11→4
    miniDouble: { occ: [2, 5, 1], seq: [2, 5, 1, 4] }  // h2=3: 2, 5, 8→1, 11→4
  };
  Object.entries(defs).forEach(([id, d]) => {
    const box = $('#' + id);
    const run = async () => {
      box.innerHTML = '';
      for (let i = 0; i < N; i++) box.insertAdjacentHTML('beforeend', `<div class="mini-cell ${d.occ.includes(i) ? 'occ' : ''}"><span class="mi">${i}</span></div>`);
      const cells = $$('.mini-cell', box);
      await sleep(700);
      for (let s = 0; s < d.seq.length; s++) {
        const c = cells[d.seq[s]];
        c.insertAdjacentHTML('beforeend', `<span class="step">i=${s}</span>`);
        c.classList.add(d.occ.includes(d.seq[s]) ? 'hit' : 'land');
        await sleep(750);
      }
      await sleep(1500);
      run();
    };
    run();
  });

  // Zincirleme: aynı kovaya düğümler eklenir
  const box = $('#miniChain');
  const keys = [9, 16, 23];
  const runChain = async () => {
    box.innerHTML = '';
    for (let i = 0; i < N; i++) box.insertAdjacentHTML('beforeend', `<div class="mc-col"><div class="mini-cell ${i === 2 ? 'occ' : ''}"><span class="mi">${i}</span></div></div>`);
    const col = $$('.mc-col', box)[2];
    await sleep(700);
    for (const k of keys) {
      col.insertAdjacentHTML('beforeend', `<div class="mc-node">${k}</div>`);
      await sleep(900);
    }
    await sleep(1500);
    runChain();
  };
  runChain();
})();

/* =========================================================
   04: SİMÜLATÖR
   ========================================================= */
const DEL = '__DEL__';
const PRESET = [14, 17, 25, 37, 34, 16, 26];
const S = { m: 11, R: 7, method: 'double', table: [], busy: false, inserts: 0, probes: 0, stepMode: false, nextResolver: null };
const METHOD_NAMES = { chaining: 'Ayrı Zincirleme', linear: 'Doğrusal Sondalama', quadratic: 'Karesel Sondalama', double: 'Double Hashing' };

const speed = () => parseFloat($('#simSpeed').value);
const T = ms => sleep(ms / speed());
const flyDur = () => 560 / speed();
const stage = () => $('#simStage');
const tok = () => $('#simToken');

async function pause(ms) {
  if (S.stepMode) {
    const b = $('#btnNext');
    b.disabled = false;
    b.classList.add('pulse');
    await new Promise(r => (S.nextResolver = r));
    b.disabled = true;
    b.classList.remove('pulse');
  } else {
    await T(ms);
  }
}
$('#btnNext').addEventListener('click', () => {
  if (S.nextResolver) { const r = S.nextResolver; S.nextResolver = null; r(); }
});
$('#stepMode').addEventListener('change', e => {
  S.stepMode = e.target.checked;
  if (!S.stepMode && S.nextResolver) { const r = S.nextResolver; S.nextResolver = null; r(); }
});
$('#simSpeed').addEventListener('input', e => ($('#speedVal').textContent = e.target.value + 'x'));

/* --- hash fonksiyonları --- */
const h1 = k => k % S.m;
const h2 = k => S.R - (k % S.R);
function probeIndex(k, i) {
  switch (S.method) {
    case 'linear': return (h1(k) + i) % S.m;
    case 'quadratic': return (h1(k) + i * i) % S.m;
    case 'double': return (h1(k) + i * h2(k)) % S.m;
  }
  return h1(k);
}
function probeText(k, i) {
  const a = h1(k), idx = probeIndex(k, i);
  switch (S.method) {
    case 'linear': return `i=${i}: (${a} + ${i}) mod ${S.m} = <b>${idx}</b>`;
    case 'quadratic': return `i=${i}: (${a} + ${i}²) mod ${S.m} = ${a + i * i} mod ${S.m} = <b>${idx}</b>`;
    case 'double': return `i=${i}: (${a} + ${i}·${h2(k)}) mod ${S.m} = ${a + i * h2(k)} mod ${S.m} = <b>${idx}</b>`;
  }
  return '';
}

/* --- arayüz kurulum --- */
function fillR() {
  const m = +$('#simM').value, sel = $('#simR');
  const primes = primesBelow(m);
  sel.innerHTML = primes.map(p => `<option value="${p}">${p}</option>`).join('');
  sel.value = largestPrimeBelow(m);
}
function updateMethodInfo() {
  const box = $('#methodInfo');
  let html = '';
  switch (S.method) {
    case 'chaining': html = `h(k) = k mod ${S.m} → T[h(k)] bağlı listesinin sonuna ekle`; break;
    case 'linear': html = `h(k, i) = (k mod ${S.m} + i) mod ${S.m}`; break;
    case 'quadratic': html = `h(k, i) = (k mod ${S.m} + i²) mod ${S.m}`; break;
    case 'double': html = `h₁(k) = k mod ${S.m} &nbsp;|&nbsp; h₂(k) = ${S.R} − (k mod ${S.R}) &nbsp;|&nbsp; h(k, i) = (h₁ + i·h₂) mod ${S.m}`; break;
  }
  if (S.method === 'double' && !isPrime(S.m)) {
    html += `<span class="warn">⚠️ m = ${S.m} asal değil! Bazı anahtarlar için h₂ ile m ortak bölene sahip olur ve sonda dizisi tüm hücreleri gezemez. (Ör. bir anahtar döngüye girebilir — dene!)</span>`;
  }
  if (S.method === 'quadratic') {
    html += `<span class="warn">ℹ️ Karesel sondalama her zaman tüm hücreleri gezmez. α &gt; 0.5 olduğunda boş yer varken bile ekleme başarısız olabilir.</span>`;
  }
  box.innerHTML = html;
}
function simReset(silent) {
  S.m = +$('#simM').value;
  S.method = $('#simMethod').value;
  S.R = +$('#simR').value;
  $('#rWrap').style.display = S.method === 'double' ? '' : 'none';
  S.table = S.method === 'chaining' ? Array.from({ length: S.m }, () => []) : Array(S.m).fill(null);
  S.inserts = 0;
  S.probes = 0;
  renderSimTable();
  updateStats();
  clearFormula();
  updateMethodInfo();
  if (!silent) log(`Tablo sıfırlandı: <b>${METHOD_NAMES[S.method]}</b>, m = ${S.m}${S.method === 'double' ? ', R = ' + S.R : ''}`, 'info');
}
function renderSimTable() {
  const t = $('#simTable');
  t.innerHTML = '';
  for (let i = 0; i < S.m; i++) {
    t.insertAdjacentHTML('beforeend',
      `<div class="sim-col"><div class="sim-cell" data-i="${i}"><span class="idx">${i}</span><span class="val"></span></div><div class="chain" data-i="${i}"></div></div>`);
    paintCell(i);
  }
}
const cellEl = i => $(`#simTable .sim-cell[data-i="${i}"]`);
const chainEl = i => $(`#simTable .chain[data-i="${i}"]`);
function makeNode(k) {
  const n = document.createElement('div');
  n.className = 'node';
  n.textContent = k;
  n.dataset.k = k;
  return n;
}
function paintCell(i) {
  const c = cellEl(i), v = S.table[i], val = c.querySelector('.val');
  c.classList.remove('filled', 'deleted');
  if (S.method === 'chaining') {
    val.textContent = v.length ? '●' : '∅';
    if (v.length) c.classList.add('filled');
    const ch = chainEl(i);
    ch.innerHTML = '';
    v.forEach(k => ch.appendChild(makeNode(k)));
  } else if (v === null) {
    val.textContent = '';
  } else if (v === DEL) {
    val.textContent = 'DEL';
    c.classList.add('deleted');
  } else {
    val.textContent = v;
    c.classList.add('filled');
  }
}
function countKeys() {
  if (S.method === 'chaining') return S.table.reduce((s, c) => s + c.length, 0);
  return S.table.filter(v => v !== null && v !== DEL).length;
}
function hasKey(k) {
  if (S.method === 'chaining') return S.table.some(c => c.includes(k));
  return S.table.includes(k);
}
function updateStats() {
  const n = countKeys(), a = n / S.m;
  const set = (id, v) => {
    const el = $(id);
    if (el.textContent !== String(v)) { el.textContent = v; retrigger(el, 'bump', 450); }
  };
  set('#stN', n);
  set('#stM', S.m);
  set('#stA', a.toFixed(2));
  set('#stP', S.inserts ? (S.probes / S.inserts).toFixed(2) : '–');
  const fill = $('#loadFill');
  fill.style.width = Math.min(100, a * 100) + '%';
  fill.style.backgroundPosition = Math.min(100, a * 100) + '% 0';
}
function clearFormula(title) {
  $('#formulaBox').innerHTML = title ? `<div class="f-title">${title}</div>` : '<div class="f-empty">Bir işlem başlatın…</div>';
}
function fline(html, cls = '') {
  const d = document.createElement('div');
  d.className = 'f-line ' + cls;
  d.innerHTML = html;
  const box = $('#formulaBox');
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
  return d;
}
function log(html, type = 'info') {
  const li = document.createElement('li');
  li.className = 'log-' + type;
  li.innerHTML = html;
  $('#simLog').prepend(li);
}
function headerLines(k) {
  fline(`k = <b>${k}</b>`, 'info');
  fline(`h₁(${k}) = ${k} mod ${S.m} = <b class="c-cyan">${h1(k)}</b>`, 'info');
  if (S.method === 'double') fline(`h₂(${k}) = ${S.R} − (${k} mod ${S.R}) = ${S.R} − ${k % S.R} = <b class="c-pink">${h2(k)}</b>`, 'info');
}
function tokenStart(k, cls = '') {
  const t = tok();
  t.textContent = k;
  t.className = 'token';
  placeAt(t, stage(), $('#tokenHome'));
  t.className = 'token show ' + cls;
}
const tokenTo = (el, f = 1) => flyTo(tok(), stage(), el, flyDur() * f);

function setControls(on) {
  ['#btnInsert', '#btnSearch', '#btnDelete', '#btnRandom', '#btnPreset', '#btnClear', '#simMethod', '#simM', '#simR', '#simKey']
    .forEach(s => ($(s).disabled = !on));
}
async function runOp(fn) {
  if (S.busy) return;
  S.busy = true;
  setControls(false);
  try { await fn(); }
  finally {
    tok().className = 'token';
    S.busy = false;
    setControls(true);
    updateStats();
  }
}
function getKey() {
  const inp = $('#simKey'), k = parseInt(inp.value, 10);
  if (isNaN(k) || k < 0) { retrigger(inp, 'wrong', 500); return null; }
  return k;
}

/* --- EKLE --- */
async function simInsert(k) {
  clearFormula(`➕ Ekle: ${k}`);
  headerLines(k);
  tokenStart(k);
  await pause(350);

  if (S.method === 'chaining') {
    const idx = h1(k), cell = cellEl(idx), chain = S.table[idx];
    fline(`→ ${idx} numaralı kovaya git`);
    await tokenTo(cell);
    retrigger(cell, 'probing', 700);
    if (chain.includes(k)) { fline('Anahtar zaten listede!', 'bad'); log(`${k} zaten tabloda.`, 'warn'); await T(500); return; }
    if (chain.length) {
      fline(`Çakışma! Kovada ${chain.length} eleman var → listenin sonuna kadar ilerle`, 'bad');
      retrigger(cell, 'collide', 600);
      tok().classList.add('bad');
      await pause(500);
      tok().classList.remove('bad');
      for (const node of $$('.node', chainEl(idx))) {
        await tokenTo(node, 0.6);
        retrigger(node, 'probing', 500);
        await pause(250);
      }
    }
    chain.push(k);
    const node = makeNode(k);
    node.classList.add('pop');
    chainEl(idx).appendChild(node);
    cell.classList.add('filled');
    cell.querySelector('.val').textContent = '●';
    tok().classList.add('good');
    await tokenTo(node, 0.6);
    S.inserts++;
    S.probes += chain.length;
    fline(`✔ ${idx}. kovaya eklendi (zincir uzunluğu ${chain.length})`, 'good');
    log(`<b>${k}</b> → kova ${idx} ${chain.length > 1 ? '(zincire eklendi, uzunluk ' + chain.length + ')' : ''}`, chain.length > 1 ? 'warn' : 'ok');
    await T(400);
    return;
  }

  const visited = new Set();
  for (let i = 0; i < S.m; i++) {
    const idx = probeIndex(k, i);
    if (visited.has(idx)) {
      fline(`↺ ${idx} numaralı hücre daha önce denendi — <b>DÖNGÜ!</b> Bu anahtar için yeni hücreye ulaşılamıyor.`, 'bad');
      log(`<b>${k}</b> eklenemedi: sonda dizisi döngüye girdi${S.method === 'double' ? ` (gcd(h₂=${h2(k)}, m=${S.m}) = ${gcd(h2(k), S.m)} ≠ 1)` : ''}.`, 'err');
      tok().classList.add('bad');
      await T(900);
      return;
    }
    visited.add(idx);
    const line = fline(probeText(k, i));
    const c = cellEl(idx);
    await tokenTo(c);
    retrigger(c, 'probing', 700);
    const v = S.table[idx];
    if (v === null || v === DEL) {
      S.table[idx] = k;
      paintCell(idx);
      retrigger(c, 'placed', 900);
      tok().classList.add('good');
      line.classList.add('good');
      line.innerHTML += v === DEL ? ' ✔ DEL hücresi → yeniden kullan' : ' ✔ boş → yerleştir';
      S.inserts++;
      S.probes += i + 1;
      log(`<b>${k}</b> → ${idx}. hücre (${i + 1} sonda${i ? ', ' + i + ' çakışma' : ''})`, i ? 'warn' : 'ok');
      await T(550);
      return;
    }
    if (v === k) {
      line.classList.add('bad');
      line.innerHTML += ' — anahtar zaten var';
      log(`${k} zaten tabloda.`, 'warn');
      await T(500);
      return;
    }
    line.classList.add('bad');
    line.innerHTML += ` ✖ dolu (${v}) → çakışma`;
    retrigger(c, 'collide', 700);
    tok().classList.add('bad');
    await pause(650);
    tok().classList.remove('bad');
  }
  fline('Tüm denemeler başarısız — boş yer bulunamadı!', 'bad');
  log(`<b>${k}</b> eklenemedi: tablo dolu ya da boş hücreye ulaşılamıyor.`, 'err');
}

/* --- BUL (ara & sil ortak) --- */
async function locate(k) {
  if (S.method === 'chaining') {
    const idx = h1(k), cell = cellEl(idx);
    fline(`→ ${idx} numaralı kovaya git`);
    await tokenTo(cell);
    retrigger(cell, 'probing', 700);
    await pause(300);
    const nodes = $$('.node', chainEl(idx));
    if (!nodes.length) { fline('Kova boş → anahtar yok', 'bad'); return null; }
    for (let j = 0; j < nodes.length; j++) {
      await tokenTo(nodes[j], 0.6);
      retrigger(nodes[j], 'probing', 500);
      const same = +nodes[j].dataset.k === k;
      fline(`Düğüm ${j + 1}: ${nodes[j].dataset.k} ${same ? '= ' + k + ' ✔ bulundu' : '≠ ' + k + ' → sonraki'}`, same ? 'good' : '');
      if (same) return { idx, node: nodes[j], probes: j + 1 };
      await pause(350);
    }
    fline('Listenin sonuna gelindi → anahtar yok', 'bad');
    return null;
  }
  const visited = new Set();
  for (let i = 0; i < S.m; i++) {
    const idx = probeIndex(k, i);
    if (visited.has(idx)) { fline(`↺ Döngü — anahtar bulunamadı`, 'bad'); return null; }
    visited.add(idx);
    const line = fline(probeText(k, i));
    const c = cellEl(idx);
    await tokenTo(c);
    retrigger(c, 'probing', 700);
    const v = S.table[idx];
    if (v === null) { line.classList.add('bad'); line.innerHTML += ' → BOŞ hücre: arama durur, anahtar yok'; return null; }
    if (v === k) { line.classList.add('good'); line.innerHTML += ' ✔ bulundu!'; return { idx, probes: i + 1 }; }
    if (v === DEL) line.innerHTML += ' → DEL (silinmiş): aramaya devam!';
    else line.innerHTML += ` → ${v} ≠ ${k}, devam`;
    await pause(550);
  }
  fline('Tüm tablo tarandı — anahtar yok', 'bad');
  return null;
}

async function simSearch(k) {
  clearFormula(`🔍 Ara: ${k}`);
  headerLines(k);
  tokenStart(k, 'search');
  await pause(350);
  const r = await locate(k);
  if (r) {
    tok().classList.add('good');
    retrigger(r.node || cellEl(r.idx), 'found', 1300);
    log(`🔍 <b>${k}</b> bulundu: ${S.method === 'chaining' ? 'kova' : 'hücre'} ${r.idx} (${r.probes} karşılaştırma)`, 'ok');
  } else {
    tok().classList.add('bad');
    log(`🔍 <b>${k}</b> tabloda yok.`, 'err');
  }
  await T(900);
}

async function simDelete(k) {
  clearFormula(`🗑 Sil: ${k}`);
  headerLines(k);
  tokenStart(k, 'del');
  await pause(350);
  const r = await locate(k);
  if (!r) { tok().classList.add('bad'); log(`🗑 <b>${k}</b> bulunamadı, silinemedi.`, 'err'); await T(700); return; }
  if (S.method === 'chaining') {
    r.node.classList.add('removing');
    await T(550);
    const arr = S.table[r.idx];
    arr.splice(arr.indexOf(k), 1);
    paintCell(r.idx);
    fline('✔ Düğüm listeden çıkarıldı', 'good');
  } else {
    const c = cellEl(r.idx);
    retrigger(c, 'removing', 600);
    await T(600);
    S.table[r.idx] = DEL;
    paintCell(r.idx);
    fline(`✔ ${r.idx}. hücreye <b>DEL</b> (tombstone) yazıldı. Hücre boşaltılmadı, çünkü bu hücreden geçerek yerleşmiş başka anahtarlar olabilir.`, 'good');
  }
  log(`🗑 <b>${k}</b> silindi (${S.method === 'chaining' ? 'kova' : 'hücre'} ${r.idx}).`, 'ok');
  await T(500);
}

/* --- olaylar --- */
$('#btnInsert').addEventListener('click', () => { const k = getKey(); if (k !== null) runOp(() => simInsert(k)); });
$('#btnSearch').addEventListener('click', () => { const k = getKey(); if (k !== null) runOp(() => simSearch(k)); });
$('#btnDelete').addEventListener('click', () => { const k = getKey(); if (k !== null) runOp(() => simDelete(k)); });
$('#simKey').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnInsert').click(); });
$('#btnRandom').addEventListener('click', () => {
  let k, tries = 0;
  do { k = randInt(1, 99); tries++; } while (hasKey(k) && tries < 200);
  $('#simKey').value = k;
  runOp(() => simInsert(k));
});
$('#btnClear').addEventListener('click', () => { if (!S.busy) { simReset(); $('#simLog').innerHTML = ''; } });
$('#btnPreset').addEventListener('click', () => runPreset());
function runPreset() {
  if (S.busy) return;
  simReset(true);
  log(`📘 Örnek senaryo: ${PRESET.join(', ')}`, 'info');
  runOp(async () => {
    for (const k of PRESET) {
      $('#simKey').value = k;
      await simInsert(k);
      await T(300);
    }
  });
}
$('#simMethod').addEventListener('change', () => simReset());
$('#simM').addEventListener('change', () => { fillR(); simReset(); });
$('#simR').addEventListener('change', () => simReset());

$$('[data-try]').forEach(b => b.addEventListener('click', () => {
  if (S.busy) return;
  $('#simMethod').value = b.dataset.try;
  simReset();
  $('#simulator').scrollIntoView({ behavior: 'smooth' });
}));

fillR();
simReset(true);
log('Hoş geldin! Bir anahtar yazıp <b>Ekle</b>\'ye bas ya da <b>Örnek Senaryo</b>\'yu dene.', 'info');

/* =========================================================
   05a: KÜMELENME DEMOSU (aynı h1, farklı h2)
   ========================================================= */
(function clusterDemo() {
  const M = 11, R = 7, keys = [14, 25, 36], cls = ['k1', 'k2', 'k3'];
  const rows = $$('#clusterDemo .cd-cells');
  const build = () => rows.forEach(r => {
    r.innerHTML = '';
    for (let i = 0; i < M; i++) r.insertAdjacentHTML('beforeend', `<div class="cd-cell" data-i="${i}"><span class="mi">${i}</span></div>`);
  });
  build();
  let busy = false;
  $('#cdRun').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    build();
    const tables = { linear: Array(M).fill(null), double: Array(M).fill(null) };
    for (let n = 0; n < keys.length; n++) {
      const k = keys[n];
      await Promise.all(rows.map(async row => {
        const kind = row.dataset.kind, tb = tables[kind];
        const step = kind === 'linear' ? 1 : R - (k % R);
        for (let i = 0; i < M; i++) {
          const idx = (k % M + i * step) % M;
          const cell = $(`.cd-cell[data-i="${idx}"]`, row);
          cell.classList.add('probe');
          await sleep(420);
          cell.classList.remove('probe');
          if (tb[idx] === null) {
            tb[idx] = k;
            cell.classList.add(cls[n]);
            cell.insertAdjacentText('afterbegin', k);
            break;
          }
          retrigger(cell, 'hit', 400);
          await sleep(300);
        }
      }));
      await sleep(400);
    }
    busy = false;
  });
})();

/* =========================================================
   05b: ÇÖZÜMLÜ ÖRNEK
   ========================================================= */
(function worked() {
  const rows = $$('#workedTable tbody tr');
  const final = [null, 34, null, 14, 37, 16, 17, null, 26, 25, null];
  rows.forEach(r => r.classList.add('hidden-row'));
  let busy = false;
  $('#workedReveal').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    rows.forEach(r => r.classList.add('hidden-row'));
    $('#workedFinal').innerHTML = '';
    for (const r of rows) { r.classList.remove('hidden-row'); await sleep(550); }
    const f = $('#workedFinal');
    final.forEach((v, i) => {
      f.insertAdjacentHTML('beforeend', `<div class="m-cell pop-in" style="animation-delay:${i * 80}ms"><span class="m-val">${v ?? ''}</span><span class="m-idx">${i}</span></div>`);
    });
    busy = false;
  });
  $('#workedPlay').addEventListener('click', async () => {
    if (S.busy) return;
    $('#simMethod').value = 'double';
    $('#simM').value = '11';
    fillR();
    $('#simR').value = '7';
    simReset(true);
    $('#simulator').scrollIntoView({ behavior: 'smooth' });
    await sleep(900);
    runPreset();
  });
})();

/* =========================================================
   05c: SONDA DİZİSİ GÖRSELLEŞTİRİCİ (dairesel)
   ========================================================= */
let pvGen = 0;
async function pvRun() {
  const gen = ++pvGen;
  const svg = $('#pvSvg'), info = $('#pvInfo'), chips = $('#pvChips');
  let k = parseInt($('#pvKey').value, 10), m = parseInt($('#pvM').value, 10), R = parseInt($('#pvR').value, 10);
  if (isNaN(k) || k < 0) k = 0;
  if (isNaN(m) || m < 3) m = 3;
  if (m > 29) m = 29;
  if (isNaN(R) || R < 2) R = 2;
  $('#pvKey').value = k; $('#pvM').value = m; $('#pvR').value = R;

  const NS = 'http://www.w3.org/2000/svg';
  const C = 210, RAD = 160;
  svg.innerHTML = `<defs><marker id="pvArrowHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#f472b6"/></marker>
    <marker id="pvArrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#f87171"/></marker></defs>`;
  const arrowsG = document.createElementNS(NS, 'g');
  const nodesG = document.createElementNS(NS, 'g');
  svg.append(arrowsG, nodesG);

  const pos = [], nodes = [];
  for (let i = 0; i < m; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / m;
    const p = { x: C + RAD * Math.cos(ang), y: C + RAD * Math.sin(ang), ang };
    pos.push(p);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pv-node');
    g.innerHTML = `<circle class="ring" cx="${p.x}" cy="${p.y}" r="18"/><circle cx="${p.x}" cy="${p.y}" r="18"/><text x="${p.x}" y="${p.y}">${i}</text>`;
    nodesG.appendChild(g);
    nodes.push(g);
  }
  const center = document.createElementNS(NS, 'g');
  const a = k % m, b = R - (k % R);
  center.innerHTML = `<text class="pv-center" x="${C}" y="${C - 22}">h₁ = ${a}, h₂ = ${b}</text><text class="pv-center big" x="${C}" y="${C + 8}" id="pvCount">0 / ${m}</text><text class="pv-center" x="${C}" y="${C + 32}">ziyaret edilen hücre</text>`;
  svg.appendChild(center);

  // dizi
  const seq = [];
  let cycleTo = -1;
  for (let i = 0; i < m; i++) {
    const idx = (a + i * b) % m;
    if (seq.includes(idx)) { cycleTo = idx; break; }
    seq.push(idx);
  }
  const g = gcd(b, m);
  info.innerHTML = `h₁(${k}) = ${k} mod ${m} = <b>${a}</b><br>h₂(${k}) = ${R} − (${k} mod ${R}) = <b>${b}</b><br>gcd(h₂, m) = gcd(${b}, ${m}) = <b>${g}</b><br>` +
    (b % m === 0 ? `<span class="badc">h₂ mod m = 0 → hep aynı hücre!</span>` :
      g === 1 ? `<span class="okc">✔ Aralarında asal → tüm ${m} hücre gezilir.</span>` :
        `<span class="badc">✖ Ortak bölen var → yalnızca m/gcd = ${m / g} hücre gezilir!</span>`);
  chips.innerHTML = '';

  const shorten = (p, q, d) => { const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1; return { x: p.x + (dx / L) * d, y: p.y + (dy / L) * d }; };
  async function arrow(from, to, cyc) {
    const p = pos[from], q = pos[to];
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    const c = { x: mx + (C - mx) * 0.38, y: my + (C - my) * 0.38 };
    const s = shorten(p, c, 22), e = shorten(q, c, 24);
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', `M${s.x},${s.y} Q${c.x},${c.y} ${e.x},${e.y}`);
    path.setAttribute('class', 'pv-arrow' + (cyc ? ' cycle' : ''));
    arrowsG.appendChild(path);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    path.getBoundingClientRect();
    path.style.transition = 'stroke-dashoffset 480ms ease';
    path.style.strokeDashoffset = 0;
    await sleep(500);
    if (cyc) path.style.strokeDasharray = '6 5';
    path.setAttribute('marker-end', cyc ? 'url(#pvArrowRed)' : 'url(#pvArrowHead)');
  }

  for (let s = 0; s < seq.length; s++) {
    if (gen !== pvGen) return;
    const idx = seq[s], node = nodes[idx];
    nodes.forEach(n => n.classList.remove('current'));
    node.classList.add('visited', 'current');
    if (s === 0) node.classList.add('start');
    // adım etiketi
    const p = pos[idx];
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('class', 'pv-step');
    t.setAttribute('x', C + (RAD + 32) * Math.cos(p.ang));
    t.setAttribute('y', C + (RAD + 32) * Math.sin(p.ang));
    t.textContent = 'i=' + s;
    nodesG.appendChild(t);
    const cnt = svg.querySelector('#pvCount');
    if (cnt) cnt.textContent = `${s + 1} / ${m}`;
    chips.insertAdjacentHTML('beforeend', (s ? '<span class="pv-arrowtxt">→</span>' : '') + `<span class="pv-chip">${idx}</span>`);
    await sleep(380);
    if (gen !== pvGen) return;
    if (s + 1 < seq.length) await arrow(idx, seq[s + 1], false);
  }
  if (gen !== pvGen) return;
  if (cycleTo >= 0) {
    await arrow(seq[seq.length - 1], cycleTo, true);
    chips.insertAdjacentHTML('beforeend', `<span class="pv-arrowtxt">→</span><span class="pv-chip cyc">${cycleTo} ↺ döngü</span>`);
    nodes.forEach((n, i) => { if (!seq.includes(i)) n.classList.add('unreached'); });
  } else {
    chips.insertAdjacentHTML('beforeend', `<span class="pv-arrowtxt">🎉 tüm hücreler gezildi</span>`);
  }
}
$('#pvRun').addEventListener('click', pvRun);
$$('[data-pv]').forEach(b => b.addEventListener('click', () => {
  const [k, m, R] = b.dataset.pv.split(',');
  $('#pvKey').value = k; $('#pvM').value = m; $('#pvR').value = R;
  pvRun();
}));
// Bölüm görünür olunca ilk çizimi otomatik yap
(function () {
  let done = false;
  new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting && !done) { done = true; pvRun(); } });
  }, { threshold: 0.4 }).observe($('.pv-card'));
})();

/* =========================================================
   06: KARŞILAŞTIRMA / YARIŞ
   ========================================================= */
let cmpGen = 0;
$('#cmpAlpha').addEventListener('input', e => ($('#cmpAlphaVal').textContent = (+e.target.value).toFixed(2)));
function heatClass(p) { return p <= 1 ? 'h1' : p === 2 ? 'h2' : p <= 4 ? 'h3' : 'h4'; }
function longestCluster(tb) {
  const m = tb.length;
  if (tb.every(v => v !== null)) return { len: m, start: 0 };
  let best = { len: 0, start: 0 };
  // boş bir hücreden başlayarak dairesel tara
  const s0 = tb.indexOf(null);
  let run = 0, runStart = 0;
  for (let j = 1; j <= m; j++) {
    const i = (s0 + j) % m;
    if (tb[i] !== null) {
      if (run === 0) runStart = i;
      run++;
      if (run > best.len) best = { len: run, start: runStart };
    } else run = 0;
  }
  return best;
}
async function cmpRun() {
  const gen = ++cmpGen;
  const m = +$('#cmpM').value, alpha = +$('#cmpAlpha').value, n = Math.floor(m * alpha);
  const R = largestPrimeBelow(m);
  const keys = new Set();
  while (keys.size < n) keys.add(randInt(0, 999));
  const methods = [
    { id: 'linear', name: 'Doğrusal Sondalama', f: (k, i) => (k % m + i) % m },
    { id: 'quadratic', name: 'Karesel Sondalama', f: (k, i) => (k % m + i * i) % m },
    { id: 'double', name: `Double Hashing (R = ${R})`, f: (k, i) => (k % m + i * (R - (k % R))) % m }
  ];
  const box = $('#cmpRows');
  box.innerHTML = '';
  methods.forEach(M => {
    M.tb = Array(m).fill(null);
    M.total = 0; M.max = 0; M.fail = 0; M.count = 0;
    box.insertAdjacentHTML('beforeend', `<div class="cmp-row" data-m="${M.id}">
      <div class="cmp-head"><span class="cmp-name">${M.name}</span>
      <span class="cmp-stats"><span>ort. sonda: <b class="avg">–</b></span><span>en kötü: <b class="max">–</b></span><span>en uzun küme: <b class="cl">0</b></span><span>başarısız: <b class="fail">0</b></span></span></div>
      <div class="cmp-cells">${Array.from({ length: m }, (_, i) => `<div class="cmp-cell" data-i="${i}" title="${i}"></div>`).join('')}</div>
      <div class="cmp-bar"><div class="cmp-bar-fill"></div></div></div>`);
    M.el = box.lastElementChild;
    M.cells = $$('.cmp-cell', M.el);
  });

  for (const k of keys) {
    if (gen !== cmpGen) return;
    methods.forEach(M => {
      const seen = new Set();
      let placed = false;
      for (let i = 0; i < m; i++) {
        const idx = M.f(k, i);
        if (seen.has(idx)) break;
        seen.add(idx);
        if (M.tb[idx] === null) {
          M.tb[idx] = k;
          const p = i + 1;
          M.total += p; M.count++; M.max = Math.max(M.max, p);
          const c = M.cells[idx];
          c.className = 'cmp-cell new ' + heatClass(p);
          c.title = `${idx}: ${k} (${p} sonda)`;
          placed = true;
          break;
        } else {
          const c = M.cells[idx];
          c.classList.add('flash');
          setTimeout(() => c.classList.remove('flash'), 220);
        }
      }
      if (!placed) M.fail++;
    });
    const worstAvg = Math.max(...methods.map(M => (M.count ? M.total / M.count : 0)), 1);
    methods.forEach(M => {
      const avg = M.count ? M.total / M.count : 0;
      $('.avg', M.el).textContent = avg.toFixed(2);
      $('.max', M.el).textContent = M.max;
      $('.fail', M.el).textContent = M.fail;
      $('.cl', M.el).textContent = longestCluster(M.tb).len;
      $('.cmp-bar-fill', M.el).style.width = (avg / worstAvg) * 100 + '%';
    });
    await sleep(Math.max(40, 2600 / n));
  }
  // sonuç: en uzun kümeyi işaretle, kazananı belirle
  methods.forEach(M => {
    const c = longestCluster(M.tb);
    for (let j = 0; j < c.len && c.len < m; j++) M.cells[(c.start + j) % m].classList.add('cluster');
  });
  const score = M => (M.count ? M.total / M.count : 99) + M.fail * 2;
  const best = methods.reduce((a, b) => (score(b) < score(a) ? b : a));
  best.el.classList.add('winner');
}
$('#cmpRun').addEventListener('click', cmpRun);
(function () {
  let done = false;
  new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting && !done) { done = true; cmpRun(); } });
  }, { threshold: 0.3 }).observe($('#karsilastirma'));
})();

/* =========================================================
   07a: UYGULAMA SORUSU
   ========================================================= */
const PR = {};
function prNew() {
  const configs = [[11, 7], [13, 11], [13, 7], [17, 13], [11, 5]];
  const [m, R] = configs[randInt(0, configs.length - 1)];
  const H1 = k => k % m, H2 = k => R - (k % R);
  const tb = Array(m).fill(null);
  const insert = k => {
    for (let i = 0; i < m; i++) {
      const idx = (H1(k) + i * H2(k)) % m;
      if (tb[idx] === null) { tb[idx] = k; return true; }
    }
    return false;
  };
  const cnt = randInt(Math.floor(m * 0.35), Math.floor(m * 0.55));
  while (tb.filter(v => v !== null).length < cnt) {
    const k = randInt(10, 99);
    if (!tb.includes(k)) insert(k);
  }
  // en az bir çakışma yaşayacak bir anahtar seç
  let key, tries = 0;
  do { key = randInt(10, 120); tries++; } while ((tb.includes(key) || tb[H1(key)] === null) && tries < 500);
  const trace = [];
  for (let i = 0; i < m; i++) {
    const idx = (H1(key) + i * H2(key)) % m;
    trace.push(idx);
    if (tb[idx] === null) break;
  }
  Object.assign(PR, { m, R, tb, key, h1: H1(key), h2: H2(key), trace, ans: trace[trace.length - 1], checked: false });

  $('#prDesc').innerHTML = `m = <b>${m}</b> &nbsp;·&nbsp; h₁(k) = k mod ${m} &nbsp;·&nbsp; h₂(k) = ${R} − (k mod ${R})<br>` +
    `h(k, i) = (h₁(k) + i·h₂(k)) mod ${m}<br><span class="q">Soru: k = ${key} anahtarı nereye yerleşir?</span>`;
  const t = $('#prTable');
  t.innerHTML = '';
  tb.forEach((v, i) => t.insertAdjacentHTML('beforeend', `<div class="m-cell" data-i="${i}"><span class="m-val">${v ?? ''}</span><span class="m-idx">${i}</span></div>`));
  ['#prH1', '#prH2', '#prIdx'].forEach(s => { $(s).value = ''; $(s).classList.remove('right', 'wrong'); });
  $('#prFeedback').innerHTML = '';
}
async function prCheck() {
  if (PR.busy) return;
  const vals = { h1: parseInt($('#prH1').value, 10), h2: parseInt($('#prH2').value, 10), idx: parseInt($('#prIdx').value, 10) };
  const ok = { h1: vals.h1 === PR.h1, h2: vals.h2 === PR.h2, idx: vals.idx === PR.ans };
  [['#prH1', ok.h1], ['#prH2', ok.h2], ['#prIdx', ok.idx]].forEach(([s, good]) => {
    const el = $(s);
    el.classList.remove('right', 'wrong');
    void el.offsetWidth;
    el.classList.add(good ? 'right' : 'wrong');
  });
  PR.busy = true;
  const fb = $('#prFeedback');
  fb.innerHTML = ok.h1 && ok.h2 && ok.idx
    ? `<div class="f-line good">🎉 Harika! Hepsi doğru.</div>`
    : `<div class="f-line bad">Bazı cevaplar hatalı. Çözümü adım adım izle:</div>`;
  fb.insertAdjacentHTML('beforeend', `<div class="f-line info">h₁(${PR.key}) = ${PR.key} mod ${PR.m} = <b>${PR.h1}</b></div>`);
  fb.insertAdjacentHTML('beforeend', `<div class="f-line info">h₂(${PR.key}) = ${PR.R} − (${PR.key} mod ${PR.R}) = ${PR.R} − ${PR.key % PR.R} = <b>${PR.h2}</b></div>`);
  const cells = $$('#prTable .m-cell');
  cells.forEach(c => { c.classList.remove('hit', 'land'); $$('.stepb', c).forEach(x => x.remove()); });
  for (let i = 0; i < PR.trace.length; i++) {
    const idx = PR.trace[i], c = cells[idx], last = i === PR.trace.length - 1;
    c.insertAdjacentHTML('beforeend', `<span class="stepb">i=${i}</span>`);
    c.classList.add(last ? 'land' : 'hit');
    if (last) c.querySelector('.m-val').textContent = PR.key;
    fb.insertAdjacentHTML('beforeend', `<div class="f-line ${last ? 'good' : 'bad'}">i=${i}: (${PR.h1} + ${i}·${PR.h2}) mod ${PR.m} = <b>${idx}</b> → ${last ? 'boş ✔ yerleştir' : 'dolu (' + PR.tb[idx] + ') ✖'}</div>`);
    await sleep(700);
  }
  if (ok.h1 && ok.h2 && ok.idx) confetti(70);
  PR.busy = false;
}
$('#prNew').addEventListener('click', prNew);
$('#prCheck').addEventListener('click', prCheck);
prNew();

/* =========================================================
   07b: ÇOKTAN SEÇMELİ TEST
   ========================================================= */
const QUIZ = [
  { q: 'm = 11, h₁(k) = k mod 11, h₂(k) = 7 − (k mod 7) için k = 25 anahtarının ilk üç sonda adresi hangisidir?',
    o: ['3, 4, 5', '3, 6, 9', '3, 7, 0', '4, 8, 1'], a: 1, e: 'h₁(25) = 3, h₂(25) = 7 − 4 = 3. Adresler: 3, (3+3)=6, (3+6)=9.' },
  { q: 'Double hashing\'de h₂(k) neden asla 0 olmamalıdır?',
    o: ['Tablo boyutu küçülür', 'Sonda dizisi hep aynı hücrede kalır, ilerleyemez', 'h₁ ile aynı sonucu verir', 'Silme işlemi bozulur'], a: 1,
    e: 'Adım 0 olursa (h₁ + i·0) mod m hep aynı hücreyi verir; anahtar hiçbir zaman başka hücreye geçemez.' },
  { q: 'Tablo boyutu m\'nin asal seçilmesinin double hashing\'deki temel faydası nedir?',
    o: ['Hash hesabı hızlanır', 'Daha az bellek kullanılır', 'Her h₂ değeri m ile aralarında asal olur, tüm hücreler gezilebilir', 'Çakışma hiç olmaz'], a: 2,
    e: 'gcd(h₂, m) = 1 ise sonda dizisi m hücrenin hepsini ziyaret eder. m asal ise 1 ≤ h₂ < m için bu her zaman doğrudur.' },
  { q: 'Doğrusal sondalamanın (linear probing) en büyük sorunu nedir?',
    o: ['Birincil kümelenme (primary clustering)', 'Hash fonksiyonunun yavaşlığı', 'Bağlı liste gerektirmesi', 'Silmenin imkânsız olması'], a: 0,
    e: 'Dolu hücreler ardışık bloklar oluşturur; blok büyüdükçe ona düşen anahtar sayısı ve dolayısıyla büyüme hızı artar.' },
  { q: 'Açık adreslemede silinen hücreye neden "DEL" (tombstone) işareti konur?',
    o: ['Hücreyi kalıcı olarak kapatmak için', 'Aramanın o hücrede yanlışlıkla durmasını engellemek için', 'Tablo boyutunu küçültmek için', 'Hash fonksiyonunu değiştirmek için'], a: 1,
    e: 'Hücre tamamen boşaltılırsa, o hücreden geçerek daha ileriye yerleşmiş anahtarların araması boş hücrede erken biter ve "bulunamadı" denir.' },
  { q: '11 hücreli bir tabloda 7 anahtar var. Doluluk oranı α yaklaşık kaçtır?',
    o: ['0.36', '0.64', '1.57', '7'], a: 1, e: 'α = n / m = 7 / 11 ≈ 0.64' },
  { q: 'Aynı h₁ değerine sahip iki anahtar için hangi yöntem FARKLI sonda dizileri üretir?',
    o: ['Doğrusal sondalama', 'Karesel sondalama', 'Double hashing', 'Hiçbiri'], a: 2,
    e: 'Doğrusal ve karesel yöntemlerde dizi yalnızca h₁\'e bağlıdır (ikincil kümelenme). Double hashing\'de h₂ anahtara bağlı olduğu için diziler farklıdır.' },
  { q: 'm = 13, h₂(k) = 11 − (k mod 11). k = 40 için h₂ kaçtır?',
    o: ['1', '4', '7', '11'], a: 1, e: '40 mod 11 = 7, h₂ = 11 − 7 = 4. (h₁ = 40 mod 13 = 1)' },
  { q: 'm = 10 iken bir anahtar için h₂ = 5 çıkarsa ne olur?',
    o: ['Tüm hücreler gezilir', 'Yalnızca 2 hücre gezilir', 'Yalnızca 5 hücre gezilir', 'Hata oluşur'], a: 1,
    e: 'gcd(5, 10) = 5 → m / gcd = 10 / 5 = 2 farklı hücre gezilir (ör. 2 → 7 → 2 → 7 …). Bu yüzden m asal seçilir.' }
];
(function quiz() {
  const box = $('#quizBox');
  let answered = 0, correct = 0;
  const upd = () => { $('#quizScore').textContent = `${correct} / ${answered}`; };
  QUIZ.forEach((item, qi) => {
    const div = document.createElement('div');
    div.className = 'q-item';
    div.innerHTML = `<div class="q-text"><span class="qn">S${qi + 1}.</span>${item.q}</div><div class="q-opts">${item.o.map((o, i) => `<button class="q-opt" data-i="${i}">${String.fromCharCode(65 + i)}) ${o}</button>`).join('')}</div>`;
    box.appendChild(div);
    $$('.q-opt', div).forEach(btn => btn.addEventListener('click', () => {
      const i = +btn.dataset.i;
      $$('.q-opt', div).forEach(b => (b.disabled = true));
      answered++;
      if (i === item.a) { correct++; btn.classList.add('correct'); }
      else { btn.classList.add('wrong'); $$('.q-opt', div)[item.a].classList.add('correct'); }
      div.insertAdjacentHTML('beforeend', `<div class="q-ex">💡 ${item.e}</div>`);
      upd();
      if (answered === QUIZ.length && correct === QUIZ.length) confetti(120);
    }));
  });
  upd();
})();
