let list = ["12", "27", "41", "63"];

const valueInput = document.getElementById("valueInput");
const indexInput = document.getElementById("indexInput");
const view = document.getElementById("linkedListView");
const log = document.getElementById("operationLog");

document.getElementById("addHeadBtn").addEventListener("click", () => {
  const value = cleanValue();
  list.unshift(value);
  render(`Başa ekleme: yeni düğümün next bağlantısı eski head düğümünü gösterdi. Head artık ${value}.`);
});

document.getElementById("addTailBtn").addEventListener("click", () => {
  const value = cleanValue();
  list.push(value);
  render(`Sona ekleme: son düğümün next bağlantısı ${value} düğümüne verildi. Tail artık ${value}.`);
});

document.getElementById("insertBtn").addEventListener("click", () => {
  const value = cleanValue();
  const index = clampIndex(Number(indexInput.value));
  list.splice(index, 0, value);
  render(`Araya ekleme: ${index}. indekse ${value} eklendi. Önce yeni düğüm sonraki düğüme, sonra önceki düğüm yeni düğüme bağlandı.`);
});

document.getElementById("deleteBtn").addEventListener("click", () => {
  const value = cleanValue();
  const index = list.indexOf(value);
  if (index === -1) {
    render(`${value} değeri listede bulunamadı. Silme için önce düğüm aranır: O(n).`);
    return;
  }
  list.splice(index, 1);
  render(`Silme: ${value} düğümü zincirden çıkarıldı. Önceki düğüm, silinen düğümün sonrasına bağlandı.`);
});

document.getElementById("resetBtn").addEventListener("click", () => {
  list = ["12", "27", "41", "63"];
  render("Liste başlangıç durumuna döndü.");
});

render("Başlangıç listesi hazır. Bir işlem seçerek bağlantıların nasıl değiştiğini gözlemle.");
drawBackground();

function cleanValue() {
  const value = valueInput.value.trim();
  return value || "X";
}

function clampIndex(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(list.length, Math.floor(value)));
}

function render(message) {
  view.innerHTML = "";
  list.forEach((value, index) => {
    const node = document.createElement("span");
    node.className = "node";
    node.textContent = value;
    view.appendChild(node);
    if (index < list.length - 1) {
      const arrow = document.createElement("span");
      arrow.className = "arrow";
      arrow.textContent = "→";
      view.appendChild(arrow);
    }
  });
  if (list.length === 0) {
    view.innerHTML = "<span class=\"node\">boş</span>";
  }
  log.textContent = message;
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
    const count = Math.max(34, Math.floor(window.innerWidth / 30));
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.36 * window.devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.36 * window.devicePixelRatio,
        color: i % 3 === 0 ? "#286fe3" : i % 3 === 1 ? "#12b8a6" : "#df4d7a"
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    nodes.forEach((node) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
      if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
      ctx.fillStyle = node.color;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 5 * window.devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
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
        }
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}
