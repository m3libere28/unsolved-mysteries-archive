/* Original moving context montage, projected only onto the illustrated CRT glass. */
"use strict";
(async () => {
  if (!document.querySelector("#scene.transmission")) return;
  const load = (src) =>
    new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    });
  const [images, fog] = await Promise.all([
    Promise.all(
      [
        "assets/splash-concepts/inside.webp",
        "assets/case-context/amy-bradley.webp",
        "assets/case-context/alcatraz-escape.webp",
        "assets/case-context/amtrak-crash.webp",
        "assets/case-context/no-ride-home.webp",
      ].map(load),
    ),
    load("assets/fog-wisps-v1.webp"),
  ]);
  const shots = images.filter(Boolean);
  if (!shots.length) return;
  const canvas = document.createElement("canvas");
  canvas.className = "television-film";
  canvas.width = 1672;
  canvas.height = 941;
  canvas.setAttribute("aria-hidden", "true");
  document.querySelector(".scene-art").append(canvas);
  document.querySelector(".transmission .scene-detail")?.remove();
  const ctx = canvas.getContext("2d", { alpha: true });
  const film = document.createElement("canvas");
  film.width = 640;
  film.height = 480;
  const f = film.getContext("2d", { alpha: false });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed = 0,
    previous = 0,
    raf = 0,
    lastDraw = -100;
  const still = () =>
    document.hidden ||
    document.body.classList.contains("paused") ||
    reduced.matches;
  const cover = (image, age, opacity) => {
    const zoom = 1.04 + age * 0.035;
    const scale = Math.max(640 / image.width, 480 / image.height) * zoom;
    const w = image.width * scale,
      h = image.height * scale;
    f.globalAlpha = opacity;
    f.filter = "saturate(.65) brightness(1.3)";
    f.drawImage(image, (640 - w) * (0.44 + age * 0.07), (480 - h) * 0.5, w, h);
    f.filter = "none";
    f.globalAlpha = 1;
  };
  // Two affine patches give the image the same four-corner perspective as the CRT.
  const triangle = (a, b, c, u, v, w) => {
    const det = u.x * (v.y - w.y) + v.x * (w.y - u.y) + w.x * (u.y - v.y);
    const coefficient = (p, q, r) => [
      (p * (v.y - w.y) + q * (w.y - u.y) + r * (u.y - v.y)) / det,
      (p * (w.x - v.x) + q * (u.x - w.x) + r * (v.x - u.x)) / det,
      (p * (v.x * w.y - w.x * v.y) +
        q * (w.x * u.y - u.x * w.y) +
        r * (u.x * v.y - v.x * u.y)) /
        det,
    ];
    const x = coefficient(a.x, b.x, c.x),
      y = coefficient(a.y, b.y, c.y);
    ctx.save();
    ctx.beginPath();
    // Fractional overlap prevents the source photograph showing through a diagonal antialias seam.
    const center = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 };
    const expand = (p) => ({
      x: p.x + (p.x - center.x) * 0.002,
      y: p.y + (p.y - center.y) * 0.002,
    });
    const aa = expand(a),
      bb = expand(b),
      cc = expand(c);
    ctx.moveTo(aa.x, aa.y);
    ctx.lineTo(bb.x, bb.y);
    ctx.lineTo(cc.x, cc.y);
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(x[0], y[0], x[1], y[1], x[2], y[2]);
    ctx.drawImage(film, 0, 0);
    ctx.restore();
  };
  const render = (time) => {
    const age = (time % 7200) / 7200;
    const index = Math.floor(time / 7200) % shots.length;
    f.fillStyle = "#0c191a";
    f.fillRect(0, 0, 640, 480);
    cover(shots[index], age, 1);
    if (age > 0.85)
      cover(shots[(index + 1) % shots.length], 0, (age - 0.85) / 0.15);
    // Independent drifting veils provide actual within-shot movement, not only a still crossfade.
    if (fog) {
      f.globalCompositeOperation = "screen";
      for (let layer = 0; layer < 2; layer++) {
        const shift =
          ((time * (0.009 + layer * 0.003) + layer * 180) % 850) - 450;
        f.globalAlpha = 0.14 + layer * 0.045;
        f.drawImage(fog, shift, 110 + layer * 90, 1100, 400);
      }
      f.globalAlpha = 1;
      f.globalCompositeOperation = "source-over";
    }
    f.fillStyle = "#173c3b55";
    f.fillRect(0, 0, 640, 480);
    const vignette = f.createRadialGradient(320, 220, 90, 320, 220, 400);
    vignette.addColorStop(0, "#0000");
    vignette.addColorStop(1, "#021113bd");
    f.fillStyle = vignette;
    f.fillRect(0, 0, 640, 480);
    f.fillStyle = "#08151460";
    for (let y = 0; y < 480; y += 3) f.fillRect(0, y, 640, 1);
    // A soft traveling tracking line, never a full-screen flash.
    const tracking = ((time * 0.025) % 580) - 100;
    f.fillStyle = "#bbddd517";
    f.fillRect(0, tracking, 640, 3);
    f.fillStyle = "#d4e4d4b8";
    f.font = "11px monospace";
    f.fillText(
      "ARCHIVE TRANSMISSION / " + String(index + 1).padStart(2, "0"),
      34,
      424,
    );
    f.font = "8px monospace";
    f.fillStyle = "#c2d5c28c";
    f.fillText("ORIGINAL CONTEXT ILLUSTRATION", 34, 441);
    ctx.clearRect(0, 0, 1672, 941);
    ctx.save();
    // Curved inside edge, inset from the existing glass bezel and reflections.
    ctx.beginPath();
    ctx.moveTo(871, 210);
    ctx.bezierCurveTo(1010, 182, 1274, 166, 1378, 171);
    ctx.bezierCurveTo(1420, 173, 1435, 208, 1438, 251);
    ctx.lineTo(1450, 609);
    ctx.bezierCurveTo(1450, 660, 1422, 682, 1376, 686);
    ctx.lineTo(878, 660);
    ctx.bezierCurveTo(836, 658, 823, 631, 825, 593);
    ctx.lineTo(841, 261);
    ctx.bezierCurveTo(843, 230, 851, 216, 871, 210);
    ctx.closePath();
    ctx.clip();
    const a = { x: 841, y: 210 },
      b = { x: 1438, y: 171 },
      c = { x: 1450, y: 686 },
      d = { x: 825, y: 660 };
    triangle(a, b, c, { x: 0, y: 0 }, { x: 640, y: 0 }, { x: 640, y: 480 });
    triangle(a, c, d, { x: 0, y: 0 }, { x: 640, y: 480 }, { x: 0, y: 480 });
    // Glass bloom and quiet reflections stay optically above the picture.
    ctx.globalCompositeOperation = "screen";
    const reflection = ctx.createLinearGradient(850, 200, 1430, 660);
    reflection.addColorStop(0, "#a3d8d117");
    reflection.addColorStop(0.4, "#fff0");
    reflection.addColorStop(1, "#96cec909");
    ctx.fillStyle = reflection;
    ctx.fillRect(800, 150, 680, 550);
    ctx.restore();
    canvas.dataset.shot = String(index + 1);
  };
  const tick = (now) => {
    raf = 0;
    if (still()) {
      previous = 0;
      return;
    }
    if (previous) elapsed += Math.min(now - previous, 100);
    previous = now;
    if (now - lastDraw > 50) {
      render(elapsed);
      lastDraw = now;
    }
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (still()) {
      cancelAnimationFrame(raf);
      raf = 0;
      previous = 0;
    } else if (!raf) raf = requestAnimationFrame(tick);
  };
  render(0);
  sync();
  new MutationObserver(sync).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
})();
