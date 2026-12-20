/* Slow airborne dust, lit in the room and occluded by the solid television. */
export function createRoomAtmosphere(plate) {
  const canvas = document.createElement("canvas");
  canvas.className = "room-dust";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mask-size:100% 100%;mask-repeat:no-repeat";
  const context = canvas.getContext("2d");
  const shaft = document.createElement("canvas");
  const shaftContext = shaft.getContext("2d");
  plate.append(canvas);
  let particles = [],
    key = "",
    visible = true,
    last = 0,
    alive = true,
    elapsed = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  );
  observer.observe(plate);
  const random = (index) => {
    const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const update = ({ width, height, mask, phone }) => {
    canvas.style.maskImage = `url("${mask}")`;
    const next = width + "x" + height;
    if (next === key) return;
    key = next;
    canvas.width = Math.min(width, phone ? 540 : 1280);
    canvas.height = Math.round((height * canvas.width) / width);
    shaft.width = canvas.width;
    shaft.height = canvas.height;
    shaftContext.clearRect(0,0,shaft.width,shaft.height);
    if (!phone) {
      const w=shaft.width, h=shaft.height;
      shaftContext.filter = "blur(14px)";
      const beam = shaftContext.createLinearGradient(w*.115,0,w*.29,h*.76);
      beam.addColorStop(0,"rgba(157,186,211,.13)");
      beam.addColorStop(.42,"rgba(141,168,190,.055)");
      beam.addColorStop(1,"rgba(120,147,172,0)");
      shaftContext.fillStyle=beam;
      shaftContext.beginPath();shaftContext.moveTo(w*.102,-20);shaftContext.lineTo(w*.139,-20);shaftContext.lineTo(w*.39,h*.85);shaftContext.lineTo(w*.18,h*.85);shaftContext.closePath();shaftContext.fill();
      shaftContext.filter="none";
    }
    particles = Array.from({ length: phone ? 26 : 82 }, (_, i) => ({
      x: random(i + 1) * 0.52,
      y: random(i + 90),
      depth: 0.35 + random(i + 190) * 0.65,
      radius: 0.4 + random(i + 290) * 1.1,
      phase: random(i + 390) * Math.PI * 2,
    }));
  };
  const tick = (time) => {
    if (!alive) return;
    requestAnimationFrame(tick);
    if (time - last < 1000 / 25) return;
    const dt = Math.min(0.06, (time - last) / 1000);
    last = time;
    if (
      document.hidden ||
      !visible ||
      document.body.classList.contains("paused")
    )
      return;
    if (reduced.matches) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    elapsed += dt;
    const w = canvas.width,
      h = canvas.height;
    context.clearRect(0, 0, w, h);
    context.drawImage(shaft,0,0);
    for (const p of particles) {
      p.x +=
        dt * (0.0028 * p.depth + Math.sin(elapsed * 0.12 + p.phase) * 0.0011);
      p.y -= dt * 0.0045 * p.depth;
      if (p.y < -0.02) {
        p.y = 1.02;
        p.x = random(p.phase + elapsed) * 0.5;
      }
      if (p.x > 0.56) p.x = -0.02;
      const beamX = 0.12 + 0.14 * p.y;
      const beam =
        Math.exp(-Math.pow((p.x - beamX) / 0.14, 2)) *
        Math.sin(Math.PI * Math.max(0, Math.min(1, p.y)));
      const upper = Math.exp(-Math.pow((p.y - 0.12) / 0.12, 2)) * 0.45;
      const alpha = Math.min(0.55, (beam + upper) * (0.16 + 0.27 * p.depth));
      if (alpha < 0.025) continue;
      context.globalAlpha = alpha;
      context.fillStyle = p.depth > 0.72 ? "#dce3e3" : "#babfc5";
      context.shadowColor = "#d8e6ee";
      context.shadowBlur = p.depth > 0.8 ? 5 : 1;
      context.beginPath();
      context.ellipse(
        p.x * w,
        p.y * h,
        p.radius,
        p.radius * 0.7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  };
  requestAnimationFrame(tick);
  return {
    update,
    destroy() {
      alive = false;
      observer.disconnect();
      canvas.remove();
    },
  };
}
