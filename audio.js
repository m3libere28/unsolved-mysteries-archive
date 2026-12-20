"use strict";
// Original Suno instrumental, official user-controlled embed. No copied theme or extracted audio.
const musicButton = document.querySelector("#sound");
const musicDialog = document.createElement("dialog");
musicDialog.className = "music-dialog";
musicDialog.id = "soundtrack";
musicDialog.setAttribute("aria-labelledby", "music-title");
musicDialog.innerHTML = `<button class="music-close" aria-label="Close soundtrack and stop playback">✕</button><p class="eyebrow">AN ORIGINAL INSTRUMENTAL / CREATED WITH SUNO</p><h2 id="music-title">Signals After Midnight</h2><p>A cinematic mystery atmosphere created for this independent fan archive. This is original music, not the television theme.</p><div id="music-player"></div><p class="music-help">Press play in the official Suno player. Use its available playback controls; “Mute / stop” ends playback immediately. No autoplay.</p><div class="music-actions"><button id="music-stop">Mute / stop</button><a href="https://suno.com/song/fde25843-2f29-417c-8093-b700cae62a8c" target="_blank" rel="noopener noreferrer">Listen on Suno ↗</a></div><p class="music-credit">Created with Suno · Personal, noncommercial use. <a href="https://help.suno.com/en/articles/9601601" target="_blank" rel="noopener noreferrer">Usage guidance ↗</a></p>`;
document.body.append(musicDialog);
musicButton.textContent = "♫ Soundtrack";
musicButton.removeAttribute("aria-pressed");
musicButton.setAttribute("aria-haspopup", "dialog");
musicButton.setAttribute("aria-controls", "soundtrack");
function stopMusic() {
  document.querySelector("#music-player").replaceChildren();
  if (musicDialog.open) musicDialog.close();
  musicButton.textContent = "♫ Soundtrack";
}
musicButton.onclick = () => {
  const frame = document.createElement("iframe");
  frame.src = "https://suno.com/embed/fde25843-2f29-417c-8093-b700cae62a8c";
  frame.title = "Signals After Midnight — original Suno instrumental player";
  frame.width = "760";
  frame.height = "240";
  frame.allow = "encrypted-media; fullscreen";
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer-when-downgrade";
  document.querySelector("#music-player").replaceChildren(frame);
  musicDialog.showModal();
  musicDialog.querySelector(".music-close").focus();
  musicButton.textContent = "♫ Player open";
};
musicDialog.querySelector(".music-close").onclick = stopMusic;
document.querySelector("#music-stop").onclick = stopMusic;
musicDialog.addEventListener("close", () => {
  document.querySelector("#music-player").replaceChildren();
  musicButton.textContent = "♫ Soundtrack";
});
musicDialog.addEventListener("click", (e) => {
  if (e.target === musicDialog) {
    const r = musicDialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      stopMusic();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMusic();
});
