"use strict";

function initHeroCarousel(hero) {
  const gallery = hero.querySelector(".hero-gallery");
  const viewport = gallery.querySelector(".hero-slides");
  const slides = [...viewport.querySelectorAll(".hero-slide")];
  const controls = gallery.querySelector(".hero-controls");
  const dots = [...controls.querySelectorAll(".hero-dot")];
  const playback = controls.querySelector("#hero-playback");
  const announcement = gallery.querySelector("#hero-announcement");
  const copyPanels = [...hero.querySelectorAll(".hero-copy-panel")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 6000;

  let current = 0;
  let timer;
  let playing = !reducedMotion.matches;
  let inView = false;
  let hovering = false;
  let focusPaused = false;
  let gesture;

  function schedule() {
    clearTimeout(timer);
    if (playing && inView && !hovering && !focusPaused && !gesture && !document.hidden) {
      timer = setTimeout(() => showSlide(current + 1), interval);
    }
  }

  function showSlide(index, announce = false) {
    current = (index + slides.length) % slides.length;
    for (const [i, slide] of slides.entries()) {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      if (active) {
        slide.removeAttribute("aria-hidden");
        dots[i].setAttribute("aria-current", "true");
      } else {
        slide.setAttribute("aria-hidden", "true");
        dots[i].removeAttribute("aria-current");
      }
    }
    const slide = slides[current];
    const copyId = slide.dataset.copy || "hero-copy-studio";
    for (const panel of copyPanels) {
      const active = panel.id === copyId;
      panel.inert = !active;
      if (active) hero.setAttribute("aria-labelledby", panel.querySelector("h1").id);
    }
    if (announce) announcement.textContent = slide.getAttribute("aria-label");
    schedule();
  }

  function updatePlayback() {
    playback.dataset.playing = String(playing);
    playback.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    schedule();
  }

  controls.querySelector("#hero-prev").addEventListener("click", () => showSlide(current - 1, true));
  controls.querySelector("#hero-next").addEventListener("click", () => showSlide(current + 1, true));
  dots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index, true)));
  playback.addEventListener("click", () => {
    playing = !playing;
    focusPaused = false;
    updatePlayback();
  });

  gallery.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showSlide(current + (event.key === "ArrowLeft" ? -1 : 1), true);
  });

  hero.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    schedule();
  });
  hero.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    hovering = false;
    schedule();
  });
  hero.addEventListener("focusin", () => {
    focusPaused = true;
    schedule();
  });
  hero.addEventListener("focusout", event => {
    if (hero.contains(event.relatedTarget)) return;
    focusPaused = false;
    schedule();
  });

  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    schedule();
  });
  viewport.addEventListener("pointerup", event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      showSlide(current + (dx < 0 ? 1 : -1), true);
    } else {
      schedule();
    }
  });
  viewport.addEventListener("pointercancel", event => {
    if (gesture?.id !== event.pointerId) return;
    gesture = null;
    schedule();
  });

  reducedMotion.addEventListener("change", event => {
    if (!event.matches) return;
    playing = false;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .35;
    schedule();
  }, { threshold: .35 }).observe(viewport);

  for (const slide of slides.slice(1)) {
    slide.querySelector("img").decode().catch(() => {});
  }
  controls.hidden = false;
  updatePlayback();
}

initHeroCarousel(document.querySelector(".hero"));
