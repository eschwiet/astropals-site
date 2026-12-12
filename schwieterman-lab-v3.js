const slideshow = document.querySelector(".hero-slideshow");
const stage = slideshow.querySelector(".slides");
const slides = Array.from(slideshow.querySelectorAll(".hero-slide"));
const controls = slideshow.querySelector(".slide-controls");
const motionButton = controls.querySelector(".slide-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hoverAvailable = matchMedia("(hover: hover)");
const slideDelay = 7000;
let currentSlide = 0;
let playing = !reducedMotion.matches;
let timer;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    const active = position === currentSlide;
    slide.classList.toggle("is-active", active);
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
  });
}

function scheduleNext() {
  clearTimeout(timer);
  const hovering = hoverAvailable.matches && stage.matches(":hover");
  if (!playing || document.hidden || hovering || stage.matches(":focus-within")) return;
  timer = setTimeout(() => {
    showSlide(currentSlide + 1);
    scheduleNext();
  }, slideDelay);
}

function updatePlayback() {
  motionButton.textContent = playing ? "Pause slideshow" : "Play slideshow";
  stage.setAttribute("aria-live", playing ? "off" : "polite");
  scheduleNext();
}

motionButton.addEventListener("click", () => {
  playing = !playing;
  updatePlayback();
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) playing = false;
  updatePlayback();
});
stage.addEventListener("mouseenter", scheduleNext);
stage.addEventListener("mouseleave", scheduleNext);
stage.addEventListener("focusin", scheduleNext);
stage.addEventListener("focusout", () => setTimeout(scheduleNext, 0));
document.addEventListener("visibilitychange", scheduleNext);

showSlide(0);
stage.classList.add("is-ready");
slides.forEach((slide) => { slide.hidden = false; });
controls.hidden = false;
updatePlayback();
