/* Leaflet 1.9.4 + markercluster 1.5.3. OSM standard tiles: no prefetch,
   normal browser cache/Referer, visible attribution. See OSM tile usage policy. */
(() => {
  "use strict";
  let map,
    group,
    locations = [],
    results = window.archiveCases || [],
    ready = false,
    failed = false,
    received = false;
  const markers = new Map();
  let selectedId, selectionTrigger, selection, activate;
  const el = (id) => document.getElementById(id);
  const text = (tag, value, cls) => {
    const n = document.createElement(tag);
    n.textContent = value || "";
    if (cls) n.className = cls;
    return n;
  };
  const css = (url) =>
    new Promise((resolve, reject) => {
      const n = document.createElement("link");
      n.rel = "stylesheet";
      n.href = url;
      n.onload = resolve;
      n.onerror = reject;
      document.head.append(n);
    });
  const script = (url) =>
    new Promise((resolve, reject) => {
      const n = document.createElement("script");
      n.src = url;
      n.onload = resolve;
      n.onerror = reject;
      document.head.append(n);
    });
  const matched = () => {
    const index = new Map(results.map((c) => [String(c.id), c]));
    return locations
      .filter(
        (l) =>
          index.has(String(l.id)) &&
          Number.isFinite(l.lat) &&
          Number.isFinite(l.lng) &&
          Math.abs(l.lat) <= 90 &&
          Math.abs(l.lng) <= 180,
      )
      .map((l) => ({ loc: l, c: index.get(String(l.id)) }));
  };
  const open = (c) => {
    if (typeof window.archiveOpenCase === "function")
      window.archiveOpenCase(c.id);
  };
  const safeUrl = (value) => {
    try {
      const u = new URL(value, location.href);
      return ["http:", "https:"].includes(u.protocol) ? u.href : null;
    } catch {
      return null;
    }
  };
  function sourceLink(label, url) {
    const href = safeUrl(url);
    if (!href) return null;
    const a = text("a", label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  function preview(c, l) {
    const n = text("div", "", "geo-preview");
    n.append(text("span", c.category, "geo-category"), text("h3", c.title));
    n.append(
      text("p", l.place),
      text(
        "p",
        "Current finding: " +
          (c.currentStatus || c.review?.status || "Not independently reviewed"),
        "geo-finding",
      ),
    );
    const openFile = text("button", "Open case file ↗");
    openFile.type = "button";
    openFile.onclick = () => open(c);
    n.append(openFile);
    if (typeof window.archiveCaseImage === "function") {
      const picture = window.archiveCaseImage(c);
      if (picture && safeUrl(picture.url)) {
        const figure = text("figure", "", "geo-photo");
        const img = document.createElement("img");
        img.src = safeUrl(picture.url);
        img.alt = picture.alt || "";
        img.loading = "lazy";
        img.addEventListener("error", () => figure.remove(), { once: true });
        figure.append(img);
        if (picture.caption) {
          const caption = text("figcaption", "");
          const credit = text("details", "");
          credit.append(
            text("summary", (picture.kind || "Image") + " · credit & license"),
            document.createTextNode(picture.caption),
          );
          caption.append(credit);
          const creditLink = sourceLink("Image source", picture.sourceUrl),
            licenseLink = sourceLink("License", picture.licenseUrl);
          if (creditLink)
            credit.append(document.createTextNode(" · "), creditLink);
          if (licenseLink)
            credit.append(document.createTextNode(" · "), licenseLink);
          figure.append(caption);
        }
        n.append(figure);
      }
    }
    n.append(
      text("p", l.accuracy || "Approximate location", "geo-accuracy"),
      text(
        "p",
        "Historical show label: " + (c.status || "Not specified"),
        "geo-accuracy",
      ),
    );
    if (c.review)
      n.append(
        text(
          "p",
          `${c.review.statusAsOf ? "Finding as of " + c.review.statusAsOf : "Finding date not established"} / sources checked ${c.review.checked}`,
          "geo-accuracy",
        ),
      );
    const links = text("div", "", "geo-sources");
    const a = sourceLink("Location reference", l.sourceUrl),
      b = sourceLink("Coordinate reference", l.coordinateSource);
    if (a) links.append(a);
    if (b) links.append(b);
    n.append(links);
    return n;
  }
  function fit() {
    if (!map || !group) return;
    const bounds = group.getBounds();
    if (bounds.isValid())
      map.fitBounds(bounds, {
        padding: [45, 45],
        maxZoom: 9,
        animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
  }
  function closeSelection(returnFocus = true) {
    if (selection) selection.hidden = true;
    selectedId = null;
    if (returnFocus !== false)
      (selectionTrigger?.isConnected
        ? selectionTrigger
        : el("map-fit")
      )?.focus?.({ preventScroll: true });
  }
  function selectCase(c, loc, focus = false, trigger = null) {
    if (!selection) return;
    selectedId = c.id;
    selectionTrigger = trigger;
    const close = text("button", "Close preview ✕", "geo-selection-close");
    close.type = "button";
    close.onclick = closeSelection;
    selection.replaceChildren(close, preview(c, loc));
    selection.hidden = false;
    if (map && innerWidth <= 760)
      map.panInside([loc.lat, loc.lng], {
        paddingTopLeft: [25, 30],
        paddingBottomRight: [
          25,
          Math.round(el("case-map").clientHeight * 0.55) + 45,
        ],
        animate: false,
      });
    if (focus) close.focus({ preventScroll: true });
  }
  function render() {
    const items = matched(),
      list = el("map-list");
    if (!list) return;
    list.replaceChildren();
    items.forEach(({ c, loc }) => {
      const b = text("button", "", "geo-list-case");
      b.type = "button";
      b.append(
        text("strong", c.title),
        text("span", `${loc.place} · ${loc.accuracy || "Approximate"}`),
      );
      b.onclick = () => open(c);
      list.append(b);
    });
    if (!items.length)
      list.append(
        text("p", "No verified locations match the current archive filters."),
      );
    el("map-count").textContent =
      `${items.length} mapped of ${results.length} matching cases`;
    el("map-note").textContent =
      `Only source-backed public locations are plotted. Pins may represent a town or region, not an exact incident address. ${results.length - items.length} matching cases have no verified coordinate in this edition. ${failed ? "The interactive map is unavailable; use the case list above." : "Search, category and status filters above also filter this map. Scroll the page normally; use +/− or pinch to zoom."}`;
    if (!ready) return;
    markers.clear();
    if (selectedId && !items.some(({ c }) => c.id === selectedId))
      closeSelection(false);
    group.clearLayers();
    items.forEach(({ c, loc }) => {
      const finding = c.review?.status || "";
      const tone = window.archiveReviewTone
        ? window.archiveReviewTone(c.review)
        : !finding || finding === "Not independently verified"
          ? "unreviewed"
          : [
                "Official explanation published",
                "Scientific finding published",
              ].includes(finding)
            ? "explained"
            : finding === "Victim identified"
              ? "identified"
              : /solved|located|exonerated/i.test(finding)
                ? "solved"
                : /court|pending/i.test(finding)
                  ? "pending"
                  : "open";
      const icon = L.divIcon({
        className: `geo-pin ${tone}`,
        html: '<span aria-hidden="true"></span>',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });
      const marker = L.marker([loc.lat, loc.lng], {
        icon,
        title: `${c.title} — ${loc.place}`,
        alt: `${c.title}: ${loc.place}`,
        keyboard: true,
      });
      marker.on("click", () => selectCase(c, loc, true, marker.getElement()));
      markers.set(c.id, marker);
      group.addLayer(marker);
    });
  }
  window.addEventListener("case-results", (e) => {
    received = true;
    results = e.detail.cases || [];
    render();
  });
  async function init() {
    if (!el("case-map")) return;
    const shell = text("div", "", "geo-map-stage");
    el("case-map").before(shell);
    shell.append(el("case-map"));
    selection = text("aside", "", "geo-selection");
    selection.id = "map-selection";
    selection.hidden = true;
    selection.setAttribute("aria-label", "Selected case preview");
    shell.append(selection);
    selection.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSelection();
      }
    });
    const key = document.querySelector(".map-status-key");
    if (key && !key.querySelector(".identified"))
      key.append(
        text(
          "span",
          "Identity established (case may remain open)",
          "identified",
        ),
      );
    el("case-map").setAttribute("role", "region");
    el("case-map").setAttribute(
      "aria-label",
      "Geographic case map. Use the case list below for keyboard browsing.",
    );
    el("map-count").setAttribute("aria-live", "polite");
    el("map-fit").onclick = fit;
    el("map-reset").onclick = () => map && map.setView([39, -98], 4);
    try {
      const r = await fetch("locations.json",{cache:'no-cache'});
      if (!r.ok) throw Error("Locations unavailable");
      const data = await r.json();
      locations = Array.isArray(data) ? data : data.locations || [];
      if (!received) results = window.archiveCases || results;
      render();
      const target = el("case-map");
      target.append(
        text(
          "p",
          "Interactive map loads when you reach this section. The sourced case list is available below.",
          "geo-fallback",
        ),
      );
      let started = false,
        observer;
      const load = async () => {
        if (started) return;
        started = true;
        observer?.disconnect();
        target.replaceChildren();
        try {
          await Promise.all([
            css("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"),
            css(
              "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css",
            ),
            script("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"),
          ]);
          await script(
            "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js",
          );
          map = L.map("case-map", {
            scrollWheelZoom: false,
            worldCopyJump: true,
            minZoom: 2,
            maxZoom: 18,
          }).setView([39, -98], 4);
          window.archiveMap = map;
          const tile = L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
              maxZoom: 19,
              attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · <a href="https://www.openstreetmap.org/fixthemap">Report map issue</a>',
            },
          ).addTo(map);
          let errors = 0;
          tile.on("tileerror", () => {
            if (++errors > 3)
              el("map-note").textContent =
                "Some map tiles could not load. Pins and the accessible case list remain available. No offline tiles are stored.";
          });
          group = L.markerClusterGroup({
            maxClusterRadius: 45,
            showCoverageOnHover: false,
            spiderfyOnMaxZoom: true,
            animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
            iconCreateFunction: (cluster) =>
              L.divIcon({
                html: `<span aria-hidden="true">${cluster.getChildCount()}</span><span class="sr-only">Zoom to ${cluster.getChildCount()} cases</span>`,
                className: "geo-cluster",
                iconSize: [44, 44],
              }),
          }).addTo(map);
          L.control.scale({ imperial: true, metric: true }).addTo(map);
          ready = true;
          render();
          // Start with detailed North American geography; Fit results includes overseas cases.
          const resize = new ResizeObserver(() => map?.invalidateSize());
          resize.observe(el("case-map"));
          window.addEventListener(
            "pagehide",
            (e) => {
              if (!e.persisted) {
                resize.disconnect();
                map?.remove();
              }
            },
            { once: true },
          );
        } catch (error) {
          failed = true;
          target.replaceChildren(
            text(
              "p",
              "Map resources could not load. Use the sourced case list below.",
              "geo-fallback",
            ),
          );
          el("map-fit").disabled = true;
          el("map-reset").disabled = true;
          render();
          el("map-list").closest("details").open = true;
        }
      };
      activate = load;
      window.archiveMapFocusCase = async (id) => {
        const c = (window.archiveCases || []).find((c) => c.id === id),
          loc = locations.find((l) => l.id === id);
        if (!c || !loc) return;
        await load();
        for (let i = 0; i < 100 && !ready && !failed; i++)
          await new Promise((resolve) => setTimeout(resolve, 100));
        if (!ready) {
          el("map-list").closest("details").open = true;
          return;
        }
        map.invalidateSize();
        map.setView([loc.lat, loc.lng], 9, {
          animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        const marker = markers.get(id);
        if (marker)
          group.zoomToShowLayer(marker, () =>
            selectCase(c, loc, true, marker.getElement()),
          );
        else selectCase(c, loc, true, el("map-fit"));
      };
      el("map-fit").onclick = async () => {
        await load();
        fit();
      };
      el("map-reset").onclick = async () => {
        await load();
        if (map)
          map.setView([39, -98], 4, {
            animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
          });
      };
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) load();
          },
          { rootMargin: "350px" },
        );
        observer.observe(target);
      } else {
        const activate = text("button", "Load interactive map");
        activate.onclick = load;
        target.append(activate);
      }
    } catch (error) {
      failed = true;
      el("case-map").replaceChildren(
        text(
          "p",
          "Map resources could not load. Browse the sourced locations in the list below.",
          "geo-fallback",
        ),
      );
      el("map-fit").disabled = true;
      el("map-reset").disabled = true;
      render();
      el("map-list").closest("details").open = true;
      console.warn("Case map fallback:", error.message);
    }
  }
  window.addEventListener("archive-viewchange", (event) => {
    if (event.detail?.view === "map") {
      activate?.();
      setTimeout(() => map?.invalidateSize(), 50);
    } else if (selection) selection.hidden = true;
  });
  init();
})();
