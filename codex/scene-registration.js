/* Project the official player into the exact screen exported by the render camera.
   This module is activated only after an approved scene manifest is supplied. */
window.registerArchiveScene = async function registerArchiveScene(
  manifestUrl,
  options = {},
) {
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
  const phone = matchMedia("(max-width: 700px)");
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
  let atmosphere;
  let lighting;
  let tvBounce;
  const tvBounceModule = import("./tv-bounce.js?v=audit-1");
  const lightingModule = import("./room-lighting.js?v=1");
  const atmosphereModule = import("./room-atmosphere.js?v=dramatic-1");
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
    const data = phone.matches ? manifest.mobile : manifest.desktop;
    if (!data || !Array.isArray(data.screenPixelCorners)) return;
    const image = await imageFor(data.image);
    const mask = options.curved && data.mask ? await imageFor(data.mask) : null;
    const air = data.airMask ? await imageFor(data.airMask) : null;
    if (current !== version) return;
    const [w, h] = data.resolution;
    const vw = scene.clientWidth,
      vh = scene.clientHeight;
    document.body.classList.add("has-rendered-room");
    const flowEnd =
      scene.querySelector(".hook").getBoundingClientRect().bottom -
      scene.getBoundingClientRect().top;
    const scale = small.matches
      ? Math.min(vw, phone.matches ? 640 : 1100) / w
      : Math.min(vw / w, vh / h);
    const ox = (vw - w * scale) / 2;
    const oy = phone.matches
      ? 170
      : small.matches
        ? flowEnd + 24
        : (vh - h * scale) / 2;
    plate.style.cssText = `width:${w}px;height:${h}px;background-image:url("${image.src}");transform:translate(${ox}px,${oy}px) scale(${scale});`;
    const viewport = scene.querySelector(".tv-episode-plane");
    if (mask) {
      viewport.style.maskImage = `url("${mask.src}")`;
      viewport.style.maskSize = `${w * scale}px ${h * scale}px`;
      viewport.style.maskPosition = `${ox}px ${oy}px`;
      viewport.style.maskRepeat = "no-repeat";
    }
    const q = (
      options.curved
        ? data.screenPixelCorners
        : data.flatPlayerCorners || data.screenPixelCorners
    ).map(([x, y]) => [x * scale + ox, y * scale + oy]);
    if (options.curved) player.style.transform = matrix(q, 640, 480);
    else {
      // A third-party player remains an ordinary, undistorted 4:3 rectangle.
      const left = Math.max(q[0][0], q[3][0]),
        right = Math.min(q[1][0], q[2][0]);
      const top = Math.max(q[0][1], q[1][1]),
        bottom = Math.min(q[2][1], q[3][1]);
      const width = Math.min(right - left, ((bottom - top) * 4) / 3),
        height = (width * 3) / 4;
      player.style.transform = `translate(${(left + right - width) / 2}px,${(top + bottom - height) / 2}px) scale(${width / 640})`;
    }
    scene.style.setProperty("--room-bottom", `${oy + h * scale}px`);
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
    const { createRoomLighting } = await lightingModule;
    if (current !== version) return;
    lighting ||= createRoomLighting(plate);
    lighting.update({ width: w, height: h, phone: phone.matches });
    const { createTVBounce } = await tvBounceModule;
    if (current !== version) return;
    tvBounce ||= createTVBounce(plate);
    tvBounce.update({ width: w, height: h, phone: phone.matches });
    if (air) {
      const { createRoomAtmosphere } = await atmosphereModule;
      if (current !== version) return;
      atmosphere ||= createRoomAtmosphere(plate);
      atmosphere.update({
        width: w,
        height: h,
        mask: air.src,
        phone: phone.matches,
      });
    }
  };
  new ResizeObserver(layout).observe(scene);
  small.addEventListener("change", layout);
  phone.addEventListener("change", layout);
  document.fonts.ready.then(layout);
  await layout();
};
