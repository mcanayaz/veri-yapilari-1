const slides = Array.from(document.querySelectorAll(".slide"));
const title = document.getElementById("slideTitle");
const currentSlide = document.getElementById("currentSlide");
const totalSlides = document.getElementById("totalSlides");
const progressBar = document.getElementById("progressBar");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const topicNav = document.getElementById("topicNav");

let activeIndex = 0;

const topicNames = [
  "Giris",
  "Algoritma analizi",
  "Diziler",
  "Bagli listeler",
  "Stack",
  "Queue",
  "Recursion",
  "Agaclar",
  "Dengeli agaclar",
  "Dengesiz agaclar",
  "Heap",
  "Hash tablo",
  "Graflar",
  "Arama & siralama",
  "Mini uygulama"
];

const dailyProblems = [
  "Bir okul kantininde siparis, odeme, stok ve bekleme sirasi bilgilerini hangi veri yapilariyla takip ederdiniz?",
  "Bir market uygulamasinda 100 urun ile 1 milyon urun arasinda barkod arama suresi nasil degisir?",
  "Bir sinema salonunda 5. satir 8. koltugu hizlica bulmak icin neden dizi mantigi uygundur?",
  "Bir muzik uygulamasinda sarki silme, sonraki sarkiya gecme ve onceki sarkiya donme nasil modellenir?",
  "Bir metin editorunde Ctrl+Z tusuna basildiginda son islemin geri alinmasi icin hangi veriler tutulur?",
  "Bir hastanede normal hastalar sira ile, acil hastalar oncelikle alinacaksa kuyruk nasil tasarlanir?",
  "Bilgisayardaki bir klasorun icindeki tum dosyalari ve alt klasorleri nasil gezersiniz?",
  "Bir universitenin fakulte, bolum, program ve ders yapisini hangi agac terimleriyle aciklarsiniz?",
  "Bir kutuphanede kitaplari surekli eklerken arama hizinin dusmemesi icin raflar nasil dengede tutulur?",
  "Bir sisteme kayitlar hep artan numarayla gelirse arama agaci neden yavaslamaya baslar?",
  "Bir kargo firmasinda ayni anda gelen paketlerden en acil olanini surekli nasil secersiniz?",
  "Bir ogrenci numarasindan ogrencinin adini aninda bulmak icin nasil bir anahtar-deger yapisi kurulur?",
  "Bir kampuste iki bina arasindaki en kisa yurume yolunu bulmak icin hangi dugum ve kenarlar secilir?",
  "Bir e-ticaret sitesinde urunleri fiyata gore siralayip aranan urunu daha hizli bulmak icin ne yaparsiniz?",
  "Bir yemek siparis uygulamasinda menu, sepet, kurye rotasi, siparis sirasi ve kullanici aramasini hangi yapilarla tasarlarsiniz?"
];

const detailNotes = [
  {
    idea: "Veri yapisi secimi, programin hizini ve okunabilirligini dogrudan etkiler.",
    choose: "Veri buyudukce islem maliyeti onemliyse once erisim, ekleme, silme ve arama ihtiyacini ayir."
  },
  {
    idea: "Ayni isi yapan iki algoritma, buyuk veride tamamen farkli davranabilir.",
    choose: "Kullanici sayisi, kayit sayisi veya islem tekrari artacaksa Big-O ile karsilastir."
  },
  {
    idea: "Dizi, bellekte sirali ve indeksli bir kutu dizisi gibi dusunulur.",
    choose: "Eleman sayisi cok degismiyor ve indeksle hizli erisim gerekiyorsa sec."
  },
  {
    idea: "Bagli listede her dugum hem veriyi hem sonraki dugumun adresini tutar.",
    choose: "Sik ekleme-silme var, fakat rastgele indeks erisimi cok kritik degilse sec."
  },
  {
    idea: "Stack, gecmis adimlari ters sirayla geri almak icin cok dogaldir.",
    choose: "Son yapilan islemin ilk geri alinmasi gerekiyorsa sec."
  },
  {
    idea: "Queue, bekleyen isleri gelis sirasina gore duzenler.",
    choose: "Adil sira, bekleyen gorev veya islem akisi gerekiyorsa sec."
  },
  {
    idea: "Recursion, karmasik problemi ayni problemin kucuk parcalarina boler.",
    choose: "Problem dogal olarak alt problemlere veya hiyerarsiye ayriliyorsa kullan."
  },
  {
    idea: "Agac, her dugumun alt parcalara ayrildigi hiyerarsik bir modeldir.",
    choose: "Veri kokten dallara yayiliyorsa veya karar sureci varsa sec."
  },
  {
    idea: "Dengeli agac, arama yolunu kisa tutmak icin kendini yeniden duzenler.",
    choose: "Cok sik arama yapilan ve surekli buyuyen sirali veri icin sec."
  },
  {
    idea: "Dengesiz agac, teorik avantaji pratikte kaybettirebilir.",
    choose: "Veri sirali geliyorsa basit BST yerine dengeli agac ya da hash tablo dusun."
  },
  {
    idea: "Heap, en oncelikli elemana surekli hizli ulasmak icin kullanilir.",
    choose: "Her adimda en kucuk, en buyuk veya en acil elemana ihtiyac varsa sec."
  },
  {
    idea: "Hash tablo, anahtari dogrudan konuma cevirmeye calisir.",
    choose: "Anahtar-deger eslesmesiyle cok hizli bulma gerekiyorsa sec."
  },
  {
    idea: "Graf, nesnelerden cok nesneler arasindaki iliskileri merkeze alir.",
    choose: "Yol, baglanti, takip, komsuluk veya bagimlilik problemi varsa sec."
  },
  {
    idea: "Arama ve siralama, verinin once nasil duzenlendigine baglidir.",
    choose: "Kullanici listeyi filtreleyecek, siralayacak veya hizli arayacaksa planla."
  },
  {
    idea: "Gercek uygulamalarda tek veri yapisi yetmez; sistemler birden fazla yapiyi birlikte kullanir.",
    choose: "Problemde her veri parcasinin en sik hangi isleme girdigini ayirarak tasarla."
  }
];

totalSlides.textContent = String(slides.length).padStart(2, "0");

slides.forEach((slide, index) => {
  const copy = slide.querySelector(".slide-copy");
  const detail = document.createElement("div");
  detail.className = "detail-grid";
  detail.innerHTML = `
    <section><strong>Ana fikir</strong><span>${detailNotes[index].idea}</span></section>
    <section><strong>Ne zaman secilir?</strong><span>${detailNotes[index].choose}</span></section>
  `;

  const problem = document.createElement("div");
  problem.className = "problem";
  problem.innerHTML = `<strong>Ornek problem</strong><span>${dailyProblems[index]}</span>`;
  copy.appendChild(detail);
  copy.appendChild(problem);
});

topicNames.forEach((name, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.addEventListener("click", () => goToSlide(index));
  topicNav.appendChild(button);
});

function goToSlide(index) {
  activeIndex = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeIndex);
  });

  Array.from(topicNav.children).forEach((button, buttonIndex) => {
    button.classList.toggle("active", buttonIndex === activeIndex);
  });

  const activeSlide = slides[activeIndex];
  title.textContent = topicNames[activeIndex];
  currentSlide.textContent = String(activeIndex + 1).padStart(2, "0");
  progressBar.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
  document.body.dataset.visual = activeSlide.dataset.visual;
}

prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === " ") goToSlide(activeIndex + 1);
  if (event.key === "ArrowLeft") goToSlide(activeIndex - 1);
});

let autoTimer = window.setInterval(() => goToSlide(activeIndex + 1), 9000);

document.addEventListener("pointerdown", () => {
  window.clearInterval(autoTimer);
  autoTimer = window.setInterval(() => goToSlide(activeIndex + 1), 12000);
});

goToSlide(0);

const canvas = document.getElementById("networkCanvas");
const ctx = canvas.getContext("2d");
const points = [];
const colors = ["#ff7a3d", "#15b8a6", "#2577e8", "#f5bf38", "#e84b75"];
let width = 0;
let height = 0;

function resizeCanvas() {
  width = canvas.width = Math.floor(window.innerWidth * window.devicePixelRatio);
  height = canvas.height = Math.floor(window.innerHeight * window.devicePixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  seedPoints();
}

function seedPoints() {
  points.length = 0;
  const count = Math.max(34, Math.floor(window.innerWidth / 28));

  for (let index = 0; index < count; index += 1) {
    points.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42 * window.devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.42 * window.devicePixelRatio,
      color: colors[index % colors.length],
      radius: (2 + Math.random() * 3) * window.devicePixelRatio
    });
  }
}

function drawNetwork() {
  ctx.clearRect(0, 0, width, height);

  points.forEach((point) => {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;

    ctx.beginPath();
    ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
    ctx.fillStyle = point.color;
    ctx.fill();
  });

  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const first = points[a];
      const second = points[b];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const maxDistance = 170 * window.devicePixelRatio;

      if (distance < maxDistance) {
        ctx.globalAlpha = 1 - distance / maxDistance;
        ctx.strokeStyle = "#698092";
        ctx.lineWidth = 1 * window.devicePixelRatio;
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  requestAnimationFrame(drawNetwork);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawNetwork();
