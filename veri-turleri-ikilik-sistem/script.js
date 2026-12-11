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
  "Bit ve byte",
  "Tam sayilar",
  "Signed / unsigned",
  "Float / double",
  "Char / string",
  "Boolean",
  "Bellek bolgeleri",
  "Stack ve heap",
  "Ikilik sistem",
  "Donusum",
  "Bit islemleri",
  "Overflow",
  "Ozet tablo",
  "Mini etkinlik"
];

const detailNotes = [
  {
    idea: "Ayni bit dizisi, veri turune gore sayi, harf veya komut gibi yorumlanabilir.",
    choose: "Once verinin anlamini belirle; sonra uygun turu ve bellek ihtiyacini sec."
  },
  {
    idea: "Bellek olculeri verinin fiziksel maliyetini gosterir.",
    choose: "Cok sayida veri saklanacaksa her degiskenin byte maliyeti onemlidir."
  },
  {
    idea: "Tam sayilar hizli, net ve kesirsiz degerler icin uygundur.",
    choose: "Adet, yas, skor, sira ve sayaç gibi alanlarda kullan."
  },
  {
    idea: "Isaretli turler negatif degerleri, isaretsiz turler daha genis pozitif araligi destekler.",
    choose: "Negatif deger olmayacaksa unsigned aralik avantaji saglayabilir."
  },
  {
    idea: "Ondalik sayilar yaklasik temsil edilir; hassasiyet sinirlidir.",
    choose: "Olcumlerde float/double; para gibi hassas alanlarda daha kontrollu yontem kullan."
  },
  {
    idea: "Metinler, karakter kodlarinin sirali hali olarak bellekte tutulur.",
    choose: "Tek sembol icin char, kelime ve cumleler icin string kullan."
  },
  {
    idea: "Boolean, programin karar noktalarini sade hale getirir.",
    choose: "Evet/hayir veya acik/kapali gibi iki durumlu bilgiler icin sec."
  },
  {
    idea: "Program belleği tek parca degil; farkli amaclara ayrilmis bolgelerden olusur.",
    choose: "Degiskenin omru ve nasil olusturuldugu hangi bolgede tutulacagini etkiler."
  },
  {
    idea: "Stack otomatik ve hizli, heap esnek ve daha uzun omurlu veri icindir.",
    choose: "Kisa omurlu yerel veri stackte; dinamik nesneler heapte dusunulur."
  },
  {
    idea: "Ikilik sistemde her basamak 2'nin kuvvetidir.",
    choose: "Bilgisayarin temel temsil mantigini anlamak icin binary okumayi bil."
  },
  {
    idea: "Onluk-binary donusumu, sayinin hangi 2 kuvvetlerinden olustugunu bulmaktir.",
    choose: "Bit maskesi, bellek ve donanim konularinda donusum mantigi gerekir."
  },
  {
    idea: "Bit islemleri birden cok durumu tek sayi icinde saklamayi saglayabilir.",
    choose: "Yetki, bayrak, maske ve performans gereken dusuk seviye islemlerde kullan."
  },
  {
    idea: "Her turun siniri vardir; sinir asilinca beklenmeyen sonuc dogabilir.",
    choose: "Buyuyebilecek sayilar icin araligi bastan dogru hesapla."
  },
  {
    idea: "Veri turu secimi anlam, aralik, hassasiyet ve bellek dengesidir.",
    choose: "En kucuk degil, problemi dogru ve guvenli temsil eden turu sec."
  },
  {
    idea: "Gercek formlarda farkli alanlar farkli veri turleri ister.",
    choose: "Her alan icin deger turunu, araligini, bos olabilirligini ve bellekteki omrunu tartis."
  }
];

const dailyProblems = [
  "Telefonunuzdaki bir kisinin adi, numarasi, favori durumu ve profil fotografi bellekte hangi turlerle temsil edilebilir?",
  "Bir siniftaki 40 ogrencinin notlarini saklamak ile 40 bin ogrencinin notlarini saklamak arasinda bellek farki nasil hesaplanir?",
  "Bir otopark uygulamasinda bos yer sayisi, kat numarasi ve toplam arac sayisi icin hangi tam sayi turleri uygundur?",
  "Bir banka hesabinda bakiye negatif olabilir mi? Bu cevap signed/unsigned secimini nasil etkiler?",
  "Bir hava durumu uygulamasinda 23.7 dereceyi saklamak icin neden tam sayi yeterli olmayabilir?",
  "Bir mesajlasma uygulamasinda Turkce karakterler ve emoji destegi icin ASCII neden yeterli olmaz?",
  "Bir web sitesinde kullanici giris yapti mi bilgisini hangi degiskenle saklarsiniz?",
  "Bir fonksiyon icindeki gecici hesaplama ile uygulama boyunca duran ayar bilgisi ayni bellek bolgesinde mi tutulur?",
  "Bir oyun karakterinin can puani ve envanter nesneleri stack/heap acisindan nasil dusunulebilir?",
  "Bir lambanin acik/kapali durumunu 1 ve 0 ile gosterirsek 4 lambalik bir oda kac farkli duruma sahip olur?",
  "19 sayisini ikilik sisteme cevirirken hangi 2 kuvvetleri kullanilir?",
  "Bir dosyada okuma, yazma ve silme izinlerini tek sayida saklamak icin bit islemleri nasil kullanilir?",
  "8 bitlik bir sayacta 255'ten sonra ne olur ve bu durum neden risklidir?",
  "Ogrenci no, ad soyad, not ortalamasi ve aktif kayit durumu icin hangi veri turlerini secersiniz?",
  "Bir ogrenci kayit ekranindaki alanlari veri turu, bellek alani ve kullanim amacina gore tabloya yerlestirin."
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

  title.textContent = topicNames[activeIndex];
  currentSlide.textContent = String(activeIndex + 1).padStart(2, "0");
  progressBar.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
}

prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === " ") goToSlide(activeIndex + 1);
  if (event.key === "ArrowLeft") goToSlide(activeIndex - 1);
});

let autoTimer = window.setInterval(() => goToSlide(activeIndex + 1), 9500);

document.addEventListener("pointerdown", () => {
  window.clearInterval(autoTimer);
  autoTimer = window.setInterval(() => goToSlide(activeIndex + 1), 13000);
});

goToSlide(0);

const canvas = document.getElementById("bitCanvas");
const ctx = canvas.getContext("2d");
const particles = [];
let width = 0;
let height = 0;

function resizeCanvas() {
  width = canvas.width = Math.floor(window.innerWidth * window.devicePixelRatio);
  height = canvas.height = Math.floor(window.innerHeight * window.devicePixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  seedParticles();
}

function seedParticles() {
  particles.length = 0;
  const count = Math.max(40, Math.floor(window.innerWidth / 24));

  for (let index = 0; index < count; index += 1) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      value: Math.random() > 0.5 ? "1" : "0",
      speed: (0.25 + Math.random() * 0.55) * window.devicePixelRatio,
      size: (12 + Math.random() * 10) * window.devicePixelRatio,
      alpha: 0.22 + Math.random() * 0.38
    });
  }
}

function drawBits() {
  ctx.clearRect(0, 0, width, height);
  ctx.font = `700 ${16 * window.devicePixelRatio}px Inter, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  particles.forEach((particle) => {
    particle.y += particle.speed;
    if (particle.y > height + 30) {
      particle.y = -30;
      particle.x = Math.random() * width;
      particle.value = particle.value === "1" ? "0" : "1";
    }

    ctx.globalAlpha = particle.alpha;
    ctx.fillStyle = particle.value === "1" ? "#286fe3" : "#11b7c5";
    ctx.fillText(particle.value, particle.x, particle.y);
  });

  ctx.globalAlpha = 1;
  requestAnimationFrame(drawBits);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawBits();
