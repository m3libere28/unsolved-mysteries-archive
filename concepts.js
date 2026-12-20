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
try { muted = localStorage.getItem("archive-sound-muted") === "true"; } catch {}
const audioStatus = document.createElement("span");
audioStatus.className = "audio-status";
audioStatus.setAttribute("role", "status");
sound.after(audioStatus);
let autoplayBlocked = false;
function label() {
  sound.textContent = muted ? "Unmute sound" : "Mute sound";
  sound.hidden = !music.src || (music.paused && !muted);
  sound.setAttribute("aria-pressed", String(muted));
  audioStatus.textContent = autoplayBlocked && !muted && music.paused
    ? "Sound starts with your first interaction." : "";
  const stopButton = document.querySelector("#stop-sound");
  if (stopButton) stopButton.hidden = music.paused;
}
function saveSoundPreference() {
  try { localStorage.setItem("archive-sound-muted", String(muted)); } catch {}
}
async function startSound() {
  if (muted || !music.src || document.hidden) return;
  music.muted = false;
  try {
    await music.play(); autoplayBlocked = false;
    document.removeEventListener("pointerdown", naturalSoundStart);
    document.removeEventListener("keydown", naturalSoundStart);
  } catch { autoplayBlocked = true; }
  label();
}
function naturalSoundStart(event) {
  if (event.target.closest("#sound, #stop-sound") || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.type === "keydown" && ["Shift", "Control", "Alt", "Meta", "Escape"].includes(event.key)) return;
  if (music.paused && !muted) startSound();
}
document.addEventListener("pointerdown", naturalSoundStart);
document.addEventListener("keydown", naturalSoundStart);
fetch("audio-config.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw Error("Audio unavailable"); return r.json(); })
  .then((c) => {
    music.volume = c.defaultVolume ?? 0.18;
    music.muted = muted;
    music.autoplay = !muted;
    music.preload = "auto";
    music.src = c.nativeSource;
    if (!muted) startSound(); else label();
  })
  .catch(() => { sound.hidden = true; audioStatus.textContent = ""; });
sound.onclick = () => {
  muted = !muted;
  music.muted = muted;
  music.autoplay = !muted;
  saveSoundPreference();
  if (!muted) startSound();
  label();
};
for (const event of ["playing", "pause", "volumechange"]) music.addEventListener(event, label);
document.querySelectorAll(".actions a").forEach((a) =>
  a.addEventListener("click", () => {
    try {
      localStorage.setItem("archive-entry-seen", "true");
      localStorage.setItem("archive-sound-muted", String(muted));
    } catch {}
  }),
);

// Cross-document View Transitions perform the handoff in supporting browsers.
// Older engines get a brief fade through the same dark stock, with no broken-link dependency.
document.querySelector(".enter").addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    reduce.matches
  )
    return;
  const nativeTransition =
    "onpagereveal" in window && CSS.supports("view-transition-name", "root");
  document.documentElement.dataset.entryTransition = nativeTransition
    ? "native"
    : "fade";
  if (nativeTransition) return;
  event.preventDefault();
  try {
    sessionStorage.setItem("archive-entry-transition", String(Date.now()));
  } catch {}
  document.documentElement.classList.add("entrance-leaving");
  const destination = event.currentTarget.href;
  setTimeout(() => location.assign(destination), 350);
});
window.addEventListener("pageshow", () =>
  document.documentElement.classList.remove("entrance-leaving"),
);
let resumeSoundOnVisible = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeSoundOnVisible = !music.paused && !muted;
    music.pause();
  } else if (resumeSoundOnVisible && !muted) {
    resumeSoundOnVisible = false;
    startSound();
  }
  label();
});
const detail = document.createElement("div");
detail.className = "scene-detail";
detail.setAttribute("aria-hidden", "true");
document.querySelector("#scene").append(detail);
const stop = document.createElement("button");
stop.id = "stop-sound";
stop.type = "button";
stop.textContent = "Stop sound";
stop.hidden = true;
sound.after(stop);
stop.onclick = () => {
  muted = true;
  resumeSoundOnVisible = false;
  music.autoplay = false;
  music.pause();
  music.currentTime = 0;
  music.muted = true;
  saveSoundPreference();
  label();
};
