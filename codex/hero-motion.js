/* Atmospheric motion never modifies the approved portrait, its pixels or crop. */
(() => {
  "use strict";
  const hero = document.querySelector(".hero"),
    image = hero?.querySelector(".hero-image");
  if (
    !hero ||
    !image ||
    !image.getAttribute("src")?.endsWith("robert-stack-hero-v2.webp") ||
    hero.querySelector(".hero-atmosphere")
  )
    return;
  const atmosphere = document.createElement("div");
  atmosphere.className = "hero-atmosphere is-paused";
  atmosphere.setAttribute("aria-hidden", "true");
  atmosphere.innerHTML =
    '<div class="hero-background-effects"><div class="hero-glow"></div><div class="hero-reflection"></div><div class="hero-tree-light"></div><div class="hero-floor-light"></div><div class="hero-fog"></div></div>';
  image.after(atmosphere);
  const plane = atmosphere.firstElementChild;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hero-motion-toggle";
  hero.append(button);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)"),
    key = "unsolved-background-atmosphere-paused";
  let manual = false,
    visible = false;
  const lamp = plane.querySelector(".hero-reflection"),
    floor = plane.querySelector(".hero-floor-light"),
    treeLight = plane.querySelector(".hero-tree-light");
  let lightTimer,
    reflectionTimer,
    treeTimer,
    lightsRunning = false,
    treeMaskReady = false;
  const between = (a, b) => a + Math.random() * (b - a);
  function glimmer() {
    if (!lightsRunning) return;
    const strength =
      Math.random() < 0.23 ? between(0.07, 0.22) : between(0.35, 1);
    lamp.style.transition = `opacity ${between(600, 1500)}ms ease-out`;
    lamp.style.opacity = String(0.045 + strength * 0.14);
    reflectionTimer = setTimeout(
      () => {
        if (!lightsRunning) return;
        floor.style.transition = `opacity ${between(1100, 2300)}ms ease-in-out`;
        floor.style.opacity = String(0.3 + strength * 0.38);
      },
      between(180, 450),
    );
    lightTimer = setTimeout(glimmer, between(1900, 4700));
  }
  function glimmerBehindTrees() {
    if (!lightsRunning) return;
    treeLight.style.transition = `opacity ${between(1000, 2200)}ms ease-in-out`;
    treeLight.style.opacity = String(
      Math.random() < 0.25 ? between(0.045, 0.09) : between(0.17, 0.4),
    );
    treeTimer = setTimeout(glimmerBehindTrees, between(2700, 6100));
  }
  function maskTreeSilhouettes() {
    if (treeMaskReady || !image.naturalWidth) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const light =
          0.2126 * pixels.data[i] +
          0.7152 * pixels.data[i + 1] +
          0.0722 * pixels.data[i + 2];
        const transmission = Math.max(0, Math.min(1, (light - 19) / 43));
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
        pixels.data[i + 3] = Math.round(255 * transmission * transmission);
      }
      context.putImageData(pixels, 0, 0);
      const mask = `url("${canvas.toDataURL("image/png")}")`;
      for (const node of [lamp, treeLight]) {
        node.style.maskImage = mask;
        node.style.webkitMaskImage = mask;
        node.style.maskSize = "100% 100%";
        node.style.webkitMaskSize = "100% 100%";
      }
      treeMaskReady = true;
    } catch {
      treeLight.style.opacity = "0";
    }
  }
  function setLightsPaused(paused) {
    if (paused) {
      lightsRunning = false;
      clearTimeout(lightTimer);
      clearTimeout(reflectionTimer);
      clearTimeout(treeTimer);
      for (const node of [lamp, floor, treeLight]) {
        const value = getComputedStyle(node).opacity;
        node.style.transition = "none";
        node.style.opacity = value;
      }
    } else if (!lightsRunning) {
      lightsRunning = true;
      lightTimer = setTimeout(glimmer, 350);
      treeTimer = setTimeout(glimmerBehindTrees, 700);
    }
    window.dispatchEvent(
      new CustomEvent("archive-atmosphere-state", { detail: { paused } }),
    );
  }
  try {
    manual = localStorage.getItem(key) === "true";
  } catch {}
  function positionValue(v, axis) {
    if (v === "center") return 0.5;
    if (v === "left" || v === "top") return 0;
    if (v === "right" || v === "bottom") return 1;
    return v?.endsWith("%") ? parseFloat(v) / 100 : axis;
  }
  function align() {
    if (!image.naturalWidth) return;
    maskTreeSilhouettes();
    const box = image.getBoundingClientRect(),
      parent = hero.getBoundingClientRect(),
      css = getComputedStyle(image);
    atmosphere.style.left = box.left - parent.left + "px";
    atmosphere.style.top = box.top - parent.top + "px";
    atmosphere.style.width = box.width + "px";
    atmosphere.style.height = box.height + "px";
    const values = css.objectPosition.split(/\s+/),
      px = positionValue(values[0], 0.5),
      py = positionValue(values[1] || "50%", 0.5);
    const scale = Math.max(
        box.width / image.naturalWidth,
        box.height / image.naturalHeight,
      ),
      x = (box.width - image.naturalWidth * scale) * px,
      y = (box.height - image.naturalHeight * scale) * py;
    plane.style.width = image.naturalWidth + "px";
    plane.style.height = image.naturalHeight + "px";
    plane.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
  }
  function update() {
    const paused =
      manual ||
      motion.matches ||
      !visible ||
      document.hidden ||
      !!document.querySelector("#detail")?.open;
    atmosphere.classList.toggle("is-paused", paused);
    setLightsPaused(paused);
    button.setAttribute("aria-pressed", String(paused));
    button.disabled = motion.matches;
    button.textContent = motion.matches
      ? "Atmosphere paused · reduced motion"
      : manual
        ? "Resume atmosphere"
        : paused
          ? "Atmosphere paused"
          : "Pause atmosphere";
    button.setAttribute(
      "aria-label",
      motion.matches
        ? "Background atmosphere paused because reduced motion is enabled"
        : manual
          ? "Resume background atmosphere"
          : "Pause background atmosphere",
    );
    button.title = motion.matches
      ? "Your system reduced-motion preference is respected"
      : manual
        ? "Background motion is paused; preference saved"
        : "Natural drifting mist and irregular background light; host stays clear";
  }
  button.addEventListener("click", () => {
    manual = !manual;
    try {
      localStorage.setItem(key, String(manual));
    } catch {}
    update();
  });
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      update();
    },
    { threshold: 0 },
  ).observe(hero);
  const dossier = document.querySelector("#detail");
  if (dossier)
    new MutationObserver(update).observe(dossier, {
      attributes: true,
      attributeFilter: ["open"],
    });
  new ResizeObserver(align).observe(image);
  image.addEventListener("load", align);
  window.addEventListener("resize", align, { passive: true });
  document.addEventListener("visibilitychange", update);
  motion.addEventListener("change", update);
  align();
  update();
})();
