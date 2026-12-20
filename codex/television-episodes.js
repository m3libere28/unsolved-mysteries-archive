/* Official YouTube episode openings; no downloaded media or case-offset claims. */
(() => {
  if (!document.querySelector("#scene.transmission")) return;
  const clips = [
    { id: "NGXBJIMqU7g", start: 0, end: 85 },
    { id: "9OxpKTCAXCM", start: 0, end: 85 },
    { id: "-VkFEKiCCQY", start: 0, end: 85 },
  ];
  const box = document.createElement("section");
  box.className = "television-episodes";
  box.innerHTML =
    '<div class="crt-glass"><div id="official-episode-player"></div></div><button type="button">Play TV</button><p role="status">Official series previews | YouTube</p>';
  const mask = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  mask.setAttribute("width", "0");
  mask.setAttribute("height", "0");
  mask.setAttribute("aria-hidden", "true");
  mask.style.position = "absolute";
  mask.innerHTML =
    '<defs><clipPath id="crt-actual-glass" clipPathUnits="objectBoundingBox"><path d="M .025 .025 Q .5 -.025 .975 .025 C .992 .027 1 .045 1 .075 L 1 .94 C 1 .963 .99 .975 .975 .975 Q .5 1.025 .025 .975 C .01 .975 0 .963 0 .94 L 0 .075 C 0 .045 .008 .027 .025 .025 Z"/></clipPath></defs>';
  document.body.append(mask);
  const plane = document.createElement("div");
  plane.className = "tv-episode-plane";
  plane.append(box);
  document.querySelector(".scene-art").append(plane);
  document.body.classList.add("has-episode-player");
  const position = () => {
    // Measure layout dimensions, not the animated entrance's transformed bounds.
    const art = document.querySelector(".scene-art");
    const r = { width: art.clientWidth, height: art.clientHeight };
    const scale = Math.max(r.width / 1672, r.height / 941),
      mobile = matchMedia("(max-width:700px)").matches;
    const x = (r.width - 1672 * scale) * (mobile ? 0.66 : 0.5),
      y = (r.height - 941 * scale) * 0.5;
    plane.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  };
  new ResizeObserver(position).observe(document.querySelector(".scene-art"));
  position();
  let player,
    index = 0,
    pausedByAtmosphere = false;
  const quad = [
    { x: 841, y: 210 },
    { x: 1438, y: 171 },
    { x: 1450, y: 686 },
    { x: 825, y: 660 },
  ];
  const [a, b, c, d] = quad,
    dx1 = b.x - c.x,
    dx2 = d.x - c.x,
    dx3 = a.x - b.x + c.x - d.x,
    dy1 = b.y - c.y,
    dy2 = d.y - c.y,
    dy3 = a.y - b.y + c.y - d.y,
    det = dx1 * dy2 - dx2 * dy1,
    g = (dx3 * dy2 - dx2 * dy3) / det,
    h = (dx1 * dy3 - dx3 * dy1) / det;
  const matrix = [
    (b.x - a.x + g * b.x) / 640,
    (b.y - a.y + g * b.y) / 640,
    0,
    g / 640,
    (d.x - a.x + h * d.x) / 480,
    (d.y - a.y + h * d.y) / 480,
    0,
    h / 480,
    0,
    0,
    1,
    0,
    a.x,
    a.y,
    0,
    1,
  ];
  box.style.transform = "matrix3d(" + matrix.join(",") + ")";
  const button = box.querySelector("button"),
    status = box.querySelector("p");
  button.className = "episode-play-action";
  status.className = "episode-status";
  document.querySelector("footer > div").prepend(button);
  document.querySelector("footer").append(status);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const paused = () =>
    document.hidden ||
    document.body.classList.contains("paused") ||
    reduced.matches;
  const pause = () => {
    if (paused()) {
      pausedByAtmosphere = player?.getPlayerState?.() === 1;
      player?.pauseVideo?.();
    } else if (pausedByAtmosphere) {
      pausedByAtmosphere = false;
      player?.playVideo?.();
    }
  };
  new MutationObserver(pause).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  document.addEventListener("visibilitychange", pause);
  reduced.addEventListener("change", pause);
  const load = () => {
    box.classList.remove("is-unavailable");
    const clip = clips[index];
    player.loadVideoById({
      videoId: clip.id,
      startSeconds: 0,
      endSeconds: clip.end,
    });
  };
  window.archiveEpisodePreview = {
    next: () => {
      index = (index + 1) % clips.length;
      load();
    },
    state: () => player?.getPlayerState?.(),
    time: () => player?.getCurrentTime?.(),
  };
  button.onclick = () => {
    if (player?.playVideo) {
      player.mute();
      player.playVideo();
    }
  };
  const prior = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    prior?.();
    player = new YT.Player("official-episode-player", {
      width: "100%",
      height: "100%",
      videoId: clips[0].id,
      playerVars: {
        controls: 1,
        playsinline: 1,
        origin: location.origin,
        autoplay: paused() ? 0 : 1,
        mute: 1,
        start: 0,
        end: clips[0].end,
      },
      events: {
        onReady: () => {
          player.getIframe().title =
            "Official Unsolved Mysteries episode previews";
          player.mute();
          if (!paused()) player.playVideo();
        },
        onAutoplayBlocked: () => {
          button.hidden = false;
          status.textContent =
            "Select Play to start official YouTube previews.";
        },
        onStateChange: (e) => {
          if (e.data === 1) {
            document.body.classList.add("episode-playing");
            button.hidden = true;
            pause();
          }
          if (e.data === 0 && !paused()) {
            index = (index + 1) % clips.length;
            load();
          }
        },
        onError: (e) => {
          document.body.classList.remove("episode-playing");
          box.classList.add("is-unavailable");
          status.textContent =
            "YouTube preview unavailable (code " +
            e.data +
            "). Illustrated transmission remains available.";
          button.hidden = false;
        },
      },
    });
  };
  if (window.YT?.Player) window.onYouTubeIframeAPIReady();
  else {
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () =>
      (status.textContent =
        "YouTube unavailable; illustrated transmission remains available.");
    document.head.append(s);
  }
})();
