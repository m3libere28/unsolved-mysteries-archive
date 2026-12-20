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
  caseContextArt = [],
  caseLocations = [],
  richDossiers = [],
  watchLinks = [],
  discoveryView = "folders",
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
    const response = await fetch("assets/data/bootstrap.json", {cache:"no-cache"});
    if (!response.ok) throw Error("Catalog unavailable");
    const responses = await response.json();
    [cases, featured, coverage, reviews, caseImages, caseLocations] = responses;
    richDossiers = responses.slice(6, 7).flat();
    watchLinks = responses[7];
    caseContextArt = responses[8];
    cases = cases.map((c) => {
      const detail = featured.find((f) =>
        f.sources.some((s) => s.url === c.url),
      );
      return {
        ...c,
        detail,
        dossier: richDossiers.find((dossier) => dossier.id === c.id),
        watch: watchLinks.find((link) => link.id === c.id),
        mapReference: caseLocations.find((l) => l.id === c.id),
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
      `${cases.length} case pages indexed from the official public gallery. This is coverage of that online catalog, not a verified list of every segment ever broadcast. ${richDossiers.length} files include expanded on-site reading; ${featured.length} include expanded historical synopses. Other files provide source metadata and a direct link to the original case. Historical labels may not reflect current investigations.`;
    $("#catalog-total").textContent = cases.length;
    $("#review-total").textContent = reviews.length;
    $("#mapped-total").textContent = caseLocations.length;
    $("#review-progress").textContent =
      `${reviews.length} of ${cases.length} files independently source-reviewed · ${cases.length - reviews.length} awaiting review. ${richDossiers.length} expanded reading files. Status findings are dated; absence of an update never means a case is unresolved.`;
    cases
      .map((c) => c.category)
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort()
      .forEach((value) => {
        const o = document.createElement("option");
        o.value = value;
        o.textContent = value;
        $("#category-quick").append(o);
      });
    renderDevelopments();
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
    $("#review-progress").textContent = "Source-review coverage will appear when the catalog loads.";
    $("#empty").setAttribute("role", "alert");
    $("#empty").replaceChildren(document.createTextNode("Case files are temporarily unavailable. "));
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try loading again";
    retry.addEventListener("click", () => location.reload());
    $("#empty").append(retry);
  }
}
function render() {
  $("#category-quick").value = category;
  $("#hero-search").value = $("#search").value;
  applyDiscoveryView();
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
        `<button class="card folder wear-${folderHash(c.id) % 6}" style="--paper-x:${folderHash(c.id) % 100}%;--paper-y:${Math.floor(folderHash(c.id) / 100) % 100}%;--ink-tilt:${((folderHash(c.id) % 9) - 4) * 0.45}deg" data-id="${esc(c.id)}" aria-label="Open folder: ${esc(c.title)}. ${esc(c.review?.status || "Current status not independently reviewed")}" aria-haspopup="dialog"><span class="folder-tab">${esc(c.category === "Solved cases" ? "SERIES / SOLVED CASES" : c.category)}</span><span class="folder-cover"><span class="folder-stamp" data-tone="${reviewTone(c.review)}">${esc(c.review ? c.review.status : "CURRENT STATUS NOT REVIEWED")}</span><span class="folder-title">${esc(c.title)}</span><span class="folder-preview"><img class="${/Authentic/.test(caseImage(c).kind) ? "subject-photo" : "context-photo"}" data-case-id="${esc(c.id)}" src="${esc(caseImage(c).url)}" alt="" loading="lazy" width="768" height="512"><small>${esc(caseImage(c).kind)}</small></span><span class="folder-meta"><span>FILE / ${esc(c.id)}</span><span>${esc(c.review ? (c.review.statusAsOf ? "FINDING AS OF " + c.review.statusAsOf : "FINDING DATE NOT ESTABLISHED") : "SERIES LABEL: " + statusLabel(c))}</span></span><span class="folder-annotation">${esc(folderNote(c))}</span><span class="folder-open-label">OPEN CASE FILE ↗</span></span></button>`,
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
function animateDialogEntrance(originRect) {
  if (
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
}
const caseLoads = new Map();
function loadCaseDetails(c) {
 if(c._hydrated)return Promise.resolve(c);
 if(caseLoads.has(c.id))return caseLoads.get(c.id);
 const promise=fetch("assets/data/cases/"+encodeURIComponent(c.id)+".json", {cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Case unavailable");return r.json();}).then(payload=>{
 if(payload.id!==c.id)throw Error("Identity mismatch");
 c.dossier=payload.dossier;c.watch=payload.watch;c._hydrated=true;
 if(payload.context){caseContextArt=caseContextArt.filter(x=>x.id!==c.id);caseContextArt.push(payload.context);}
 return c;
 }).catch(error=>{caseLoads.delete(c.id);throw error;});
 caseLoads.set(c.id,promise);return promise;
}
function prefetchFolder(event) {
 const folder=event.target.closest?.(".folder[data-id]");if(!folder)return;
 const c=cases.find(x=>x.id===folder.dataset.id);if(c)loadCaseDetails(c).catch(()=>{});
}
document.addEventListener("pointerover",prefetchFolder);
document.addEventListener("focusin",prefetchFolder);
let readerRequest = 0;
let pendingAudioObserver;
async function openCase(id, recordHistory = true, originRect = null) {
 const c=cases.find(x=>String(x.id)===String(id));if(!c)return;
 pendingAudioObserver?.disconnect();
 const token=++readerRequest;
 if(c._hydrated)return renderCase(id,recordHistory,originRect);
 if(!dialog.open){dossierTrigger=document.activeElement;dossierTriggerCaseId=c.id;}
 if(recordHistory&&new URL(location.href).searchParams.get("case")!==c.id){const u=new URL(location.href);u.searchParams.set("case",c.id);history.pushState(null,"",u);}
 window.archiveDossierCleanup?.();
 $("#detail-body").innerHTML=window.archiveDossierMarkup({...c,dossier:null},{esc,safeUrl,caseImage,reviewTone});
 const pending=dialog.querySelector(".physical-reader");pending.dataset.caseId=c.id;
 pending.querySelector(".reader-content").inert=true;pending.querySelector(".reader-content").setAttribute("aria-hidden","true");
 const message=document.createElement("p");message.setAttribute("role","status");message.textContent="Opening the case file...";message.style.cssText="position:absolute;bottom:64px;left:28px;right:28px;z-index:15;background:#e8d4a9;padding:12px;color:#332718;font:14px/1.5 Georgia";
 pending.append(message);
 const mute = document.createElement("button");
 mute.type = "button";
 mute.style.cssText = "position:absolute;bottom:8px;left:28px;z-index:16;min-height:44px;padding:8px 12px;border:1px solid #8a7250;border-radius:3px;background:#e9d8b5;color:#332718";
 const syncPendingMute = () => {
   const source = $("#sound");
   mute.textContent = source.textContent;
   mute.hidden = source.hidden || source.disabled;
   mute.setAttribute("aria-label", source.getAttribute("aria-label") || source.textContent);
 };
 mute.onclick = () => { $("#sound").click(); syncPendingMute(); };
 pending.append(mute);
 syncPendingMute();
 pendingAudioObserver = new MutationObserver(syncPendingMute);
 pendingAudioObserver.observe($("#sound"), { childList: true, attributes: true });
 const wasOpen=dialog.open;if(!wasOpen){dialog.showModal();animateDialogEntrance(originRect);}$("#close").focus();
 try{
 await loadCaseDetails(c);
 if(token!==readerRequest||!dialog.open)return;
 renderCase(id,false,originRect);
 }catch(error){if(token!==readerRequest||!dialog.open)return;$("#detail-body").innerHTML=`<article class="case-file"><h2 id="case-title">${esc(c.title)}</h2><p role="status">This file could not load. Your archive search is preserved.</p><button id="retry-case">Try loading this file again</button></article>`;$("#retry-case").onclick=()=>openCase(id,false,originRect);}
}
function renderCase(id, recordHistory = true, originRect = null) {
  pendingAudioObserver?.disconnect();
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
  if (!dialog.open) {
    dossierTrigger = document.activeElement;
    dossierTriggerCaseId = c.id;
  }
  window.archiveDossierCleanup?.();
  $("#detail-body").innerHTML = window.archiveDossierMarkup(c, {
    esc,
    safeUrl,
    caseImage,
    reviewTone,
  });
  document.querySelector(".physical-reader").dataset.caseId = c.id;
  if (c.watch) {
    const watch = c.watch,
      url = new URL(watch.videoUrl);
    if (Number.isFinite(watch.timestampSeconds))
      url.searchParams.set("t", String(watch.timestampSeconds));
    const card = document.createElement("aside");
    card.className = "watch-episode";
    const heading = document.createElement("h4");
    heading.textContent = "Watch the broadcast";
    const episode = document.createElement("p");
    episode.textContent = [watch.episode, watch.channel]
      .filter(Boolean)
      .join(" · ");
    const anchor = document.createElement("a");
    anchor.href = url.href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.textContent = "Watch the linked case video on YouTube ↗";
    const note = document.createElement("p");
    note.className = "watch-note";
    note.textContent =
      watch.verificationType === "official-case-link"
        ? "Linked by the official series case record; checked " +
          watch.checked +
          ". Playback availability, upload metadata and segment timing have not been independently checked."
        : "Case match checked " +
          watch.checked +
          ". Full episode; no segment timestamp verified. Regional availability may vary. Historical broadcast findings may differ from the dated developments here.";
    const provenance = document.createElement("a");
    provenance.href = watch.sourceUrl;
    provenance.target = "_blank";
    provenance.rel = "noopener noreferrer";
    provenance.textContent = "Verify the case-to-video reference ↗";
    card.append(heading, episode, anchor, note, provenance);
    const watchTab = anchor.cloneNode(false);
    watchTab.className = "watch-here-tab";
    watchTab.setAttribute(
      "aria-label",
      "Watch " +
        c.title +
        " on YouTube. " +
        watch.episode +
        ". Opens in a new tab.",
    );
    watchTab.title = [watch.episode, watch.channel].filter(Boolean).join(" · ");
    watchTab.innerHTML =
      '<svg viewBox="0 0 24 18" aria-hidden="true"><rect x="0" y="1" width="24" height="16" rx="4" fill="#b44036"/><path d="M10 5.2 16 9 10 12.8Z" fill="#fff"/></svg><span>Watch here</span>';
    document.querySelector(".opening-story .file-photo")?.append(watchTab);
    document
      .querySelector("#page-sources .page-inner")
      ?.append(card.cloneNode(true));
  } else {
    const note = document.createElement("p");
    note.className = "review-note";
    note.textContent =
      "A matching authorized YouTube upload has not yet been indexed for this file.";
    document.querySelector("#page-sources .page-inner")?.append(note);
  }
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
  window.dispatchEvent(
    new CustomEvent("archive-caseopen", { detail: { case: c } }),
  );
  dialog.scrollTop = 0;
  if (!wasOpen) animateDialogEntrance(originRect);
  $("#close").focus();
}
$("#close").onclick = () => dialog.close();
dialog.addEventListener("close", () => {
  pendingAudioObserver?.disconnect();
 readerRequest++;
  window.archiveDossierCleanup?.();
  const returnTarget = dossierTrigger?.isConnected
    ? dossierTrigger
    : [...document.querySelectorAll(".folder")].find(
        (folder) => folder.dataset.id === dossierTriggerCaseId,
      );
  if (returnTarget && typeof returnTarget.focus === "function")
    requestAnimationFrame(() => returnTarget.focus({ preventScroll: true }));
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
  discoveryView = p.get("view") === "map" ? "map" : "folders";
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
      view: discoveryView === "map" ? "map" : "",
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
function discoverySignature() {
  return JSON.stringify([
    discoveryView,
    category,
    page,
    $("#search").value,
    $("#status-filter").value,
    $("#sort-filter").value,
    $("#review-filter").value,
  ]);
}
window.addEventListener("popstate", () => {
  clearTimeout(stateTimer);
  if (!cases.length) return;
  const previousDiscovery = discoverySignature();
  readDiscoveryState();
  if (discoverySignature() !== previousDiscovery) render();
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
      ? c.review.statusAsOf
        ? "finding as of " + c.review.statusAsOf
        : "finding date not established"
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
  if (r?.status === "Deceased fugitive identified") return "identified";
  if (
    [
      "Conviction affirmed; resentencing history",
      "Sentence and supervision completed",
      "Convicted; prison sentence",
    ].includes(r?.status)
  )
    return "solved";
  if (["Conviction upheld", "Convicted; life sentence"].includes(r?.status))
    return "solved";
  if (
    /sentencing pending|charge dismissed|conviction vacated/i.test(
      r?.status || "",
    )
  )
    return "pending";
  if (
    ["Partial forensic resolution", "Police administrative closure"].includes(
      r?.status,
    )
  )
    return "explained";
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
  if (f === "unconfirmed")
    return c.review?.status === "Not independently verified";
  if (f === "developments")
    return !!c.review?.developments?.some((d) => !d.isReviewSnapshot);
  return reviewTone(c.review) === f;
}
function latestUpdate(c) {
  return (
    (c.review?.developments || [])
      .filter((d) => !d.isReviewSnapshot)
      .map((d) => d.date)
      .sort()
      .at(-1) || ""
  );
}
const failedImages = new Set();
function unavailableImage(c) {
  return {
    url: "assets/splash-concepts/inside.webp",
    alt: "Original imagined roadside atmosphere; the source image is unavailable",
    caption:
      "Source image unavailable. Original atmospheric illustration, not this case's photograph, exact location, evidence or reconstruction.",
    kind: "ATMOSPHERIC ILLUSTRATION · SOURCE UNAVAILABLE",
    sourceUrl: c.url,
  };
}
function caseImage(c) {
  const context = caseContextArt.find((image) => image.id === c.id);
  let image = failedImages.has(c.id)
    ? context
    : c.review?.image ||
      caseImages.find((image) => image.id === c.id) ||
      context;
  if (!image) return unavailableImage(c);
  if(image.kind === "Original context illustration") image={credit:"Original archive illustration",rights:"AI-generated context, not a case photograph",sourceUrl:c.url,alt:"Original contextual illustration for "+c.title,...image};
  const displayKind = image.kind === "Original context illustration"
    ? "AI illustration · Not a case photo" : image.kind;
  return {
    url: image.url.startsWith("assets/case-context/")
      ? image.url
      : safeUrl(image.url),
    alt: image.alt || c.title,
    caption:
      (displayKind || "Authentic archival case image") +
      " · " +
      image.credit +
      " · " +
      image.rights +
      (image.captionNote || image.caption
        ? " · " + (image.captionNote || image.caption)
        : ""),
    sourceUrl: image.sourceUrl,
    licenseUrl: image.licenseUrl,
    kind: displayKind || "Authentic archival image",
  };
}
document.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (
      !(image instanceof HTMLImageElement) ||
      !image.dataset.caseId ||
      image.src.includes("/splash-concepts/inside.webp")
    )
      return;
    const c = cases.find((c) => c.id === image.dataset.caseId);
    if (!c) return;
    failedImages.add(c.id);
    const fallback = image.src.includes("/case-context/")
      ? unavailableImage(c)
      : caseImage(c);
    image.src = fallback.url;
    image.alt = fallback.alt;
    const label = image.closest(".folder-preview")?.querySelector("small");
    if (label) label.textContent = fallback.kind;
    const caption = image.closest("figure")?.querySelector("figcaption");
    if (caption) {
      caption.textContent = fallback.caption + " ";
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
const searchHero = document.querySelector(".hero");
if (searchHero && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("has-passed-hero", !entry.isIntersecting);
  }).observe(searchHero);
}

function applyDiscoveryView() {
  document.body.dataset.discoveryView = discoveryView;
  $("#atlas").hidden = discoveryView !== "map";
  $("#cards").hidden = discoveryView === "map";
  $("#pagination").hidden = discoveryView === "map";
  document
    .querySelectorAll("[data-view]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === discoveryView)),
    );
  window.dispatchEvent(
    new CustomEvent("archive-viewchange", { detail: { view: discoveryView } }),
  );
}
window.archiveSetView = (view) => {
  discoveryView = view === "map" ? "map" : "folders";
  applyDiscoveryView();
  writeDiscoveryState();
};
document
  .querySelectorAll("[data-view]")
  .forEach((b) => (b.onclick = () => {
    window.archiveSetView(b.dataset.view);
    if (b.dataset.view === "map") {
      requestAnimationFrame(() => {
        const atlas = $("#atlas");
        const heading = atlas.querySelector("h2");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
        atlas.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      });
    }
  }));
document
  .querySelectorAll('a[href="#atlas"]')
  .forEach((a) =>
    a.addEventListener("click", () => window.archiveSetView("map")),
  );
$("#category-quick").onchange = () => {
  category = $("#category-quick").value;
  page = 1;
  render();
};
$("#hero-search-form").onsubmit = (event) => {
  event.preventDefault();
  $("#search").value = $("#hero-search").value;
  page = 1;
  discoveryView = "folders";
  render();
  $("#archive").scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
  $("#search").focus({ preventScroll: true });
};
function renderDevelopments() {
  const curated = [
    ["tupac-shakur", "2026-10-13"],
    ["kristin-smart", "2026-01-14"],
    ["sharon-kinne", "2025-01-30"],
  ];
  $("#development-cards").innerHTML = curated
    .map(([id, date]) => {
      const c = cases.find((c) => c.id === id),
        d = c?.review?.developments?.find((d) => d.date === date);
      if (!d) return "";
      return `<button type="button" data-development="${esc(id)}"><time>${esc(date)}</time><strong>${esc(c.title)}</strong><span>${esc(d.title)}</span><small>${esc(d.source)} · Read finding ↗</small></button>`;
    })
    .join("");
  $("#new-developments").hidden = !$("#development-cards").children.length;
  document
    .querySelectorAll("[data-development]")
    .forEach((b) => (b.onclick = () => openCase(b.dataset.development)));
}

document
  .querySelector(".discovery-bar")
  .insertBefore(
    document.querySelector("#review-filter").closest("label"),
    document.querySelector(".discovery-view"),
  );

document.addEventListener("keydown", event => {
 if(event.key === "Escape" && !dialog.open) {
  clearTimeout(openingTimer);
  document.querySelectorAll(".folder.lifting,.folder.opening").forEach(folder=>{folder.classList.remove("lifting","opening");folder.removeAttribute("aria-busy");});
 }
});
