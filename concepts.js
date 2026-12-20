"use strict";
const options = {
  transmission: {
    eyebrow: "The signal is still out there",
    hook: "Some stories refuse to fade.",
    description:
      "A familiar signal. An unfinished story. Follow the questions that still bring us back.",
    tease: "CASE FILES / REAL PEOPLE / UNANSWERED QUESTIONS",
    label: "01 / RECOVERED TRANSMISSION",
  },
  file: {
    eyebrow: "An unofficial case archive",
    hook: "Every file begins with a question.",
    description:
      "Lift the cover. Follow the evidence. Discover what changed after the cameras stopped rolling.",
    tease: "INSIDE / STORIES · TIMELINES · DEVELOPMENTS · SOURCES",
    label: "02 / THE OPEN FILE",
  },
  inside: {
    eyebrow: "Enter a world of unfinished stories",
    hook: "A quiet night. An unanswered question.",
    description:
      "Beyond the familiar, a story waits to be understood. Find a case. Follow its trail.",
    tease: "AN ORIGINAL ATMOSPHERIC SCENE / NOT HISTORICAL EVIDENCE",
    label: "03 / INSIDE THE MYSTERY",
  },
};
const isEntrance = document.body.dataset.entrance === "transmission";
const key = isEntrance
    ? "transmission"
    : new URLSearchParams(location.search).get("concept"),
  choice = options[key] ? key : "transmission",
  data = options[choice];
document.querySelector("#scene").className = choice;
for (const id of ["eyebrow", "hook", "description", "tease"])
  document.getElementById(id).textContent = data[id];
document.getElementById("concept-label").textContent = isEntrance
  ? "THE UNOFFICIAL CASE ARCHIVE"
  : data.label;
document.title = isEntrance
  ? "Enter the archive · Unsolved Mysteries"
  : data.label + " · Unsolved Mysteries";
document
  .querySelector(`nav a[href="?concept=${choice}"]`)
  ?.setAttribute("aria-current", "page");
const motion = document.querySelector("#motion"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduce.matches;
const update = () => {
  document.body.classList.toggle("paused", paused);
  motion.textContent = paused ? "Resume atmosphere" : "Pause atmosphere";
  motion.setAttribute("aria-pressed", String(paused));
};
update();
motion.onclick = () => {
  paused = !paused;
  update();
};
const music = document.querySelector("#music"),
  sound = document.querySelector("#sound");
let muted = false;
try {
  muted = localStorage.getItem("archive-sound-muted") === "true";
} catch {}
function label() {
  sound.textContent = music.paused
    ? "Enable sound"
    : music.muted
      ? "Unmute sound"
      : "Mute sound";
  sound.setAttribute("aria-pressed", String(!music.paused && !music.muted));
}
fetch("audio-config.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then((c) => {
    music.src = c.nativeSource;
    music.volume = c.defaultVolume ?? 0.18;
    music.muted = muted;
    if (!muted) music.play().then(label).catch(label);
    else label();
  })
  .catch(() => {
    sound.hidden = true;
  });
sound.onclick = async () => {
  if (music.paused) {
    music.muted = false;
    try {
      await music.play();
    } catch {}
  } else music.muted = !music.muted;
  try {
    localStorage.setItem("archive-sound-muted", String(music.muted));
  } catch {}
  label();
};
document.querySelectorAll(".actions a").forEach((a) =>
  a.addEventListener("click", () => {
    try {
      localStorage.setItem("archive-entry-seen", "true");
      localStorage.setItem("archive-sound-muted", String(music.muted));
    } catch {}
  }),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    music.pause();
    label();
  }
});
const detail = document.createElement("div");
detail.className = "scene-detail";
detail.setAttribute("aria-hidden", "true");
document.querySelector("#scene").append(detail);
const stop = document.createElement("button");
stop.type = "button";
stop.textContent = "Stop sound";
sound.after(stop);
stop.onclick = () => {
  music.pause();
  music.currentTime = 0;
  music.muted = true;
  try {
    localStorage.setItem("archive-sound-muted", "true");
  } catch {}
  label();
};
// A natural first interaction can satisfy browser autoplay policy without a second player.
let firstInteraction = true;
document.addEventListener(
  "pointerdown",
  (event) => {
    if (!firstInteraction) return;
    firstInteraction = false;
    if (event.target.closest("button")) return;
    if (!muted && music.src && music.paused)
      music.play().then(label).catch(label);
  },
  { once: true },
);
