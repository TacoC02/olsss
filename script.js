const messageEl = document.querySelector("#birthdayMessage");
const toastEl = document.querySelector("#toast");
const dialog = document.querySelector("#birthdayNote");
const video = document.querySelector("#birthdayVideo");
const confettiCanvas = document.querySelector("#confetti");
const confettiContext = confettiCanvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const messages = [
  "Gracias por todo: por estar, por escuchar y por hacer que hasta un día cualquiera termine siendo un buen recuerdo.",
  "Feliz cumpleañoooooooosssss 🥳 Que este año venga con planes bonitos, carcajadas fuertes y cero alarmas temprano.",
  "Ojalá hoy te consientan mucho. Te lo mereces por ser esa personita que hace más bonitos los días de los demás.",
  "Por más anécdotas que luego contamos mil veces, más abrazos de esos que arreglan todo y más pastel. Te quiero mucho."
];

let messageIndex = 0;
let cheers = 0;
let soundEnabled = false;
let toastTimeout;
let particles = [];
let animationFrame;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2500);
}

function burst(x = window.innerWidth / 2, y = window.innerHeight * 0.42, amount = 95) {
  if (reduceMotion) return;
  const colors = ["#ef6847", "#f7d56f", "#64775c", "#f1b7a8", "#fffaf2"];
  for (let i = 0; i < amount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 7;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 3 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.18,
      life: 70 + Math.random() * 35
    });
  }
  if (!animationFrame) animationFrame = window.requestAnimationFrame(drawConfetti);
}

function drawConfetti() {
  confettiContext.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter((particle) => particle.life > 0);
  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.12;
    particle.vx *= 0.99;
    particle.rotation += particle.spin;
    particle.life -= 1;
    confettiContext.save();
    confettiContext.globalAlpha = Math.min(1, particle.life / 18);
    confettiContext.translate(particle.x, particle.y);
    confettiContext.rotate(particle.rotation);
    confettiContext.fillStyle = particle.color;
    confettiContext.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.72);
    confettiContext.restore();
  }
  if (particles.length) {
    animationFrame = window.requestAnimationFrame(drawConfetti);
  } else {
    animationFrame = 0;
  }
}

function resizeCanvas() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = Math.round(window.innerWidth * scale);
  confettiCanvas.height = Math.round(window.innerHeight * scale);
  confettiContext.setTransform(scale, 0, 0, scale, 0, 0);
}

function playPop() {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    showToast("Tu navegador no permite reproducir el sonidito.");
    return;
  }
  const audio = new AudioContextClass();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(660, audio.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(990, audio.currentTime + 0.08);
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.11, audio.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.17);
  oscillator.addEventListener("ended", () => audio.close(), { once: true });
}

function celebrate(button) {
  const bounds = button.getBoundingClientRect();
  burst(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
  playPop();
}

document.querySelector("#celebrateButton").addEventListener("click", (event) => {
  celebrate(event.currentTarget);
  showToast("¡Siii, hoy se celebra! 🎂");
});

document.querySelector("#nextMessage").addEventListener("click", () => {
  messageIndex = (messageIndex + 1) % messages.length;
  messageEl.textContent = messages[messageIndex];
});

document.querySelector("#openNote").addEventListener("click", () => {
  dialog.showModal();
});

document.querySelector("#closeNote").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelector("#noteCelebrate").addEventListener("click", (event) => {
  dialog.close();
  celebrate(event.currentTarget);
  showToast("Deseo pedido, pastel en camino ✨");
});

document.querySelector("#partyToggle").addEventListener("click", (event) => {
  const enabled = document.body.classList.toggle("party-mode");
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  event.currentTarget.setAttribute("aria-label", enabled ? "Desactivar modo fiesta" : "Activar modo fiesta");
  showToast(enabled ? "Modo fiestaaaa activado ✺" : "Volvemos a la calma (más o menos)");
  if (enabled) celebrate(event.currentTarget);
});

document.querySelector("#soundToggle").addEventListener("click", (event) => {
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute("aria-pressed", String(soundEnabled));
  event.currentTarget.innerHTML = `<span aria-hidden="true">♫</span> Sonidito: ${soundEnabled ? "sí" : "no"}`;
  if (soundEnabled) {
    playPop();
    showToast("Sonidito activado ♫");
  } else {
    showToast("Sonidito apagado");
  }
});

document.querySelector("#videoToggle").addEventListener("click", async (event) => {
  if (video.paused) {
    try {
      await video.play();
      event.currentTarget.textContent = "Ⅱ";
      event.currentTarget.setAttribute("aria-label", "Pausar video");
      event.currentTarget.setAttribute("aria-pressed", "false");
    } catch {
      showToast("No se pudo reproducir el video. Prueba otra vez.");
    }
  } else {
    video.pause();
    event.currentTarget.textContent = "▶";
    event.currentTarget.setAttribute("aria-label", "Reproducir video");
    event.currentTarget.setAttribute("aria-pressed", "true");
  }
});

video.addEventListener("error", () => showToast("No se pudo cargar el video de cumpleaños."));
const startVideo = () => video.play().catch(() => showToast("Toca el botón del video para verlo."));
if (video.readyState >= 1) {
  startVideo();
} else {
  video.addEventListener("loadedmetadata", startVideo, { once: true });
}

document.querySelector("#cheersButton").addEventListener("click", (event) => {
  cheers += 1;
  document.querySelector("#cheersCount").textContent = String(cheers);
  celebrate(event.currentTarget);
  showToast(cheers === 1 ? "¡Salud por ti! 🥂" : `¡Van ${cheers} brindis por ti! 🥂`);
});

document.querySelector("#copyMessage").addEventListener("click", async () => {
  const text = "¡Feliz cumpleañoooooooosssss! Gracias por todo, por estar y por hacer más bonitos los días. Te quiero mucho ♡";
  try {
    await navigator.clipboard.writeText(text);
    showToast("Felicitación copiada. ¡Pégala donde quieras! ♡");
  } catch {
    showToast("No se pudo copiar automáticamente; puedes copiar el mensajito de arriba ♡");
  }
});

window.addEventListener("resize", resizeCanvas);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && animationFrame) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    particles = [];
    confettiContext.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
});

resizeCanvas();
