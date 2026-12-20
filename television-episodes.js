/* Supported official embeds projected into the Blender / Unreal room screen. */
(async () => {
  if (!document.querySelector("#scene.transmission")) return;
  const clips = ["NGXBJIMqU7g", "9OxpKTCAXCM", "-VkFEKiCCQY"];
  // Begin after the distributor slate/disclaimer; these are show previews,
  // not claimed timestamps for an individual archive case.
  const previewStart = 35;
  const previewEnd = 85;
  const plane = document.createElement("div");
  plane.className = "tv-episode-plane";
  plane.innerHTML =
    '<section class="television-episodes" aria-label="Television showing official episode previews"><div class="crt-glass"><div id="official-episode-player"></div></div></section>';
  document.querySelector("#scene").append(plane);
  document.body.classList.add("has-episode-player");
  const box = plane.querySelector(".television-episodes");
  const status = document.createElement("span");
  status.className = "episode-status";
  status.setAttribute("role", "status");
  document.querySelector("footer").append(status);
  try {
    await window.registerArchiveScene("assets/intro-scene/scene.json");
  } catch (error) {
    console.warn("Room projection unavailable", error);
    status.textContent =
      "Television preview unavailable. The archive is ready to enter.";
    return;
  }
  const effects = document.querySelector("#motion");
  if (effects) {
    new MutationObserver(() => {
      const desired = document.body.classList.contains("paused")
        ? "Resume effects"
        : "Pause effects";
      if (effects.textContent !== desired) effects.textContent = desired;
    }).observe(effects, { childList: true });
    effects.textContent = document.body.classList.contains("paused")
      ? "Resume effects"
      : "Pause effects";
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const shouldRun = () => !document.hidden && !reduced.matches;
  let player,
    ready = false,
    index = 0,
    resumeTimer;
  const load = () => {
    if (!ready || !shouldRun()) return;
    box.classList.remove("is-unavailable");
    player.mute();
    player.loadVideoById({
      videoId: clips[index],
      startSeconds: previewStart,
      endSeconds: previewEnd,
    });
  };
  const sync = () => {
    if (!ready) return;
    clearTimeout(resumeTimer);
    if (shouldRun()) player.playVideo();
    else player.pauseVideo();
  };
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  // A normal page interaction can satisfy browser autoplay restrictions; no extra player step.
  document.addEventListener(
    "pointerdown",
    () => {
      if (ready && shouldRun()) player.playVideo();
    },
    { once: true },
  );
  window.archiveEpisodePreview = {
    next: () => {
      index = (index + 1) % clips.length;
      load();
    },
    state: () => player?.getPlayerState?.(),
    time: () => player?.getCurrentTime?.(),
  };
  const prior = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    prior?.();
    player = new YT.Player("official-episode-player", {
      width: "100%",
      height: "100%",
      videoId: clips[0],
      playerVars: {
        controls: 0,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        origin: location.origin,
        autoplay: shouldRun() ? 1 : 0,
        mute: 1,
        start: previewStart,
        end: previewEnd,
        hl: "en",
      },
      events: {
        onReady: () => {
          ready = true;
          player.getIframe().title =
            "Official Unsolved Mysteries episode previews";
          player.mute();
          sync();
        },
        onAutoplayBlocked: () => {
          status.textContent =
            "Preview waiting for browser playback permission.";
        },
        onStateChange: ({ data }) => {
          if (data === 1) {
            document.body.classList.add("episode-playing");
            status.textContent = "";
            if (!shouldRun()) player.pauseVideo();
          } else if (data === 0 && shouldRun()) {
            index = (index + 1) % clips.length;
            load();
          } else if (data === 2 && shouldRun()) {
            // The chosen entrance is a continuous ambient preview, with no site pause/play control.
            clearTimeout(resumeTimer);
            resumeTimer = setTimeout(() => {
              if (shouldRun()) player.playVideo();
            }, 120);
          }
        },
        onError: ({ data }) => {
          box.classList.add("is-unavailable");
          document.body.classList.remove("episode-playing");
          status.textContent = `YouTube preview unavailable (${data}). The archive remains available.`;
        },
      },
    });
  };
  if (window.YT?.Player) window.onYouTubeIframeAPIReady();
  else {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      status.textContent =
        "Episode preview unavailable. Enter the archive to continue.";
    };
    document.head.append(script);
  }
})();
