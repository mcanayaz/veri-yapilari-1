const cases = [
  {
    title: "3n² + 2n + 5 = Θ(n²)",
    claim: "3n² + 2n + 5 = Θ(n²)",
    notation: "theta",
    cLower: 3,
    cUpper: 10,
    n0: 1,
    f: (n) => 3 * n * n + 2 * n + 5,
    g: (n) => n * n,
    steps: [
      ["Fonksiyonu belirle", "T(n)=3n²+2n+5 ve g(n)=n² alınır."],
      ["Alt sınır", "T(n) ≥ 3n² olduğu için c₁=3 seçilebilir."],
      ["Üst sınır", "n≥1 için 2n≤2n² ve 5≤5n² olur."],
      ["Topla", "3n²+2n+5 ≤ 3n²+2n²+5n² = 10n²."],
      ["Sonuç", "3n² ≤ T(n) ≤ 10n², n≥1. Bu nedenle T(n)=Θ(n²)."]
    ]
  },
  {
    title: "2n + 5 = O(n)",
    claim: "2n + 5 = O(n)",
    notation: "o",
    cLower: 0,
    cUpper: 3,
    n0: 5,
    f: (n) => 2 * n + 5,
    g: (n) => n,
    steps: [
      ["Tanımı yaz", "O(n) için T(n) ≤ c·n olacak c ve n₀ ararız."],
      ["Küçük terimi bağla", "n≥5 için 5≤n olur."],
      ["Eşitsizliği kur", "2n+5 ≤ 2n+n = 3n."],
      ["Sabitleri seç", "c=3 ve n₀=5 seçildiğinde tanım sağlanır."],
      ["Sonuç", "2n+5 = O(n)."]
    ]
  },
  {
    title: "5n² - 3n = Ω(n²)",
    claim: "5n² - 3n = Ω(n²)",
    notation: "omega",
    cLower: 2,
    cUpper: 0,
    n0: 1,
    f: (n) => 5 * n * n - 3 * n,
    g: (n) => n * n,
    steps: [
      ["Tanımı yaz", "Ω(n²) için T(n) ≥ c·n² olacak c ve n₀ ararız."],
      ["Negatif terimi kontrol et", "n≥1 için 3n≤3n² olur."],
      ["Eşitsizliği kur", "5n²-3n ≥ 5n²-3n² = 2n²."],
      ["Sabitleri seç", "c=2 ve n₀=1 seçilebilir."],
      ["Sonuç", "5n²-3n = Ω(n²)."]
    ]
  },
  {
    title: "n(n+1)/2 = O(n²)",
    claim: "n(n+1)/2 = O(n²)",
    notation: "o",
    cLower: 0,
    cUpper: 1,
    n0: 1,
    f: (n) => (n * (n + 1)) / 2,
    g: (n) => n * n,
    steps: [
      ["Açılım yap", "T(n)=n(n+1)/2 = n²/2+n/2."],
      ["Terimleri karşılaştır", "n≥1 için n/2≤n²/2 olur."],
      ["Üst sınırı kur", "n²/2+n/2 ≤ n²/2+n²/2 = n²."],
      ["Sabitleri seç", "c=1 ve n₀=1 yeterlidir."],
      ["Sonuç", "n(n+1)/2 = O(n²)."]
    ]
  },
  {
    title: "7n + 12 = Θ(n)",
    claim: "7n + 12 = Θ(n)",
    notation: "theta",
    cLower: 7,
    cUpper: 19,
    n0: 1,
    f: (n) => 7 * n + 12,
    g: (n) => n,
    steps: [
      ["Alt sınır", "7n+12 ≥ 7n olduğu için c₁=7 seçilir."],
      ["Sabit terimi bağla", "n≥1 için 12≤12n olur."],
      ["Üst sınır", "7n+12≤7n+12n=19n."],
      ["Sabitleri seç", "c₁=7, c₂=19 ve n₀=1 seçilebilir."],
      ["Sonuç", "7n+12 = Θ(n)."]
    ]
  }
];

const caseSelect = document.getElementById("caseSelect");
const nInput = document.getElementById("nInput");
const selectedClaim = document.getElementById("selectedClaim");
const numericCheck = document.getElementById("numericCheck");
const proofSteps = document.getElementById("proofSteps");
const playProofBtn = document.getElementById("playProofBtn");
const chartCanvas = document.getElementById("chartCanvas");
const chartCtx = chartCanvas.getContext("2d");

let activeCase = cases[0];
let activeStep = -1;
let playTimer = null;

cases.forEach((item, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = item.title;
  caseSelect.appendChild(option);
});

caseSelect.addEventListener("change", () => {
  activeCase = cases[Number(caseSelect.value)];
  activeStep = -1;
  window.clearInterval(playTimer);
  render();
});

nInput.addEventListener("input", render);
playProofBtn.addEventListener("click", playProof);

render();
drawBackground();

function render() {
  const n = clamp(Number(nInput.value), 1, 100000);
  nInput.value = n;
  selectedClaim.textContent = activeCase.claim;

  const t = activeCase.f(n);
  const g = activeCase.g(n);
  const lower = activeCase.cLower ? activeCase.cLower * g : null;
  const upper = activeCase.cUpper ? activeCase.cUpper * g : null;

  const checks = [`T(${n})=${format(t)}`];
  if (lower !== null) checks.push(`${format(lower)} ≤ T(${n})`);
  if (upper !== null) checks.push(`T(${n}) ≤ ${format(upper)}`);
  numericCheck.textContent = checks.join(" · ");

  proofSteps.innerHTML = activeCase.steps.map(([title, text], index) => `
    <div class="proof-step ${index === activeStep ? "active" : ""}">
      <b>${index + 1}</b>
      <div><strong>${title}</strong><span>${text}</span></div>
    </div>
  `).join("");

  drawChart();
}

function playProof() {
  window.clearInterval(playTimer);
  activeStep = -1;
  playTimer = window.setInterval(() => {
    activeStep += 1;
    if (activeStep >= activeCase.steps.length) {
      window.clearInterval(playTimer);
      activeStep = -1;
    }
    render();
  }, 900);
}

function drawChart() {
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const padding = 48;
  const xs = Array.from({ length: 18 }, (_, index) => index + 1);
  const tValues = xs.map(activeCase.f);
  const upperValues = xs.map((x) => activeCase.cUpper ? activeCase.cUpper * activeCase.g(x) : null);
  const lowerValues = xs.map((x) => activeCase.cLower ? activeCase.cLower * activeCase.g(x) : null);
  const allValues = [...tValues, ...upperValues, ...lowerValues].filter((x) => x !== null);
  const maxY = Math.max(...allValues);

  chartCtx.clearRect(0, 0, width, height);
  chartCtx.fillStyle = "rgba(255,255,255,0.72)";
  chartCtx.fillRect(0, 0, width, height);

  chartCtx.strokeStyle = "rgba(23,33,43,0.12)";
  chartCtx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = padding + ((height - padding * 2) / 4) * i;
    chartCtx.beginPath();
    chartCtx.moveTo(padding, y);
    chartCtx.lineTo(width - padding, y);
    chartCtx.stroke();
  }

  drawLine(xs, tValues, maxY, "#286fe3", "T(n)");
  if (activeCase.cUpper) drawLine(xs, upperValues, maxY, "#df4d7a", "üst");
  if (activeCase.cLower) drawLine(xs, lowerValues, maxY, "#12b8a6", "alt");

  chartCtx.fillStyle = "#637180";
  chartCtx.font = "800 13px Inter, sans-serif";
  chartCtx.fillText("n", width - padding + 16, height - padding + 4);
  chartCtx.fillText("değer", padding - 8, padding - 14);

  function drawLine(xs, ys, max, color, label) {
    chartCtx.strokeStyle = color;
    chartCtx.lineWidth = 4;
    chartCtx.beginPath();
    ys.forEach((value, index) => {
      const px = padding + ((width - padding * 2) / (xs.length - 1)) * index;
      const py = height - padding - (value / max) * (height - padding * 2);
      if (index === 0) chartCtx.moveTo(px, py);
      else chartCtx.lineTo(px, py);
    });
    chartCtx.stroke();

    const lastX = padding + (width - padding * 2);
    const lastY = height - padding - (ys[ys.length - 1] / max) * (height - padding * 2);
    chartCtx.fillStyle = color;
    chartCtx.beginPath();
    chartCtx.arc(lastX, lastY, 6, 0, Math.PI * 2);
    chartCtx.fill();
    chartCtx.fillText(label, lastX - 24, lastY - 12);
  }
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function format(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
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
    const count = Math.max(36, Math.floor(window.innerWidth / 28));
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.36 * window.devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.36 * window.devicePixelRatio,
        label: ["O", "Ω", "Θ", "n"][i % 4]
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

      ctx.fillStyle = "rgba(255,255,255,0.54)";
      ctx.beginPath();
      ctx.arc(node.x, node.y, 18 * window.devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = node.label === "O" ? "#df4d7a" : "#286fe3";
      ctx.fillText(node.label, node.x, node.y);
    });

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}
