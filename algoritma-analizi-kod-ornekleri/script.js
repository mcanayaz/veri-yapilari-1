const examples = [
  {
    id: "sum",
    short: "Σ",
    title: "Dizi Toplamı",
    bigO: "O(n)",
    formula: "T(n) = 2n + 4",
    explanation: "Dizideki her eleman bir kez okunur ve toplama eklenir. Bu nedenle maliyet n ile doğrusal büyür.",
    code: [
      "int toplamBul(int A[], int n) {",
      "  int toplam = 0;",
      "  for (int i = 0; i < n; i++) {",
      "    toplam = toplam + A[i];",
      "  }",
      "  return toplam;",
      "}"
    ],
    rows: ({ n }) => [
      row(1, "Fonksiyon çağrısı ve hazırlık", "1", "1", 1),
      row(2, "toplam = 0 ataması", "1", "1", 1),
      row(3, "for kontrolü: i < n", "1", "n + 1", n + 1),
      row(4, "toplam = toplam + A[i]", "1", "n", n),
      row(6, "return toplam", "1", "1", 1)
    ],
    simplify: ["T(n) = 1 + 1 + (n + 1) + n + 1", "T(n) = 2n + 4", "Baskın terim n olduğu için O(n)"],
    metric: ({ n }) => [`Toplam temel işlem: ${2 * n + 4}`, `Döngü gövdesi: ${n} kez`, `Büyüme: doğrusal`],
    value: (x) => 2 * x + 4
  },
  {
    id: "min",
    short: "min",
    title: "En Küçük Elemanı Bulma",
    bigO: "O(n)",
    formula: "T(n) = 3n + 1",
    explanation: "İlk eleman başlangıç kabul edilir. Sonra kalan her eleman mevcut en küçük değerle karşılaştırılır.",
    code: [
      "int enKucukBul(int A[], int n) {",
      "  int enKucuk = A[0];",
      "  for (int i = 1; i < n; i++) {",
      "    if (A[i] < enKucuk) {",
      "      enKucuk = A[i];",
      "    }",
      "  }",
      "  return enKucuk;",
      "}"
    ],
    rows: ({ n }) => [
      row(1, "Fonksiyon çağrısı", "1", "1", 1),
      row(2, "enKucuk = A[0]", "1", "1", 1),
      row(3, "for kontrolü", "1", "n", n),
      row(4, "if karşılaştırması", "1", "n - 1", Math.max(0, n - 1)),
      row(5, "enKucuk güncellemesi, en kötü durumda", "1", "n - 1", Math.max(0, n - 1)),
      row(8, "return enKucuk", "1", "1", 1)
    ],
    simplify: ["T(n) = 1 + 1 + n + (n - 1) + (n - 1) + 1", "T(n) = 3n + 1", "Baskın terim n olduğu için O(n)"],
    metric: ({ n }) => [`Karşılaştırma: ${Math.max(0, n - 1)}`, `En kötü güncelleme: ${Math.max(0, n - 1)}`, `Büyüme: doğrusal`],
    value: (x) => 3 * x + 1
  },
  {
    id: "matrix",
    short: "n×m",
    title: "Matris Toplama",
    bigO: "O(nm)",
    formula: "T(n,m) = 3nm + 2n + 2",
    explanation: "İki boyutlu dizide her hücre için bir toplama ve bir atama yapılır. n=m ise sonuç O(n²) olur.",
    code: [
      "void matrisTopla(int A[n][m], int B[n][m], int C[n][m]) {",
      "  for (int i = 0; i < n; i++) {",
      "    for (int j = 0; j < m; j++) {",
      "      C[i][j] = A[i][j] + B[i][j];",
      "    }",
      "  }",
      "}"
    ],
    rows: ({ n, m }) => [
      row(1, "Fonksiyon başlangıcı", "1", "1", 1),
      row(2, "Dış döngü kontrolü", "1", "n + 1", n + 1),
      row(3, "İç döngü kontrolü", "1", "n(m + 1)", n * (m + 1)),
      row(4, "C[i][j] = A[i][j] + B[i][j]", "2", "n*m", 2 * n * m)
    ],
    simplify: ["T(n,m) = 1 + (n + 1) + n(m + 1) + 2nm", "T(n,m) = 3nm + 2n + 2", "n=m ise T(n)=3n²+2n+2 ve Big-O O(n²)"],
    metric: ({ n, m }) => [`İşlenen hücre: ${n * m}`, `Dış döngü: ${n} kez`, `Büyüme: çarpımsal`],
    value: (x) => 3 * x * x + 2 * x + 2
  },
  {
    id: "nested",
    short: "∑",
    title: "Üçgensel İç İçe Döngü",
    bigO: "O(n²)",
    formula: "T(n) = n(n+1)/2",
    explanation: "İç döngü her seferinde i kadar çalışır. Toplam tekrar 1 + 2 + ... + n olur.",
    code: [
      "int sayac = 0;",
      "for (int i = 1; i <= n; i++) {",
      "  for (int j = 1; j <= i; j++) {",
      "    sayac++;",
      "  }",
      "}"
    ],
    rows: ({ n }) => [
      row(1, "sayac = 0", "1", "1", 1),
      row(2, "Dış döngü", "1", "n + 1", n + 1),
      row(3, "İç döngü toplam tekrar", "1", "1 + 2 + ... + n", (n * (n + 1)) / 2),
      row(4, "sayac++", "1", "n(n+1)/2", (n * (n + 1)) / 2)
    ],
    simplify: ["T(n) ≈ n(n+1)/2", "T(n) = (n²+n)/2", "Baskın terim n² olduğu için O(n²)"],
    metric: ({ n }) => [`İç döngü toplamı: ${(n * (n + 1)) / 2}`, `Son tur uzunluğu: ${n}`, `Büyüme: karesel`],
    value: (x) => (x * (x + 1)) / 2
  },
  {
    id: "binary",
    short: "log",
    title: "İkili Arama",
    bigO: "O(log n)",
    formula: "T(n) = 5⌊log₂ n⌋ + 4",
    explanation: "Sıralı dizide her karşılaştırmadan sonra arama alanı yarıya iner. Bu yüzden adım sayısı logaritmiktir.",
    code: [
      "int ikiliArama(int A[], int n, int hedef) {",
      "  int sol = 0, sag = n - 1;",
      "  while (sol <= sag) {",
      "    int orta = (sol + sag) / 2;",
      "    if (A[orta] == hedef) return orta;",
      "    else if (hedef < A[orta]) sag = orta - 1;",
      "    else sol = orta + 1;",
      "  }",
      "  return -1;",
      "}"
    ],
    rows: ({ n }) => {
      const lg = Math.floor(Math.log2(Math.max(1, n)));
      return [
        row(1, "Fonksiyon ve sınır hazırlığı", "1", "1", 1),
        row(2, "sol ve sag atamaları", "1", "1", 1),
        row(3, "while kontrolü", "1", "⌊log₂ n⌋ + 1", lg + 1),
        row(4, "orta hesaplama", "1", "⌊log₂ n⌋", lg),
        row(5, "hedef karşılaştırması", "1", "⌊log₂ n⌋", lg),
        row(6, "arama alanını yarıya indirme", "1", "⌊log₂ n⌋", lg),
        row(9, "başarısızsa return -1", "1", "1", 1)
      ];
    },
    simplify: ["Her adımda arama alanı n, n/2, n/4 ... olur", "n / 2^k = 1 ise k = log₂ n", "Bu nedenle Big-O O(log n)"],
    metric: ({ n }) => [`Yaklaşık tur: ${Math.floor(Math.log2(Math.max(1, n)))}`, `Her turda alan yarıya iner`, `Büyüme: logaritmik`],
    value: (x) => 5 * Math.floor(Math.log2(Math.max(1, x))) + 4
  },
  {
    id: "ifelse",
    short: "if",
    title: "If / Else En Kötü Durum",
    bigO: "O(n²)",
    formula: "T(n) = max(n, n²) + 1",
    explanation: "If/else analizinde test maliyetine, daha pahalı olan dalın maliyeti eklenir. Burada en kötü dal iç içe döngüdür.",
    code: [
      "if (secim == 1) {",
      "  for (int i = 0; i < n; i++) islem();",
      "} else {",
      "  for (int i = 0; i < n; i++) {",
      "    for (int j = 0; j < n; j++) islem();",
      "  }",
      "}"
    ],
    rows: ({ n }) => [
      row(1, "if testi", "1", "1", 1),
      row(2, "then dalı: tek döngü", "1", "n", n),
      row(4, "else dalı: dış döngü", "1", "n", n),
      row(5, "else dalı: iç döngü", "1", "n*n", n * n),
      row(0, "En kötü dal seçimi", "1", "max(n, n²)", Math.max(n, n * n))
    ],
    simplify: ["T(n) = test + max(then, else)", "T(n) = 1 + max(n, n²)", "Baskın dal n² olduğu için O(n²)"],
    metric: ({ n }) => [`Then dalı: ${n}`, `Else dalı: ${n * n}`, `Büyüme: en kötü dal`],
    value: (x) => Math.max(x, x * x) + 1
  }
];

const nav = document.getElementById("exampleNav");
const nInput = document.getElementById("nInput");
const mInput = document.getElementById("mInput");
const codeBlock = document.getElementById("codeBlock");
const costTable = document.getElementById("costTable");
const title = document.getElementById("exampleTitle");
const bigO = document.getElementById("bigO");
const formulaText = document.getElementById("formulaText");
const explanationText = document.getElementById("explanationText");
const simplifySteps = document.getElementById("simplifySteps");
const activeValues = document.getElementById("activeValues");
const metricCards = document.getElementById("metricCards");
const stepBtn = document.getElementById("stepBtn");
const chartCanvas = document.getElementById("chartCanvas");
const chartCtx = chartCanvas.getContext("2d");

let activeExample = examples[0];
let activeStep = -1;
let stepTimer = null;

examples.forEach((example) => {
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `<span>${example.short}</span><strong>${example.title}</strong>`;
  button.addEventListener("click", () => setExample(example.id));
  nav.appendChild(button);
});

nInput.addEventListener("input", render);
mInput.addEventListener("input", render);
stepBtn.addEventListener("click", playSteps);

setExample("sum");
drawBackground();

function row(line, operation, cost, frequency, total) {
  return { line, operation, cost, frequency, total };
}

function getValues() {
  return {
    n: clampNumber(nInput.value, 1, 100000),
    m: clampNumber(mInput.value, 1, 100000)
  };
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.floor(number)));
}

function setExample(id) {
  activeExample = examples.find((example) => example.id === id) ?? examples[0];
  activeStep = -1;
  window.clearInterval(stepTimer);
  render();
}

function render() {
  const values = getValues();
  nInput.value = values.n;
  mInput.value = values.m;

  Array.from(nav.children).forEach((button, index) => {
    button.classList.toggle("active", examples[index].id === activeExample.id);
  });

  title.textContent = activeExample.title;
  bigO.textContent = activeExample.bigO;
  formulaText.textContent = activeExample.formula;
  explanationText.textContent = activeExample.explanation;
  activeValues.textContent = `n = ${values.n}, m = ${values.m}`;

  renderCode();
  renderTable(values);
  renderSteps();
  renderMetrics(values);
  drawChart();
}

function renderCode() {
  codeBlock.innerHTML = activeExample.code
    .map((line, index) => `<span class="code-line ${index + 1 === activeStep ? "active" : ""}">${escapeHtml(line)}</span>`)
    .join("");
}

function renderTable(values) {
  const rows = activeExample.rows(values);
  costTable.innerHTML = rows.map((item) => {
    const highlight = item.line === activeStep ? " class=\"highlight\"" : "";
    return `
      <tr${highlight}>
        <td>${item.line || "-"}</td>
        <td>${item.operation}</td>
        <td>${item.cost}</td>
        <td>${item.frequency}</td>
        <td>${formatNumber(item.total)}</td>
      </tr>
    `;
  }).join("");
}

function renderSteps() {
  simplifySteps.innerHTML = activeExample.simplify
    .map((step) => `<span>${step}</span>`)
    .join("");
}

function renderMetrics(values) {
  metricCards.innerHTML = activeExample.metric(values)
    .map((metric, index) => `<span><strong>${index + 1}. ölçüm</strong>${metric}</span>`)
    .join("");
}

function playSteps() {
  window.clearInterval(stepTimer);
  activeStep = 0;
  const max = activeExample.code.length;
  stepTimer = window.setInterval(() => {
    activeStep += 1;
    if (activeStep > max) {
      window.clearInterval(stepTimer);
      activeStep = -1;
    }
    render();
  }, 700);
}

function drawChart() {
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const padding = 42;
  const values = Array.from({ length: 12 }, (_, index) => index + 1);
  const yValues = values.map((x) => activeExample.value(x));
  const maxY = Math.max(...yValues);

  chartCtx.clearRect(0, 0, width, height);
  chartCtx.fillStyle = "rgba(255,255,255,0.72)";
  chartCtx.fillRect(0, 0, width, height);

  chartCtx.strokeStyle = "rgba(23,33,43,0.14)";
  chartCtx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = padding + ((height - padding * 2) / 4) * i;
    chartCtx.beginPath();
    chartCtx.moveTo(padding, y);
    chartCtx.lineTo(width - padding, y);
    chartCtx.stroke();
  }

  chartCtx.strokeStyle = "#286fe3";
  chartCtx.lineWidth = 4;
  chartCtx.beginPath();
  values.forEach((x, index) => {
    const px = padding + ((width - padding * 2) / (values.length - 1)) * index;
    const py = height - padding - (yValues[index] / maxY) * (height - padding * 2);
    if (index === 0) chartCtx.moveTo(px, py);
    else chartCtx.lineTo(px, py);
  });
  chartCtx.stroke();

  values.forEach((x, index) => {
    const px = padding + ((width - padding * 2) / (values.length - 1)) * index;
    const py = height - padding - (yValues[index] / maxY) * (height - padding * 2);
    chartCtx.fillStyle = index === values.length - 1 ? "#df4d7a" : "#12b8a6";
    chartCtx.beginPath();
    chartCtx.arc(px, py, 6, 0, Math.PI * 2);
    chartCtx.fill();
  });

  chartCtx.fillStyle = "#637180";
  chartCtx.font = "700 13px Inter, sans-serif";
  chartCtx.fillText("n", width - padding + 12, height - padding + 4);
  chartCtx.fillText("T(n)", padding - 16, padding - 12);
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function drawBackground() {
  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  const nodes = [];

  function resize() {
    canvas.width = Math.floor(window.innerWidth * window.devicePixelRatio);
    canvas.height = Math.floor(window.innerHeight * window.devicePixelRatio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    nodes.length = 0;
    const count = Math.max(32, Math.floor(window.innerWidth / 30));
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.38 * window.devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.38 * window.devicePixelRatio,
        label: i % 4 === 0 ? "n" : i % 4 === 1 ? "T" : i % 4 === 2 ? "O" : "∑"
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `800 ${14 * window.devicePixelRatio}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    nodes.forEach((node) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
      if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

      ctx.fillStyle = "rgba(255,255,255,0.52)";
      ctx.beginPath();
      ctx.arc(node.x, node.y, 18 * window.devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = node.label === "O" ? "#df4d7a" : "#286fe3";
      ctx.fillText(node.label, node.x, node.y);
    });

    for (let a = 0; a < nodes.length; a += 1) {
      for (let b = a + 1; b < nodes.length; b += 1) {
        const first = nodes[a];
        const second = nodes[b];
        const distance = Math.hypot(first.x - second.x, first.y - second.y);
        const maxDistance = 150 * window.devicePixelRatio;
        if (distance < maxDistance) {
          ctx.globalAlpha = 1 - distance / maxDistance;
          ctx.strokeStyle = "#6f8291";
          ctx.lineWidth = window.devicePixelRatio;
          ctx.beginPath();
          ctx.moveTo(first.x, first.y);
          ctx.lineTo(second.x, second.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}
