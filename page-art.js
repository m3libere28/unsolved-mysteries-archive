"use strict";
// Original editorial diagrams: source-derived information, never simulated evidence.
(() => {
  const E = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    );
  const hash = (s) => {
    let n = 2166136261;
    for (const c of String(s)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
  };
  const short = (s, n = 72) =>
    String(s || "").length > n
      ? String(s).slice(0, n - 1) + "…"
      : String(s || "");
  const lines = (text, max = 61) => {
    const result = [];
    let line = "";
    for (const word of String(text || "").split(/\s+/)) {
      if ((line + " " + word).trim().length > max && line) {
        result.push(line);
        line = word;
      } else line = (line + " " + word).trim();
    }
    if (line) result.push(line);
    return result;
  };
  const text = (s, x, y, cls = "", limit = 2, max = 61) =>
    `<text x="${x}" y="${y}" class="${cls}">${lines(s, max)
      .slice(0, limit)
      .map((l, i) => `<tspan x="${x}" dy="${i ? 22 : 0}">${E(l)}</tspan>`)
      .join("")}</text>`;
  const sourceList = (c) =>
    [
      { title: "Official series case record", url: c.url },
      ...(c.dossier?.sources || []),
      ...(c.detail?.sources || []),
      ...(c.review?.sources || []),
    ].filter((s, i, a) => s.url && a.findIndex((v) => v.url === s.url) === i);
  const domain = (url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "Source link";
    }
  };
  function mobilePlate(c, key) {
    let rows = [];
    if (key === "timeline" || key === "updates") {
      const events = (
        key === "updates"
          ? (c.review?.developments || []).filter((v) => !v.isReviewSnapshot)
          : c.dossier?.timeline || []
      )
        .filter((v) => v.date && v.title)
        .slice(0, 4);
      rows = events.length
        ? events.map((v) => ({ label: v.date, value: v.title }))
        : [
            {
              label: "RESEARCH LIMIT",
              value:
                key === "updates"
                  ? "No new development established in this file"
                  : "Source-dated timeline not yet indexed",
            },
          ];
    } else if (key === "record")
      rows = [
        { label: c.category, value: c.summary || c.dossier?.lede || c.title },
        {
          label: "PUBLIC LOCATION",
          value: c.location || "Not independently indexed",
        },
      ];
    else
      rows = [...new Set(sourceList(c).map((s) => domain(s.url)))]
        .slice(0, 5)
        .map((v) => ({ label: "SOURCE DOMAIN", value: v }));
    return `<div class="plate-mobile"><p class="plate-mobile-title">${E(c.title)}</p><ol>${rows.map((v) => `<li><span>${E(v.label)}</span><strong>${E(v.value)}</strong></li>`).join("")}</ol></div>`;
  }
  function plate(c, key, title, description, body, height = 310) {
    const uid = `art-${c.id}-${key}`;
    return `<figure class="chapter-plate chapter-plate-${key}" data-visual-kind="source-derived-diagram"><svg viewBox="0 0 720 ${height}" role="img" aria-labelledby="${E(uid)}-title ${E(uid)}-desc"><title id="${E(uid)}-title">${E(title)} — ${E(c.title)}</title><desc id="${E(uid)}-desc">${E(description)}</desc><path class="plate-rule" d="M26 42H694M26 ${height - 35}H694"/><text x="28" y="29" class="plate-kicker">${E(title.toUpperCase())}</text><text x="692" y="29" text-anchor="end" class="plate-code">${E(short(c.id.toUpperCase(), 29))}</text>${body}<text x="28" y="${height - 16}" class="plate-foot">EDITORIAL DIAGRAM · SOURCE-DERIVED · NOT CASE EVIDENCE</text></svg><figcaption>${E(description)}</figcaption></figure>`;
  }
  function chronology(c, key) {
    const updates = (c.review?.developments || []).filter(
      (v) => !v.isReviewSnapshot,
    );
    const events = key === "updates" ? updates : c.dossier?.timeline || [];
    const valid = events.filter((v) => v.date && v.title).slice(0, 4);
    const heading =
      key === "updates" ? "Dated findings" : "Sequence of the record";
    if (!valid.length) {
      const gap =
        key === "updates"
          ? "No new development established in this file"
          : "A source-dated historical sequence is not yet indexed";
      const note =
        key === "updates"
          ? c.review
            ? `Status finding: ${c.review.statusAsOf || "date not supplied"}. Live source checks are not new events.`
            : "Independent current review is pending."
          : c.detail?.timeline?.length
            ? "A narrative timeline is available below; its dates have not been independently structured."
            : "Read the original series account and linked sources below; no missing event is inferred.";
      return plate(
        c,
        key,
        heading,
        `${gap}. ${note}`,
        `<path class="plate-line plate-dashed" d="M65 124H655"/><circle class="plate-node" cx="65" cy="124" r="7"/><circle class="plate-open" cx="655" cy="124" r="7"/>${text(c.title, 66, 85, "plate-name", 1)}${text(gap, 65, 177, "plate-emphasis", 2, 56)}${text(note, 65, 232, "plate-small", 2, 72)}`,
        320,
      );
    }
    const h = 140 + valid.length * 84;
    const body =
      `<path class="plate-line" d="M70 84V${70 + valid.length * 84}"/>` +
      valid
        .map((v, i) => {
          const y = 88 + i * 84;
          return `<circle class="plate-node" cx="70" cy="${y}" r="6"/>${text(v.date, 94, y + 5, "plate-date", 1, 50)}${text(v.title, 94, y + 31, "plate-name", 2, 55)}`;
        })
        .join("");
    return plate(
      c,
      key,
      heading,
      `${valid.length} source-dated ${key === "updates" ? "findings" : "events"} shown from this file. ${events.length > 4 ? "Full chronology continues in the selectable text below." : "Read the text below for qualifications and source links."}`,
      body,
      h,
    );
  }
  function context(c) {
    const facts = (c.dossier?.facts || []).slice(0, 3);
    const sections = c.dossier?.sections || [];
    const rows = facts.length
      ? facts
      : [
          { label: "Archive category", value: c.category },
          {
            label: "Public location reference",
            value: c.location || "Not independently indexed",
          },
          {
            label: "Record scope",
            value: c.dossier
              ? "Expanded source-linked reading file"
              : c.detail
                ? "Historical series synopsis"
                : "Brief catalog record; independent synthesis pending",
          },
        ];
    const synopsis =
      c.dossier?.lede ||
      c.summary ||
      c.detail?.intro ||
      "This case appears in the official series archive.";
    const y = 195;
    const body =
      text(c.title, 35, 77, "plate-case", 2, 48) +
      text(synopsis, 36, 140, "plate-small", 3, 88) +
      rows
        .map(
          (f, i) =>
            `<path class="plate-fine" d="M36 ${y + 42 + i * 70}H681"/>${text(f.label.toUpperCase(), 36, y + 65 + i * 70, "plate-date", 1, 34)}${text(f.value, 271, y + 65 + i * 70, "plate-name", 2, 35)}`,
        )
        .join("");
    const kinds = [...new Set(sections.map((s) => s.kind).filter(Boolean))];
    return plate(
      c,
      "record",
      "Context of the record",
      `An editorial index of this case's recorded context${kinds.length ? "; the text distinguishes " + kinds.join(", ") + " material" : "; unindexed information remains explicitly marked"}. ${rows.map((f) => f.label + ": " + f.value).join(". ")}. This is not a map, photograph or reconstructed document.`,
      body,
      490,
    );
  }
  function provenance(c) {
    const sources = sourceList(c),
      groups = [...new Set(sources.map((s) => domain(s.url)))];
    const shown = groups.slice(0, 5),
      h = 190 + shown.length * 45;
    const body =
      `${text(c.title, 34, 81, "plate-case", 2, 47)}<path class="plate-line" d="M59 139V${135 + shown.length * 45}"/>` +
      shown
        .map(
          (s, i) =>
            `<path class="plate-fine" d="M59 ${147 + i * 45}H105"/><circle class="plate-node" cx="59" cy="${147 + i * 45}" r="4"/>${text(s, 118, 153 + i * 45, "plate-name", 1, 52)}`,
        )
        .join("") +
      text(
        `${sources.length} linked reference${sources.length === 1 ? "" : "s"} · ${groups.length} source domain${groups.length === 1 ? "" : "s"}`,
        34,
        h - 54,
        "plate-small",
        1,
      );
    return plate(
      c,
      "sources",
      "Where the record comes from",
      `Source-domain index for ${c.title}. ${sources.length} reference links are listed below. Shared domains do not establish independent corroboration${groups.length > 5 ? "; additional domains continue below" : ""}.`,
      body,
      h,
    );
  }
  function decorate(article, c) {
    if (article.dataset.pageArt === c.id) return;
    article.dataset.pageArt = c.id;
    article.style.setProperty("--paper-seed-x", `${hash(c.id) % 100}%`);
    article.style.setProperty(
      "--paper-seed-y",
      `${hash(c.id + "paper") % 100}%`,
    );
    const builders = {
      timeline: () => chronology(c, "timeline"),
      record: () => context(c),
      updates: () => chronology(c, "updates"),
      sources: () => provenance(c),
    };
    for (const [key, build] of Object.entries(builders)) {
      const inner = article.querySelector(`#page-${key} .page-inner`);
      if (!inner || inner.querySelector(".chapter-plate")) continue;
      const scratch = document.createElement("div");
      scratch.innerHTML = build();
      const node = scratch.firstElementChild,
        heading = inner.querySelector("h3");
      node
        .querySelector("svg")
        .insertAdjacentHTML("afterend", mobilePlate(c, key));
      node.querySelector("figcaption").textContent =
        "Editorial diagram from the linked record · not case evidence. Qualifications and source links continue below.";
      if (heading) heading.after(node);
      else inner.prepend(node);
    }
    const story = article.querySelector("#page-overview .page-inner");
    if (story && !story.querySelector("img"))
      story.insertAdjacentHTML("afterbegin", context(c));
    article.querySelectorAll(".dossier-page").forEach((p, i) => {
      p.dataset.paperWear = String(hash(c.id + ":" + i) % 6);
    });
    article.dispatchEvent(
      new CustomEvent("page-art-ready", {
        bubbles: true,
        detail: { caseId: c.id },
      }),
    );
  }
  function scan() {
    document.querySelectorAll("article.physical-reader").forEach((article) => {
      const id =
        article.dataset.caseId ||
        article.querySelector("img[data-case-id]")?.dataset.caseId;
      const c = (window.archiveCases || []).find((v) => v.id === id);
      if (c) decorate(article, c);
    });
  }
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      scan();
    });
  });
  const start = () => {
    observer.observe(document.querySelector("#detail") || document.body, {
      childList: true,
      subtree: true,
    });
    scan();
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
  window.archivePageArt = {
    decorate,
    sourceList,
    chronology,
    context,
    provenance,
  };
})();
