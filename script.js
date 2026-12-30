const experience = document.querySelector("#letterExperience");
const openLetter = document.querySelector("#openLetter");
const letterPaper = document.querySelector("#letterPaper");
const birthdayTitle = document.querySelector("#birthdayTitle");
const video = document.querySelector("#birthdayVideo");
const videoStatus = document.querySelector("#videoStatus");

openLetter.addEventListener("click", () => {
  experience.classList.add("is-open");
  openLetter.setAttribute("aria-expanded", "true");
  openLetter.disabled = true;
  letterPaper.setAttribute("aria-hidden", "false");
  video.play().catch(() => {
    video.controls = true;
    videoStatus.textContent = "Toca el video para reproducirlo.";
  });
  window.setTimeout(() => birthdayTitle.focus(), 1450);
}, { once: true });

video.addEventListener("error", () => {
  videoStatus.textContent = "No se pudo cargar el video de cumpleaños.";
});
