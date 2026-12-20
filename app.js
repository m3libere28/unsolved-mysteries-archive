"use strict";
const $ = (s) => document.querySelector(s);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let cases = [],
  featured = [],
  coverage = {},
  category = "All cases",
  page = 1,
  filtered = [];
const pageSize = 12;
const imageFor = (c) =>
  ({
    UFOs: "ufo",
    Paranormal: "paranormal",
    Legends: "paranormal",
    "Missing persons": "missing",
    "Lost loves": "missing",
  })[c.category] || "crime";
const resolved = (c) =>
  /solved|closed|explained|conviction/i.test(c.status) &&
  !/unsolved|unresolved/i.test(c.status);
const statusLabel = (c) =>
  c.status === "Open" ? "Open / unresolved" : c.status || "Not recorded";
const safeUrl = (url) => {
  try {
    const u = new URL(url);
    return /^https:$/.test(u.protocol) ? u.href : "#";
  } catch {
    return "#";
  }
};
async function init() {
  try {
    const responses = await Promise.all(
      ["catalog.json", "real-cases.json", "coverage.json"].map((url) =>
        fetch(url).then((r) => {
          if (!r.ok) throw Error("Catalog unavailable");
          return r.json();
        }),
      ),
    );
    [cases, featured, coverage] = responses;
    cases = cases.map((c) => {
      const detail = featured.find((f) =>
        f.sources.some((s) => s.url === c.url),
      );
      return {
        ...c,
        detail,
        location: detail?.place || c.location || "",
        category:
          detail?.category === "Solved cases"
            ? c.category
            : detail?.category || c.category,
        status: c.status || detail?.status,
      };
    });
    const missing = featured.filter((f) => !cases.some((c) => c.detail === f));
    missing.forEach((f) =>
      cases.push({
        id: "feature-" + f.id,
        title: f.title,
        url: f.sources[0].url,
        category: f.category,
        status: f.status,
        summary: f.summary,
        location: f.place,
        detail: f,
      }),
    );
    const cats = ["All cases", ...new Set(cases.map((c) => c.category))];
    cats.forEach((label) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => {
        category = label;
        page = 1;
        render();
      };
      $("#filters").append(b);
    });
    [...new Set(cases.map((c) => c.status || "Not recorded"))]
      .sort()
      .forEach((status) => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status === "Open" ? "Open / unresolved" : status;
        $("#status-filter").append(option);
      });
    $("#coverage-note").textContent =
      `${cases.length} case pages indexed from the official public gallery. This is coverage of that online catalog, not a verified list of every segment ever broadcast. Four files include expanded research. Other files provide source metadata and a direct link to the original case. Historical labels may not reflect current investigations.`;
    $("#catalog-total").textContent = cases.length;
    readDiscoveryState();
    render();
    renderMarkers();
    const initial = new URLSearchParams(location.search).get("case");
    if (initial && cases.some((c) => String(c.id) === initial))
      openCase(initial);
  } catch (e) {
    $("#result-count").textContent = "The catalog could not be loaded.";
    $("#coverage-note").textContent =
      "Please reload or visit the official case archive at unsolved.com/gallery/.";
    $("#empty").hidden = false;
    $("#empty").textContent = "Unable to load case data. Please try again.";
  }
}
function render() {
  const q = $("#search")
      .value.trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean),
    status = $("#status-filter").value;
  filtered = cases.filter(
    (c) =>
      (category === "All cases" || c.category === category) &&
      (status === "all" || (c.status || "Not recorded") === status) &&
      q.every((term) =>
        `${c.title} ${c.summary || ""} ${c.location || ""} ${c.category} ${statusLabel(c)}`
          .toLowerCase()
          .includes(term),
      ),
  );
  const sort = $("#sort-filter").value;
  filtered.sort((a, b) =>
    sort === "za"
      ? b.title.localeCompare(a.title)
      : sort === "az"
        ? a.title.localeCompare(b.title)
        : Number(!!b.detail) - Number(!!a.detail) ||
          a.title.localeCompare(b.title),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, pages);
  const start = (page - 1) * pageSize;
  writeDiscoveryState();
  const activeFilters =
    Number(category !== "All cases") +
    Number(status !== "all") +
    Number(sort !== "featured");
  $("#filter-summary").textContent =
    `Refine cases · ${activeFilters ? activeFilters + " active" : "Category, status & sort"}`;
  $("#result-count").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length} case files`
    : "No matching case files";
  $("#empty").hidden = filtered.length > 0;
  [...$("#filters").children].forEach((b) => {
    b.classList.toggle("active", b.textContent === category);
    b.setAttribute("aria-pressed", String(b.textContent === category));
  });
  $("#cards").innerHTML = filtered
    .slice(start, start + pageSize)
    .map(
      (c) =>
        `<button class="card" data-id="${esc(c.id)}" aria-label="Open case: ${esc(c.title)}"><div class="art"><img src="assets/${imageFor(c)}.webp" alt="" loading="lazy" width="768" height="512"><span class="art-label">${c.detail ? "EXPANDED CASE FILE" : "OFFICIAL CATALOG"} / ${esc(c.id)}</span></div><div class="card-body"><div class="meta"><span>${esc(c.category)}</span><span class="status ${resolved(c) ? "resolved" : ""}">● ${esc(statusLabel(c))}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.detail?.summary || c.summary || "Explore the original case record in the official series archive.")}</p><div class="card-bottom"><span>${esc(c.location || "Location not indexed")}${c.detail ? " / " + esc(c.detail.year) : ""}</span><span>OPEN FILE ↗</span></div></div></button>`,
    )
    .join("");
  document
    .querySelectorAll(".card")
    .forEach((b) => (b.onclick = () => openCase(b.dataset.id)));
  $("#pagination").innerHTML = filtered.length
    ? `<button id="previous" ${page === 1 ? "disabled" : ""}>← Previous</button><span>Page ${page} of ${pages}</span><button id="next" ${page === pages ? "disabled" : ""}>Next →</button>`
    : "";
  if ($("#previous")) {
    $("#previous").onclick = () => changePage(-1);
    $("#next").onclick = () => changePage(1);
  }
}
function changePage(delta) {
  page += delta;
  render();
  $("#archive").scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
const dialog = $("#detail");
function openCase(id, recordHistory = true) {
  const c = cases.find((c) => String(c.id) === String(id));
  if (!c) return;
  if (
    recordHistory &&
    new URLSearchParams(location.search).get("case") !== String(c.id)
  ) {
    const url = new URL(location.href);
    url.searchParams.set("case", c.id);
    history.pushState(null, "", url);
  }
  const d = c.detail;
  $("#detail-body").innerHTML =
    `<p class="eyebrow">${esc(c.category)} / ${esc(statusLabel(c))}</p><h2 id="case-title">${esc(c.title)}</h2><figure class="detail-art"><img src="assets/${imageFor(c)}.webp" alt=""><figcaption>Original AI category illustration · Not a photograph of this case</figcaption></figure><p class="case-note">${d ? "Expanded source-based case file" : "Catalog entry · Short official metadata; full narrative available at the source"}. Status is a historical series-archive label, not live police confirmation. ${d ? "Reviewed " + esc(d.reviewed) + "." : ""}</p>${d ? `<p>${esc(d.intro)}</p><h3>Timeline</h3><ol>${d.timeline.map((t) => `<li>${esc(t)}</li>`).join("")}</ol><h3>What the record shows</h3><p>${esc(d.evidence)}</p><h3>What remains uncertain</h3><p>${esc(d.theories)}</p>` : `<p>${esc(c.summary || "This case is included in the official Unsolved Mysteries public gallery.")}</p><p>We have indexed this case for discovery. Its complete narrative has not been independently summarized here. Read the original record for the series account, updates and context.</p>`}<h3>Sources & further reading</h3><ul class="sources">${(d?.sources || [{ title: "Official Unsolved Mysteries case record", url: c.url }]).map((s) => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></li>`).join("")}</ul><div class="detail-actions"><button id="copy-case">Copy case link</button><button id="related-case">Explore another ${esc(c.category.toLowerCase())} case →</button></div><p class="eyebrow">${esc(c.location || "LOCATION NOT INDEXED")}</p>`;
  $("#copy-case").onclick = async () => {
    const url = new URL(location.href);
    url.searchParams.set("case", c.id);
    url.hash = "archive";
    try {
      await navigator.clipboard.writeText(url.href);
      $("#copy-case").textContent = "Link copied";
    } catch {
      $("#copy-case").textContent = "Copy unavailable in this browser";
    }
  };
  const related = cases.filter(
    (other) => other.id !== c.id && other.category === c.category,
  );
  $("#related-case").disabled = !related.length;
  $("#related-case").onclick = () =>
    openCase(related[Math.floor(Math.random() * related.length)].id);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#close").focus();
}
$("#close").onclick = () => dialog.close();
dialog.addEventListener("close", () => {
  const url = new URL(location.href);
  if (url.searchParams.has("case")) {
    url.searchParams.delete("case");
    history.replaceState(null, "", url);
  }
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
function renderMarkers() {
  featured.forEach((f) => {
    const c = cases.find((c) => c.detail === f);
    if (!c) return;
    const b = document.createElement("button");
    b.className = "pin" + (resolved(c) ? " resolved" : "");
    b.style.left = f.x + "%";
    b.style.top = f.y + "%";
    b.textContent = f.id;
    b.setAttribute("aria-label", `Open ${f.title}`);
    b.onclick = () => openCase(c.id);
    $("#markers").append(b);
  });
}
function readDiscoveryState() {
  const p = new URLSearchParams(location.search);
  $("#search").value = p.get("q") || "";
  category = cases.some((c) => c.category === p.get("category"))
    ? p.get("category")
    : "All cases";
  for (const [selector, key, fallback] of [
    ["#status-filter", "status", "all"],
    ["#sort-filter", "sort", "featured"],
  ]) {
    const control = $(selector);
    control.value = [...control.options].some((o) => o.value === p.get(key))
      ? p.get(key)
      : fallback;
  }
  page = Math.max(1, Math.min(10000, Number.parseInt(p.get("page"), 10) || 1));
}
let stateTimer;
function writeDiscoveryState() {
  clearTimeout(stateTimer);
  stateTimer = setTimeout(() => {
    const url = new URL(location.href);
    const values = {
      q: $("#search").value.trim(),
      category: category === "All cases" ? "" : category,
      status:
        $("#status-filter").value === "all" ? "" : $("#status-filter").value,
      sort:
        $("#sort-filter").value === "featured" ? "" : $("#sort-filter").value,
      page: page === 1 ? "" : String(page),
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(null, "", url);
  }, 180);
}
window.addEventListener("popstate", () => {
  clearTimeout(stateTimer);
  if (!cases.length) return;
  readDiscoveryState();
  render();
  const id = new URLSearchParams(location.search).get("case");
  if (id) openCase(id, false);
  else if (dialog.open) dialog.close();
});
const mobileLayout = matchMedia("(max-width: 760px)");
$("#filter-panel").open = !mobileLayout.matches;
mobileLayout.addEventListener("change", (e) => {
  $("#filter-panel").open = !e.matches;
});
$("#search").addEventListener("input", () => {
  page = 1;
  render();
});
["#status-filter", "#sort-filter"].forEach((s) =>
  $(s).addEventListener("change", () => {
    page = 1;
    render();
  }),
);
$("#reset").onclick = () => {
  category = "All cases";
  page = 1;
  $("#search").value = "";
  $("#status-filter").value = "all";
  $("#sort-filter").value = "featured";
  render();
};
$("#copy-search").onclick = async () => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 220));
    const url = new URL(location.href);
    url.searchParams.delete("case");
    url.hash = "archive";
    await navigator.clipboard.writeText(url.href);
    $("#copy-search").textContent = "Search link copied";
  } catch {
    $("#copy-search").textContent = "Copy this page URL to share";
  }
};
init();
