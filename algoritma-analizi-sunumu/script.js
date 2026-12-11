const slides = Array.from(document.querySelectorAll(".slide"));
const title = document.getElementById("slideTitle");
const currentSlide = document.getElementById("currentSlide");
const totalSlides = document.getElementById("totalSlides");
const progressBar = document.getElementById("progressBar");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const topicNav = document.getElementById("topicNav");

let activeIndex = 0;
let isPlaying = true;
let autoTimer = null;

const topicNames = [
  "Giriş",
  "Algoritmik tasarım",
  "Algoritma özellikleri",
  "Süreç",
  "Kaba kod",
  "Analiz kriterleri",
  "T(n)",
  "Algoritma karşılaştırma",
  "Best / average / worst",
  "Analiz kurallari",
  "T(n) örnekleri",
  "Karmaşıklık",
  "Büyüme oranları",
  "Big-O",
  "Omega / Theta",
  "Lineer arama",
  "İkili arama",
  "Sık hatalar",
  "Mini etkinlik"
];

const detailNotes = [
  {
    idea: "Algoritma analizi, kod çalışmadan önce maliyet sezgisi kazandirir.",
    choose: "Aynı problemi çözen birden fazla yol varsa analizle karşılaştır."
  },
  {
    idea: "Algoritmik tasarım, problemi yoruma kapali adımlara boler.",
    choose: "Problem sözle anlatilabiliyor ama kod zorlasiyorsa önce kaba kod yaz."
  },
  {
    idea: "Algoritma hem doğru hem sonlu hem de etkili olmalıdır.",
    choose: "Bir çözüm sonsuz döngüye girebiliyor veya belirsiz adım iceriyorsa yeniden tasarla."
  },
  {
    idea: "Analiz, tasarım ve uygulama arasinda kalite kontrol noktasi gibi çalışır.",
    choose: "Kodlamadan önce doğrulama ve maliyet hesabina kısa zaman ayir."
  },
  {
    idea: "Kaba kod, dil ayrıntılarını azaltip algoritma fikrini one çıkarir.",
    choose: "Sınıfta algoritma anlatırken veya veri yapısından bağımsız düşünürken kullan."
  },
  {
    idea: "Verimlilik sadece hız değil; bellek, sadelik ve bakim maliyeti de önemlidir.",
    choose: "Iki çözüm benzer hızdaysa daha az bellek kullanan veya daha okunur olani degerlendir."
  },
  {
    idea: "T(n), algoritmanın girdi boyutuna bağlı işlem sayisidir.",
    choose: "Döngü, karşılaştırma ve atama sayılarını matematiksel olarak göstermek istediğinde kullan."
  },
  {
    idea: "Katsayi küçük veride etkili, büyüme derecesi büyük veride belirleyicidir.",
    choose: "Algoritmayi yalnizca tek veri boyutuyla test edip karar verme."
  },
  {
    idea: "Aynı algoritma farklı girdilerde farklı surelerde bitebilir.",
    choose: "Kullanici deneyimi veya guvenilirlik önemliyse en kotu durumu mutlaka incele."
  },
  {
    idea: "Döngü yapısı T(n)'in iskeletini verir.",
    choose: "Kodda tekrar eden isleri gorunce önce tekrar sayısını bul."
  },
  {
    idea: "Satir satır sayim, T(n)'i somutlastirir.",
    choose: "Yeni ogrenenler için önce ayrintili T(n), sonra Big-O sadelestirmesi yap."
  },
  {
    idea: "Karmaşıklık, fonksiyonun uzun vadeli büyüme davranışıdır.",
    choose: "Makine hızından bağımsız karşılaştırma yapmak istediğinde asimptotik notasyon kullan."
  },
  {
    idea: "Büyüme sırası algoritma seciminde hızlı karar destegi verir.",
    choose: "Veri büyüyorsa O(n^2) ve üzeri sınıflara dikkat et."
  },
  {
    idea: "Big-O üst sınır soyleyerek en kotu davranis için guvenli bir ifade verir.",
    choose: "Performans garantisi veya en kotu durum yorumu yaparken kullan."
  },
  {
    idea: "Omega alt sınırı, Theta ise tam büyüme sınıfını verir.",
    choose: "Fonksiyonun hem alttan hem üstten aynı sınıfta olduğunu göstermek istediğinde Theta kullan."
  },
  {
    idea: "Lineer arama basittir ama büyük veri için maliyeti doğrusal artar.",
    choose: "Veri sıralı değilse veya liste küçükse pratik bir baslangic çözümudur."
  },
  {
    idea: "İkili arama sıralı veride her adımda problemi yarıya boler.",
    choose: "Dizi sıralıysa ve çok arama yapilacaksa lineer arama yerine kullan."
  },
  {
    idea: "Karmaşıklıkta baskın terim kalır, sabit katsayılar atılır.",
    choose: "Son cevabi sade Big-O bicimine indirirken bu kurali uygula."
  },
  {
    idea: "Farklı algoritmalar aynı problemi çözebilir ama büyüme oranları farklı olabilir.",
    choose: "Çözümleri T(n), Big-O ve gerçek çalışma zamanıyla birlikte tartış."
  }
];

const dailyProblems = [
  "Bir okul sisteminde 10 öğrenci ile 100 bin öğrenci aramasinda aynı algoritma hala yeterli olur mu?",
  "Bir yemek tarifi uygulamasinda kullaniçinin seçimlerine göre tarif bulma adımlarini kaba kodla anlatın.",
  "Bir otobüs karti dolum algoritmasi hangi girdileri alır, hangi çıktılari üretir ve hangi durumda bitmelidir?",
  "Bir sınav notu hesaplama programinda tasarım, doğrulama, analiz, kodlama ve test adımlarini sıralayın.",
  "Bir dizideki en yüksek notu bulan algoritmayi önce kaba kod, sonra gerçek kod fikriyle açıklayin.",
  "Bir market kasasinda ürün arama algoritmasini hız, bellek ve kod sadeligi açısından degerlendirin.",
  "Bir listedeki tüm notlarin ortalamasini alan kodda temel işlem ne seçilebilir?",
  "T1(n)=1000n ve T2(n)=n^2 için hangi n değerlerinden sonra T1 daha avantajlı hale gelir?",
  "Bir rehberde aranan isim ilk kayıtta, ortalarda veya hic yoksa çalışma zamanı nasıl degisir?",
  "İki iç içe döngüyle tüm sınıf çiftlerini karşılaştıran algoritmanın maliyeti neden artar?",
  "Ortalama hesaplama, en küçük bulma ve matris toplama örneklerinde baskın terim nedir?",
  "Bir uygulamanın hızını farklı bilgisayarlardan bağımsız karşılaştırmak için neden karmaşıklık kullanılır?",
  "100 kişilik ve 1 milyon kişilik listede O(n), O(log n) ve O(n^2) farkini günlük dille açıklayin.",
  "3n^2+2n+5 ifadesini neden O(n^2) olarak yazarız?",
  "2n+5 fonksiyonunun hem O(n) hem Theta(n) olarak düşünülmesini açıklayin.",
  "Sıralı olmayan bir yoklama listesinde öğrenci adını bulmak için lineer arama nasıl çalışır?",
  "Sıralı telefon rehberinde bir ismi bulurken neden ortadan başlamak daha avantajlıdır?",
  "O(2n^2), O(n^2+n) ve O(7n) ifadelerini sade Big-O olarak yazın.",
  "Maksimum alt dizi toplamı için kaba kuvvet ve doğrusal çözüm arasindaki farki tartışın."
];

totalSlides.textContent = String(slides.length).padStart(2, "0");

slides.forEach((slide, index) => {
  const copy = slide.querySelector(".slide-copy");
  const detail = document.createElement("div");
  detail.className = "detail-grid";
  detail.innerHTML = `
    <section><strong>Ana fikir</strong><span>${detailNotes[index].idea}</span></section>
    <section><strong>Ne zaman kullanılır?</strong><span>${detailNotes[index].choose}</span></section>
  `;

  const problem = document.createElement("div");
  problem.className = "problem";
  problem.innerHTML = `<strong>Örnek problem</strong><span>${dailyProblems[index]}</span>`;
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

  title.textContent = topicNames[activeIndex];
  currentSlide.textContent = String(activeIndex + 1).padStart(2, "0");
  progressBar.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
}

prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));
playPauseBtn.addEventListener("click", toggleAutoPlay);

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === " ") goToSlide(activeIndex + 1);
  if (event.key === "ArrowLeft") goToSlide(activeIndex - 1);
});

document.addEventListener("pointerdown", () => {
  if (isPlaying) startAutoPlay(13000);
});

goToSlide(0);
startAutoPlay(9500);

function startAutoPlay(delay = 9500) {
  window.clearInterval(autoTimer);
  autoTimer = window.setInterval(() => goToSlide(activeIndex + 1), delay);
  isPlaying = true;
  playPauseBtn.textContent = "Pause";
  playPauseBtn.setAttribute("aria-label", "Otomatik geçişi duraklat");
}

function stopAutoPlay() {
  window.clearInterval(autoTimer);
  autoTimer = null;
  isPlaying = false;
  playPauseBtn.textContent = "Play";
  playPauseBtn.setAttribute("aria-label", "Otomatik geçişi başlat");
}

function toggleAutoPlay(event) {
  event.stopPropagation();
  if (isPlaying) {
    stopAutoPlay();
  } else {
    startAutoPlay(9500);
  }
}

const canvas = document.getElementById("analysisCanvas");
const ctx = canvas.getContext("2d");
const points = [];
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
  const count = Math.max(36, Math.floor(window.innerWidth / 26));

  for (let index = 0; index < count; index += 1) {
    points.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42 * window.devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.42 * window.devicePixelRatio,
      label: index % 5 === 0 ? "n" : index % 5 === 1 ? "log" : index % 5 === 2 ? "O" : index % 5 === 3 ? "T" : "1",
      radius: (2 + Math.random() * 3) * window.devicePixelRatio
    });
  }
}

function drawNetwork() {
  ctx.clearRect(0, 0, width, height);
  ctx.font = `700 ${13 * window.devicePixelRatio}px Inter, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  points.forEach((point) => {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;

    ctx.beginPath();
    ctx.arc(point.x, point.y, point.radius + 9 * window.devicePixelRatio, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fill();
    ctx.fillStyle = point.label === "O" ? "#df4d7a" : "#286fe3";
    ctx.fillText(point.label, point.x, point.y);
  });

  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const first = points[a];
      const second = points[b];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const maxDistance = 160 * window.devicePixelRatio;

      if (distance < maxDistance) {
        ctx.globalAlpha = 1 - distance / maxDistance;
        ctx.strokeStyle = "#6f8291";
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
