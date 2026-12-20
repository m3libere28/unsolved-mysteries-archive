let audio,
  oscillators = [],
  gain;
document.querySelector("#sound").onclick = async () => {
  const b = document.querySelector("#sound");
  b.disabled = true;
  try {
    if (!audio) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) throw new Error("Audio unavailable");
      audio = new AudioEngine();
      gain = audio.createGain();
      gain.gain.value = 0.025;
      gain.connect(audio.destination);
      [55, 82.41, 110.3].forEach((f) => {
        let o = audio.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        o.connect(gain);
        o.start();
        oscillators.push(o);
      });
    }
    if (b.getAttribute("aria-pressed") === "true") {
      await audio.suspend();
      b.setAttribute("aria-pressed", "false");
      b.textContent = "◉ Sound off";
    } else {
      await audio.resume();
      b.setAttribute("aria-pressed", "true");
      b.textContent = "◉ Sound on";
    }
  } catch (error) {
    b.setAttribute("aria-pressed", "false");
    b.textContent = "◉ Sound unavailable";
    b.title = "Atmospheric audio is unavailable in this browser.";
  } finally {
    b.disabled = false;
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && audio) {
    audio.suspend().catch(() => {});
    const b = document.querySelector("#sound");
    b.setAttribute("aria-pressed", "false");
    b.textContent = "◉ Sound off";
  }
});
