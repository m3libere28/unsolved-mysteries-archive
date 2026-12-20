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
  richDossiers = [],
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
        "rich-dossiers.json",
        "rich-additional.json",
        "rich-editor.json",
        "rich-editor-next.json",
      ].map((url) =>
        fetch(url, { cache: "no-cache" }).then((r) => {
          if (!r.ok) throw Error("Catalog unavailable");
          return r.json();
        }),
      ),
    );
    [cases, featured, coverage, reviews, caseImages, caseLocations] = responses;
    richDossiers = responses.slice(6).flat();
    cases = cases.map((c) => {
      const detail = featured.find((f) =>
        f.sources.some((s) => s.url === c.url),
      );
      return {
        ...c,
        detail,
        dossier: richDossiers.find((dossier) => dossier.id === c.id),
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
      `${cases.length} case pages indexed from the official public gallery. This is coverage of that online catalog, not a verified list of every segment ever broadcast. ${richDossiers.length} files include in-depth on-site reading; ${featured.length} include expanded historical synopses. Other files provide source metadata and a direct link to the original case. Historical labels may not reflect current investigations.`;
    $("#catalog-total").textContent = cases.length;
    $("#review-total").textContent = reviews.length;
    $("#mapped-total").textContent = caseLocations.length;
    $("#review-progress").textContent =
      `${reviews.length} of ${cases.length} files independently source-reviewed · ${cases.length - reviews.length} awaiting review. ${richDossiers.length} in-depth reading files. Status findings are dated; absence of an update never means a case is unresolved.`;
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
          : Number(b.id === "roswell") - Number(a.id === "roswell") ||
            Number(!!b.dossier) - Number(!!a.dossier) ||
            Number(!!b.review) - Number(!!a.review) ||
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
        `<button class="card folder wear-${folderHash(c.id) % 6}" style="--paper-x:${folderHash(c.id) % 100}%;--paper-y:${Math.floor(folderHash(c.id) / 100) % 100}%;--ink-tilt:${((folderHash(c.id) % 9) - 4) * 0.45}deg" data-id="${esc(c.id)}" aria-label="Open folder: ${esc(c.title)}. ${esc(c.review?.status || "Current status not independently reviewed")}" aria-haspopup="dialog"><span class="folder-tab">${esc(c.category === "Solved cases" ? "SERIES / SOLVED CASES" : c.category)}</span><span class="folder-cover"><span class="folder-stamp" data-tone="${reviewTone(c.review)}">${esc(c.review ? c.review.status : "CURRENT STATUS NOT REVIEWED")}</span><span class="folder-title">${esc(c.title)}</span><span class="folder-preview"><img class="${/Authentic/.test(caseImage(c).kind) ? "subject-photo" : "context-photo"}" data-case-id="${esc(c.id)}" src="${esc(caseImage(c).url)}" alt="" loading="lazy" width="768" height="512"><small>${esc(caseImage(c).kind)}</small></span><span class="folder-meta"><span>FILE / ${esc(c.id)}</span><span>${esc(c.review ? "FINDING AS OF " + c.review.statusAsOf : "SERIES LABEL: " + statusLabel(c))}</span></span><span class="folder-annotation">${esc(folderNote(c))}</span><span class="folder-open-label">OPEN CASE FILE ↗</span></span></button>`,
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
let dossierTrigger, dossierTriggerCaseId;
function openCase(id, recordHistory = true, originRect = null) {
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
  if (!dialog.open) { dossierTrigger = document.activeElement; dossierTriggerCaseId = c.id; }
  window.archiveDossierCleanup?.();
  $("#detail-body").innerHTML = window.archiveDossierMarkup(c, {
    esc,
    safeUrl,
    caseImage,
    reviewTone,
  });
  window.bindArchiveDossier(c);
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
  const related = c.dossier?.relatedIds?.length
    ? cases.filter((other) => c.dossier.relatedIds.includes(other.id))
    : cases.filter(
        (other) => other.id !== c.id && other.category === c.category,
      );
  $("#related-case").disabled = !related.length;
  $("#related-case").onclick = () =>
    openCase(related[Math.floor(Math.random() * related.length)].id);
  const wasOpen = dialog.open;
  if (!wasOpen) dialog.showModal();
  dialog.scrollTop = 0;
  if (
    !wasOpen &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    typeof dialog.animate === "function"
  ) {
    const rect = dialog.getBoundingClientRect();
    const dx = originRect
      ? originRect.left + originRect.width / 2 - rect.left - rect.width / 2
      : 0;
    const dy = originRect
      ? originRect.top + originRect.height / 2 - rect.top - rect.height / 2
      : 18;
    const scale = originRect
      ? Math.max(0.3, Math.min(0.7, originRect.width / rect.width))
      : 0.98;
    dialog.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          opacity: 0.2,
        },
        { transform: "translate(0,0) scale(1)", opacity: 1 },
      ],
      { duration: originRect ? 340 : 200, easing: "cubic-bezier(.16,1,.3,1)" },
    );
  }
  $("#close").focus();
}
$("#close").onclick = () => dialog.close();
dialog.addEventListener("close", () => {
  window.archiveDossierCleanup?.();
  const returnTarget = dossierTrigger?.isConnected ? dossierTrigger : [...document.querySelectorAll('.folder')].find(folder => folder.dataset.id === dossierTriggerCaseId);
  if (returnTarget && typeof returnTarget.focus === 'function') requestAnimationFrame(() => returnTarget.focus({preventScroll:true}));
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
function discoverySignature(){return JSON.stringify([category,page,$('#search').value,$('#status-filter').value,$('#sort-filter').value,$('#review-filter').value]);}
window.addEventListener("popstate", () => {
  clearTimeout(stateTimer);
  if (!cases.length) return;
  const previousDiscovery=discoverySignature();
  readDiscoveryState();
  if(discoverySignature()!==previousDiscovery)render();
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
function folderHash(id) {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}
function folderNote(c) {
  const choice = folderHash(c.id) % 3;
  if (c.review)
    return choice === 0
      ? "finding as of " + c.review.statusAsOf
      : choice === 1
        ? "sources linked inside"
        : "checked " + c.review.checked;
  return choice === 0
    ? "status check pending"
    : choice === 1
      ? "original record inside"
      : c.location
        ? "public location reference"
        : "location not indexed";
}
let openingTimer;
function openFolder(button) {
  clearTimeout(openingTimer);
  document
    .querySelectorAll(".folder.opening, .folder.lifting")
    .forEach((el) => {
      el.classList.remove("opening", "lifting");
      el.removeAttribute("aria-busy");
    });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    openCase(button.dataset.id);
    return;
  }
  const originRect = button.getBoundingClientRect();
  const physicalRenderer = !!window.archiveFolder3D;
  button.classList.add(physicalRenderer ? "lifting" : "opening");
  button.setAttribute("aria-busy", "true");
  openingTimer = setTimeout(
    () => {
      if (button.isConnected) openCase(button.dataset.id, true, originRect);
      button.classList.remove("opening", "lifting");
      button.removeAttribute("aria-busy");
    },
    physicalRenderer ? 130 : 520,
  );
}
function reviewTone(r) {
  if (
    ["Official explanation published", "Scientific finding published"].includes(
      r?.status,
    )
  )
    return "explained";
  if (r?.status === "Victim identified") return "identified";
  if (r?.status === "Exonerated") return "solved";
  if (["Conviction upheld", "Convicted; life sentence"].includes(r?.status)) return "solved";
  if (/sentencing pending|charge dismissed|conviction vacated/i.test(r?.status || "")) return "pending";
  if (["Partial forensic resolution", "Police administrative closure"].includes(r?.status)) return "explained";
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
      image.rights + (image.captionNote ? " · " + image.captionNote : ""),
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

window.archiveReviewTone = reviewTone;
init();
