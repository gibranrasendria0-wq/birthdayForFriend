// ===== Elements =====
const page1 = document.getElementById("page1");
const page2 = document.getElementById("page2");
const loveBtn = document.getElementById("love-btn");
const giftBtn = document.getElementById("gift-btn");
const surprise = document.getElementById("surprise");
const music = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-btn");
const musicIcon = document.getElementById("music-icon");
const typewriterEl = document.getElementById("typewriter");
const cursorEl = document.querySelector(".cursor");
const floating = document.getElementById("floating");
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const hasRequiredUi = !!(page1 && page2 && loveBtn && giftBtn && surprise && music && musicBtn && musicIcon && typewriterEl && cursorEl && floating && canvas && ctx);

if (!hasRequiredUi) {
  console.warn("Beberapa elemen halaman tidak tersedia atau gagal dimuat. Mode aman diaktifkan.");
}

let musicPlaying = false;
let confettiPieces = [];
let confettiActive = false;

// ===== Resize canvas =====
function resizeCanvas() {
  if (!canvas || !ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ===== Floating hearts & balloons =====
const floatEmojis = ["💖", "💗", "💕", "✨", "🌸", "🎈", "💜", "🦋", "🌟"];

function createFloat() {
  if (!floating) return;
  const el = document.createElement("div");
  el.className = "float-item";
  el.textContent = floatEmojis[Math.floor(Math.random() * floatEmojis.length)];
  el.style.left = Math.random() * 100 + "%";
  el.style.fontSize = 1.1 + Math.random() * 1.1 + "rem";
  el.style.animationDuration = 7 + Math.random() * 6 + "s";
  floating.appendChild(el);
  setTimeout(() => el.remove(), 14000);
}

// Start floating on page1
let floatInterval = setInterval(() => {
  if (floating) createFloat();
}, 700);
for (let i = 0; i < 8; i++) setTimeout(createFloat, i * 300);

// ===== Confetti =====
function createConfetti(x, y, count = 90) {
  const colors = ["#ff8fab", "#c8b6ff", "#a2d2ff", "#ffc2d1", "#ffd6a5", "#bde0fe", "#ffafcc", "#9b5de5", "#ff6b9d"];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x, y,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -15 - 5,
      size: 5 + Math.random() * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 12,
      gravity: 0.22 + Math.random() * 0.12,
      opacity: 1,
      shape: Math.random() > 0.4 ? "rect" : "circle"
    });
  }
  confettiActive = true;
}

function updateConfetti() {
  if (!canvas || !ctx) return;
  if (!confettiActive && confettiPieces.length === 0) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiPieces = confettiPieces.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rotation += p.rotSpeed;
    p.opacity -= 0.007;
    if (p.opacity <= 0 || p.y > canvas.height + 30) return false;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  });

  if (confettiPieces.length === 0) confettiActive = false;
  requestAnimationFrame(updateConfetti);
}

// ===== Music =====
function disableMusicFallback() {
  if (!musicBtn || !musicIcon || !music) return;
  musicBtn.title = "Musik tidak tersedia";
  musicBtn.classList.add("muted");
  musicBtn.setAttribute("disabled", "disabled");
  musicIcon.textContent = "🔇";
  music.pause();
  musicPlaying = false;
}

music.addEventListener("error", () => {
  disableMusicFallback();
});

function playMusic() {
  if (!music || !musicBtn || !musicIcon) return;
  music.volume = 0.45;
  music.play().then(() => {
    musicPlaying = true;
    musicIcon.textContent = "🔊";
    musicBtn.classList.remove("muted");
  }).catch(() => {
    // Autoplay blocked – will play on next interaction
  });
}

function toggleMusic() {
  if (!music || !musicBtn || !musicIcon) return;
  if (musicPlaying) {
    music.pause();
    musicPlaying = false;
    musicIcon.textContent = "🔇";
    musicBtn.classList.add("muted");
  } else {
    playMusic();
  }
}

musicBtn.addEventListener("click", toggleMusic);

// ===== Page transition =====
loveBtn.addEventListener("click", () => {
  // Confetti burst
  const rect = loveBtn.getBoundingClientRect();
  createConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 120);
  createConfetti(window.innerWidth / 2, window.innerHeight / 2, 60);
  updateConfetti();

  // Play music
  playMusic();

  // Extra floating
  for (let i = 0; i < 20; i++) setTimeout(createFloat, i * 80);

  // Switch page
  page1.classList.remove("active");
  setTimeout(() => {
    page2.classList.add("active");
    startTypewriter();
  }, 400);
});

// ===== Typewriter =====
const messages = [
  "Hai Zahra... ✨",
  "Selamat ulang tahun yang ke-19 ya!",
  "Semoga panjang umur, sehat selalu,",
  "dan semua impianmu tercapai 💜"
];

let msgIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeStarted = false;

function type() {
  const current = messages[msgIndex];
  if (!isDeleting) {
    typewriterEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      setTimeout(() => {
        if (msgIndex < messages.length - 1) {
          isDeleting = true;
          type();
        } else {
          cursorEl.style.display = "none";
        }
      }, 1600);
      return;
    }
  } else {
    typewriterEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      msgIndex++;
    }
  }
  setTimeout(type, isDeleting ? 28 : 52);
}

function startTypewriter() {
  if (typeStarted || !typewriterEl || !cursorEl) return;
  typeStarted = true;
  setTimeout(type, 500);
}

// ===== Gift button =====
giftBtn.addEventListener("click", () => {
  const rect = giftBtn.getBoundingClientRect();
  createConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 110);
  setTimeout(() => createConfetti(rect.left + rect.width / 2 - 50, rect.top, 40), 120);
  setTimeout(() => createConfetti(rect.left + rect.width / 2 + 50, rect.top, 40), 250);
  updateConfetti();

  giftBtn.classList.add("opened");
  const giftText = giftBtn.querySelector(".gift-text");
  const giftIcon = giftBtn.querySelector(".gift-icon");
  if (giftText) giftText.textContent = "Hadiah Terbuka! 🎉";
  if (giftIcon) giftIcon.textContent = "✨";

  surprise.classList.remove("hidden");
  setTimeout(() => {
    surprise.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 250);

  for (let i = 0; i < 18; i++) setTimeout(createFloat, i * 100);
});
