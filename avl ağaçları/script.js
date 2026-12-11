/* =========================================================
   AVL Lab — AVL ağaçları etkileşimli ders
   Kütüphane yok; index.html'i tarayıcıda açmanız yeterli.
   ========================================================= */
'use strict';

/* ---------------- Yardımcılar ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(res => setTimeout(res, ms));
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const NS = 'http://www.w3.org/2000/svg';
function mk(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function retrigger(el, cls, ms) {
  el.classList.remove(cls);
  void el.getBoundingClientRect();
  el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}
const fmtBF = b => (b > 0 ? '+' + b : b < 0 ? '−' + -b : '0');
function confetti(n = 70) {
  const colors = ['#4f46e5', '#0d9488', '#db2777', '#d97706', '#059669'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
    c.style.animationDelay = Math.random() * 0.4 + 's';
    c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4300);
  }
}

/* ---------------- AVL temel fonksiyonlar ---------------- */
const H = n => (n ? n.h : 0);
const BF = n => (n ? H(n.left) - H(n.right) : 0);
const upd = n => { n.h = 1 + Math.max(H(n.left), H(n.right)); };
function rotRsync(z) { const y = z.left; z.left = y.right; y.right = z; upd(z); upd(y); return y; }
function rotLsync(z) { const y = z.right; z.right = y.left; y.left = z; upd(z); upd(y); return y; }

/* =========================================================
   TreeView: ağacı SVG'ye çizer, düğümleri yumuşakça kaydırır
   ========================================================= */
const MARKS = ['visit', 'check', 'unbal', 'pivot', 'moving', 'target', 'succ', 'found', 'newn'];
class TreeView {
  constructor(svg, o = {}) {
    this.svg = svg;
    this.W = o.width || 900;
    this.H = o.height || 400;
    this.top = o.top || 42;
    this.maxLv = o.levelH || 80;
    this.maxR = o.r || 22;
    svg.setAttribute('viewBox', `0 0 ${this.W} ${this.H}`);
    this.edgeL = mk('g', {}, svg);
    this.nodeL = mk('g', {}, svg);
    this.emptyT = mk('text', { class: 'empty', x: this.W / 2, y: this.H / 2 }, svg);
    this.emptyT.textContent = o.emptyText || 'Ağaç boş';
    this.els = new Map();
    this.edges = new Map();
    this.map = new Map();
    this.showBF = o.showBF !== false;
    this.showH = !!o.showH;
    this.badgeFilter = null;
    this.raf = null;
    this.root = null;
  }
  layout(root) {
    const list = [];
    let depth = 0;
    const walk = (n, d, p) => {
      if (!n) return;
      walk(n.left, d + 1, n);
      list.push({ n, d, p });
      depth = Math.max(depth, d);
      walk(n.right, d + 1, n);
    };
    walk(root, 0, null);
    const gap = this.W / (list.length + 1);
    const lv = Math.min(this.maxLv, (this.H - this.top - 38) / Math.max(1, depth));
    const r = Math.max(11, Math.min(this.maxR, gap * 0.42, lv * 0.36));
    const map = new Map();
    list.forEach((e, i) => map.set(e.n.id, { x: gap * (i + 1), y: this.top + e.d * lv, n: e.n, pid: e.p ? e.p.id : null }));
    return { map, r };
  }
  createNode(id) {
    const g = mk('g', { class: 'tnode enter' }, this.nodeL);
    const inner = mk('g', { class: 'inner' }, g);
    const c = mk('circle', { cx: 0, cy: 0, r: this.maxR }, inner);
    const t = mk('text', { class: 'key', x: 0, y: 0 }, inner);
    const badge = mk('g', { class: 'badge' }, g);
    mk('rect', { x: -14, y: -9, width: 28, height: 18, rx: 7 }, badge);
    const bt = mk('text', { x: 0, y: 0.5 }, badge);
    const hl = mk('text', { class: 'hlabel' }, g);
    setTimeout(() => g.classList.remove('enter'), 650);
    const e = { g, inner, c, t, badge, bt, hl, x: 0, y: 0 };
    this.els.set(id, e);
    return e;
  }
  updateNode(e, n, r) {
    e.c.setAttribute('r', r);
    e.t.textContent = n.key;
    e.t.style.fontSize = r * 0.72 + 'px';
    const b = BF(n);
    e.bt.textContent = fmtBF(b);
    e.badge.setAttribute('transform', `translate(${r * 0.95},${-r * 0.95})`);
    e.badge.classList.toggle('bad', Math.abs(b) > 1);
    const vis = this.showBF && (!this.badgeFilter || this.badgeFilter(n.id));
    e.badge.classList.toggle('hidden', !vis);
    e.hl.textContent = 'h=' + n.h;
    e.hl.setAttribute('y', r + 13);
    e.hl.classList.toggle('hidden', !this.showH);
  }
  render(root, dur = 500) {
    this.root = root;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.resolve) { this.resolve(); this.resolve = null; }
    const { map, r } = this.layout(root);
    this.map = map;
    this.emptyT.style.display = map.size ? 'none' : '';
    for (const [id, e] of [...this.els]) {
      if (!map.has(id)) {
        this.els.delete(id);
        e.g.classList.remove(...MARKS);
        e.g.classList.add('exit');
        setTimeout(() => e.g.remove(), 470);
      }
    }
    for (const [cid, l] of [...this.edges]) {
      if (!map.has(cid) || map.get(cid).pid == null) { this.edges.delete(cid); l.remove(); }
    }
    for (const [id, t] of map) {
      let e = this.els.get(id);
      if (!e) {
        e = this.createNode(id);
        const pe = t.pid != null ? this.els.get(t.pid) : null;
        if (pe) { e.x = pe.x; e.y = pe.y; } else { e.x = t.x; e.y = t.y - 25; }
        e.g.setAttribute('transform', `translate(${e.x},${e.y})`);
      }
      e.fx = e.x; e.fy = e.y; e.tx = t.x; e.ty = t.y;
      this.updateNode(e, t.n, r);
      if (t.pid != null && !this.edges.has(id)) this.edges.set(id, mk('line', { class: 'edge' }, this.edgeL));
    }
    dur = Math.max(1, dur);
    return new Promise(res => {
      this.resolve = res;
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), k = ease(p);
        for (const e of this.els.values()) {
          e.x = e.fx + (e.tx - e.fx) * k;
          e.y = e.fy + (e.ty - e.fy) * k;
          e.g.setAttribute('transform', `translate(${e.x},${e.y})`);
        }
        this.drawEdges();
        if (p < 1) this.raf = requestAnimationFrame(step);
        else { this.raf = null; this.resolve = null; res(); }
      };
      this.raf = requestAnimationFrame(step);
    });
  }
  drawEdges() {
    for (const [cid, l] of this.edges) {
      const t = this.map.get(cid);
      if (!t) continue;
      const c = this.els.get(cid), p = this.els.get(t.pid);
      if (!c || !p) continue;
      l.setAttribute('x1', p.x); l.setAttribute('y1', p.y);
      l.setAttribute('x2', c.x); l.setAttribute('y2', c.y);
    }
  }
  refresh() { return this.render(this.root, 1); }
  mark(id, ...cls) { const e = this.els.get(id); if (e) e.g.classList.add(...cls); }
  unmark(id, ...cls) { const e = this.els.get(id); if (e) e.g.classList.remove(...cls); }
  markTree(n, cls) { if (!n) return; this.mark(n.id, cls); this.markTree(n.left, cls); this.markTree(n.right, cls); }
  clearMarks() { for (const e of this.els.values()) e.g.classList.remove(...MARKS); }
  flash(id) { const e = this.els.get(id); if (e) retrigger(e.g, 'flash', 650); }
}

/* =========================================================
   AVL: animasyonlu ekleme / silme / arama
   ========================================================= */
class AVL {
  constructor(view, o = {}) {
    this.view = view;
    this.o = Object.assign({ balance: true, dup: () => false, speed: () => 1, pause: null, say: () => {}, log: () => {}, onRotate: () => {} }, o);
    this.root = null;
    this.nid = 1;
    this.rotations = 0;
    this.rotThisOp = 0;
  }
  sp() { return this.o.speed(); }
  wait(ms) { return this.o.pause ? this.o.pause(ms) : sleep(ms / this.sp()); }
  draw(ms = 550) { return this.view.render(this.root, ms / this.sp()); }
  say(h) { this.o.say(h); }
  log(h, c) { this.o.log(h, c); }
  contains(k) { let n = this.root; while (n) { if (k === n.key) return true; n = k < n.key ? n.left : n.right; } return false; }
  count(n = this.root) { return n ? 1 + this.count(n.left) + this.count(n.right) : 0; }
  inorder(n = this.root, a = []) { if (n) { this.inorder(n.left, a); a.push(n.key); this.inorder(n.right, a); } return a; }
  clear() { this.root = null; this.rotations = 0; }
  buildSync(keys, balanced = true) { for (const k of keys) this.root = this._insSync(this.root, k, balanced); }
  _insSync(n, k, bal) {
    if (!n) return { id: this.nid++, key: k, left: null, right: null, h: 1 };
    if (k < n.key) n.left = this._insSync(n.left, k, bal);
    else if (k > n.key) n.right = this._insSync(n.right, k, bal);
    else return n;
    upd(n);
    if (!bal) return n;
    const b = BF(n);
    if (b > 1) { if (BF(n.left) < 0) n.left = rotLsync(n.left); return rotRsync(n); }
    if (b < -1) { if (BF(n.right) > 0) n.right = rotRsync(n.right); return rotLsync(n); }
    return n;
  }

  /* ---------- EKLEME ---------- */
  async insert(k) {
    this.view.clearMarks();
    this.rotThisOp = 0;
    if (!this.o.dup() && this.contains(k)) {
      this.say(`<b>${k}</b> zaten ağaçta var. <b>Tekrarlı anahtar</b> seçeneği kapalı olduğu için ağaç bir küme gibi davranır ve aynı anahtar ikinci kez eklenmez. Bu AVL'nin değil, uygulamanın tercihidir; tekrarlı eklemek için seçeneği açın.`);
      this.log(`${k} zaten var`, 'warn');
      return false;
    }
    this.say(`<b>${k}</b> ekleniyor. Kökten başlayıp BST kuralıyla aşağı iniyoruz…`);
    this.log(`➕ ${k} ekleniyor`, 'info');
    await this.wait(450);
    await this._ins(this.root, k, n => { this.root = n; });
    this.view.clearMarks();
    await this.draw(300);
    this.say(`✔ <b>${k}</b> eklendi. ${this.rotThisOp ? `Dengeyi korumak için <b>${this.rotThisOp}</b> dengeleme işlemi yapıldı.` : 'Tüm BF değerleri −1…+1 aralığında, döndürme gerekmedi.'}`);
    this.log(`✔ ${k} eklendi${this.rotThisOp ? ' (' + this.rotThisOp + ' dengeleme)' : ''}`, 'ok');
    return true;
  }
  async _ins(n, k, attach) {
    if (!n) {
      const nn = { id: this.nid++, key: k, left: null, right: null, h: 1 };
      attach(nn);
      this.say(`Boş yer bulundu → <b>${k}</b> yeni <b>yaprak</b> olarak eklendi (h = 1, BF = 0).<br>Şimdi köke doğru geri dönüp yükseklikleri güncelleyeceğiz.`);
      await this.draw(650);
      this.view.mark(nn.id, 'newn');
      await this.wait(700);
      return;
    }
    this.view.mark(n.id, 'visit');
    const left = k < n.key;
    this.say(k === n.key
      ? `${k} = ${n.key} → eşit; tekrarlı anahtar kuralı gereği <b>sağ</b> alt ağaca in.`
      : `${k} ${left ? '&lt;' : '&gt;'} ${n.key} → <b>${left ? 'sol' : 'sağ'}</b> alt ağaca in.`);
    await this.wait(700);
    if (left) await this._ins(n.left, k, x => { n.left = x; });
    else await this._ins(n.right, k, x => { n.right = x; });
    await this.fix(n, attach);
  }
  async fix(n, attach) {
    upd(n);
    const b = BF(n), bad = Math.abs(b) > 1;
    this.view.unmark(n.id, 'visit', 'newn');
    this.view.mark(n.id, 'check');
    await this.draw(220);
    this.say(`Geri dönüş → <b>${n.key}</b>: h(sol) = ${H(n.left)}, h(sağ) = ${H(n.right)}<br>h = 1 + max = <b>${n.h}</b>, BF = ${H(n.left)} − ${H(n.right)} = <b>${fmtBF(b)}</b> ${bad ? '<span style="color:#dc2626">✖ DENGESİZ!</span>' : '✔'}`);
    await this.wait(bad ? 700 : 600);
    this.view.unmark(n.id, 'check');
    if (this.o.balance && bad) await this.rebalance(n, attach);
  }
  async rebalance(z, attach) {
    const b = BF(z);
    const kind = b > 1 ? (BF(z.left) >= 0 ? 'LL' : 'LR') : (BF(z.right) <= 0 ? 'RR' : 'RL');
    const y = b > 1 ? z.left : z.right;
    const desc = {
      LL: 'Sol çocuğun solu ağır → <b>sağa tek dönüş</b>',
      RR: 'Sağ çocuğun sağı ağır → <b>sola tek dönüş</b>',
      LR: 'Sol çocuğun sağı ağır (zikzak) → önce <b>sola</b>, sonra <b>sağa</b> dönüş',
      RL: 'Sağ çocuğun solu ağır (zikzak) → önce <b>sağa</b>, sonra <b>sola</b> dönüş'
    };
    this.view.mark(z.id, 'unbal');
    this.say(`⚠️ <b>${z.key}</b> dengesiz! BF(${z.key}) = <b>${fmtBF(b)}</b>, ağır taraftaki çocuk <b>${y.key}</b> ve BF(${y.key}) = <b>${fmtBF(BF(y))}</b>.<br><br>Durum: <span class="rot-badge">${kind}</span> ${desc[kind]}`);
    this.log(`⚖️ ${z.key} dengesiz (BF ${fmtBF(b)}) → ${kind}`, 'rot');
    this.o.onRotate(kind, z.key);
    await this.draw(200);
    await this.wait(1500);
    if (kind === 'LL') await this.rotRight(z, attach);
    else if (kind === 'RR') await this.rotLeft(z, attach);
    else if (kind === 'LR') {
      await this.rotLeft(z.left, x => { z.left = x; }, '1. adım (zikzağı düzleştir): ');
      await this.rotRight(z, attach, '2. adım (artık LL durumu): ');
    } else {
      await this.rotRight(z.right, x => { z.right = x; }, '1. adım (zikzağı düzleştir): ');
      await this.rotLeft(z, attach, '2. adım (artık RR durumu): ');
    }
    this.rotations++;
    this.rotThisOp++;
  }
  async rotRight(z, attach, prefix = '') {
    const y = z.left, T = y.right;
    this.view.clearMarks();
    this.view.mark(z.id, 'pivot');
    this.view.mark(y.id, 'pivot');
    if (T) this.view.markTree(T, 'moving');
    this.say(`${prefix}🔄 <b>${z.key}</b> etrafında <b>SAĞA dönüş</b>:<br>• <b>${y.key}</b> yukarı çıkar<br>• <b>${z.key}</b>, ${y.key}'nin <b>sağ</b> çocuğu olur` +
      (T ? `<br>• ${y.key}'nin sağ alt ağacı (<b>${T.key}</b>) → ${z.key}'nin <b>sol</b> çocuğu olur` : ''));
    this.log(`↻ sağa dönüş (${z.key})`, 'rot');
    await this.wait(1100);
    z.left = T; y.right = z; attach(y); upd(z); upd(y);
    await this.draw(1100);
    await this.wait(700);
    this.view.clearMarks();
  }
  async rotLeft(z, attach, prefix = '') {
    const y = z.right, T = y.left;
    this.view.clearMarks();
    this.view.mark(z.id, 'pivot');
    this.view.mark(y.id, 'pivot');
    if (T) this.view.markTree(T, 'moving');
    this.say(`${prefix}🔄 <b>${z.key}</b> etrafında <b>SOLA dönüş</b>:<br>• <b>${y.key}</b> yukarı çıkar<br>• <b>${z.key}</b>, ${y.key}'nin <b>sol</b> çocuğu olur` +
      (T ? `<br>• ${y.key}'nin sol alt ağacı (<b>${T.key}</b>) → ${z.key}'nin <b>sağ</b> çocuğu olur` : ''));
    this.log(`↺ sola dönüş (${z.key})`, 'rot');
    await this.wait(1100);
    z.right = T; y.left = z; attach(y); upd(z); upd(y);
    await this.draw(1100);
    await this.wait(700);
    this.view.clearMarks();
  }

  /* ---------- SİLME ---------- */
  async remove(k) {
    this.view.clearMarks();
    this.rotThisOp = 0;
    if (!this.contains(k)) {
      this.say(`<b>${k}</b> ağaçta yok, silinemez.`);
      this.log(`${k} bulunamadı`, 'err');
      return false;
    }
    this.say(`<b>${k}</b> siliniyor. Önce düğümü BST kuralıyla bulalım…`);
    this.log(`🗑 ${k} siliniyor`, 'info');
    await this.wait(450);
    await this._del(this.root, k, n => { this.root = n; });
    this.view.clearMarks();
    await this.draw(300);
    this.say(`✔ <b>${k}</b> silindi. ${this.rotThisOp ? `Köke kadar kontrol edildi, <b>${this.rotThisOp}</b> dengeleme yapıldı.` : 'Köke kadar kontrol edildi, ağaç dengeli.'}`);
    this.log(`✔ ${k} silindi${this.rotThisOp ? ' (' + this.rotThisOp + ' dengeleme)' : ''}`, 'ok');
    return true;
  }
  async _del(n, k, attach) {
    if (!n) return;
    if (k !== n.key) {
      this.view.mark(n.id, 'visit');
      const left = k < n.key;
      this.say(`${k} ${left ? '&lt;' : '&gt;'} ${n.key} → <b>${left ? 'sol' : 'sağ'}</b> alt ağaca in.`);
      await this.wait(650);
      if (left) await this._del(n.left, k, x => { n.left = x; });
      else await this._del(n.right, k, x => { n.right = x; });
      await this.fix(n, attach);
      return;
    }
    this.view.mark(n.id, 'target');
    if (!n.left || !n.right) {
      const c = n.left || n.right;
      this.say(c
        ? `<b>${k}</b> bulundu. <b>Tek çocuğu</b> var → çocuğu (<b>${c.key}</b>) onun yerine geçer.`
        : `<b>${k}</b> bulundu. <b>Yaprak</b> düğüm → doğrudan silinir.`);
      await this.wait(1000);
      attach(c);
      await this.draw(750);
      await this.wait(400);
      return;
    }
    this.say(`<b>${k}</b> bulundu. <b>İki çocuğu</b> var → sağ alt ağacın <b>en küçüğü</b> (inorder ardılı) aranır: bir kez sağa, sonra hep sola.`);
    await this.wait(1000);
    let s = n.right;
    this.view.mark(s.id, 'succ');
    await this.wait(500);
    while (s.left) {
      this.view.unmark(s.id, 'succ');
      this.view.mark(s.id, 'visit');
      s = s.left;
      this.view.mark(s.id, 'succ');
      await this.wait(500);
    }
    const sk = s.key;
    this.say(`Ardıl = <b>${sk}</b>. Değeri silinecek düğüme kopyalanır (${k} → ${sk}), sonra ${sk} sağ alt ağaçtan silinir.`);
    await this.wait(1000);
    n.key = sk;
    this.view.unmark(n.id, 'target');
    await this.draw(200);
    this.view.flash(n.id);
    this.log(`↪ ${k} yerine ardıl ${sk} kopyalandı`, 'info');
    await this.wait(800);
    for (const e of this.view.els.values()) e.g.classList.remove('visit');
    await this._del(n.right, sk, x => { n.right = x; });
    await this.fix(n, attach);
  }

  /* ---------- ARAMA ---------- */
  async search(k) {
    this.view.clearMarks();
    let n = this.root, steps = 0;
    this.say(`<b>${k}</b> aranıyor…`);
    await this.wait(300);
    while (n) {
      steps++;
      this.view.mark(n.id, 'visit');
      if (k === n.key) {
        this.view.unmark(n.id, 'visit');
        this.view.mark(n.id, 'found');
        this.say(`🎯 <b>${k}</b> bulundu! ${steps} karşılaştırma yapıldı (ağaç yüksekliği ${H(this.root)}).`);
        this.log(`🔍 ${k} bulundu (${steps} adım)`, 'ok');
        await this.wait(900);
        return true;
      }
      const left = k < n.key;
      this.say(`${k} ${left ? '&lt;' : '&gt;'} ${n.key} → ${left ? 'sola' : 'sağa'} git`);
      await this.wait(600);
      n = left ? n.left : n.right;
    }
    this.say(`<b>${k}</b> ağaçta yok (${steps} karşılaştırma sonra boş işaretçiye ulaşıldı).`);
    this.log(`🔍 ${k} yok`, 'err');
    return false;
  }
}

/* ---------------- Sayfa: reveal & nav ---------------- */
const revealObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }), { threshold: 0.06 });
$$('.reveal').forEach(el => revealObs.observe(el));
const navObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('section[id]').forEach(s => navObs.observe(s));
function onFirstView(el, fn, threshold = 0.3) {
  let done = false;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !done) { done = true; io.disconnect(); fn(); } }), { threshold });
  io.observe(el);
}

/* =========================================================
   HERO: kendi kendine dengelenen ağaç
   ========================================================= */
(function hero() {
  const view = new TreeView($('#heroSvg'), { height: 330, levelH: 70, r: 20 });
  const cap = $('#heroCaption');
  const tree = new AVL(view, {
    speed: () => 2.2,
    onRotate: (kind, z) => { cap.innerHTML = `⚖️ ${z} dengesiz → <b>${kind}</b> döndürmesi!`; }
  });
  view.render(null, 1);
  (async function loop() {
    await sleep(800);
    for (;;) {
      if (document.hidden) { await sleep(1000); continue; }
      if (tree.count() >= 14) {
        cap.textContent = 'Ağaç temizleniyor, yeniden başlıyoruz…';
        await sleep(1800);
        tree.clear();
        await view.render(null, 300);
        await sleep(600);
      }
      let k;
      do { k = randInt(1, 99); } while (tree.contains(k));
      cap.innerHTML = `${k} ekleniyor…`;
      await tree.insert(k);
      await sleep(900);
    }
  })();
})();

/* =========================================================
   01: BST vs AVL
   ========================================================= */
(function compare() {
  const bstV = new TreeView($('#bstSvg'), { height: 380, levelH: 70, r: 20 });
  const avlV = new TreeView($('#avlSvg'), { height: 380, levelH: 70, r: 20 });
  bstV.showBF = false; avlV.showBF = true;
  const mkTree = (v, bal, capId, tagId) => new AVL(v, {
    balance: bal,
    speed: () => 2.4,
    say: h => {
      // yalnızca kısa mesajlar
      const tmp = document.createElement('div'); tmp.innerHTML = h;
      $(capId).textContent = tmp.textContent.slice(0, 70);
    }
  });
  const bst = mkTree(bstV, false, '#bstCap', '#bstH');
  const avl = mkTree(avlV, true, '#avlCap', '#avlH');
  bstV.render(null, 1); avlV.render(null, 1);
  const setH = () => {
    const a = $('#bstH'), b = $('#avlH');
    a.textContent = 'yükseklik ' + H(bst.root);
    b.textContent = 'yükseklik ' + H(avl.root);
    retrigger(a, 'bump', 450); retrigger(b, 'bump', 450);
  };
  let busy = false;
  async function run(keys) {
    if (busy) return;
    busy = true;
    $('#cmpRun').disabled = $('#cmpRandom').disabled = true;
    bst.clear(); avl.clear();
    await Promise.all([bstV.render(null, 200), avlV.render(null, 200)]);
    setH();
    for (const k of keys) {
      await Promise.all([bst.insert(k), avl.insert(k)]);
      setH();
      await sleep(250);
    }
    $('#bstCap').innerHTML = `Arama en kötü <b>${H(bst.root)}</b> karşılaştırma`;
    $('#avlCap').innerHTML = `Arama en kötü <b>${H(avl.root)}</b> karşılaştırma`;
    busy = false;
    $('#cmpRun').disabled = $('#cmpRandom').disabled = false;
  }
  $('#cmpRun').addEventListener('click', () => run([10, 20, 30, 40, 50, 60, 70]));
  $('#cmpRandom').addEventListener('click', () => {
    const s = new Set();
    while (s.size < 9) s.add(randInt(1, 99));
    run([...s]);
  });
})();

/* =========================================================
   02: Denge faktörü hesaplama animasyonu
   ========================================================= */
(function bfDemo() {
  const view = new TreeView($('#bfSvg'), { height: 330, levelH: 75, r: 22 });
  view.showH = true;
  const t = new AVL(view);
  t.buildSync([40, 20, 60, 10, 30, 5], false);
  const revealed = new Set();
  view.badgeFilter = id => revealed.has(id);
  view.render(t.root, 1);
  let busy = false;
  $('#bfRun').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    revealed.clear();
    view.clearMarks();
    view.refresh();
    const order = [];
    const post = n => { if (!n) return; post(n.left); post(n.right); order.push(n); };
    post(t.root);
    const calc = $('#bfCalc');
    for (const n of order) {
      view.mark(n.id, 'check');
      const b = BF(n);
      calc.innerHTML = `<b>${n.key}</b>: h(sol) = ${H(n.left)}, h(sağ) = ${H(n.right)} → BF = ${H(n.left)} − ${H(n.right)} = <b>${fmtBF(b)}</b> ${Math.abs(b) > 1 ? '<span style="color:#dc2626">✖ AVL koşulu bozuldu!</span>' : '✔'}`;
      await sleep(500);
      revealed.add(n.id);
      view.refresh();
      const e = view.els.get(n.id);
      if (e) retrigger(e.badge, 'reveal-pop', 500);
      await sleep(1100);
      view.unmark(n.id, 'check');
      if (Math.abs(b) > 1) view.mark(n.id, 'unbal');
    }
    calc.innerHTML = `Sonuç: <b>40</b> düğümünde BF = <b>+2</b>. Bu ağaç bir <u>AVL ağacı değil</u>. Sol-sol ağır olduğundan <b>LL (sağa dönüş)</b> gerekir. Bir sonraki bölümde göreceğiz!`;
    busy = false;
  });
})();

/* =========================================================
   03: Dört döndürme durumu (şematik animasyon)
   ========================================================= */
const CODE = {
  right: [
    '<span class="kw">Node*</span> sagaDondur(<span class="kw">Node*</span> z) {',
    '    <span class="kw">Node*</span> y  = z->left;',
    '    <span class="kw">Node*</span> T3 = y->right;',
    '    y->right = z;          <span class="cm">// z, y\'nin sağına</span>',
    '    z->left  = T3;         <span class="cm">// T3, z\'nin soluna</span>',
    '    z->h = 1 + max(h(z->left), h(z->right));',
    '    y->h = 1 + max(h(y->left), h(y->right));',
    '    <span class="kw">return</span> y;              <span class="cm">// yeni alt ağaç kökü</span>',
    '}'
  ],
  left: [
    '<span class="kw">Node*</span> solaDondur(<span class="kw">Node*</span> z) {',
    '    <span class="kw">Node*</span> y  = z->right;',
    '    <span class="kw">Node*</span> T2 = y->left;',
    '    y->left  = z;          <span class="cm">// z, y\'nin soluna</span>',
    '    z->right = T2;         <span class="cm">// T2, z\'nin sağına</span>',
    '    z->h = 1 + max(h(z->left), h(z->right));',
    '    y->h = 1 + max(h(y->left), h(y->right));',
    '    <span class="kw">return</span> y;              <span class="cm">// yeni alt ağaç kökü</span>',
    '}'
  ],
  lr: [
    '<span class="cm">// LR: BF(z) = +2 ve BF(z->left) = −1</span>',
    '<span class="kw">Node*</span> dengeleLR(<span class="kw">Node*</span> z) {',
    '    z->left = solaDondur(z->left);  <span class="cm">// 1. adım</span>',
    '    <span class="kw">return</span> sagaDondur(z);          <span class="cm">// 2. adım</span>',
    '}'
  ],
  rl: [
    '<span class="cm">// RL: BF(z) = −2 ve BF(z->right) = +1</span>',
    '<span class="kw">Node*</span> dengeleRL(<span class="kw">Node*</span> z) {',
    '    z->right = sagaDondur(z->right); <span class="cm">// 1. adım</span>',
    '    <span class="kw">return</span> solaDondur(z);           <span class="cm">// 2. adım</span>',
    '}'
  ]
};
const CASES = {
  LL: {
    when: '📌 <b>Ne zaman?</b> Dengesiz düğüm <b>z</b>\'nin <b>sol</b> çocuğunun <b>sol</b> alt ağacına ekleme yapıldığında. Örnek: 30, 20, 10 sırayla eklenince.',
    keys: { z: 30, y: 20, x: 10 }, inorder: ['T1', 'x', 'T2', 'y', 'T3', 'z', 'T4'], code: 'right',
    phases: [
      { pos: { z: [330, 45], y: [220, 125], x: [130, 205], T1: [85, 265], T2: [175, 265], T3: [265, 185], T4: [375, 105] },
        edges: [['z', 'y'], ['z', 'T4'], ['y', 'x'], ['y', 'T3'], ['x', 'T1'], ['x', 'T2']], bf: { z: 2, y: 1, x: 0 },
        text: 'Başlangıç: <b>z (30)</b> düğümünün BF değeri <b>+2</b>. Sol taraf sağdan iki seviye uzun. y (20) ve x (10) aynı yönde (<b>sol-sol</b>) dizilmiş, düz bir çizgi oluşturuyor.' },
      { pos: { y: [260, 45], x: [150, 125], z: [370, 125], T1: [105, 185], T2: [195, 185], T3: [325, 185], T4: [415, 185] },
        edges: [['y', 'x'], ['y', 'z'], ['x', 'T1'], ['x', 'T2'], ['z', 'T3'], ['z', 'T4']], bf: { z: 0, y: 0, x: 0 }, move: ['T3'], single: true,
        text: '<b>Sağa dönüş:</b> y (20) yukarı çıkıp yeni kök olur. z (30), y\'nin <b>sağ</b> çocuğu olur. y\'nin eski sağ alt ağacı <b style="color:#059669">T3</b>, z\'nin <b>sol</b> çocuğu olur.<br>Tüm BF değerleri 0, ağaç dengeli ✔' }
    ]
  },
  RR: {
    when: '📌 <b>Ne zaman?</b> Dengesiz düğüm <b>z</b>\'nin <b>sağ</b> çocuğunun <b>sağ</b> alt ağacına ekleme yapıldığında. Örnek: 10, 20, 30 sırayla eklenince.',
    keys: { z: 10, y: 20, x: 30 }, inorder: ['T1', 'z', 'T2', 'y', 'T3', 'x', 'T4'], code: 'left',
    phases: [
      { pos: { z: [190, 45], y: [300, 125], x: [390, 205], T1: [145, 105], T2: [255, 185], T3: [345, 265], T4: [435, 265] },
        edges: [['z', 'T1'], ['z', 'y'], ['y', 'T2'], ['y', 'x'], ['x', 'T3'], ['x', 'T4']], bf: { z: -2, y: -1, x: 0 },
        text: 'Başlangıç: <b>z (10)</b> düğümünün BF değeri <b>−2</b>. Sağ taraf iki seviye uzun. y (20) ve x (30) <b>sağ-sağ</b> yönünde düz bir çizgi.' },
      { pos: { y: [260, 45], z: [150, 125], x: [370, 125], T1: [105, 185], T2: [195, 185], T3: [325, 185], T4: [415, 185] },
        edges: [['y', 'z'], ['y', 'x'], ['z', 'T1'], ['z', 'T2'], ['x', 'T3'], ['x', 'T4']], bf: { z: 0, y: 0, x: 0 }, move: ['T2'], single: true,
        text: '<b>Sola dönüş:</b> y (20) yukarı çıkar. z (10), y\'nin <b>sol</b> çocuğu olur. y\'nin eski sol alt ağacı <b style="color:#059669">T2</b>, z\'nin <b>sağ</b> çocuğu olur.<br>Ağaç dengeli ✔' }
    ]
  },
  LR: {
    when: '📌 <b>Ne zaman?</b> z\'nin <b>sol</b> çocuğunun <b>sağ</b> alt ağacına ekleme yapıldığında (zikzak). Örnek: 30, 10, 20. Tek dönüş bu durumu çözmez!',
    keys: { z: 30, y: 10, x: 20 }, inorder: ['T1', 'y', 'T2', 'x', 'T3', 'z', 'T4'], code: 'lr',
    phases: [
      { pos: { z: [330, 45], y: [180, 125], x: [260, 205], T1: [135, 185], T2: [215, 265], T3: [305, 265], T4: [375, 105] },
        edges: [['z', 'y'], ['z', 'T4'], ['y', 'T1'], ['y', 'x'], ['x', 'T2'], ['x', 'T3']], bf: { z: 2, y: -1, x: 0 },
        text: 'Başlangıç: BF(z) = <b>+2</b> fakat BF(y) = <b>−1</b>. Yol <b>sol → sağ</b> şeklinde kırılıyor (zikzak). Önce bu zikzağı düz bir çizgiye çevirmeliyiz.' },
      { pos: { z: [330, 45], x: [220, 125], y: [140, 205], T1: [95, 265], T2: [185, 265], T3: [265, 185], T4: [375, 105] },
        edges: [['z', 'x'], ['z', 'T4'], ['x', 'y'], ['x', 'T3'], ['y', 'T1'], ['y', 'T2']], bf: { z: 2, x: 1, y: 0 }, move: ['T2'], codeLine: 2,
        text: '<b>1. adım: y (10) etrafında SOLA dönüş.</b> x (20) yukarı çıkar, y onun sol çocuğu olur, <b style="color:#059669">T2</b> y\'nin sağına geçer. Artık şekil <b>LL</b> durumuna dönüştü.' },
      { pos: { x: [260, 45], y: [150, 125], z: [370, 125], T1: [105, 185], T2: [195, 185], T3: [325, 185], T4: [415, 185] },
        edges: [['x', 'y'], ['x', 'z'], ['y', 'T1'], ['y', 'T2'], ['z', 'T3'], ['z', 'T4']], bf: { z: 0, x: 0, y: 0 }, move: ['T3'], codeLine: 3,
        text: '<b>2. adım: z (30) etrafında SAĞA dönüş.</b> x (20) en üste çıkar. <b style="color:#059669">T3</b> z\'nin soluna geçer. Ortanca değer (20) köke yerleşti, ağaç dengeli ✔' }
    ]
  },
  RL: {
    when: '📌 <b>Ne zaman?</b> z\'nin <b>sağ</b> çocuğunun <b>sol</b> alt ağacına ekleme yapıldığında (zikzak). Örnek: 10, 30, 20.',
    keys: { z: 10, y: 30, x: 20 }, inorder: ['T1', 'z', 'T2', 'x', 'T3', 'y', 'T4'], code: 'rl',
    phases: [
      { pos: { z: [190, 45], y: [340, 125], x: [260, 205], T1: [145, 105], T2: [215, 265], T3: [305, 265], T4: [385, 185] },
        edges: [['z', 'T1'], ['z', 'y'], ['y', 'x'], ['y', 'T4'], ['x', 'T2'], ['x', 'T3']], bf: { z: -2, y: 1, x: 0 },
        text: 'Başlangıç: BF(z) = <b>−2</b>, BF(y) = <b>+1</b>. Yol <b>sağ → sol</b> şeklinde zikzak çiziyor.' },
      { pos: { z: [190, 45], x: [300, 125], y: [380, 205], T1: [145, 105], T2: [255, 185], T3: [335, 265], T4: [425, 265] },
        edges: [['z', 'T1'], ['z', 'x'], ['x', 'T2'], ['x', 'y'], ['y', 'T3'], ['y', 'T4']], bf: { z: -2, x: -1, y: 0 }, move: ['T3'], codeLine: 2,
        text: '<b>1. adım: y (30) etrafında SAĞA dönüş.</b> x (20) yukarı çıkar, y onun sağ çocuğu olur, <b style="color:#059669">T3</b> y\'nin soluna geçer. Şekil artık <b>RR</b> durumu.' },
      { pos: { x: [260, 45], z: [150, 125], y: [370, 125], T1: [105, 185], T2: [195, 185], T3: [325, 185], T4: [415, 185] },
        edges: [['x', 'z'], ['x', 'y'], ['z', 'T1'], ['z', 'T2'], ['y', 'T3'], ['y', 'T4']], bf: { z: 0, x: 0, y: 0 }, move: ['T2'], codeLine: 3,
        text: '<b>2. adım: z (10) etrafında SOLA dönüş.</b> x (20) köke çıkar. <b style="color:#059669">T2</b> z\'nin sağına geçer. Ağaç dengeli ✔' }
    ]
  }
};

const R = { name: 'LL', phase: 0, busy: false, els: {}, cur: {}, lines: new Map(), raf: null };
function rotCase() { return CASES[R.name]; }
function rotSetCode(hl = []) {
  const c = CODE[rotCase().code];
  $('#rotCode').innerHTML = c.map((l, i) => `<span class="ln${hl.includes(i) ? ' hl' : ''}">${l}</span>`).join('');
}
function rotSetText(html) { $('#rotText').innerHTML = `<div class="fade-in">${html}</div>`; }
function rotDots() {
  const n = rotCase().phases.length;
  $('#phaseDots').innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i <= R.phase ? 'on' : ''}"></span>`).join('');
}
function rotInorder(done) {
  const C = rotCase();
  $('#rotInorder').innerHTML = 'Inorder: ' + C.inorder.map(t => (t.startsWith('T') ? `<span class="it">${t}</span>` : `<span class="it k">${C.keys[t]}</span>`)).join('') +
    (done ? '<span class="ok">✔ sıra değişmedi!</span>' : '');
}
function rotBadges(bf) {
  for (const k of ['z', 'y', 'x']) {
    const e = R.els[k], b = bf[k] || 0;
    e.bt.textContent = fmtBF(b);
    e.badge.classList.toggle('bad', Math.abs(b) > 1);
    e.g.classList.toggle('bad', Math.abs(b) > 1);
  }
}
function rotPlace() {
  for (const id in R.els) R.els[id].g.setAttribute('transform', `translate(${R.cur[id][0]},${R.cur[id][1]})`);
  for (const [key, l] of R.lines) {
    const [a, b] = key.split('-');
    l.setAttribute('x1', R.cur[a][0]); l.setAttribute('y1', R.cur[a][1]);
    l.setAttribute('x2', R.cur[b][0]); l.setAttribute('y2', R.cur[b][1]);
  }
}
function rotBuild() {
  if (R.raf) cancelAnimationFrame(R.raf);
  R.busy = false;
  R.phase = 0;
  const C = rotCase(), ph = C.phases[0], svg = $('#rotSvg');
  svg.innerHTML = '';
  const edgeG = mk('g', {}, svg), triG = mk('g', {}, svg), nodeG = mk('g', {}, svg);
  R.edgeG = edgeG;
  R.els = {};
  R.lines = new Map();
  ['T1', 'T2', 'T3', 'T4'].forEach(t => {
    const g = mk('g', { class: 'rt' }, triG);
    mk('path', { d: 'M0,0 L-30,52 L30,52 Z' }, g);
    const tx = mk('text', { x: 0, y: 40 }, g);
    tx.textContent = t;
    R.els[t] = { g };
  });
  ['z', 'y', 'x'].forEach(k => {
    const g = mk('g', { class: 'rn' }, nodeG);
    const inner = mk('g', { class: 'inner' }, g);
    mk('circle', { r: 23 }, inner);
    const lb = mk('text', { class: 'lbl' }, inner);
    lb.textContent = C.keys[k];
    const role = mk('text', { class: 'role', x: -32, y: 4 }, g);
    role.textContent = k;
    const badge = mk('g', { class: 'badge', transform: 'translate(22,-22)' }, g);
    mk('rect', { x: -14, y: -9, width: 28, height: 18, rx: 7 }, badge);
    const bt = mk('text', { y: 0.5 }, badge);
    R.els[k] = { g, badge, bt };
  });
  R.cur = {};
  for (const id in ph.pos) R.cur[id] = [...ph.pos[id]];
  ph.edges.forEach(e => R.lines.set(e.join('-'), mk('line', { class: 'redge' }, edgeG)));
  rotBadges(ph.bf);
  rotPlace();
  rotSetText(ph.text);
  rotSetCode([]);
  rotDots();
  rotInorder(false);
  $('#rotWhen').innerHTML = C.when;
  $('#rotPlay').disabled = $('#rotStep').disabled = false;
}
function rotTween(target, dur) {
  return new Promise(res => {
    const from = {};
    for (const id in R.cur) from[id] = [...R.cur[id]];
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), k = ease(p);
      for (const id in target) {
        R.cur[id][0] = from[id][0] + (target[id][0] - from[id][0]) * k;
        R.cur[id][1] = from[id][1] + (target[id][1] - from[id][1]) * k;
      }
      rotPlace();
      if (p < 1) R.raf = requestAnimationFrame(step); else { R.raf = null; res(); }
    };
    R.raf = requestAnimationFrame(step);
  });
}
async function rotNext() {
  const C = rotCase();
  if (R.busy || R.phase >= C.phases.length - 1) return false;
  R.busy = true;
  const myCase = R.name;
  $('#rotPlay').disabled = $('#rotStep').disabled = true;
  const to = C.phases[R.phase + 1];
  rotSetText(to.text);
  (to.move || []).forEach(t => R.els[t].g.classList.add('moving'));
  if (to.single) { rotSetCode([1, 2]); await sleep(900); }
  else rotSetCode([to.codeLine]);
  if (myCase !== R.name) return false;
  // kenar farkları
  const newKeys = new Set(to.edges.map(e => e.join('-')));
  for (const [key, l] of [...R.lines]) {
    if (!newKeys.has(key)) { l.classList.add('gone'); R.lines.delete(key); setTimeout(() => l.remove(), 450); }
  }
  for (const key of newKeys) {
    if (!R.lines.has(key)) R.lines.set(key, mk('line', { class: 'redge added' }, R.edgeG));
  }
  if (to.single) rotSetCode([3, 4]);
  await rotTween(to.pos, 1500);
  if (myCase !== R.name) return false;
  rotBadges(to.bf);
  if (to.single) { rotSetCode([5, 6]); await sleep(800); rotSetCode([7]); await sleep(600); }
  else await sleep(700);
  if (myCase !== R.name) return false;
  (to.move || []).forEach(t => R.els[t].g.classList.remove('moving'));
  for (const l of R.lines.values()) l.classList.remove('added');
  R.phase++;
  rotDots();
  rotInorder(true);
  R.busy = false;
  const more = R.phase < C.phases.length - 1;
  $('#rotPlay').disabled = $('#rotStep').disabled = !more;
  return more;
}
$$('.case-tab').forEach(b => b.addEventListener('click', () => {
  $$('.case-tab').forEach(x => x.classList.toggle('active', x === b));
  R.name = b.dataset.case;
  rotBuild();
}));
$('#rotStep').addEventListener('click', () => rotNext());
$('#rotPlay').addEventListener('click', async () => {
  const name = R.name;
  while (name === R.name && (await rotNext())) await sleep(700);
});
$('#rotReset').addEventListener('click', rotBuild);
rotBuild();
onFirstView($('#rotSvg'), () => setTimeout(() => $('#rotPlay').click(), 600), 0.5);

/* =========================================================
   06: SİMÜLATÖR
   ========================================================= */
const SIM = { busy: false, stepMode: false, resolver: null };
const simSpeed = () => parseFloat($('#simSpeed').value);
const simView = new TreeView($('#simSvg'), { height: 470, levelH: 82, r: 22, emptyText: 'Ağaç boş — bir anahtar ekle!' });
async function simPause(ms) {
  if (SIM.stepMode) {
    const b = $('#btnNext');
    b.disabled = false;
    b.classList.add('pulse');
    await new Promise(r => (SIM.resolver = r));
    b.disabled = true;
    b.classList.remove('pulse');
  } else await sleep(ms / simSpeed());
}
function simSay(html) { $('#explain').innerHTML = `<div class="ex">${html}</div>`; }
function simLog(html, cls = 'info') {
  const li = document.createElement('li');
  li.className = cls;
  li.innerHTML = html;
  $('#simLog').prepend(li);
}
const sim = new AVL(simView, { dup: () => $('#allowDup').checked, speed: simSpeed, pause: simPause, say: simSay, log: simLog });
function simStats() {
  const set = (id, v) => { const el = $(id); if (el.textContent !== String(v)) { el.textContent = v; retrigger(el, 'bump', 450); } };
  const n = sim.count();
  set('#stN', n);
  set('#stH', H(sim.root));
  set('#stR', sim.rotations);
  set('#stMin', n ? Math.ceil(Math.log2(n + 1)) : 0);
  const ino = sim.inorder();
  $('#stIn').textContent = ino.length ? ino.join(', ') : '—';
}
function simControls(on) {
  ['#btnIns', '#btnDel', '#btnFind', '#btnRand', '#btnClear', '#simKey', '#allowDup'].forEach(s => ($(s).disabled = !on));
  $$('[data-preset]').forEach(b => (b.disabled = !on));
}
async function simRun(fn) {
  if (SIM.busy) return;
  SIM.busy = true;
  simControls(false);
  try { await fn(); } finally {
    SIM.busy = false;
    simControls(true);
    simStats();
  }
}
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const kindOf = k => (typeof k === 'string' ? 'harf' : 'sayı');
/* Anahtar: tek harf (A–Z, büyük harfe çevrilir) ya da 0–999 tam sayı.
   Harfler ve sayılar birbiriyle karşılaştırılamaz; bu yüzden ağaçta tek tür bulunur. */
function simKey() {
  const inp = $('#simKey'), raw = inp.value.trim();
  let k = null;
  if (/^[a-z]$/i.test(raw)) k = raw.toUpperCase();
  else if (/^\d{1,3}$/.test(raw)) k = Number(raw);
  if (k === null) {
    retrigger(inp, 'wrong', 450);
    simSay('Lütfen 0–999 arasında bir <b>tam sayı</b> ya da tek bir <b>harf</b> (A–Z) girin.');
    return null;
  }
  if (sim.root && kindOf(sim.root.key) !== kindOf(k)) {
    retrigger(inp, 'wrong', 450);
    simSay(`Bu ağaçta <b>${kindOf(sim.root.key)}</b> anahtarlar var; ${kindOf(k)} ile karşılaştırılamaz. Önce <b>Temizle</b>'ye bas.`);
    return null;
  }
  inp.value = k;
  return k;
}
$('#btnNext').addEventListener('click', () => { if (SIM.resolver) { const r = SIM.resolver; SIM.resolver = null; r(); } });
$('#stepMode').addEventListener('change', e => {
  SIM.stepMode = e.target.checked;
  if (!SIM.stepMode && SIM.resolver) { const r = SIM.resolver; SIM.resolver = null; r(); }
});
$('#simSpeed').addEventListener('input', e => ($('#speedVal').textContent = e.target.value + 'x'));
$('#showBF').addEventListener('change', e => { simView.showBF = e.target.checked; simView.refresh(); });
$('#showH').addEventListener('change', e => { simView.showH = e.target.checked; simView.refresh(); });
$('#btnIns').addEventListener('click', () => { const k = simKey(); if (k !== null) simRun(() => sim.insert(k)); });
$('#btnDel').addEventListener('click', () => { const k = simKey(); if (k !== null) simRun(() => sim.remove(k)); });
$('#btnFind').addEventListener('click', () => { const k = simKey(); if (k !== null) simRun(() => sim.search(k)); });
$('#simKey').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnIns').click(); });
$('#btnRand').addEventListener('click', () => {
  const letters = sim.root && typeof sim.root.key === 'string';
  if (letters && sim.count() >= LETTERS.length) { simSay('Alfabedeki 26 harfin hepsi ağaçta.'); return; }
  let k, tries = 0;
  do { k = letters ? LETTERS[randInt(0, 25)] : randInt(1, 99); tries++; } while (sim.contains(k) && tries < 300);
  $('#simKey').value = k;
  simRun(() => sim.insert(k));
});
$('#btnClear').addEventListener('click', () => {
  if (SIM.busy) return;
  sim.clear();
  simView.render(null, 300);
  $('#simLog').innerHTML = '';
  simSay('Ağaç temizlendi.');
  simStats();
});

const PRESETS = {
  LL: { ins: [30, 20, 10] },
  RR: { ins: [10, 20, 30] },
  LR: { ins: [30, 10, 20] },
  RL: { ins: [10, 30, 20] },
  SEQ: { ins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  BIG: { ins: [40, 20, 60, 10, 30, 50, 70, 5, 3, 35, 33, 65, 68] },
  ALPHA: { ins: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] },
  DUP: { ins: ['B', 'A', 'N', 'A', 'N', 'A'], dup: true },
  DEL_ALPHA: { build: ['M', 'F', 'T', 'C', 'H', 'P', 'W', 'A', 'D', 'K', 'Z'], del: ['T', 'P', 'M'], note: 'Harfler alfabe sırasıyla karşılaştırılır (A &lt; B &lt; … &lt; Z). Sırayla <b>T</b>, <b>P</b> ve <b>M</b> silinecek: M kök olduğu için inorder ardılı yerine geçecek, bazı silmeler de döndürme gerektirecek.' },
  DEL_LL: { build: [30, 20, 40, 10, 25], del: 40, note: 'Silinecek 40 sağ taraftaki tek düğüm. Silince 30 düğümü BF = +2 olur ve BF(20) = 0 → tek sağa dönüş yeterli.' },
  DEL_RL: { build: [20, 10, 40, 30], del: 10, note: '10 silinince 20 düğümünün BF değeri −2 olur, BF(40) = +1 → RL çift dönüş.' },
  DEL_TWO: { build: [50, 30, 70, 20, 40, 60, 80, 35, 45], del: 30, note: '30 düğümünün iki çocuğu var → inorder ardılı (35) bulunup yerine kopyalanacak.' },
  DEL_CASCADE: { build: [80, 50, 30, 20, 10, 40, 70, 60, 110, 100, 90, 120], raw: true, del: 120, note: 'Bu bir "Fibonacci ağacı": her düğüm sola yatık. 120 silinince önce 110\'da, sonra kökte (80) dönüş gerekir → <b>zincirleme dengeleme</b>!' }
};
async function runPreset(name) {
  if (SIM.busy) return;
  const p = PRESETS[name];
  $('#simulator').scrollIntoView({ behavior: 'smooth' });
  await sleep(700);
  simRun(async () => {
    sim.clear();
    $('#simLog').innerHTML = '';
    await simView.render(null, 250);
    if (p.dup) $('#allowDup').checked = true;
    if (p.ins) {
      simLog(`📘 Senaryo: ${p.ins.join(', ')} sırayla ekle`, 'info');
      for (const k of p.ins) {
        $('#simKey').value = k;
        await sim.insert(k);
        simStats();
        await sleep(400 / simSpeed());
      }
    } else {
      sim.buildSync(p.build, !p.raw);
      await simView.render(sim.root, 700);
      simStats();
      const dels = [].concat(p.del);
      simSay(`📘 Hazır ağaç kuruldu. ${p.note}<br><br>Birazdan <b>${dels.join(', ')}</b> silinecek…`);
      simLog(`📘 Senaryo: ağaç kuruldu, ${dels.join(', ')} silinecek`, 'info');
      await simPause(2600);
      for (const k of dels) {
        $('#simKey').value = k;
        await sim.remove(k);
        simStats();
        if (k !== dels[dels.length - 1]) await sleep(700 / simSpeed());
      }
    }
  });
}
$$('[data-preset]').forEach(b => b.addEventListener('click', () => runPreset(b.dataset.preset)));
simView.render(null, 1);
simSay('Bir anahtar yazıp <b>Ekle</b>\'ye bas ya da "Ekleme" / "Silme" bölümlerindeki hazır senaryolardan birini seç.');
simStats();

/* =========================================================
   08a: "Hangi döndürme?" alıştırması
   ========================================================= */
(function practice() {
  const view = new TreeView($('#prSvg'), { height: 250, levelH: 70, r: 22 });
  const tree = new AVL(view, { speed: () => 1.4 });
  view.render(null, 1);
  let seq = [], ans = '', answered = false, total = 0, correct = 0, busy = false;
  const NAMES = { LL: 'LL (sağa tek dönüş)', RR: 'RR (sola tek dönüş)', LR: 'LR (sol-sağ çift dönüş)', RL: 'RL (sağ-sol çift dönüş)', NONE: 'döndürme gerekmez' };
  function classify(a, b, c) {
    if (b < a) { if (c < b) return 'LL'; if (c < a) return 'LR'; return 'NONE'; }
    if (c > b) return 'RR';
    if (c > a) return 'RL';
    return 'NONE';
  }
  function next() {
    if (busy) return;
    const s = new Set();
    while (s.size < 3) s.add(randInt(1, 20) * 5);
    seq = [...s];
    // "döndürme yok" şıkkı çok sık çıkmasın
    if (classify(...seq) === 'NONE' && Math.random() < 0.6) { const [a, b, c] = seq; seq = [b, a, c].sort(() => Math.random() - 0.5); }
    ans = classify(...seq);
    answered = false;
    $('#prSeq').innerHTML = seq.map(k => `<span>${k}</span>`).join('<i>→</i>');
    $$('#prOpts .q-opt').forEach(b => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
    $('#prFb').innerHTML = '';
    tree.clear();
    view.render(null, 200);
  }
  $$('#prOpts .q-opt').forEach(btn => btn.addEventListener('click', async () => {
    if (answered || busy) return;
    answered = true;
    busy = true;
    total++;
    const ok = btn.dataset.a === ans;
    if (ok) correct++;
    $('#prScore').textContent = `${correct} / ${total}`;
    $$('#prOpts .q-opt').forEach(b => {
      b.disabled = true;
      if (b.dataset.a === ans) b.classList.add('correct');
    });
    if (!ok) btn.classList.add('wrong');
    $('#prFb').innerHTML = ok ? `🎉 Doğru! Cevap: <b>${NAMES[ans]}</b>. Şimdi izle:` : `Cevap: <b>${NAMES[ans]}</b>. Animasyonu izle:`;
    $('#prNew').disabled = true;
    for (const k of seq) { await tree.insert(k); await sleep(250); }
    $('#prNew').disabled = false;
    busy = false;
    if (ok && correct % 5 === 0) confetti(60);
  }));
  $('#prNew').addEventListener('click', next);
  next();
})();

/* =========================================================
   08b: Çoktan seçmeli test
   ========================================================= */
const QUIZ = [
  { q: 'AVL ağacında her düğümün denge faktörü (BF) hangi değerleri alabilir?', o: ['Yalnızca 0', '−1, 0, +1', '−2 ile +2 arası', 'Herhangi bir tam sayı'], a: 1,
    e: 'AVL koşulu: |h(sol) − h(sağ)| ≤ 1. Bu yüzden BF ∈ {−1, 0, +1}. ±2 olduğu anda döndürme yapılır.' },
  { q: 'Boş bir AVL ağacına 30, 20, 10 sırayla eklenirse hangi döndürme yapılır?', o: ['LL: sağa tek dönüş', 'RR: sola tek dönüş', 'LR: çift dönüş', 'Döndürme gerekmez'], a: 0,
    e: '10 eklenince 30 düğümünün BF değeri +2 olur, 20\'nin BF\'si +1 (sol-sol). 30 etrafında sağa dönüşle 20 köke çıkar.' },
  { q: 'BF(z) = +2 ve BF(z.sol) = −1 ise hangi durum vardır?', o: ['LL', 'RR', 'LR', 'RL'], a: 2,
    e: 'Sol taraf ağır ama sol çocuğun sağı ağır → zikzak. Önce z.sol etrafında sola, sonra z etrafında sağa dönüş (LR).' },
  { q: 'AVL ağacına bir ekleme yapıldığında en fazla kaç dengeleme işlemi (tek veya çift döndürme) gerekir?', o: ['1', '2', 'O(log n)', 'n'], a: 0,
    e: 'Eklemede ilk dengesiz düğümde yapılan döndürme, o alt ağacın yüksekliğini eklemeden önceki hâline döndürür. Bu yüzden yukarıdaki düğümler etkilenmez.' },
  { q: 'Silme işleminde neden birden fazla döndürme gerekebilir?', o: ['Silme her zaman çift döndürme gerektirdiği için', 'Döndürme alt ağacın yüksekliğini azaltabildiği için üstteki düğümler dengesizleşebilir', 'Silinen düğümün çocukları kaybolduğu için', 'Gerekmez, en fazla bir döndürme yapılır'], a: 1,
    e: 'Silme sonrası döndürme, alt ağacın yüksekliğini 1 azaltabilir; bu da ebeveynde yeni bir dengesizlik yaratabilir. En kötü durumda köke kadar O(log n) döndürme.' },
  { q: 'Tek bir döndürme işleminin zaman karmaşıklığı nedir?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 0,
    e: 'Döndürmede yalnızca birkaç işaretçi ve iki yükseklik değeri güncellenir. Alt ağaçların içine dokunulmaz.' },
  { q: 'İki çocuklu bir düğüm silinirken yerine genellikle hangi değer konur?', o: ['Kökteki değer', 'Sol çocuğun değeri', 'Inorder ardılı (sağ alt ağacın en küçüğü)', 'Herhangi bir yaprak'], a: 2,
    e: 'Sağ alt ağacın en küçük elemanı (veya sol alt ağacın en büyüğü) kullanılır, böylece BST sırası korunur.' },
  { q: 'Yaprak yüksekliği 1 kabul edilirse, yüksekliği 4 olan EN AZ düğümlü AVL ağacında kaç düğüm vardır?', o: ['4', '7', '8', '15'], a: 1,
    e: 'N(h) = N(h−1) + N(h−2) + 1, N(1) = 1, N(2) = 2 → N(3) = 4, N(4) = 7.' },
  { q: 'Bir döndürme işleminden sonra aşağıdakilerden hangisi KESİNLİKLE değişmez?', o: ['Kök düğüm', 'Ağacın yüksekliği', 'Inorder (sıralı) dolaşma sırası', 'Yaprak sayısı'], a: 2,
    e: 'Döndürmeler BST özelliğini korur. Inorder dolaşma her zaman aynı sıralı listeyi verir.' }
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
