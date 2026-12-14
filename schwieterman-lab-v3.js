const slideshow = document.querySelector(".hero-slideshow");
const stages = Array.from(slideshow.querySelectorAll(".slides"));
const slideGroups = stages.map((stage) => Array.from(stage.querySelectorAll(".hero-slide")));
const instrumentStage = slideshow.querySelector(".instrument-stage");
const instruments = [...instrumentStage.querySelectorAll("[data-instrument]")];
const controls = slideshow.querySelector(".slide-controls");
const motionButton = controls.querySelector(".slide-motion");
const previousButton = controls.querySelector("[data-slide-prev]");
const nextButton = controls.querySelector("[data-slide-next]");
const slideCount = controls.querySelector(".slide-count");
const slideStatus = controls.querySelector(".slide-status");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hoverAvailable = matchMedia("(hover: hover)");
const slideDelay = 3000;
const modeNames = {
  reflectance: "HWO reflectance",
  transmission: "JWST transmission",
  emission: "LIFE thermal emission",
};
let currentSlide = 0;
let playing = !reducedMotion.matches;
let timer;

function showSlide(index) {
  currentSlide = (index + slideGroups[0].length) % slideGroups[0].length;
  if (slideCount) slideCount.textContent = (currentSlide + 1) + " of " + slideGroups[0].length;
  slideshow.dataset.mode = instruments[Math.floor(currentSlide / 3)].dataset.instrument;
  for (const instrument of instruments) {
    const active = instrument.dataset.instrument === slideshow.dataset.mode;
    instrument.classList.toggle("is-active", active);
    instrument.inert = !active;
    instrument.setAttribute("aria-hidden", String(!active));
  }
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
  const interacting = [...stages, instrumentStage].some((panel) =>
    panel.matches(":focus-within") || (hoverAvailable.matches && panel.matches(":hover"))
  );
  if (!playing || document.hidden || interacting || controls.querySelector(":focus-visible")) return;
  timer = setTimeout(() => {
    showSlide(currentSlide + 1);
    scheduleNext();
  }, slideDelay);
}

function updatePlayback() {
  const label = playing ? "Pause" : "Play";
  motionButton.textContent = label;
  motionButton.setAttribute("aria-label", label + " automatic rotation");
  stages[0].setAttribute("aria-live", (slideStatus || playing) ? "off" : "polite");
  scheduleNext();
}

function moveSlide(delta) {
  showSlide(currentSlide + delta);
  if (slideStatus) {
    const caption = slideGroups[0][currentSlide].querySelector("figcaption");
    const mode = modeNames[slideshow.dataset.mode];
    slideStatus.textContent = "Image " + slideCount.textContent + ". " + caption.textContent.trim() + ". " + mode + ".";
  }
  scheduleNext();
}

previousButton?.addEventListener("click", () => moveSlide(-1));
nextButton?.addEventListener("click", () => moveSlide(1));

if (previousButton && nextButton) {
  controls.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveSlide(event.key === "ArrowLeft" ? -1 : 1);
  });
  controls.addEventListener("focusin", scheduleNext);
  controls.addEventListener("focusout", () => setTimeout(scheduleNext, 0));
}

motionButton.addEventListener("click", () => {
  playing = !playing;
  updatePlayback();
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) playing = false;
  updatePlayback();
});
for (const panel of [...stages, instrumentStage]) {
  panel.addEventListener("mouseenter", scheduleNext);
  panel.addEventListener("mouseleave", scheduleNext);
  panel.addEventListener("focusin", scheduleNext);
  panel.addEventListener("focusout", () => setTimeout(scheduleNext, 0));
}
document.addEventListener("visibilitychange", scheduleNext);

showSlide(0);
for (const stage of [...stages, instrumentStage]) stage.classList.add("is-ready");
for (const panel of [...slideGroups.flat(), ...instruments]) panel.hidden = false;
controls.hidden = false;
updatePlayback();
