/* One physical portrait dossier: transparent articulated cover over accessible DOM.
   Three.js 0.187.0 (MIT), pinned CDN. No independent scene/viewer UI. */
(() => {
  "use strict";
  let active = null,
    serial = 0,
    modulePromise,
    meshPromise,
    snapshotLibrary;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const callbacks = (data, name) => {
    try {
      data[name]?.();
    } catch (e) {
      console.warn("Folder callback:", e.message);
    }
  };
  function dispose() {
    serial++;
    if (!active) return;
    const a = active;
    active = null;
    cancelAnimationFrame(a.raf);
    a.observer?.disconnect();
    a.scene?.traverse((o) => {
      o.geometry?.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m) {
          m.map?.dispose();
          m.uniforms?.uPage?.value?.dispose();
          m.bumpMap?.dispose();
          m.dispose();
        }
      }
      o.shadow?.dispose?.();
    });
    a.renderer?.dispose();
    a.renderer?.forceContextLoss();
    if (a.element) {
      a.element.replaceChildren();
      a.element.style.opacity = "0";
      a.element.dataset.state = "dom";
    }
  }
  const load = () =>
    modulePromise ||
    (modulePromise =
      import("https://unpkg.com/three@0.187.0/build/three.module.js"));
  const image = (url) =>
    new Promise((resolve) => {
      if (!url) return resolve(null);
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = () => resolve(null);
      i.src = url;
    });
  const count = (data) =>
    Math.min(12, Math.max(1, Math.trunc(Number(data.pageCount) || 5)));
  function revealFallback(data, el) {
    if (el) {
      el.replaceChildren();
      el.style.opacity = "0";
      el.dataset.state = "dom";
    }
    callbacks(data, "onReady");
    callbacks(data, "onReveal");
    callbacks(data, "onComplete");
  }
  const loadSnapshots = () =>
    snapshotLibrary ||
    (snapshotLibrary = new Promise((resolve) => {
      if (window.html2canvas) return resolve(window.html2canvas);
      const script = document.createElement("script");
      script.src = "assets/3d/html2canvas-1.4.1.min.js";
      script.onload = () => resolve(window.html2canvas || null);
      script.onerror = () => resolve(null);
      document.head.append(script);
    }));
  async function snapshotPage(a, index, scrollOverride) {
    if (active !== a) return null;
    const paper =
      a.data.paperElement ||
      a.element.closest(".physical-reader")?.querySelector(".reader-content");
    const panels =
      a.data.pageElements || paper?.querySelectorAll("[role=tabpanel]");
    if (!paper || !panels?.[index]) return null;
    const r = paper.getBoundingClientRect(),
      scroll =
        scrollOverride ??
        (panels[index].querySelector(".page-inner")?.scrollTop || 0);
    const stockStyle = getComputedStyle(paper),
      stockBackground = stockStyle.backgroundImage,
      stockColor = stockStyle.backgroundColor,
      stockSize = stockStyle.backgroundSize;
    const key =
      index +
      ":" +
      Math.round(r.width) +
      ":" +
      Math.round(r.height) +
      ":" +
      scroll +
      ":" +
      panels[index].innerHTML;
    const cache = a.snapshots || (a.snapshots = new Map());
    if (cache.has(key)) return cache.get(key);
    const promise = (async () => {
      const h2c = await loadSnapshots();
      if (!h2c || active !== a) return null;
      const start = performance.now();
      try {
        const canvas = await h2c(paper, {
          scale: Math.min(devicePixelRatio, 1.25),
          useCORS: true,
          scrollX: 0, scrollY: 0,

          allowTaint: false,
          backgroundColor: null,
          imageTimeout: 1200,
          logging: false,
          width: Math.round(r.width),
          height: Math.round(r.height),
          ignoreElements: (n) =>
            n.id === "folder-stage" ||
            n.tagName === "CANVAS" ||
            n.tagName === "SCRIPT" ||
            n.classList?.contains("image-inspection") ||
            (!["HTML", "HEAD", "BODY", "STYLE", "LINK"].includes(n.tagName) &&
              n !== paper &&
              !paper.contains(n) &&
              !n.contains(paper)),
          onclone: (doc, cloned) => {
            const copy =
              cloned || doc.querySelector(".physical-reader .reader-content");
            if (!copy) return;
            const wrapper = doc.createElement("dialog");
            wrapper.setAttribute("open", "");
            wrapper.id = "detail";
            wrapper.style.cssText =
              "position:fixed;left:0;top:0;margin:0;padding:0;border:0;background:transparent;max-width:none;max-height:none;overflow:visible;width:" +
              r.width +
              "px;height:" +
              r.height +
              "px";
            const host = doc.createElement("article");
            host.className =
              "case-file physical-reader is-revealed snapshot-host";
            host.style.cssText =
              "position:relative;padding:0;border:0;background:transparent;box-shadow:none;width:100%;height:100%";
            host.append(copy);
            wrapper.append(host);
            doc.body.replaceChildren(wrapper);
            doc.defaultView.scrollTo(0, 0);
            const clean = doc.createElement("style");
            clean.textContent =
              ".snapshot-host::before,.snapshot-host::after{display:none!important}";
            doc.head.append(clean);
            copy.style.opacity = "1";
            copy.style.transition = "none";
            copy.style.width = r.width + "px";
            copy.style.minWidth = r.width + "px";
            copy.style.maxWidth = "none";
            copy.style.height = r.height + "px";
            copy.style.minHeight = r.height + "px";
            copy.style.boxSizing = "border-box";
            copy.style.flex = "none";
            copy.style.transform = "none";

            copy.style.backgroundColor = stockColor;
            copy.style.backgroundImage = stockBackground;
            copy.style.backgroundSize = stockSize;
            copy.style.backgroundBlendMode = "normal";
            copy.querySelectorAll("details").forEach((details) => {
              const summary = details.querySelector(":scope > summary");
              if (summary) {
                summary.style.display = "block";
                summary.style.listStyle = "none";
              }
              if (!details.open)
                [...details.childNodes].forEach((child) => {
                  if (child !== summary) child.remove();
                });
            });
            copy.querySelectorAll("figure").forEach((figure) => {
              figure.style.boxShadow = "none";
              figure.style.transform = "none";
            });
            // Interactive video links belong to the accessible DOM, not the
            // printed sheet bitmap (SVG/link capture can leave an empty badge).
            copy.querySelectorAll(".watch-here-tab").forEach((link) => {
              link.style.visibility = "hidden";
            });
            copy.querySelectorAll("input[type=range]").forEach((input) => {
              const track = doc.createElement("span");
              const value =
                (Number(input.value) - Number(input.min || 0)) /
                (Number(input.max || 1) - Number(input.min || 0));
              track.style.cssText =
                "display:inline-block;width:108px;height:20px;position:relative;vertical-align:middle;background:linear-gradient(transparent 8px,#c6baa2 8px,#c6baa2 12px,transparent 12px)";
              const knob = doc.createElement("span");
              knob.style.cssText =
                "position:absolute;width:14px;height:14px;top:3px;left:" +
                Math.max(0, Math.min(94, value * 94)) +
                "px;border-radius:50%;background:#a48551";
              track.append(knob);
              input.replaceWith(track);
            });
            copy.querySelectorAll("[role=tabpanel]").forEach((p, i) => {
              p.hidden = i !== index;
              p.style.display = i === index ? "block" : "none";
              p.classList.remove("page-waiting");
              const inner = p.querySelector(".page-inner");
              if (inner) inner.scrollTop = i === index ? scroll : 0;
            });
            copy
              .querySelectorAll("[role=tab]")
              .forEach((tab, i) =>
                tab.setAttribute("aria-selected", String(i === index)),
              );
            const counter = copy.querySelector("#chapter-count");
            if (counter)
              counter.textContent =
                "Page " + (index + 1) + " of " + count(a.data);
            const previous = copy.querySelector("#chapter-previous");
            if (previous) previous.disabled = index === 0;
            const next = copy.querySelector("#chapter-next");
            if (next) {
              next.disabled = index === count(a.data) - 1;
              next.textContent =
                index < count(a.data) - 1
                  ? "Next: " + (a.data.pageLabels?.[index + 1] || "page") + " →"
                  : "End of file";
            }
          },
        });
        canvas.getContext("2d").getImageData(0, 0, 1, 1);
        if (active !== a) return null;
        a.element.dataset.snapshotMs = String(
          Math.round(performance.now() - start),
        );
        const turn = a.data.turnElement?.getBoundingClientRect();
        if (turn && turn.width > 0 && turn.height > 0) {
          const ratio = canvas.width / r.width,
            cropped = document.createElement("canvas");
          cropped.width = Math.round(turn.width * ratio);
          cropped.height = Math.round(turn.height * ratio);
          cropped
            .getContext("2d")
            .drawImage(
              canvas,
              (turn.left - r.left) * ratio,
              (turn.top - r.top) * ratio,
              turn.width * ratio,
              turn.height * ratio,
              0,
              0,
              cropped.width,
              cropped.height,
            );
          return cropped;
        }
        return canvas;
      } catch (error) {
        if (active === a)
          a.element.dataset.snapshotFailure = error.message.slice(0, 90);
        return null;
      }
    })();
    cache.set(key, promise);
    while (cache.size > 3) cache.delete(cache.keys().next().value);
    return promise;
  }
  function pageMap(a, canvas, index) {
    const map = canvas
      ? new a.T.CanvasTexture(canvas)
      : texture(
          a.T,
          a.grain,
          a.picture,
          a.data,
          false,
          a.data.pageData?.[index],
        );
    map.colorSpace = canvas ? a.T.NoColorSpace : a.T.SRGBColorSpace;
    return map;
  }
  // DOM bitmaps are already display-encoded: preserve the printed page's exact color.
  function bitmapMaterial(a, map, side) {
    return new a.T.ShaderMaterial({
      side,
      toneMapped: false,
      uniforms: {
        uPage: { value: map },
        uUv: {
          value: new a.T.Vector4(
            map.repeat.x,
            map.repeat.y,
            map.offset.x,
            map.offset.y,
          ),
        },
      },
      vertexShader:
        "varying vec2 vPage; void main(){vPage=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:
        "uniform sampler2D uPage; uniform vec4 uUv; varying vec2 vPage; void main(){gl_FragColor=texture2D(uPage,vPage*uUv.xy+uUv.zw);}",
    });
  }
  const wearVariant = (id) => {
    let h = 2166136261;
    for (const c of String(id || ""))
      h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const wear = (h >>> 0) % 6;
    return { wear, x: [1, 3, 4].includes(wear), y: [2, 3, 5].includes(wear) };
  };
  const masterMesh = () =>
    meshPromise ||
    (meshPromise = (async () => {
      const r = await fetch("assets/3d/folder-cover-runtime.json");
      if (!r.ok) throw Error("Master geometry unavailable");
      const meta = await r.json();
      let response = await fetch("assets/3d/" + meta.binary);
      if (!response.ok) throw Error("Master buffer unavailable");
      let bytes = await response.arrayBuffer();
      const magic = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
      if (magic[0] === 31 && magic[1] === 139) {
        if (typeof DecompressionStream === "function") {
          bytes = await new Response(
            new Blob([bytes])
              .stream()
              .pipeThrough(new DecompressionStream("gzip")),
          ).arrayBuffer();
        } else {
          response = await fetch("assets/3d/" + meta.fallbackBinary);
          if (!response.ok) throw Error("Master fallback unavailable");
          bytes = await response.arrayBuffer();
        }
      }
      return { meta, bytes };
    })().catch(() => null));
  function geometryFromMaster(T, master, height, variant) {
    const { meta, bytes } = master,
      n = meta.vertexCount;
    const quant = new Int16Array(bytes, 0, n * 3),
      pos = new Float32Array(n * 3),
      normalQ = new Int16Array(bytes, meta.normalOffset, n * 3),
      normals = new Float32Array(n * 3),
      uvQ = new Uint16Array(bytes, meta.uvOffset, n * 2),
      uvs = new Float32Array(n * 2);
    for (let i = 0; i < n * 3; i++) {
      pos[i] = (quant[i] / 32767) * meta.positionScale[i % 3];
      normals[i] = normalQ[i] / 32767;
    }
    for (let i = 0; i < n * 2; i++) uvs[i] = uvQ[i] / 65535;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.BufferAttribute(normals, 3));
    g.setAttribute("uv", new T.BufferAttribute(uvs, 2));
    const Index = meta.indexType === "H" ? Uint16Array : Uint32Array;
    g.setIndex(
      new T.BufferAttribute(
        new Index(bytes, meta.indexOffset, meta.indexCount).slice(),
        1,
      ),
    );
    for (const part of meta.groups)
      g.addGroup(part.start, part.count, Math.min(1, part.materialIndex));
    g.scale(
      variant.x ? -1 : 1,
      ((variant.y ? -1 : 1) * height) / meta.height,
      1,
    );
    const uvAttribute = g.attributes.uv;
    for (let i = 0; i < uvAttribute.count; i++)
      uvAttribute.setXY(
        i,
        variant.x ? 1 - uvAttribute.getX(i) : uvAttribute.getX(i),
        variant.y ? 1 - uvAttribute.getY(i) : uvAttribute.getY(i),
      );
    if (variant.x !== variant.y) {
      const ind = g.index.array;
      for (let i = 0; i < ind.length; i += 3) {
        const v = ind[i + 1];
        ind[i + 1] = ind[i + 2];
        ind[i + 2] = v;
      }
    }
    g.translate(0, 0, -0.025);
    g.computeBoundingSphere();
    return g;
  }
  function texture(T, grain, picture, data, cover, pageInfo) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1368;
    const x = c.getContext("2d");
    x.scale(1024 / 768, 1368 / 1024);
    x.fillStyle = cover ? "#c9ac79" : "#eee7d6";
    x.fillRect(0, 0, 768, 1024);
    if (grain) {
      x.globalAlpha = cover ? 1 : 0.08;
      x.filter = cover ? "none" : "saturate(.1) brightness(1.45)";
      x.save();
      if (cover) {
        const variant = wearVariant(data.id);
        x.translate(variant.x ? 768 : 0, variant.y ? 1024 : 0);
        x.scale(variant.x ? -1 : 1, variant.y ? -1 : 1);
      }
      x.drawImage(grain, 0, 0, 768, 1024);
      x.restore();
      x.globalAlpha = 1;
      x.filter = "none";
    }
    if (cover) {
      const hash = [...String(data.id || "file")].reduce(
        (v, ch) => (v * 31 + ch.charCodeAt(0)) >>> 0,
        7,
      );
      x.fillStyle = "#4b3b26";
      x.font = "16px monospace";
      x.fillText("UNSOLVED MYSTERIES / CASE ARCHIVE", 48, 72);
      x.font = "20px monospace";
      x.fillText(String(data.category || "CASE FILE").toUpperCase(), 48, 121);
      x.font = "44px Courier New, monospace";
      const lines = [];
      let titleLine = "";
      for (const word of String(data.title || "Case file").split(" ")) {
        if (x.measureText(titleLine + word).width > 620 && titleLine) {
          lines.push(titleLine.trim());
          titleLine = "";
        }
        titleLine += word + " ";
      }
      lines.push(titleLine.trim());
      const labelH = lines.length * 54 + 32;
      x.save();
      x.shadowColor = "#59452d24";
      x.shadowBlur = 5;
      x.shadowOffsetY = 3;
      x.fillStyle = "#efe9d9";
      x.fillRect(44, 166, 680, labelH);
      x.restore();
      x.strokeStyle = "#a28b6438";
      x.lineWidth = 1;
      x.strokeRect(44, 166, 680, labelH);
      x.fillStyle = "#332b21";
      x.font = "44px Courier New, monospace";
      lines.forEach((line, i) => x.fillText(line, 64, 222 + i * 54));
      const py = 166 + labelH + 52,
        pw = 370,
        ph = Math.min(300, 820 - py);
      if (picture && ph > 80) {
        x.save();
        x.translate(59 + pw / 2, py + ph / 2);
        x.rotate(((hash % 5) - 2) * 0.003);
        x.shadowColor = "#3c2d2248";
        x.shadowBlur = 9;
        x.shadowOffsetX = 2;
        x.shadowOffsetY = 4;
        x.fillStyle = "#f0eadc";
        x.fillRect(-pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 43);
        x.shadowColor = "transparent";
        const scale = Math.min(pw / picture.width, ph / picture.height);
        x.drawImage(
          picture,
          (-picture.width * scale) / 2,
          (-picture.height * scale) / 2,
          picture.width * scale,
          picture.height * scale,
        );
        if (data.pictureCaption) {
          x.fillStyle = "#62533f";
          x.font = "10px monospace";
          x.fillText(
            String(data.pictureCaption).slice(0, 58),
            -pw / 2,
            -ph / 2 + ph + 20,
          );
        }
        x.restore();
      }
      const status = String(
        data.currentStatus || data.status || "Current status not reviewed",
      );
      const tone =
        data.statusTone ||
        (/^(Solved|Person located|Person found)$/i.test(status)
          ? "solved"
          : /^(Open investigation|Missing)$/i.test(status)
            ? "open"
            : "unreviewed");
      const ink =
        tone === "solved" ? "#4d6350" : tone === "open" ? "#864b3e" : "#6b604b";
      x.save();
      x.translate(596, py + 60);
      x.rotate(((hash % 7) - 3) * 0.008);
      x.font = "17px Courier New, monospace";
      let current = "",
        statusLines = [];
      for (const word of status.split(" ")) {
        if (x.measureText(current + word).width > 202 && current) {
          statusLines.push(current.trim());
          current = "";
        }
        current += word + " ";
      }
      statusLines.push(current.trim());
      const sh = statusLines.length * 24 + 24;
      x.strokeStyle = ink;
      x.lineWidth = 2;
      x.globalAlpha = 0.87;
      x.strokeRect(-115, -25, 230, sh);
      x.fillStyle = ink;
      statusLines.forEach((line, i) =>
        x.fillText(line.toUpperCase(), -102, i * 24),
      );
      x.restore();
      x.fillStyle = "#675a44";
      x.font = "10px monospace";
      x.fillText("EDITORIAL NOTE", 490, py + 173);
      x.save();
      x.translate(487, py + 204);
      x.rotate(-0.03);
      x.font = "28px Caveat, cursive";
      const notes = [
        "Read the source record",
        "Compare the accounts",
        "Check the dates",
        "Keep the context",
      ];
      x.fillText(
        String(data.editorialNote || notes[hash % notes.length]).slice(0, 28),
        0,
        0,
      );
      x.restore();
      x.strokeStyle = "#795b3033";
      x.beginPath();
      x.moveTo(48, 865);
      x.lineTo(720, 865);
      x.stroke();
      x.fillStyle = "#57452f";
      x.font = "18px monospace";
      x.fillText(
        "FILE / " + String(data.id || "ARCHIVE").slice(0, 46),
        48,
        915,
      );
      if (hash % 3 === 0) {
        x.save();
        x.translate(637, 936);
        x.scale(1, 0.7);
        x.beginPath();
        x.arc(0, 0, 43, 0, Math.PI * 2);
        x.strokeStyle = "#76502916";
        x.lineWidth = 5;
        x.stroke();
        x.restore();
      }
    }
    if (!cover && pageInfo) {
      x.fillStyle = "#62533f";
      x.font = "18px monospace";
      x.fillText(String(pageInfo.label || "Case file").toUpperCase(), 48, 66);
      x.fillStyle = "#302a22";
      const wrap = (value, y, font, lineHeight, maxY) => {
        x.font = font;
        let line = "";
        for (const word of String(value || "")
          .replace(/\s+/g, " ")
          .split(" ")) {
          if (x.measureText(line + word).width > 672 && line) {
            if (y > maxY) return y;
            x.fillText(line, 48, y);
            line = "";
            y += lineHeight;
          }
          line += word + " ";
        }
        if (line && y <= maxY) x.fillText(line, 48, y);
        return y + lineHeight;
      };
      let yy = wrap(pageInfo.title || data.title, 133, "42px Georgia", 49, 270);
      if (pageInfo.pictureUrl && picture) {
        const ph = 230,
          pw = 650,
          scale = Math.min(pw / picture.width, ph / picture.height);
        x.fillStyle = "#f9f4e8";
        x.fillRect(48, yy, 672, ph + 28);
        x.drawImage(
          picture,
          59 + (pw - picture.width * scale) / 2,
          yy + 8 + (ph - picture.height * scale) / 2,
          picture.width * scale,
          picture.height * scale,
        );
        yy += ph + 45;
        if (pageInfo.pictureCaption)
          yy = wrap(pageInfo.pictureCaption, yy, "13px Arial", 19, 600);
      }
      wrap(pageInfo.text, yy + 12, "24px Georgia", 35, 980);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  async function open(data) {
    dispose();
    const token = serial,
      el = data.element || document.querySelector("#folder-stage");
    if (!el) return;
    el.replaceChildren();
    el.classList.add("folder3d-stage");
    el.setAttribute("aria-hidden", "true");
    el.style.transition = "none";
    el.style.opacity = "0";
    if (reduced()) {
      revealFallback(data, el);
      return;
    }
    try {
      const resources = Promise.all([
        load(),
        image("assets/3d/folder-stock-albedo.webp").then(
          (i) => i || image("assets/manila-paper-texture.webp"),
        ),
        image(data.pictureUrl),
        masterMesh(),
        image("assets/3d/folder-stock-height.webp"),
      ]);
      const [T, grain, picture, master, fiberImage] = await Promise.race([
        resources,
        new Promise((_, reject) =>
          setTimeout(() => reject(Error("3D resources unavailable")), 10000),
        ),
      ]);
      if (token !== serial) return;
      const renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setClearColor(0, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      const scene = new T.Scene();
      scene.add(new T.HemisphereLight(0xfff4dd, 0x9c8b70, 2.7));
      const key = new T.DirectionalLight(0xffedd0, 2);
      key.position.set(-3.5, 4, 12);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, {
        left: -4.8,
        right: 4.8,
        top: 8,
        bottom: -8,
        near: 0.5,
        far: 24,
      });
      key.shadow.radius = 5;
      key.shadow.bias = -0.0002;
      key.shadow.normalBias = 0.018;
      scene.add(key);
      const fill = new T.DirectionalLight(0xa6c0d7, 0.7);
      fill.position.set(4, -5, 9);
      scene.add(fill);
      const camera = new T.PerspectiveCamera(24, 1, 0.1, 80);
      camera.position.set(0, 0, 20);
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
      const a = {
        element: el,
        renderer,
        scene,
        camera,
        token,
        raf: 0,
        busy: true,
        page: Math.min(
          count(data) - 1,
          Math.max(0, Math.trunc(Number(data.initialPage) || 0)),
        ),
        data,
        grain,
        picture,
        T,
      };
      active = a;
      el.append(renderer.domElement);
      renderer.domElement.setAttribute("aria-hidden", "true");
      const w = 6.2,
        h =
          (6.2 * (el.clientHeight || 850)) / Math.max(1, el.clientWidth || 760);
      const paperTexture = texture(T, grain, null, data, false);
      const coverTexture = texture(T, grain, picture, data, true);
      const stockMap = grain ? new T.Texture(grain) : null;
      if (stockMap) {
        stockMap.colorSpace = T.SRGBColorSpace;
        stockMap.needsUpdate = true;
      }
      const fiberBump = fiberImage ? new T.Texture(fiberImage) : null;
      if (fiberBump) fiberBump.needsUpdate = true;
      const variant = wearVariant(data.id);
      for (const map of [stockMap, fiberBump])
        if (map) {
          map.repeat.set(variant.x ? -1 : 1, variant.y ? -1 : 1);
          map.offset.set(variant.x ? 1 : 0, variant.y ? 1 : 0);
        }
      const board = new T.MeshStandardMaterial({
        color: 0xffffff,
        map: stockMap,
        bumpMap: fiberBump,
        bumpScale: 0.012,
        roughness: 0.94,
      });
      const group = new T.Group();
      scene.add(group);
      const contactMaterial = new T.ShadowMaterial({
        opacity: 0.16,
        color: 0x484031,
        depthWrite: false,
      });
      const contactShadow = new T.Mesh(
        new T.PlaneGeometry(w - 0.09, h - 0.1),
        contactMaterial,
      );
      contactShadow.position.z = 0.006;
      contactShadow.receiveShadow = true;
      contactShadow.renderOrder = -1;
      group.add(contactShadow);
      a.contactShadow = contactShadow;
      a.contactMaterial = contactMaterial;
      const back = new T.Mesh(new T.BoxGeometry(w, h, 0.09), board);
      back.position.z = -0.13;
      group.add(back);
      const paperMaterial = new T.MeshStandardMaterial({
        map: paperTexture,
        color: 0xffffff,
        roughness: 0.98,
        side: T.FrontSide,
        shadowSide: T.DoubleSide,
      });
      for (let i = 0; i < count(data); i++) {
        const p = new T.Mesh(
          new T.BoxGeometry(w - 0.12, h - 0.18, 0.01),
          new T.MeshStandardMaterial({ color: 0xe9dfca, roughness: 1 }),
        );
        p.position.set(i * 0.006, -i * 0.004, -0.07 + i * 0.012);
        group.add(p);
      }
      const hinge = new T.Group();
      hinge.position.set(0, h / 2, 0.055);
      group.add(hinge);
      const coverSurface = new T.MeshStandardMaterial({
        map: coverTexture,
        bumpMap: fiberBump,
        bumpScale: 0.012,
        roughness: 0.94,
        side: T.DoubleSide,
        shadowSide: T.DoubleSide,
      });
      const coverGeometry = master
        ? geometryFromMaster(T, master, h, variant)
        : new T.BoxGeometry(w, h, 0.075);
      const cover = new T.Mesh(
        coverGeometry,
        master ? [coverSurface, board] : board,
      );
      cover.position.set(0, -h / 2, 0);
      cover.castShadow = true;
      hinge.add(cover);
      if (!master) {
        const face = new T.Mesh(
          new T.PlaneGeometry(w - 0.015, h - 0.015),
          coverSurface,
        );
        face.position.set(0, -h / 2, 0.039);
        hinge.add(face);
      }
      el.dataset.geometry = master ? "blender-master" : "fallback";
      el.dataset.wear = String(variant.wear);
      const tab = new T.Mesh(new T.BoxGeometry(1.65, 0.24, 0.065), board);
      tab.position.set(-1.75, h / 2 + 0.1, -0.12);
      group.add(tab);
      const paperElement =
        data.paperElement ||
        el.closest(".physical-reader")?.querySelector(".reader-content");
      const paperRect = (
          data.turnElement || paperElement
        )?.getBoundingClientRect(),
        stageRect = el.getBoundingClientRect();
      const pageWidth = paperRect
          ? (w * paperRect.width) / stageRect.width
          : w - 0.13,
        pageHeight = paperRect
          ? (h * paperRect.height) / stageRect.height
          : h - 0.17;
      const paperX = paperRect
          ? ((paperRect.left +
              paperRect.width / 2 -
              stageRect.left -
              stageRect.width / 2) *
              w) /
            stageRect.width
          : 0,
        paperY = paperRect
          ? (-(
              paperRect.top +
              paperRect.height / 2 -
              stageRect.top -
              stageRect.height / 2
            ) *
              h) /
            stageRect.height
          : 0;
      const pageGeometry = new T.PlaneGeometry(pageWidth, pageHeight, 16, 56);
      const page = new T.Mesh(pageGeometry, paperMaterial);
      page.position.set(paperX, paperY, 0.01);
      page.castShadow = true;
      page.visible = false;
      group.add(page);
      const backPage = new T.Mesh(
        pageGeometry,
        new T.MeshStandardMaterial({
          map: paperTexture.clone(),
          color: 0xfffaf0,
          emissive: 0xc4bda9,
          emissiveIntensity: 0.12,
          roughness: 0.99,
          side: T.BackSide,
        }),
      );
      backPage.position.copy(page.position);
      backPage.visible = false;
      group.add(backPage);
      a.backMesh = backPage;
      const original = pageGeometry.attributes.position.array.slice();
      a.hinge = hinge;
      a.pageMesh = page;
      a.height = h;
      let painted = false;
      const render = () => {
        if (active !== a) return;
        renderer.render(scene, camera);
        if (!painted) {
          painted = true;
          callbacks(data, "onPaint");
        }
      };
      a.render = render;
      const size = () => {
        if (active !== a) return;
        renderer.setSize(
          Math.max(1, el.clientWidth),
          Math.max(1, el.clientHeight),
        );
        // Match the former flat-sheet footprint exactly at z=0. Raised curls
        // now acquire real depth perspective instead of only vertical squash.
        const nearScale = camera.near / camera.position.z;
        camera.projectionMatrix.makePerspective(
          (-w / 2 - 0.045) * nearScale,
          (w / 2 + 0.045) * nearScale,
          (h / 2 + 0.045) * nearScale,
          (-h / 2 - 0.045) * nearScale,
          camera.near, camera.far,
        );
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        render();
      };
      callbacks(data, "onReady");
      a.observer = new ResizeObserver(size);
      a.observer.observe(el);
      size();
      a.curl = (amount) => {
        // The receiving plane gets the actual deformed mesh's projected shadow.
        // Lifted paper scatters a lighter penumbra; contact is denser at rest.
        contactMaterial.opacity = 0.24 - Math.min(1, amount / 0.62) * 0.13;
        const pos = pageGeometry.attributes.position,
          ph = pageHeight;
        for (let i = 0; i < pos.count; i++) {
          const px = original[i * 3],
            v = (ph / 2 - original[i * 3 + 1]) / ph;
          let yy = ph / 2,
            zz = 0.025;
          const ds = (ph * v) / 36;
          for (let k = 0; k < 36; k++) {
            const u = (v * (k + 0.5)) / 36,
              angle =
                amount * Math.PI * u * u * (1 + 0.035 * Math.sin(px * 0.55));
            yy -= Math.cos(angle) * ds;
            zz += Math.sin(angle) * ds;
          }
          pos.setXYZ(i, px, yy, zz);
        }
        pos.needsUpdate = true;
        pageGeometry.computeVertexNormals();
      };
      a.curl(0);
      el.style.opacity = "1";
      el.dataset.state = "opening";
      let revealed = false;
      const start = performance.now();
      const tick = (now) => {
        if (active !== a) return;
        const p = Math.min(1, (now - start) / 1050),
          e = p * p * (3 - 2 * p);
        hinge.rotation.x = -Math.PI * 0.98 * e;
        render();
        if (p >= 0.18 && !revealed) {
          revealed = true;
          group.children.forEach((o) => {
            if (o !== hinge && o !== page && o !== contactShadow)
              o.visible = false;
          });
          callbacks(data, "onReveal");
        }
        if (p < 1) a.raf = requestAnimationFrame(tick);
        else {
          a.busy = false;
          el.style.transition = "opacity 140ms ease";
          el.style.opacity = "0";
          el.dataset.state = "dom";
          callbacks(data, "onComplete");
          snapshotPage(a, a.page).then(() => {
            if (active === a) {
              const next = a.page < count(a.data) - 1 ? a.page + 1 : a.page - 1;
              if (next >= 0)
                (window.requestIdleCallback || ((fn) => setTimeout(fn, 100)))(
                  () => {
                    if (active === a) snapshotPage(a, next, 0);
                  },
                );
            }
          });
          flush(a);
        }
      };
      a.raf = requestAnimationFrame(tick);
    } catch (e) {
      if (token !== serial) return;
      active?.renderer?.dispose();
      active?.renderer?.forceContextLoss();
      active = null;
      revealFallback(data, el);
      console.warn("Folder opens with accessible DOM:", e.message);
    }
  }
  function flush(a) {
    if (a.pending) {
      const n = a.pending;
      a.pending = null;
      queueMicrotask(() => {
        if (active === a) flip(n.direction, n.targetIndex);
      });
    }
  }
  async function flip(direction = 1, targetIndex) {
    const a = active;
    if (!a) return;
    if (a.busy) {
      a.pending = { direction, targetIndex };
      return;
    }
    const total = count(a.data),
      previous = a.page,
      next = Number.isFinite(targetIndex)
        ? ((Math.trunc(targetIndex) % total) + total) % total
        : (a.page + (direction < 0 ? total - 1 : 1)) % total;
    a.page = next;
    a.element.dataset.chapter = String(next);
    if (reduced()) {
      a.element.style.opacity = "0";
      callbacks(a.data, "onFlipReveal");
      callbacks(a.data, "onFlipComplete");
      return;
    }
    a.busy = true;
    const begin = performance.now();
    const preparing = Promise.all([
      snapshotPage(a, previous),
      snapshotPage(a, next, 0),
    ]);
    const pair = await Promise.race([
      preparing,
      new Promise((resolve) => setTimeout(() => resolve([null, null]), 200)),
    ]);
    if (active !== a) return;
    const [outgoing, incoming] = pair;
    a.element.dataset.snapshotWaitMs = String(
      Math.round(performance.now() - begin),
    );
    // Never print invented fallback content on a case sheet. If either genuine
    // bitmap misses the budget, reveal the accessible DOM chapter immediately.
    if (!outgoing || !incoming) {
      a.element.dataset.pageTexture = "dom-only";
      a.element.dataset.state = "dom";
      a.element.style.opacity = "0";
      a.busy = false;
      callbacks(a.data, "onFlipReveal");
      callbacks(a.data, "onFlipComplete");
      flush(a);
      return;
    }
    a.element.dataset.pageTexture = "dom-snapshot";
    const setFront = (canvas, index) => {
      const oldMaterial = a.pageMesh.material;
      const map = pageMap(a, canvas, index);
      a.pageMesh.material = canvas
        ? bitmapMaterial(a, map, a.T.FrontSide)
        : new a.T.MeshStandardMaterial({
            map,
            roughness: 0.98,
            side: a.T.FrontSide,
            shadowSide: a.T.DoubleSide,
          });
      (oldMaterial.map || oldMaterial.uniforms?.uPage?.value)?.dispose();
      oldMaterial.dispose();
    };
    setFront(outgoing, previous);
    const oldBackMaterial = a.backMesh.material,
      nextBack = pageMap(a, incoming, next);
    nextBack.repeat.set(1, -1);
    nextBack.offset.set(0, 1);
    a.backMesh.material = incoming
      ? bitmapMaterial(a, nextBack, a.T.BackSide)
      : new a.T.MeshStandardMaterial({
          map: nextBack,
          color: 0xfffaf0,
          emissive: 0xc4bda9,
          emissiveIntensity: 0.08,
          roughness: 0.99,
          side: a.T.BackSide,
        });
    (oldBackMaterial.map || oldBackMaterial.uniforms?.uPage?.value)?.dispose();
    oldBackMaterial.dispose();
    a.hinge.visible = false;
    a.contactShadow.visible = true;
    a.pageMesh.visible = true;
    a.backMesh.visible = true;
    a.element.style.transition = "none";
    a.element.style.opacity = "1";
    a.element.dataset.state = "flipping";
    const start = performance.now();
    let revealed = false;
    const tick = (now) => {
      if (active !== a) return;
      const p = Math.min(1, (now - start) / 650);
      a.curl(Math.sin(p * Math.PI) * 0.62);
      if (p >= 0.5 && !revealed) {
        revealed = true;
        setFront(incoming, next);
        callbacks(a.data, "onFlipReveal");
      }
      a.render();
      if (p < 1) a.raf = requestAnimationFrame(tick);
      else {
        a.pageMesh.visible = false;
        a.backMesh.visible = false;
        a.element.style.transition = "opacity 140ms ease";
        a.element.style.opacity = "0";
        a.element.dataset.state = "dom";
        a.busy = false;
        callbacks(a.data, "onFlipComplete");
        flush(a);
      }
    };
    a.raf = requestAnimationFrame(tick);
  }
  window.archiveFolder3D = {
    diagnostic:()=>active?{state:{...active.element.dataset},front:active.pageMesh?.material.uniforms?.uPage?.value?.image,back:active.backMesh?.material.uniforms?.uPage?.value?.image,material:active.pageMesh?.material.type}:null,
    open,
    flip,
    dispose,
    preparePage: (index, reset = false) =>
      active
        ? snapshotPage(active, index, reset ? 0 : undefined)
        : Promise.resolve(null),
  };
})();
