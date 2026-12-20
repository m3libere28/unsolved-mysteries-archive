import { CRTShader } from "./assets/vendor/crt/CRTShader.js";
export function createOriginalDemoSource() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 480;
  const x = c.getContext("2d");
  return {
    canvas: c,
    draw(t) {
      x.fillStyle = "#13202a";
      x.fillRect(0, 0, 640, 480);
      x.strokeStyle = "#6b948e";
      x.lineWidth = 2;
      for (let i = 0; i < 640; i += 40) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i, 480);
        x.stroke();
      }
      for (let j = 0; j < 480; j += 40) {
        x.beginPath();
        x.moveTo(0, j);
        x.lineTo(640, j);
        x.stroke();
      }
      x.fillStyle = "#e7d5ab";
      x.font = "25px Georgia";
      x.fillText("ARCHIVE TRANSMISSION", 125, 190);
      x.font = "16px sans-serif";
      x.fillText("Original calibration animation", 190, 230);
      x.fillStyle = "#c19a60";
      x.beginPath();
      x.arc(320 + Math.sin(t * 0.5) * 150, 310, 28, 0, Math.PI * 2);
      x.fill();
    },
  };
}
export function createCRT(
  source,
  { mount, curvature = 0.11, drawSource, poster, label = "CRT processed media" } = {},
) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 480;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  canvas.setAttribute("aria-label", label);
  const fallbackMedia = () => {
    drawSource?.(0);
    const node = poster && matchMedia("(prefers-reduced-motion: reduce)").matches && source instanceof HTMLVideoElement && source.currentTime < .05 ? poster : source;
    node.style.cssText = "display:block;width:100%;height:100%";
    node.setAttribute("aria-label", label);
    return node;
  };
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) {
    const node = fallbackMedia();
    mount?.append(node);
    return { canvas: node, supported: false, setPaused() {}, stop() {} };
  }
  const compile = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(
    p,
    compile(
      gl.VERTEX_SHADER,
      "attribute vec2 position;varying vec2 vUv;void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.,1.);}",
    ),
  );
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, CRTShader.fragmentShader));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const a = gl.getAttribLocation(p, "position");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const values = {
    ...Object.fromEntries(
      Object.entries(CRTShader.uniforms).map(([k, v]) => [k, v.value]),
    ),
    curvature,
    scanlineIntensity: 0.1,
    bloomIntensity: 0.08,
    rgbShift: 0.08,
    flickerStrength: 0,
    brightness: 1.04,
    saturation: 0.9,
  };
  for (const [k, v] of Object.entries(values))
    if (k !== "tDiffuse") gl.uniform1f(gl.getUniformLocation(p, k), v);
  gl.uniform1i(gl.getUniformLocation(p, "tDiffuse"), 0);
  let alive = true,
    last = -100,
    visible = true,
    paused = false,
    drawn = false,
    elapsed = 0;
  const fallback = () => {
    alive = false;
    const node = fallbackMedia();
    if (canvas.isConnected) canvas.replaceWith(node);
    else mount?.append(node);
  };
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      fallback();
    },
    { once: true },
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(
    ([e]) => (visible = e.isIntersecting),
  );
  observer.observe(canvas);
  const tick = (t) => {
    if (!alive) return;
    requestAnimationFrame(tick);
    if (
      (paused && drawn) ||
      document.hidden ||
      !visible ||
      t - last < 1000 / 30
    )
      return;
    if (reduced.matches && drawn) return;
    if (drawn) elapsed += Math.min(0.06, (t - last) / 1000);
    last = t;
    drawSource?.(reduced.matches || paused ? 0 : elapsed);
    if (source instanceof HTMLVideoElement && source.readyState < 2) return;
    try {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        reduced.matches && poster && source instanceof HTMLVideoElement && source.currentTime < .05 ? poster : source,
      );
    } catch {
      fallback();
      return;
    }
    gl.uniform1f(gl.getUniformLocation(p, "time"), 0);
    gl.viewport(0, 0, 640, 480);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    drawn = true;
  };
  mount?.append(canvas);
  requestAnimationFrame(tick);
  return {
    canvas,
    supported: true,
    setPaused(value) {
      paused = !!value;
    },
    stop() {
      alive = false;
      observer.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(b);
      gl.deleteProgram(p);
    },
  };
}
