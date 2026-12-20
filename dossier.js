"use strict";
// Selectable, source-linked DOM reading remains independent of the 3D illustration.
window.archiveDossierMarkup = (c, helpers) => {
  const { esc: e, safeUrl: safe, caseImage, reviewTone } = helpers;
  const rich = c.dossier,
    d = c.detail,
    r = c.review,
    picture = caseImage(c);
  const link = (s) =>
    `<a href="${e(safe(s.url))}" target="_blank" rel="noopener noreferrer">${e(s.title)} ↗</a>`;
  const sources = [
    { title: "Official series case record", url: c.url },
    ...(rich?.sources || []),
    ...(d?.sources || []),
    ...(r?.sources || []),
  ].filter((s, i, a) => a.findIndex((x) => x.url === s.url) === i);
  const facts = rich?.facts || [
    { label: "Archive category", value: c.category },
    {
      label: "Public location reference",
      value: c.location || "Not yet independently indexed",
    },
    {
      label: "Source review",
      value: r ? "Checked " + r.checked : "Awaiting independent review",
    },
  ];
  const image = `<figure class="file-photo"><img data-case-id="${e(c.id)}" src="${e(picture.url)}" alt="${e(picture.alt)}"><figcaption><details class="photo-credit"><summary>${e(picture.kind)} · credit & license</summary>${e(picture.caption)}${picture.sourceUrl ? " · " + link({ title: "Image source", url: picture.sourceUrl }) : ""}${picture.licenseUrl ? " · " + link({ title: "License", url: picture.licenseUrl }) : ""}</details></figcaption></figure>`;
  const overview = rich?.overview || [
    d?.intro || c.summary || "The official series archive includes this case.",
  ];
  let timeline = (rich?.timeline || []).filter(
    (t) => !(r?.developments || []).some((u) => u.text === t.text),
  );
  const timelineHtml = timeline.length
    ? `<ol class="story-timeline">${timeline.map((t) => `<li><time>${e(t.date)}</time><h4>${e(t.title)}</h4><p>${e(t.text)}</p></li>`).join("")}</ol>`
    : d?.timeline
      ? `<ol class="story-timeline">${d.timeline.map((t) => `<li><p>${e(t)}</p></li>`).join("")}</ol>`
      : '<p class="review-note">The historical timeline has not yet been expanded in this file. Source-dated later findings appear on the Updates page.</p>';
  const kindLabels = {
    documented: "DOCUMENTED RECORD",
    reported: "REPORTED ACCOUNT",
    disputed: "DISPUTED INTERPRETATION",
    official: "OFFICIAL FINDING",
  };
  const record = rich?.sections?.length
    ? rich.sections
        .map(
          (s) =>
            `<section class="evidence-section" data-kind="${e(s.kind)}"><p class="evidence-kind">${kindLabels[s.kind] || "SOURCE-BASED CONTEXT"}</p><h4>${e(s.title)}</h4>${s.paragraphs.map((p) => `<p>${e(p)}</p>`).join("")}<p class="section-sources">${(s.sources || []).map(link).join(" · ")}</p></section>`,
        )
        .join("")
    : d
      ? `<h4>What the original record shows</h4><p>${e(d.evidence)}</p><h4>Limits of the original account</h4><p>${e(d.theories)}</p>`
      : '<p class="review-note">This is a brief catalog file. Its historical evidence and competing interpretations have not yet been independently synthesized here. No missing detail should be inferred.</p>';
  const updates = r?.developments?.length
    ? r.developments
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(
          (u) =>
            `<article class="development"><time>${e(u.date)}</time><h4>${e(u.title)}</h4><p>${e(u.text)}</p>${link({ title: u.source, url: u.url })}</article>`,
        )
        .join("")
    : '<p class="review-note">Later developments have not yet been independently verified for this file. Lack of a recorded update does not establish that the case remains unresolved.</p>';
  const statusHtml = `<section class="status-panel compact-status" data-tone="${reviewTone(r)}" aria-label="Current status review"><p class="status-kicker">SOURCE-DATED STATUS FINDING</p><h3 class="status-title">${e(r?.status || "Awaiting independent review")}</h3><div class="status-dates">${r ? '<span>Finding: <time datetime="' + e(r.statusAsOf) + '">' + e(r.statusAsOf) + '</time></span><span>Checked: <time datetime="' + e(r.checked) + '">' + e(r.checked) + "</time></span>" : "<span>Not yet independently source-reviewed</span>"}</div><details class="status-rationale"><summary>Finding details & limits</summary><p>${e(r?.statusSummary || "This file has not yet been checked against independent current sources. The show label does not establish present status.")}</p></details></section><p class="official-status">Historical series label: <strong>${e(c.status)}</strong> · Independent finding above.</p>`;
  const openingLead = rich?.lede || overview[0],
    remainingOverview = rich?.lede ? overview : overview.slice(1);

  const pages = [
    {
      key: "overview",
      label: "Overview",
      html: `${statusHtml}<div class="opening-story"><div class="opening-copy"><h3>Inside this case</h3><p class="dossier-lede">${e(openingLead)}</p></div>${image}</div>${remainingOverview.map((p) => "<p>" + e(p) + "</p>").join("")}${!rich ? '<p class="review-note">' + (d ? "Expanded historical synopsis" : "Brief catalog synopsis") + " · A full in-depth reading file is still being researched.</p>" : ""}<dl class="case-facts">${facts.map((f) => "<div><dt>" + e(f.label) + "</dt><dd>" + e(f.value) + "</dd></div>").join("")}</dl>`,
    },
    {
      key: "timeline",
      label: "Timeline",
      html: `<h3>How the story unfolded</h3>${timelineHtml}`,
    },
    {
      key: "record",
      label: "The record",
      html: `<h3>Accounts, evidence & explanations</h3>${record}`,
    },
    {
      key: "updates",
      label: "Updates",
      html: `<h3>Developments beyond the original story</h3><p class="review-note">${r ? "Sources checked " + e(r.checked) + ". Findings retain their own dates; a live notice check is not a new investigative announcement." : "Current independent source review is pending."}</p><section class="developments">${updates}</section>`,
    },
    {
      key: "sources",
      label: "Sources",
      html: `<h3>Verify the record</h3><p>This file is an original synthesis. These references let you examine the underlying reporting, documents and source photographs.</p><ul class="sources">${sources.map((s) => "<li>" + link(s) + "</li>").join("")}</ul><div class="source-photo-link">${c.imageUrl ? link({ title: "Open actual case image at its original source", url: c.imageUrl }) + "<br>" : ""}${link({ title: "Original photographs and official series account", url: c.url })}<span>Third-party source photographs are linked rather than copied where reuse permission has not been established.</span></div>${rich ? `<p class="review-note">Reading file reviewed ${e(rich.reviewed)}. Claims remain limited to the cited evidence; findings remain limited to the dated source record.</p>` : ""}`,
    },
  ];
  return `<article class="case-file physical-reader"><span class="reader-visible-tab" aria-hidden="true">${e(c.category)}</span><div id="folder-stage" aria-hidden="true"></div><div class="reader-closed-cover" aria-hidden="true"><span class="reader-folder-tab">${e(c.category)}</span><p class="reader-cover-label">UNSOLVED MYSTERIES / CASE FILE</p><h2>${e(c.title)}</h2><p class="reader-cover-status">${e(r?.status || "CURRENT STATUS NOT REVIEWED")}</p><div class="reader-cover-photo"><img src="${e(picture.url)}" alt=""><span>${e(picture.kind)}</span></div><p class="reader-cover-note">${e(r ? "source check " + r.checked : "source review pending")}</p></div><div class="reader-content"><header class="file-heading"><p class="eyebrow">${e(c.category)} / ${rich ? "IN-DEPTH FILE" : "RESEARCH IN PROGRESS"}</p><h2 id="case-title">${e(c.title)}</h2></header><nav class="dossier-tabs" role="tablist" aria-label="Case reading pages">${pages.map((p, i) => `<button role="tab" type="button" id="tab-${p.key}" aria-controls="page-${p.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-page="${i}">${p.label}</button>`).join("")}</nav><div class="sheet-window">${pages.map((p, i) => `<section class="dossier-page" id="page-${p.key}" role="tabpanel" aria-labelledby="tab-${p.key}" tabindex="0" ${i ? "hidden" : ""}><div class="page-inner">${p.html}</div></section>`).join("")}</div><footer class="reader-footer"><div class="chapter-controls"><button id="chapter-previous" type="button" disabled>← Previous page</button><span id="chapter-count" role="status">Page 1 of ${pages.length}</span><button id="chapter-next" type="button">Next: Timeline →</button></div><div class="detail-actions"><button id="copy-case">Copy case link</button><button id="related-case">Explore a related case →</button></div><p class="reader-art-note">Independent fan case file · Original interface materials · Source photographs credited on the reading pages</p></footer></div></article>`;
};
window.bindArchiveDossier = (c) => {
  const reader = document.querySelector(".physical-reader"),
    stage = document.querySelector("#folder-stage");
  const tabs = [...document.querySelectorAll('.dossier-tabs [role="tab"]')],
    panels = [...document.querySelectorAll(".dossier-page")];
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let page = 0,
    revealTimer,
    flipTimer,
    disposed = false;
  const reveal = () => {
    if (disposed || !reader.isConnected) return;
    reader.classList.add("is-revealed");
    panels[page].classList.remove("page-waiting");
    clearTimeout(revealTimer);
  };
  const revealPage = () => {
    if (disposed) return;
    panels[page].classList.remove("page-waiting");
    clearTimeout(flipTimer);
  };
  function choose(index, focus = false) {
    const next = Math.max(0, Math.min(tabs.length - 1, index));
    if (next === page) return;
    const direction = next > page ? 1 : -1;
    page = next;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === page));
      tab.tabIndex = i === page ? 0 : -1;
      panels[i].hidden = i !== page;
    });
    panels[page].querySelector(".page-inner").scrollTop = 0;
    document.querySelector("#chapter-previous").disabled = page === 0;
    document.querySelector("#chapter-next").disabled = page === tabs.length - 1;
    document.querySelector("#chapter-next").textContent =
      page < tabs.length - 1
        ? "Next: " + tabs[page + 1].textContent + " →"
        : "End of file";
    document.querySelector("#chapter-count").textContent =
      "Page " + (page + 1) + " of " + tabs.length;
    if (focus) tabs[page].focus();
    if (!reduced() && stage.querySelector("canvas")) {
      panels[page].classList.remove("page-waiting");
      window.archiveFolder3D?.flip(direction, page);
      clearTimeout(flipTimer);
      flipTimer = setTimeout(revealPage, 800);
    } else if (!reduced() && panels[page].animate) {
      panels[page].animate(
        [
          { opacity: 0, transform: "perspective(1000px) rotateX(-9deg)" },
          { opacity: 1, transform: "perspective(1000px) rotateX(0)" },
        ],
        { duration: 280, easing: "ease-out" },
      );
    }
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => choose(i);
    tab.onkeydown = (event) => {
      let index;
      if (event.key === "ArrowRight") index = (page + 1) % tabs.length;
      else if (event.key === "ArrowLeft")
        index = (page + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") index = 0;
      else if (event.key === "End") index = tabs.length - 1;
      if (index !== undefined) {
        event.preventDefault();
        choose(index, true);
      }
    };
  });
  document.querySelector("#chapter-previous").onclick = () =>
    choose(page - 1, true);
  document.querySelector("#chapter-next").onclick = () =>
    choose(page + 1, true);
  window.archiveDossierCleanup = () => {
    disposed = true;
    clearTimeout(revealTimer);
    clearTimeout(flipTimer);
    window.archiveFolder3D?.dispose();
  };
  function pageText(panel) {
    const clone = panel.cloneNode(true);
    clone
      .querySelectorAll("h1,h2,h3,h4,p,li,time,figcaption,dt,dd")
      .forEach((node) => node.append(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  const picture = window.archiveCaseImage?.(c);
  if (reduced() || !window.archiveFolder3D) {
    reader.classList.add("model-ready");
    reveal();
    return;
  }
  revealTimer = setTimeout(() => {
    if (!reader.classList.contains("is-revealed")) {
      window.archiveFolder3D?.dispose();
      reader.classList.add("model-ready");
      reveal();
    }
  }, 2500);
  window.archiveFolder3D.open({
    title: c.title,
    id: c.id,
    category: c.category,
    currentStatus: c.review?.status || "Current status not reviewed",
    pageCount: panels.length,
    pageLabels: tabs.map((t) => t.textContent),
    pageData: panels.map((panel, i) => ({
      label: tabs[i].textContent,
      title: c.title,
      text: pageText(panel),
      pictureUrl: i === 0 ? picture?.url : null,
      pictureCaption: i === 0 ? picture?.caption : null,
    })),
    pictureUrl: picture?.url,
    pictureCaption: picture?.caption,
    element: stage,
    onReady: () => {
      clearTimeout(revealTimer);
      revealTimer = setTimeout(() => {
        if (!disposed && !reader.classList.contains("model-ready")) {
          window.archiveFolder3D?.dispose();
          reader.classList.add("model-ready");
          reveal();
        }
      }, 8000);
    },
    onPaint: () => {
      if (!disposed) {
        clearTimeout(revealTimer);
        reader.classList.add("model-ready");
      }
    },
    onReveal: reveal,
    onComplete: reveal,
    onFlipReveal: revealPage,
    onFlipComplete: revealPage,
  });
};
