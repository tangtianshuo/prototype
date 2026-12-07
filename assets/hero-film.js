const film = document.querySelector("#hero-film");
const control = document.querySelector(".film-toggle");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let visible = false;
let wantsPlayback;

function syncControl() {
  const playing = !film.paused;
  control.toggleAttribute("data-playing", playing);
  control.setAttribute("aria-label", playing ? "Pause concept film" : "Play concept film");
}

function updatePlayback() {
  const allowed = wantsPlayback ?? !motionPreference.matches;
  if (!allowed || !visible || document.hidden) {
    film.pause();
    return;
  }
  if (!film.hasAttribute("src")) {
    const compact = matchMedia("(max-width: 925px)").matches;
    film.src = compact ? film.dataset.compactSrc : film.dataset.src;
  }
  film.play().catch(syncControl);
}

film.muted = true;
film.addEventListener("playing", () => {
  film.setAttribute("data-frame", "");
  syncControl();
});
film.addEventListener("play", syncControl);
film.addEventListener("pause", syncControl);
film.addEventListener("error", () => {
  film.hidden = true;
  control.hidden = true;
});

control.addEventListener("click", () => {
  wantsPlayback = film.paused;
  updatePlayback();
});

const playInView = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
});
playInView.observe(film);
document.addEventListener("visibilitychange", updatePlayback);
motionPreference.addEventListener("change", () => {
  if (motionPreference.matches && wantsPlayback === true) wantsPlayback = undefined;
  updatePlayback();
});
control.hidden = false;
