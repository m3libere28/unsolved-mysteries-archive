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
  reviews = [],
  caseImages = [],
  caseLocations = [],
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
      [
        "catalog.json",
        "real-cases.json",
        "coverage.json",
        "current-reviews.json",
        "case-images.json",
        "locations.json",
      ].map((url) =>
        fetch(url, { cache: "no-cache" }).then((r) => {
          if (!r.ok) throw Error("Catalog unavailable");
          return r.json();
        }),
      ),
    );
    [cases, featured, coverage, reviews, caseImages, caseLocations] = responses;
    cases = cases.map((c) => {
      const detail = featured.find((f) =>
        f.sources.some((s) => s.url === c.url),
      );
      return {
        ...c,
        detail,
        review: reviews.find((r) => r.id === c.id),
        location:
          caseLocations.find((l) => l.id === c.id)?.place ||
          detail?.place ||
          c.location ||
          "",
        currentStatus:
          reviews.find((r) => r.id === c.id)?.status ||
          "Not independently reviewed",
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
      `${cases.length} case pages indexed from the official public gallery. This is coverage of that online catalog, not a verified list of every segment ever broadcast. ${featured.length} files include expanded research. Other files provide source metadata and a direct link to the original case. Historical labels may not reflect current investigations.`;
    $("#catalog-total").textContent = cases.length;
    $("#review-total").textContent = reviews.length;
    $("#mapped-total").textContent = caseLocations.length;
    $("#review-progress").textContent =
      `${reviews.length} of ${cases.length} files independently source-reviewed · ${cases.length - reviews.length} awaiting review. Status findings are dated; absence of an update never means a case is unresolved.`;
    readDiscoveryState();
    render();
    window.archiveCases = cases;
    window.archiveOpenCase = openCase;
    window.archiveCaseImage = caseImage;
    window.dispatchEvent(new CustomEvent("archive-ready"));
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
    status = $("#status-filter").value,
    reviewFilter = $("#review-filter").value;
  filtered = cases.filter(
    (c) =>
      (category === "All cases" || c.category === category) &&
      matchesReview(c, reviewFilter) &&
      (status === "all" || (c.status || "Not recorded") === status) &&
      q.every((term) =>
        `${c.title} ${c.summary || ""} ${c.location || ""} ${c.category} ${statusLabel(c)} ${c.review?.status || ""} ${(c.review?.developments || []).map((d) => d.title + " " + d.text).join(" ")}`
          .toLowerCase()
          .includes(term),
      ),
  );
  const sort = $("#sort-filter").value;
  filtered.sort((a, b) =>
    sort === "updates"
      ? latestUpdate(b).localeCompare(latestUpdate(a)) ||
        a.title.localeCompare(b.title)
      : sort === "za"
        ? b.title.localeCompare(a.title)
        : sort === "az"
          ? a.title.localeCompare(b.title)
          : Number(!!b.review) - Number(!!a.review) ||
            Number(!!b.detail) - Number(!!a.detail) ||
            Number(caseImages.some((image) => image.id === b.id)) -
              Number(caseImages.some((image) => image.id === a.id)) ||
            a.title.localeCompare(b.title),
  );
  window.dispatchEvent(
    new CustomEvent("case-results", { detail: { cases: filtered } }),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, pages);
  const start = (page - 1) * pageSize;
  writeDiscoveryState();
  const activeFilters =
    Number(reviewFilter !== "all") +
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
        `<button class="card folder" data-id="${esc(c.id)}" aria-label="Open folder: ${esc(c.title)}. ${esc(c.review?.status || "Current status not independently reviewed")}" aria-haspopup="dialog"><span class="folder-tab">${esc(c.category)}</span><span class="folder-cover"><span class="folder-stamp" data-tone="${reviewTone(c.review)}">${esc(c.review ? c.review.status : "CURRENT STATUS NOT REVIEWED")}</span><span class="folder-title">${esc(c.title)}</span><span class="folder-preview"><img data-case-id="${esc(c.id)}" src="${esc(caseImage(c).url)}" alt="" loading="lazy" width="768" height="512"><small>${esc(caseImage(c).kind)}</small></span><span class="folder-meta"><span>FILE / ${esc(c.id)}</span><span>${esc(c.review ? "SOURCE CHECKED " + c.review.checked : "SERIES LABEL: " + statusLabel(c))}</span></span><span class="folder-open-label">OPEN CASE FILE ↗</span></span></button>`,
    )
    .join("");
  document
    .querySelectorAll(".card")
    .forEach((b) => (b.onclick = () => openFolder(b)));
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
  const r = c.review,
    picture = caseImage(c);
  const sources = [
    ...(d?.sources || [
      { title: "Official Unsolved Mysteries series record", url: c.url },
    ]),
    ...(r?.sources || []),
  ];
  $("#detail-body").innerHTML =
    `<article class="case-file"><div class="file-heading"><p class="eyebrow">CASE FILE / ${esc(c.id)} · ${esc(c.category)}</p><h2 id="case-title">${esc(c.title)}</h2></div><section class="status-panel" data-tone="${reviewTone(r)}" aria-label="Current status review"><p class="status-kicker">CURRENT STATUS REVIEW</p><h3 class="status-title">${esc(r?.status || "Awaiting independent review")}</h3><p class="status-summary">${esc(r?.statusSummary || "This file has not yet been checked against independent current sources. The historical show label below does not establish its present investigative status.")}</p><p class="status-dates">${r ? "SOURCE FINDING AS OF " + esc(r.statusAsOf) + " · CHECKED " + esc(r.checked) : "NOT YET SOURCE-REVIEWED"}</p></section><p class="official-status">Historical series label: <strong>${esc(statusLabel(c))}</strong> · Imported ${esc(c.reviewed || "2026-12-20")}. This is separate from the independent finding above.</p><figure class="file-photo"><img data-case-id="${esc(c.id)}" src="${esc(picture.url)}" alt="${esc(picture.alt)}"><figcaption>${esc(picture.caption)}${picture.sourceUrl ? ' · <a href="' + esc(safeUrl(picture.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">Image source ↗</a>' : ""}${picture.licenseUrl ? ' · <a href="' + esc(safeUrl(picture.licenseUrl)) + '" target="_blank" rel="noopener noreferrer">License ↗</a>' : ""}</figcaption></figure><p class="source-photo-link">${c.imageUrl ? `<a href="${esc(safeUrl(c.imageUrl))}" target="_blank" rel="noopener noreferrer">Open actual case image at its original source ↗</a><br>` : ""}<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener noreferrer">View original photographs and case record ↗</a><span>Third-party source photos remain with their rights holders; no general reuse license is assumed.</span></p><h3>Case synopsis</h3><p>${esc(d?.intro || c.summary || "See the original series account for the available case narrative.")}</p>${!d ? '<p class="review-note">Short catalog synopsis from the official series archive; the full narrative has not been independently summarized here.</p>' : ""}<section class="developments"><h3>Developments since the original story</h3>${
      r?.developments?.length
        ? r.developments
            .slice()
            .sort((a, b) => b.date.localeCompare(a.date))
            .map(
              (update) =>
                `<article class="development"><time>${esc(update.date)}</time><h4>${esc(update.title)}</h4><p>${esc(update.text)}</p><a href="${esc(safeUrl(update.url))}" target="_blank" rel="noopener noreferrer">${esc(update.source)} ↗</a></article>`,
            )
            .join("")
        : '<p class="review-note">' +
          (r
            ? "No separately verified later development is recorded in this review. This does not establish that no developments occurred."
            : "Later developments have not yet been independently reviewed for this file. No current status should be inferred.") +
          "</p>"
    }</section>${d ? `<details class="file-evidence"><summary>Original timeline & evidence notes</summary><ol>${d.timeline.map((t) => "<li>" + esc(t) + "</li>").join("")}</ol><h3>What the record shows</h3><p>${esc(d.evidence)}</p><h3>Limits of the original account</h3><p>${esc(d.theories)}</p></details>` : ""}<h3>Sources & further reading</h3><ul class="sources">${sources.map((source) => '<li><a href="' + esc(safeUrl(source.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(source.title) + " ↗</a></li>").join("")}</ul><div class="detail-actions"><button id="copy-case">Copy case link</button><button id="related-case">Explore another ${esc(c.category.toLowerCase())} file →</button></div><p class="eyebrow">${esc(c.location || "LOCATION NOT INDEXED")}</p></article>`;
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
function readDiscoveryState() {
  const p = new URLSearchParams(location.search);
  $("#search").value = p.get("q") || "";
  category = cases.some((c) => c.category === p.get("category"))
    ? p.get("category")
    : "All cases";
  for (const [selector, key, fallback] of [
    ["#status-filter", "status", "all"],
    ["#review-filter", "review", "all"],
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
      review:
        $("#review-filter").value === "all" ? "" : $("#review-filter").value,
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
["#status-filter", "#sort-filter", "#review-filter"].forEach((s) =>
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
  $("#review-filter").value = "all";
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
let openingTimer;
function openFolder(button) {
  clearTimeout(openingTimer);
  document.querySelectorAll(".folder.opening").forEach((el) => {
    el.classList.remove("opening");
    el.removeAttribute("aria-busy");
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    openCase(button.dataset.id);
    return;
  }
  button.classList.add("opening");
  button.setAttribute("aria-busy", "true");
  openingTimer = setTimeout(() => {
    if (button.isConnected) openCase(button.dataset.id);
    button.classList.remove("opening");
    button.removeAttribute("aria-busy");
  }, 350);
}
function reviewTone(r) {
  return !r || r.status === "Not independently verified"
    ? "unreviewed"
    : /solved|located/i.test(r.status)
      ? "solved"
      : /court|pending/i.test(r.status)
        ? "pending"
        : "open";
}
function matchesReview(c, f) {
  if (f === "all") return true;
  if (f === "reviewed") return !!c.review;
  if (f === "unreviewed") return !c.review;
  if (f === "developments") return !!c.review?.developments?.length;
  return reviewTone(c.review) === f;
}
function latestUpdate(c) {
  return (
    (c.review?.developments || [])
      .map((d) => d.date)
      .sort()
      .at(-1) || ""
  );
}
const failedImages = new Set();
function indexArtwork(c) {
  return {
    url: "assets/case-index/" + encodeURIComponent(c.id) + ".svg",
    alt: "Original typographic case index for " + c.title,
    caption:
      "Original case-specific index artwork · Not a case photograph or evidence",
    kind: "CASE INDEX ARTWORK",
  };
}
function caseImage(c) {
  const image =
    c.review?.image || caseImages.find((image) => image.id === c.id);
  if (!image || failedImages.has(c.id)) return indexArtwork(c);
  return {
    url: safeUrl(image.url),
    alt: image.alt || c.title,
    caption:
      (image.kind || "Authentic archival case image") +
      " · " +
      image.credit +
      " · " +
      image.rights,
    sourceUrl: image.sourceUrl,
    licenseUrl: image.licenseUrl,
    kind: image.kind || "Authentic archival image",
  };
}
document.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (
      !(image instanceof HTMLImageElement) ||
      !image.dataset.caseId ||
      image.src.includes("/case-index/")
    )
      return;
    const c = cases.find((c) => c.id === image.dataset.caseId);
    if (!c) return;
    failedImages.add(c.id);
    image.src = indexArtwork(c).url;
    image.alt = indexArtwork(c).alt;
    const label = image.closest(".folder-preview")?.querySelector("small");
    if (label) label.textContent = "SOURCE PHOTO UNAVAILABLE · INDEX ARTWORK";
    const caption = image.closest("figure")?.querySelector("figcaption");
    if (caption) {
      caption.textContent =
        "The source photo could not load. Showing original case index artwork, not a photograph. ";
      const link = document.createElement("a");
      link.href = safeUrl(c.url);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View original case photographs at source ↗";
      caption.append(link);
    }
  },
  true,
);

init();
