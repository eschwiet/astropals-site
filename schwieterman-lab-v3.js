const slideshow = document.querySelector(".hero-slideshow");
const stages = Array.from(slideshow.querySelectorAll(".slides"));
const slideGroups = stages.map((stage) => Array.from(stage.querySelectorAll(".hero-slide")));
const controls = slideshow.querySelector(".slide-controls");
const motionButton = controls.querySelector(".slide-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hoverAvailable = matchMedia("(hover: hover)");
const slideDelay = 7000;
let currentSlide = 0;
let playing = !reducedMotion.matches;
let timer;

function showSlide(index) {
  currentSlide = (index + slideGroups[0].length) % slideGroups[0].length;
  for (const group of slideGroups) {
    group.forEach((slide, position) => {
      const active = position === currentSlide;
      slide.classList.toggle("is-active", active);
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
    });
  }
}

function scheduleNext() {
  clearTimeout(timer);
  const interacting = stages.some((panel) =>
    panel.matches(":focus-within") || (hoverAvailable.matches && panel.matches(":hover"))
  );
  if (!playing || document.hidden || interacting) return;
  timer = setTimeout(() => {
    showSlide(currentSlide + 1);
    scheduleNext();
  }, slideDelay);
}

function updatePlayback() {
  motionButton.textContent = playing ? "Pause slideshow" : "Play slideshow";
  stages[0].setAttribute("aria-live", playing ? "off" : "polite");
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
for (const panel of stages) {
  panel.addEventListener("mouseenter", scheduleNext);
  panel.addEventListener("mouseleave", scheduleNext);
  panel.addEventListener("focusin", scheduleNext);
  panel.addEventListener("focusout", () => setTimeout(scheduleNext, 0));
}
document.addEventListener("visibilitychange", scheduleNext);

showSlide(0);
stages.forEach((stage) => stage.classList.add("is-ready"));
slideGroups.flat().forEach((slide) => { slide.hidden = false; });
controls.hidden = false;
updatePlayback();
