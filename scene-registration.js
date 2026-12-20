/* Project the official player into the exact screen exported by the render camera.
   This module is activated only after an approved scene manifest is supplied. */
window.registerArchiveScene = async function registerArchiveScene(manifestUrl) {
  const scene = document.querySelector("#scene");
  const player = document.querySelector(".television-episodes");
  if (!scene || !player) return;
  const response = await fetch(manifestUrl);
  if (!response.ok) throw new Error("Scene manifest unavailable");
  const manifest = await response.json();
  const plate = document.createElement("div");
  plate.className = "rendered-room";
  plate.setAttribute("aria-hidden", "true");
  scene.prepend(plate);
  const small = matchMedia("(max-width: 1100px), (max-aspect-ratio: 6/5)");
  const matrix = (q, width, height) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2,
      dx2 = x3 - x2,
      dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2,
      dy2 = y3 - y2,
      dy3 = y0 - y1 + y2 - y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 0.00001) throw new Error("Invalid screen geometry");
    const g = (dx3 * dy2 - dx2 * dy3) / det;
    const h = (dx1 * dy3 - dx3 * dy1) / det;
    return `matrix3d(${[
      (x1 - x0 + g * x1) / width,
      (y1 - y0 + g * y1) / width,
      0,
      g / width,
      (x3 - x0 + h * x3) / height,
      (y3 - y0 + h * y3) / height,
      0,
      h / height,
      0,
      0,
      1,
      0,
      x0,
      y0,
      0,
      1,
    ].join(",")})`;
  };
  let version = 0;
  const images = new Map();
  const imageFor = (src) => {
    if (!images.has(src)) {
      const image = new Image();
      image.src = src;
      images.set(
        src,
        image.decode().then(() => image),
      );
    }
    return images.get(src);
  };
  const layout = async () => {
    const current = ++version;
    const data = small.matches ? manifest.mobile : manifest.desktop;
    if (!data || !Array.isArray(data.screenPixelCorners)) return;
    const image = await imageFor(data.image);
    if (current !== version) return;
    const [w, h] = data.resolution;
    const vw = scene.clientWidth,
      vh = scene.clientHeight;
    const scale = small.matches
      ? Math.min(vw, 640) / w
      : Math.min(vw / w, vh / h);
    const ox = (vw - w * scale) / 2;
    const oy = small.matches ? 170 : (vh - h * scale) / 2;
    plate.style.cssText = `width:${w}px;height:${h}px;background-image:url("${image.src}");transform:translate(${ox}px,${oy}px) scale(${scale});`;
    const q = data.screenPixelCorners.map(([x, y]) => [
      x * scale + ox,
      y * scale + oy,
    ]);
    player.style.transform = matrix(q, 640, 480);
    scene.style.setProperty("--room-bottom", `${oy + h * scale}px`);
    document.body.classList.add("has-rendered-room");
    if (small.matches) {
      const heading = scene.querySelector(".hook");
      const end =
        heading.getBoundingClientRect().bottom -
        scene.getBoundingClientRect().top;
      scene.style.setProperty(
        "--room-reading-gap",
        `${Math.max(24, oy + h * scale - end + 16)}px`,
      );
    }
  };
  new ResizeObserver(layout).observe(scene);
  small.addEventListener("change", layout);
  document.fonts.ready.then(layout);
  await layout();
};
