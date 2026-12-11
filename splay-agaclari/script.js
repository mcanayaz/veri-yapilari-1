"use strict";
/* =========================================================
   Splay Lab — motor, animasyon oynatıcısı ve sayfa etkileşimleri
   Her işlem bir "kare" (frame) listesi üretir; oynatıcı kareler
   arasında düğüm konumlarını yumuşakça geçirir.
   ========================================================= */

/* ---------------- Splay ağacı motoru ---------------- */
let NID = 0;
class Node {
  constructor(key) { this.key = key; this.id = String(++NID); this.l = null; this.r = null; this.p = null; }
}
const rootOf = n => { while (n && n.p) n = n.p; return n; };
const k = n => `<b>${n.key}</b>`;
/** H(node1,'x', node2,'p', ...) → { id: sınıf } ; boş düğümler atlanır */
const H = (...pairs) => {
  const o = {};
  for (let i = 0; i < pairs.length; i += 2) if (pairs[i]) o[pairs[i].id] = pairs[i + 1];
  return o;
};

class SplayTree {
  constructor() { this.root = null; this.frames = []; this.rec = true; this.forest = null; this.rotations = 0; this.depth = 0; this.dup = false; }

  static build(keys, withSplay = false) {
    const t = new SplayTree();
    t.rec = false;
    keys.forEach(key => (withSplay ? t.insert(key) : t.insertPlain(key)));
    t.rec = true;
    return t;
  }

  /* --- kayıt --- */
  snap() {
    const s = n => (n ? { id: n.id, key: n.key, l: s(n.l), r: s(n.r) } : null);
    return (this.forest || [this.root]).filter(Boolean).map(n => s(rootOf(n)));
  }
  emit(msg, hl = {}, tag = "") { if (this.rec) this.frames.push({ roots: this.snap(), hl, msg, tag }); }
  take() { const f = this.frames; this.frames = []; return f; }

  /* --- yardımcılar --- */
  get(key) { let n = this.root; while (n && n.key !== key) n = key < n.key ? n.l : n.r; return n; }
  has(key) { return !!this.get(key); }
  height(n = this.root) { return n ? 1 + Math.max(this.height(n.l), this.height(n.r)) : 0; }
  size(n = this.root) { return n ? 1 + this.size(n.l) + this.size(n.r) : 0; }
  keys(n = this.root, out = []) { if (n) { this.keys(n.l, out); out.push(n.key); this.keys(n.r, out); } return out; }
  insertPlain(key) {
    const n = new Node(key);
    if (!this.root) { this.root = n; return n; }
    let c = this.root;
    for (;;) {
      if (key === c.key) return c;
      const next = key < c.key ? "l" : "r";
      if (!c[next]) { c[next] = n; n.p = c; return n; }
      c = c[next];
    }
  }

  /* --- döndürme: x'i ebeveyninin yerine çıkarır --- */
  rotate(x) {
    const p = x.p, g = p.p;
    if (p.l === x) { p.l = x.r; if (x.r) x.r.p = p; x.r = p; }
    else { p.r = x.l; if (x.l) x.l.p = p; x.l = p; }
    p.p = x; x.p = g;
    if (g) { if (g.l === p) g.l = x; else g.r = x; }
    this.rotations++;
  }

  /* --- splay: x'i bulunduğu ağacın köküne taşır --- */
  splay(x) {
    if (!x.p) { this.emit(`${k(x)} zaten kökte; döndürme gerekmez.`, H(x, "x")); return x; }
    while (x.p) {
      const p = x.p, g = p.p;
      if (!g) {
        this.emit(`<b>Zig</b>: ${k(x)} düğümünün ebeveyni ${k(p)} kök. Tek döndürme yapılır.`, H(x, "x", p, "p"), "zig");
        this.rotate(x);
        this.emit(`Zig tamamlandı: ${k(x)} artık kök, ${k(p)} onun çocuğu oldu.`, H(x, "x", p, "p"), "zig");
      } else if ((g.l === p) === (p.l === x)) {
        const yon = g.l === p ? "sol-sol" : "sağ-sağ";
        this.emit(`<b>Zig-Zig</b> (${yon}): önce ebeveyn ${k(p)}, ardından ${k(x)} döndürülür.`, H(x, "x", p, "p", g, "g"), "zigzig");
        this.rotate(p);
        this.emit(`1. döndürme: ${k(p)}, ${k(g)} düğümünün yerine çıktı.`, H(x, "x", p, "p", g, "g"), "zigzig");
        this.rotate(x);
        this.emit(`2. döndürme: ${k(x)}, ${k(p)} düğümünün yerine çıktı ve böylece iki seviye yükseldi.`, H(x, "x", p, "p", g, "g"), "zigzig");
      } else {
        const yon = g.l === p ? "sol-sağ" : "sağ-sol";
        this.emit(`<b>Zig-Zag</b> (${yon}): ${k(x)} önce ${k(p)} ile, sonra ${k(g)} ile döndürülür.`, H(x, "x", p, "p", g, "g"), "zigzag");
        this.rotate(x);
        this.emit(`1. döndürme: ${k(x)}, ${k(p)} düğümünün yerine çıktı.`, H(x, "x", p, "p", g, "g"), "zigzag");
        this.rotate(x);
        this.emit(`2. döndürme: ${k(x)}, ${k(g)} düğümünün yerine çıktı. ${k(p)} ve ${k(g)} artık onun iki çocuğu.`, H(x, "x", p, "p", g, "g"), "zigzag");
      }
    }
    return x;
  }

  /* Basit köke taşıma (karşılaştırma için): yalnızca tek döndürmeler */
  rotateToRoot(x) {
    while (x.p) {
      const p = x.p;
      this.emit(`${k(x)}, ebeveyni ${k(p)} ile döndürülür.`, H(x, "x", p, "p"), "zig");
      this.rotate(x);
    }
    this.root = x;
    return x;
  }

  /* BST yolunu kare kare yürür */
  /* toLeaf: tekrarlı eklemede eşit anahtarda durmaz, kural gereği sağa inip yaprağa kadar gider. */
  descend(key, toLeaf = false) {
    let n = this.root, last = null, d = 0;
    const path = {};
    while (n) {
      last = n;
      if (key === n.key && toLeaf) {
        this.emit(`${key} = ${n.key} → eşit; tekrarlı modda kural gereği <b>sağa</b> in.`, { ...path, [n.id]: "cur" });
        path[n.id] = "path"; n = n.r; d++; continue;
      }
      if (key === n.key) { this.depth = d; this.emit(`${key} = ${n.key} → bulundu.`, { ...path, [n.id]: "found" }); return { node: n, last }; }
      const left = key < n.key;
      this.emit(`${key} ${left ? "<" : ">"} ${n.key} → ${left ? "sola" : "sağa"} in.`, { ...path, [n.id]: "cur" });
      path[n.id] = "path";
      n = left ? n.l : n.r;
      d++;
    }
    this.depth = d - 1;
    return { node: null, last };
  }

  find(key) {
    this.rotations = 0;
    if (!this.root) { this.emit("Ağaç boş; aranacak düğüm yok.", {}, "done"); return null; }
    this.emit(`<b>Ara(${key})</b>: kökten başlayarak normal BST araması yapılır.`, {}, "op");
    const { node, last } = this.descend(key);
    const t = node || last;
    if (node) this.emit(`Bulunan ${k(node)} şimdi köke taşınacak (splay).`, H(node, "x"));
    else this.emit(`${key} ağaçta yok. Son ziyaret edilen ${k(last)} köke taşınır.`, H(last, "x"));
    this.root = this.splay(t);
    this.emit(node ? `Bitti: ${k(node)} kökte. Hemen ardından gelecek bir erişim O(1) sürer.`
                   : `Bitti: ${key} bulunamadı, ${k(t)} kökte.`, H(t, node ? "found" : "x"), "done");
    return node;
  }

  insert(key) {
    this.rotations = 0; this.depth = 0;
    this.emit(`<b>Ekle(${key})</b>: önce BST gibi yaprağa eklenir, sonra köke taşınır.`, {}, "op");
    if (!this.root) {
      this.root = new Node(key);
      this.emit(`Ağaç boştu: ${k(this.root)} kök oldu.`, H(this.root, "new"), "done");
      return this.root;
    }
    const { node, last } = this.descend(key, this.dup);
    if (node) {
      this.emit(`${key} zaten var. Tekrarlı anahtar kapalı olduğu için yeni düğüm eklenmez, mevcut düğüm köke taşınır.`, H(node, "x"));
      this.root = this.splay(node);
      this.emit(`Bitti: ${k(node)} kökte.`, H(node, "found"), "done");
      return node;
    }
    const n = new Node(key);
    n.p = last;
    if (key < last.key) last.l = n; else last.r = n;
    this.depth++;
    this.emit(`${k(n)}, ${k(last)} düğümünün ${key < last.key ? "sol" : "sağ"} çocuğu olarak eklendi.`, H(n, "new"));
    this.root = this.splay(n);
    this.emit(`Bitti: yeni eklenen ${k(n)} kökte.`, H(n, "new"), "done");
    return n;
  }

  remove(key) {
    this.rotations = 0;
    if (!this.root) { this.emit("Ağaç boş; silinecek düğüm yok.", {}, "done"); return false; }
    this.emit(`<b>Sil(${key})</b>: önce ${key} aranır ve köke taşınır.`, {}, "op");
    const { node, last } = this.descend(key);
    const t = node || last;
    if (!node) this.emit(`${key} ağaçta yok. Son ziyaret edilen ${k(last)} köke taşınır.`, H(last, "x"));
    else this.emit(`${k(node)} köke taşınacak.`, H(node, "x"));
    this.root = this.splay(t);
    if (!node) { this.emit(`Silinecek düğüm yok. ${k(t)} kökte kaldı.`, H(t, "x"), "done"); return false; }

    const L = t.l, R = t.r;
    this.emit(`${k(t)} kökte. Kök silinince iki alt ağaç kalır: Sol (${this.dup ? "≤" : "&lt;"} ${key}) ve Sağ (${this.dup ? "≥" : "&gt;"} ${key}).`, H(t, "del"));
    if (L) L.p = null;
    if (R) R.p = null;
    t.l = t.r = null;
    this.forest = [L, R];
    this.root = null;
    this.emit(`${key} silindi. Şimdi iki alt ağaç birleştirilecek.`, {});
    if (!L) {
      this.forest = null; this.root = R;
      this.emit(R ? "Sol alt ağaç boş: sağ alt ağaç doğrudan yeni ağaç olur." : "Ağaç artık boş.", R ? H(R, "found") : {}, "done");
      return true;
    }
    let m = L;
    const path = {};
    while (m.r) {
      this.emit(`Sol alt ağacın en büyüğü aranıyor: ${k(m)} → sağa.`, { ...path, [m.id]: "cur" });
      path[m.id] = "path";
      m = m.r;
    }
    this.emit(`Sol alt ağacın en büyüğü ${k(m)}. Sol alt ağaç içinde köke taşınır.`, H(m, "x"));
    this.splay(m);
    this.emit(`${k(m)} sol alt ağacın kökü oldu ve sağ çocuğu yok.`, H(m, "x"));
    m.r = R; if (R) R.p = m;
    this.forest = null; this.root = m;
    this.emit(`Birleştir: Sağ alt ağaç ${k(m)} düğümünün sağ çocuğu yapıldı.`, H(m, "found", R, "p"), "done");
    return true;
  }
}

/* ---------------- Yerleşim ---------------- */
const SP = 54, DY = 70, PAD = 34;
function layout(roots) {
  const pos = {}, edges = [];
  let idx = 0, maxD = 0;
  const walk = (n, d, par) => {
    if (!n) return;
    walk(n.l, d + 1, n);
    pos[n.id] = { x: PAD + idx * SP, y: PAD + d * DY, key: n.key };
    idx++;
    maxD = Math.max(maxD, d);
    if (par) edges.push([par.id, n.id]);
    walk(n.r, d + 1, n);
  };
  roots.forEach((r, i) => { if (i > 0) idx += 1.2; walk(r, 0, null); });
  return { pos, edges, w: PAD * 2 + Math.max(idx - 1, 0) * SP, h: PAD * 2 + maxD * DY, empty: idx === 0 };
}

/* ---------------- SVG tahtası ---------------- */
const SVGNS = "http://www.w3.org/2000/svg";
const mk = (tag, attrs = {}) => { const e = document.createElementNS(SVGNS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); return e; };
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ROLE = { x: "x", p: "p", g: "g" };
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

class Board {
  constructor(svg, minW, minH) {
    this.svg = svg; this.minW = minW; this.minH = minH;
    this.eg = mk("g", { class: "edges" });
    this.ng = mk("g", { class: "nodes" });
    this.emptyText = mk("text", { class: "empty" });
    this.emptyText.textContent = "Ağaç boş";
    svg.append(this.eg, this.ng, this.emptyText);
    this.els = new Map(); this.cur = {}; this.vb = null; this.raf = 0; this.edgeEls = [];
  }
  makeNode(key) {
    const g = mk("g", { class: "node" });
    const role = mk("text", { class: "role", y: -27 });
    const c = mk("circle", { r: 20 });
    const t = mk("text", { class: "key" });
    t.textContent = key;
    g.append(role, c, t);
    return g;
  }
  show(frame, dur, done) {
    cancelAnimationFrame(this.raf);
    if (REDUCED) dur = 0;
    const L = layout(frame.roots);
    const tw = Math.max(L.w, this.minW), th = Math.max(L.h, this.minH);
    const tvb = { x: (L.w - tw) / 2, y: 0, w: tw, h: th };
    const from = {};
    for (const id in L.pos) {
      const p = L.pos[id];
      let el = this.els.get(id);
      if (!el) {
        el = this.makeNode(p.key);
        el.style.opacity = 0;
        this.ng.append(el);
        this.els.set(id, el);
        this.cur[id] = { x: p.x, y: p.y - 26 };
        requestAnimationFrame(() => { el.style.opacity = 1; });
      }
      from[id] = { ...this.cur[id] };
      const cls = frame.hl[id] || "";
      el.setAttribute("class", "node " + cls);
      el.querySelector(".role").textContent = ROLE[cls] || "";
    }
    for (const [id, el] of this.els) {
      if (!L.pos[id]) {
        el.style.opacity = 0;
        setTimeout(() => el.remove(), 350);
        this.els.delete(id);
        delete this.cur[id];
      }
    }
    this.eg.textContent = "";
    this.edgeEls = L.edges.map(([a, b]) => { const ln = mk("line"); this.eg.append(ln); return [a, b, ln]; });
    this.emptyText.setAttribute("x", tvb.x + tvb.w / 2);
    this.emptyText.setAttribute("y", tvb.h / 2);
    this.emptyText.style.display = L.empty ? "" : "none";

    const fvb = this.vb || tvb;
    const t0 = performance.now();
    const tick = now => {
      const t = dur > 0 ? Math.min(1, (now - t0) / dur) : 1;
      const e = ease(t);
      for (const id in L.pos) {
        const a = from[id], b = L.pos[id];
        const c = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
        this.cur[id] = c;
        this.els.get(id).setAttribute("transform", `translate(${c.x.toFixed(1)},${c.y.toFixed(1)})`);
      }
      for (const [a, b, ln] of this.edgeEls) {
        const A = this.cur[a], B = this.cur[b];
        ln.setAttribute("x1", A.x); ln.setAttribute("y1", A.y);
        ln.setAttribute("x2", B.x); ln.setAttribute("y2", B.y);
      }
      const v = {};
      for (const key of ["x", "y", "w", "h"]) v[key] = fvb[key] + (tvb[key] - fvb[key]) * e;
      this.svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
      this.vb = v;
      if (t < 1) this.raf = requestAnimationFrame(tick);
      else if (done) done();
    };
    this.raf = requestAnimationFrame(tick);
  }
}

/* ---------------- Oynatıcı ---------------- */
const TAGS = { zig: "Zig", zigzig: "Zig-Zig", zigzag: "Zig-Zag" };
class Player {
  constructor(root, opts = {}) {
    this.root = root;
    this.board = new Board(root.querySelector("svg"), +root.dataset.minw || 320, +root.dataset.minh || 220);
    this.msg = root.querySelector(".msg");
    this.counter = root.querySelector(".counter");
    this.list = root.querySelector(".steps");
    this.btnPlay = root.querySelector('[data-act="play"]');
    this.btnPrev = root.querySelector('[data-act="prev"]');
    this.btnNext = root.querySelector('[data-act="next"]');
    this.frames = []; this.i = -1; this.playing = false; this.timer = 0;
    this.speed = opts.speed || 1;
    this.factory = opts.factory || null;
    this.onEnd = opts.onEnd || null;
    root.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => this.act(b.dataset.act)));
    const sp = root.querySelector(".speed");
    if (sp) { this.speed = +sp.value; sp.addEventListener("input", () => { this.speed = +sp.value; }); }
    if (this.list) this.list.addEventListener("click", e => {
      const li = e.target.closest("li");
      if (li) { this.stop(); this.go(+li.dataset.j); }
    });
    if (this.factory) this.load(this.factory());
  }
  get dur() { return 720 / this.speed; }
  load(frames, autoplay = false) {
    this.stop();
    this.frames = frames; this.i = -1;
    if (this.list) this.list.innerHTML = frames.map((f, j) => `<li data-j="${j}">${f.msg}</li>`).join("");
    if (frames.length) this.go(0, true);
    if (autoplay) this.play();
  }
  go(i, instant = false) {
    this.i = i;
    const f = this.frames[i];
    this.board.show(f, instant ? 0 : this.dur, () => this.afterAnim());
    if (this.msg) {
      const tag = TAGS[f.tag] ? `<span class="pill ${f.tag === "zig" ? "pink" : f.tag === "zigzig" ? "amber" : "teal"}">${TAGS[f.tag]}</span> ` : "";
      this.msg.innerHTML = tag + f.msg;
    }
    if (this.counter) this.counter.textContent = `Adım ${i + 1} / ${this.frames.length}`;
    if (this.list) {
      [...this.list.children].forEach((li, j) => { li.classList.toggle("on", j === i); li.classList.toggle("past", j < i); });
      const li = this.list.children[i];
      if (li) this.list.scrollTop = li.offsetTop - this.list.clientHeight / 2 + li.offsetHeight / 2;
    }
    this.ui();
  }
  afterAnim() {
    if (!this.playing) return;
    clearTimeout(this.timer);
    if (this.i < this.frames.length - 1) this.timer = setTimeout(() => this.go(this.i + 1), 520 / this.speed);
    else { this.stop(); if (this.onEnd) this.onEnd(); }
  }
  play() {
    if (!this.frames.length) return;
    if (this.i >= this.frames.length - 1) {
      if (this.factory) this.load(this.factory()); else this.go(0, true);
    }
    this.playing = true;
    this.ui();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.go(this.i + 1), 380 / this.speed);
  }
  stop() { this.playing = false; clearTimeout(this.timer); this.ui(); }
  act(a) {
    if (a === "play") this.playing ? this.stop() : this.play();
    else if (a === "next") { this.stop(); if (this.i < this.frames.length - 1) this.go(this.i + 1); }
    else if (a === "prev") { this.stop(); if (this.i > 0) this.go(this.i - 1); }
    else if (a === "reset" && this.factory) this.load(this.factory());
  }
  ui() {
    if (this.btnPlay) this.btnPlay.textContent = this.playing ? "❚❚ Duraklat" : (this.i >= this.frames.length - 1 && this.frames.length > 1 ? "↻ Tekrar" : "▶ Oynat");
    if (this.btnPrev) this.btnPrev.disabled = this.i <= 0;
    if (this.btnNext) this.btnNext.disabled = this.i >= this.frames.length - 1;
  }
}

/* ---------------- Örnek senaryoları ---------------- */
const $ = id => document.getElementById(id);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/* Girdiyi anahtara çevirir: tek harf (A–Z, büyük harfe çevrilir) ya da −999…999 tam sayı.
   Harfler ve sayılar birbiriyle karşılaştırılamaz; bu yüzden bir ağaçta tek tür bulunur. */
function parseKey(raw) {
  raw = raw.trim();
  if (/^[a-z]$/i.test(raw)) return raw.toUpperCase();
  if (/^-?\d{1,3}$/.test(raw)) return Number(raw);
  return null;
}
const kindOf = key => typeof key === "string" ? "harf" : "sayı";

function rotationDemo(keys, target, intro) {
  return () => {
    const t = SplayTree.build(keys);
    const x = t.get(target);
    t.emit(intro, H(x, "x", x.p, "p", x.p && x.p.p, "g"));
    t.root = t.splay(x);
    t.emit(`Sonuç: ${k(x)} kökte. In-order sıra (${[...keys].sort((a, b) => a - b).join(", ")}) hiç değişmedi.`, H(x, "found"), "done");
    return t.take();
  };
}

function chainIntro(t, n) {
  t.emit(`1'den ${n}'a sırayla ekleme yapıldı. Her yeni anahtar köke taşındığı için ağaç sola doğru bir zincire dönüştü (yükseklik ${t.height() - 1}).`, H(t.get(1), "x"));
}

const demos = [];
demos.push(new Player($("demoZig"), { factory: rotationDemo([20, 10, 30, 5, 15], 10, "10'a erişildi. Ebeveyni 20 kök olduğu için <b>Zig</b> uygulanacak.") }));
demos.push(new Player($("demoZigZig"), { factory: rotationDemo([40, 20, 50, 10, 30, 5, 15], 10, "10'a erişildi. 10 ve 20 ikisi de sol çocuk, yani aynı yönde: <b>Zig-Zig</b>.") }));
demos.push(new Player($("demoZigZag"), { factory: rotationDemo([40, 20, 50, 10, 30, 25, 35], 30, "30'a erişildi. 20 sol çocuk, 30 ise sağ çocuk, yani zıt yönde: <b>Zig-Zag</b>.") }));

new Player($("ex1"), { factory: () => {
  const t = SplayTree.build(range(1, 9), true);
  chainIntro(t, 9);
  const before = t.height() - 1;
  t.find(1);
  t.emit(`Sonuç: yükseklik ${before} → <b>${t.height() - 1}</b>. Yol üzerindeki düğümler de yukarı çıktı ve derinlikleri yaklaşık yarıya indi.`, H(t.root, "found"), "done");
  return t.take();
} });

const ex2a = new Player($("ex2a"), { factory: () => {
  const t = SplayTree.build(range(1, 9), true);
  chainIntro(t, 9);
  t.rotateToRoot(t.get(1));
  t.emit(`Sonuç: 1 kökte ama yükseklik hâlâ <b>${t.height() - 1}</b>. Zincir sadece sağa döndü.`, H(t.root, "found"), "done");
  return t.take();
} });
const ex2b = new Player($("ex2b"), { factory: () => {
  const t = SplayTree.build(range(1, 9), true);
  chainIntro(t, 9);
  t.root = t.splay(t.get(1));
  t.emit(`Sonuç: 1 kökte ve yükseklik <b>${t.height() - 1}</b>'e düştü. Zig-zig adımları yolu katladı.`, H(t.root, "found"), "done");
  return t.take();
} });
$("ex2both").addEventListener("click", () => { ex2a.load(ex2a.factory(), true); ex2b.load(ex2b.factory(), true); });

new Player($("ex3"), { factory: () => {
  const t = SplayTree.build([50, 30, 70, 20, 40, 60, 80, 35, 45]);
  t.emit("Başlangıç ağacı. Şimdi ağaçta olmayan 42 aranacak.");
  t.find(42);
  return t.take();
} });

new Player($("exIns"), { factory: () => {
  const t = SplayTree.build([50, 30, 70, 20, 40, 60, 80]);
  t.emit("Başlangıç ağacı. 45 eklenecek.");
  t.insert(45);
  return t.take();
} });

new Player($("exDel"), { factory: () => {
  const t = SplayTree.build([50, 30, 70, 20, 40, 60, 80, 35, 45]);
  t.emit("Başlangıç ağacı. 40 silinecek.");
  t.remove(40);
  return t.take();
} });

new Player($("exAlpha"), { factory: () => {
  const t = new SplayTree();
  const ins = ["M", "D", "R", "A", "F", "P", "T", "B"];
  t.emit(`Boş ağaç. Harfler alfabe sırasıyla karşılaştırılır (A &lt; B &lt; … &lt; Z). Sırayla eklenecek: <b>${ins.join(", ")}</b>.`);
  for (const c of ins) t.insert(c);
  t.emit(`Ekleme bitti. In-order dolaşım: <b>${t.keys().join(" ")}</b> — alfabe sırası korunuyor. Şimdi <b>D</b> silinecek.`, H(t.root, "found"));
  t.remove("D");
  t.emit(`D silindi. Sırada <b>M</b> var.`);
  t.remove("M");
  t.emit(`Sonuç: in-order dolaşım <b>${t.keys().join(" ")}</b>. Silinen harfler dışında sıra hiç bozulmadı.`, H(t.root, "found"), "done");
  return t.take();
} });

/* ---------------- Hero: kendi kendine çalışan demo ---------------- */
(() => {
  const t = SplayTree.build([50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 65, 90]);
  const hero = new Player($("heroPlayer"), { speed: 1.5 });
  hero.onEnd = () => setTimeout(next, 1400);
  function next() {
    const keys = []; (function walk(n) { if (n) { walk(n.l); keys.push(n.key); walk(n.r); } })(t.root);
    const choices = keys.filter(x => x !== t.root.key);
    const key = choices[Math.floor(Math.random() * choices.length)];
    t.find(key);
    hero.load(t.take().filter(f => f.tag !== "op"), true);
  }
  t.emit("Bu ağaçta rastgele anahtarlar aranıyor; her bulunan anahtar köke çıkıyor.");
  hero.load(t.take());
  setTimeout(next, 1200);
})();

/* ---------------- Simülatör ---------------- */
(() => {
  const MAX_NODES = 31;
  const box = $("sim");
  const player = new Player(box);
  const input = $("simKey");
  const log = $("simLog");
  let tree = SplayTree.build([50, 30, 70, 20, 40, 60, 80]);

  function refresh() {
    $("stN").textContent = tree.size();
    $("stH").textContent = tree.root ? tree.height() - 1 : "–";
    $("stR").textContent = tree.root ? tree.root.key : "–";
  }
  function addLog(op, text) {
    const li = document.createElement("li");
    li.className = op;
    li.innerHTML = text;
    log.prepend(li);
    while (log.children.length > 40) log.lastChild.remove();
  }
  function bad(msg) {
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    player.msg.innerHTML = msg;
  }
  function run(op) {
    const key = parseKey(input.value);
    if (key === null) { bad("Lütfen −999 ile 999 arasında bir <b>tam sayı</b> ya da tek bir <b>harf</b> (A–Z) girin."); return; }
    if (tree.root && kindOf(tree.root.key) !== kindOf(key)) {
      bad(`Bu ağaçta <b>${kindOf(tree.root.key)}</b> anahtarlar var; ${kindOf(key)} ile karşılaştırılamaz. Önce <b>Temizle</b>'ye basın.`); return;
    }
    if (op === "insert" && (tree.dup || !tree.has(key)) && tree.size() >= MAX_NODES) { bad(`Ekranda okunabilir kalması için en fazla ${MAX_NODES} düğüm eklenebilir.`); return; }
    const names = { insert: "Ekle", find: "Ara", remove: "Sil" };
    const existed = tree.has(key);
    tree[op](key);
    const frames = tree.take();
    player.load(frames, !$("simStep").checked);
    let res;
    if (op === "insert") res = existed ? (tree.dup ? "tekrar olarak eklendi" : "zaten vardı") : "eklendi";
    else if (op === "find") res = existed ? `bulundu, derinlik ${tree.depth}` : "bulunamadı";
    else res = existed ? "silindi" : "bulunamadı";
    addLog(op, `<span class="op">${names[op]}(${key})</span>: ${res} · ${tree.rotations} döndürme · kök ${tree.root ? tree.root.key : "–"}`);
    refresh();
    input.select();
  }
  function rebuild(newTree, msg, logText) {
    tree = newTree;
    tree.dup = $("simDup").checked;
    tree.emit(msg);
    player.load(tree.take());
    addLog("find", logText);
    refresh();
  }

  $("simDup").addEventListener("change", e => {
    tree.dup = e.target.checked;
    player.msg.innerHTML = tree.dup
      ? "Tekrarlı anahtar <b>açık</b>: var olan bir anahtar yeniden eklenirse eşitlikte <b>sağa</b> inilir ve yeni bir düğüm eklenir."
      : "Tekrarlı anahtar <b>kapalı</b>: ağaç bir küme gibi davranır, var olan anahtar yeniden eklenmez.";
  });
  box.querySelectorAll("[data-op]").forEach(b => b.addEventListener("click", () => run(b.dataset.op)));
  input.addEventListener("keydown", e => { if (e.key === "Enter") run(e.shiftKey ? "find" : "insert"); });
  $("simRandom").addEventListener("click", () => {
    if (tree.size() + 5 > MAX_NODES) { bad(`En fazla ${MAX_NODES} düğüm. Önce ağacı temizleyin.`); return; }
    const added = [];
    const letters = tree.root && typeof tree.root.key === "string";
    tree.rec = false;
    while (added.length < 5) {
      const key = letters ? LETTERS[Math.floor(Math.random() * 26)] : 1 + Math.floor(Math.random() * 99);
      if (!tree.has(key)) { tree.insert(key); added.push(key); }
    }
    tree.rec = true;
    tree.emit(`Rastgele eklendi (animasyonsuz): ${added.join(", ")}. Son eklenen ${added[4]} kökte.`, H(tree.root, "new"));
    player.load(tree.take());
    addLog("insert", `<span class="op">Rastgele</span>: ${added.join(", ")}`);
    refresh();
  });
  $("simSeq").addEventListener("click", () => rebuild(SplayTree.build(range(1, 10), true),
    "1–10 sırayla eklendi: ağaç bir zincir oldu. Şimdi <b>Ara(1)</b> deneyin!", '<span class="op">Sıralı 1–10</span>: zincir oluşturuldu'));
  $("simAlpha").addEventListener("click", () => rebuild(SplayTree.build(LETTERS.slice(0, 10), true),
    "A–J sırayla eklendi: harflerle de ağaç bir zincir oldu. Şimdi <b>A</b> harfini arayın ya da yeni harfler ekleyin.", '<span class="op">Harfler A–J</span>: zincir oluşturuldu'));
  $("simClear").addEventListener("click", () => rebuild(new SplayTree(), "Ağaç temizlendi. Bir anahtar yazıp <b>Ekle</b>'ye basın.", '<span class="op">Temizle</span>'));

  tree.emit("Hazır. Bir anahtar yazın: <b>Enter</b> ekler, <b>Shift+Enter</b> arar.");
  player.load(tree.take());
  refresh();
})();

/* ---------------- Quiz ---------------- */
(() => {
  const Q = [
    { q: "Splay ağacında 15 aranıp bulunduktan sonra 15 nerededir?", o: ["Kökte", "Bir yaprakta", "Olduğu yerde kalır", "Ağaçtan çıkarılır"], a: 0,
      w: "Erişilen her düğüm splay işlemiyle köke taşınır." },
    { q: "x ve ebeveyni p ikisi de sol çocuksa hangi adım uygulanır?", o: ["Zig", "Zig-Zig", "Zig-Zag", "Hiçbiri"], a: 1,
      w: "Aynı yön (sol-sol / sağ-sağ) Zig-Zig'dir: önce p, sonra x döndürülür." },
    { q: "Splay ağacında tek bir işlemin en kötü durum süresi nedir?", o: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], a: 2,
      w: "Tek işlem O(n) olabilir (ör. zincirin dibine erişim); ama m işlem toplamda O(m log n)'dir." },
    { q: "Aranan anahtar ağaçta yoksa ne olur?", o: ["Ağaç değişmez", "Kök silinir", "Son ziyaret edilen düğüm köke taşınır", "Anahtar otomatik eklenir"], a: 2,
      w: "Yürünen yolun maliyetini amortize etmek için son ziyaret edilen düğüm splay edilir." },
    { q: "Splay ağacı düğüm başına hangi ek denge bilgisini tutar?", o: ["Yükseklik", "Renk", "Denge faktörü", "Hiçbirini"], a: 3,
      w: "Splay ağacı hiçbir denge bilgisi saklamaz; dengeyi erişimlerle kendiliğinden sağlar." },
    { q: "Silmede kök silindikten sonra iki alt ağaç nasıl birleştirilir?", o: ["Sağdaki en küçük köke alınır ve sol ona bağlanır", "Soldaki en büyük splay edilir, sağ alt ağaç onun sağ çocuğu olur", "Alt ağaçlar yeniden sıralanır", "Sol alt ağaç atılır"], a: 1,
      w: "Soldaki en büyük düğüm köke çıkınca sağ çocuğu boş kalır; sağ alt ağaç oraya bağlanır." },
  ];
  const box = $("quizBox");
  let answered = 0, correct = 0;
  Q.forEach((item, qi) => {
    const div = document.createElement("div");
    div.className = "q";
    div.innerHTML = `<h4>${qi + 1}. ${item.q}</h4><div class="opts">${item.o.map((o, i) => `<button data-i="${i}">${o}</button>`).join("")}</div><p class="why">${item.w}</p>`;
    div.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      div.querySelectorAll("button").forEach(x => { x.disabled = true; });
      div.querySelectorAll("button")[item.a].classList.add("right");
      if (i !== item.a) b.classList.add("wrong"); else correct++;
      div.classList.add("done");
      answered++;
      if (answered === Q.length) $("quizScore").textContent = `Skorun: ${correct} / ${Q.length}`;
    }));
    box.append(div);
  });
})();

/* ---------------- Aktif menü bağlantısı ---------------- */
(() => {
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section").forEach(s => io.observe(s));
})();
