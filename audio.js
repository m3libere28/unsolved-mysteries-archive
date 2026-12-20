"use strict";
(async () => {
  const button = document.querySelector("#sound");
  button.hidden = true;
  const read = (key, fallback) => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, String(value));
    } catch {}
  };
  let config;
  try {
    const response = await fetch("audio-config.json", { cache: "no-cache" });
    if (!response.ok) return;
    config = await response.json();
  } catch {
    return;
  }
  if (!config.nativeSource) return;
  let muted = read("archive-sound-muted", "false") === "true",
    awaitingGesture = false,
    hasPlayed = false;
  const audio = document.createElement("audio");
  audio.id = "archive-ambience";
  audio.src = config.nativeSource;
  audio.loop = true;
  audio.preload = "none";
  audio.muted = muted;
  const savedVolume = Number(
    read("archive-sound-volume", String(config.defaultVolume ?? 0.18)),
  );
  audio.volume = Number.isFinite(savedVolume)
    ? Math.max(0, Math.min(1, savedVolume))
    : 0.18;
  // play() below requests autoplay; do not prefetch a full soundtrack when blocked.
  audio.autoplay = false;
  const state = document.createElement("span");
  state.setAttribute("role", "status");
  state.setAttribute("aria-live", "polite");
  state.className = "sr-only";
  document.body.append(state);
  document.body.append(audio);
  button.hidden = false;
  button.removeAttribute("aria-pressed");
  const reflect = () => {
    button.textContent = muted ? "Unmute sound" : "Mute sound";
    button.hidden = audio.paused && !muted;
    button.setAttribute(
      "aria-label",
      muted ? "Unmute site soundtrack" : "Mute site soundtrack",
    );
    const readerSound = document.querySelector("#reader-sound");
    if (readerSound) {
      readerSound.textContent = muted ? "Unmute sound" : "Mute sound";
      readerSound.hidden = button.hidden;
      readerSound.setAttribute(
        "aria-label",
        muted ? "Unmute site soundtrack" : "Mute site soundtrack",
      );
    }
  };
  const setMute = (value) => {
    muted = value;
    audio.muted = value;
    save("archive-sound-muted", value);
    reflect();
  };
  const play = async () => {
    if (muted) return;
    try {
      await audio.play();
      awaitingGesture = false;
      hasPlayed = true;
      state.textContent = "Sound on";
      reflect();
    } catch (error) {
      awaitingGesture = error.name === "NotAllowedError";
      state.textContent = awaitingGesture
        ? "Sound starts with your first interaction."
        : "Soundtrack could not play.";
      reflect();
    }
  };
  button.onclick = () => {
    if (!audio.paused && !muted) {
      setMute(true);
      audio.pause();
      state.textContent = "Sound muted";
    } else {
      setMute(false);
      play();
    }
  };
  const stopSound = () => {
    setMute(true);
    audio.pause();
    audio.currentTime = 0;
    state.textContent = "Sound stopped";
    reflect();
  };
  // Keep the soundtrack controllable while a native modal makes the header inert.
  const mountReaderControls = () => {
    const footer = document.querySelector(".reader-footer");
    if (!footer || footer.querySelector(".reader-audio-controls")) return;
    const group = document.createElement("div");
    group.className = "reader-audio-controls";
    group.setAttribute("aria-label", "Soundtrack controls");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "reader-sound";
    toggle.onclick = () => button.click();
    group.append(toggle);
    footer.append(group);
    reflect();
  };
  new MutationObserver(mountReaderControls).observe(
    document.querySelector("#detail-body"),
    { childList: true },
  );
  mountReaderControls();
  const naturalStart = (event) => {
    if (muted || !awaitingGesture || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest("#sound, #reader-sound")) return;
    if (event.type === "keydown" && ["Shift", "Control", "Alt", "Meta", "Escape"].includes(event.key)) return;
    play();
  };
  document.addEventListener("pointerdown", naturalStart);
  document.addEventListener("keydown", naturalStart);
  audio.addEventListener("playing", () => {
    awaitingGesture = false;
    hasPlayed = true;
    state.textContent = "Sound on";
    reflect();
  });
  audio.addEventListener("pause", reflect);
  audio.addEventListener("error", () => {
    state.textContent = "Soundtrack unavailable.";
    button.textContent = "Sound unavailable";
    button.disabled = true;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.pause();
    else if (!muted && hasPlayed) play();
  });
  window.addEventListener("pagehide", () => audio.pause());
  reflect();
  if (!muted) play();
  else state.textContent = "Sound muted — saved preference";
  window.archiveAudio = { mode: "native", audio, stop: stopSound };
})();
