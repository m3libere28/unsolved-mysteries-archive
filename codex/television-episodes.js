/* Supported official embeds projected into the Blender / Unreal room screen. */
(async () => {
  if (!document.querySelector("#scene.transmission")) return;
  const nativeDemo = new URLSearchParams(location.search).get("crt") === "demo";
  const nativeGemini =
    new URLSearchParams(location.search).get("crt") === "gemini";
  const nativeMuse = !new URLSearchParams(location.search).has("crt") || new URLSearchParams(location.search).get("crt") === "muse";
  const nativeMode = nativeDemo || nativeGemini || nativeMuse;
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
    await window.registerArchiveScene(
      "assets/intro-scene/scene.json?v=aged-1",
      { curved: nativeMode },
    );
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
  if (nativeMode) {
    box.setAttribute(
      "aria-label",
      nativeMuse ? "Television showing the selected mystery montage" : nativeGemini
        ? "Television showing Gemini's original mystery montage"
        : "Television showing original CRT calibration animation",
    );
    const glass = box.querySelector(".crt-glass");
    glass.replaceChildren();
    try {
      const { createCRT, createOriginalDemoSource } =
        await import("./crt-native.js?v=audit-1");
      let video, poster;
      const source = (nativeGemini || nativeMuse) ? null : createOriginalDemoSource();
      if (nativeGemini || nativeMuse) {
        video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = nativeMuse ? "assets/video/selected-montage.mp4" : "assets/video/gemini-montage-preview.mp4";
        await new Promise((resolve, reject) => {
          video.addEventListener("loadeddata", resolve, { once: true });
          video.addEventListener(
            "error",
            () => reject(new Error("Montage file unavailable")),
            { once: true },
          );
          video.load();
        });

      }
      if (nativeMuse && matchMedia("(prefers-reduced-motion: reduce)").matches) {
        poster = new Image();
        poster.src = "assets/video/selected-montage-poster.webp";
        await poster.decode().catch(() => { poster = null; });
      }
      const effect = createCRT(video || source.canvas, {
        poster,
        mount: glass,
        drawSource: source?.draw,
        label: nativeMuse ? "CRT-curved selected mystery montage" : nativeGemini
          ? "CRT-curved Gemini mystery montage"
          : "CRT-curved original calibration animation",
      });
      effect.canvas.setAttribute("role", "img");
      let visible = true;
      const syncNative = () => {
        const paused =
          document.body.classList.contains("paused") ||
          document.hidden ||
          !visible;
        effect.setPaused?.(paused);
        if (video) {
          if (paused) video.pause();
          else
            video
              .play()
              .then(() => (status.textContent = ""))
              .catch(
                () =>
                  (status.textContent =
                    "Tap the page to start the montage preview."),
              );
        }
      };
      syncNative();
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.intersectionRatio > 0.5;
          syncNative();
        },
        { threshold: [0, 0.5, 1] },
      ).observe(box);
      document.addEventListener("visibilitychange", syncNative);
      document.addEventListener("pointerdown", syncNative, { once: true });
      new MutationObserver(syncNative).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
      window.archiveCRTPreview = {
        supported: effect.supported,
        canvas: effect.canvas,
        video,
        frame: () => poster && matchMedia("(prefers-reduced-motion: reduce)").matches && video?.currentTime < .05 ? poster : video,
      };
      status.textContent = effect.supported
        ? ""
        : "CRT unavailable on this device · Original media shown";
      if (nativeMuse) document.querySelector("footer small")?.remove();
      else if (document.querySelector("footer small")) document.querySelector("footer small").textContent = nativeGemini
        ? "Gemini montage candidate"
        : "Original test animation / MIT Serenity Shader";
    } catch (error) {
      console.warn("CRT preview unavailable", error);
      status.textContent =
        "CRT preview unavailable. The archive is ready to enter.";
    }
    return;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  const shouldRun = () => !document.hidden && !reduced.matches && visible;
  let player,
    ready = false,
    index = 0;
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
    if (shouldRun()) player.playVideo();
    else player.pauseVideo();
  };
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio > 0.5;
      sync();
    },
    { threshold: [0, 0.5, 1] },
  ).observe(box);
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
