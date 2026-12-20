/* Analog tearing displaces SourceGraphic itself; there is no duplicate-text overlay. */
(() => {
  "use strict";
  const hero = document.querySelector(".hero"),
    title = hero?.querySelector("h1");
  if (!title) return;
  title.setAttribute("aria-label", "Unsolved Mysteries");
  title.classList.add("transmission-title");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.style.pointerEvents = "none";
  svg.innerHTML =
    '<defs><filter id="archive-title-displace" x="-5%" y="-15%" width="110%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.001 0.085" numOctaves="1" seed="7" result="signal"/><feComponentTransfer in="signal" result="bands"><feFuncR type="discrete" tableValues="0 .18 .5 .82 1"/><feFuncG type="table" tableValues=".5 .5"/></feComponentTransfer><feDisplacementMap in="SourceGraphic" in2="bands" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
  document.body.append(svg);
  const noise = svg.querySelector("feTurbulence"),
    displace = svg.querySelector("feDisplacementMap");
  let timer,
    clearTimer,
    paused = true;
  function stop() {
    clearTimeout(timer);
    clearTimeout(clearTimer);
    title.style.filter = "none";
    title.dataset.interference = "still";
    displace.setAttribute("scale", "0");
  }
  function tear() {
    if (paused) return;
    noise.setAttribute("seed", String(1 + Math.floor(Math.random() * 90)));
    displace.setAttribute(
      "scale",
      String(
        matchMedia("(max-width:760px)").matches
          ? 7 + Math.random() * 3
          : 10 + Math.random() * 5,
      ),
    );
    title.style.filter = "url(#archive-title-displace)";
    title.dataset.interference = "displaced";
    clearTimer = setTimeout(
      () => {
        title.style.filter = "none";
        title.dataset.interference = "still";
      },
      560 + Math.random() * 180,
    );
    timer = setTimeout(tear, 4200 + Math.random() * 6500);
  }
  function state(value) {
    paused = !!value;
    stop();
    if (!paused) timer = setTimeout(tear, 850);
  }
  window.addEventListener("archive-atmosphere-state", (e) =>
    state(e.detail.paused),
  );
  state(
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
      hero.querySelector(".hero-atmosphere")?.classList.contains("is-paused"),
  );
})();
