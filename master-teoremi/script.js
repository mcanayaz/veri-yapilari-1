const presets = [
  {
    name: "Merge Sort: T(n)=2T(n/2)+n",
    a: 2,
    b: 2,
    fType: "n",
    note: "p=log₂2=1 ve f(n)=n olduğu için Case 2."
  },
  {
    name: "Binary Search: T(n)=T(n/2)+1",
    a: 1,
    b: 2,
    fType: "1",
    note: "p=log₂1=0 ve f(n)=1 olduğu için Case 2."
  },
  {
    name: "T(n)=4T(n/2)+n",
    a: 4,
    b: 2,
    fType: "n",
    note: "p=2, f(n)=n daha küçük olduğu için Case 1."
  },
  {
    name: "T(n)=2T(n/2)+n²",
    a: 2,
    b: 2,
    fType: "n2",
    note: "p=1, f(n)=n² daha büyük olduğu için Case 3."
  },
  {
    name: "T(n)=9T(n/3)+n²",
    a: 9,
    b: 3,
    fType: "n2",
    note: "p=2, f(n)=n² olduğu için Case 2."
  },
  {
    name: "T(n)=3T(n/3)+n log n",
    a: 3,
    b: 3,
    fType: "nlog",
    note: "p=1, f(n)=n log n klasik Case 2 genellemesidir."
  },
  {
    name: "T(n)=2T(n/4)+n",
    a: 2,
    b: 4,
    fType: "n",
    note: "p=0.5, f(n)=n daha büyük olduğu için Case 3."
  }
];

const fTypes = {
  "1": { label: "1", power: 0, logPower: 0, fn: (n) => 1 },
  log: { label: "log n", power: 0, logPower: 1, fn: (n) => Math.log2(Math.max(2, n)) },
  n: { label: "n", power: 1, logPower: 0, fn: (n) => n },
  nlog: { label: "n log n", power: 1, logPower: 1, fn: (n) => n * Math.log2(Math.max(2, n)) },
  n2: { label: "n²", power: 2, logPower: 0, fn: (n) => n * n },
  n3: { label: "n³", power: 3, logPower: 0, fn: (n) => n * n * n }
};

const presetSelect = document.getElementById("presetSelect");
const aInput = document.getElementById("aInput");
const bInput = document.getElementById("bInput");
const fSelect = document.getElementById("fSelect");
const resultFormula = document.getElementById("resultFormula");
const resultText = document.getElementById("resultText");
const decisionSteps = document.getElementById("decisionSteps");
const exampleGrid = document.getElementById("exampleGrid");
const chartCanvas = document.getElementById("chartCanvas");
const chartCtx = chartCanvas.getContext("2d");

presets.forEach((preset, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = preset.name;
  presetSelect.appendChild(option);
});

presetSelect.addEventListener("change", () => {
  const preset = presets[Number(presetSelect.value)];
  aInput.value = preset.a;
  bInput.value = preset.b;
  fSelect.value = preset.fType;
  render();
});

[aInput, bInput, fSelect].forEach((input) => input.addEventListener("input", render));

renderExamples();
applyPreset(0);
drawBackground();

function applyPreset(index) {
  const preset = presets[index];
  presetSelect.value = String(index);
  aInput.value = preset.a;
  bInput.value = preset.b;
  fSelect.value = preset.fType;
  render();
}

function render() {
  const a = clamp(Number(aInput.value), 1, 64);
  const b = clamp(Number(bInput.value), 2, 64);
  const f = fTypes[fSelect.value];
  aInput.value = a;
  bInput.value = b;

  const p = Math.log(a) / Math.log(b);
  const classification = classify(p, f);

  resultFormula.textContent = classification.result;
  resultText.textContent = classification.text;
  decisionSteps.innerHTML = [
    `1. Bağıntı: T(n) = ${a}T(n/${b}) + ${f.label}`,
    `2. Kritik değer: p = log_${b} ${a} = ${format(p)}`,
    `3. Karşılaştırma: f(n) = ${f.label}, kritik fonksiyon n^${format(p)}`,
    `4. Karar: ${classification.caseName}`,
    `5. Sonuç: ${classification.result}`
  ].map((step) => `<span>${step}</span>`).join("");

  drawChart(a, b, f, p);
}

function classify(p, f) {
  const diff = f.power - p;
  const close = Math.abs(diff) < 0.0001;

  if (close && f.logPower === 0) {
    return {
      caseName: "Case 2",
      result: `T(n)=Θ(n^${format(p)} log n)`,
      text: "f(n), n^p ile aynı mertebede. Bu yüzden sonuç bir log n çarpanı kazanır."
    };
  }

  if (close && f.logPower > 0) {
    return {
      caseName: "Case 2 genellemesi",
      result: `T(n)=Θ(n^${format(p)} log^${f.logPower + 1} n)`,
      text: "f(n), n^p ile aynı polinom derecesinde fakat log çarpanı içeriyor. Genelleştirilmiş Case 2 uygulanır."
    };
  }

  if (diff < 0) {
    return {
      caseName: "Case 1",
      result: `T(n)=Θ(n^${format(p)})`,
      text: "f(n), kritik fonksiyondan polinomsal olarak küçük. Recursive dalların toplam maliyeti baskın olur."
    };
  }

  return {
    caseName: "Case 3",
    result: `T(n)=Θ(${f.label})`,
    text: "f(n), kritik fonksiyondan polinomsal olarak büyük. Düzenlilik koşulu sağlandığında bölme dışı iş baskın olur."
  };
}

function renderExamples() {
  exampleGrid.innerHTML = presets.map((preset) => {
    const p = Math.log(preset.a) / Math.log(preset.b);
    const info = classify(p, fTypes[preset.fType]);
    return `
      <article>
        <span class="badge">${info.caseName}</span>
        <h3>${preset.name}</h3>
        <p>${preset.note}</p>
        <code>${info.result}</code>
      </article>
    `;
  }).join("");
}

function drawChart(a, b, f, p) {
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const padding = 48;
  const xs = Array.from({ length: 24 }, (_, index) => index + 2);
  const critical = xs.map((n) => Math.pow(n, p));
  const work = xs.map((n) => f.fn(n));
  const maxY = Math.max(...critical, ...work);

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

  drawLine(critical, "#286fe3", `n^${format(p)}`);
  drawLine(work, "#df4d7a", f.label);

  chartCtx.fillStyle = "#637180";
  chartCtx.font = "800 13px Inter, sans-serif";
  chartCtx.fillText("n", width - padding + 16, height - padding + 4);

  function drawLine(values, color, label) {
    chartCtx.strokeStyle = color;
    chartCtx.lineWidth = 4;
    chartCtx.beginPath();
    values.forEach((value, index) => {
      const px = padding + ((width - padding * 2) / (values.length - 1)) * index;
      const py = height - padding - (value / maxY) * (height - padding * 2);
      if (index === 0) chartCtx.moveTo(px, py);
      else chartCtx.lineTo(px, py);
    });
    chartCtx.stroke();
    chartCtx.fillStyle = color;
    chartCtx.fillText(label, width - padding - 80, height - padding - (values.at(-1) / maxY) * (height - padding * 2) - 12);
  }
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function format(value) {
  if (Math.abs(value - Math.round(value)) < 0.0001) return String(Math.round(value));
  return value.toFixed(2);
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
        label: ["a", "b", "n", "log"][i % 4]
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
      ctx.fillStyle = node.label === "log" ? "#df4d7a" : "#286fe3";
      ctx.fillText(node.label, node.x, node.y);
    });

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}
