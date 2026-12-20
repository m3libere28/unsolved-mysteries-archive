/* Lazy supplemental episode index. Subject groups are never promoted to verified case files. */
(() => {
  "use strict";
  const guide = document.querySelector("#broadcast-guide"),
    query = document.querySelector("#broadcast-query"),
    results = document.querySelector("#broadcast-results"),
    count = document.querySelector("#broadcast-count"),
    pager = document.querySelector("#broadcast-pagination");
  if (!guide) return;
  let groups = [],
    loaded = false,
    loading = false,
    page = 1;
  const size = 12,
    normalize = (s) =>
      s
        .toLocaleLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
  const node = (tag, value, cls) => {
    const n = document.createElement(tag);
    if (value) n.textContent = value;
    if (cls) n.className = cls;
    return n;
  };
  function render() {
    const term = normalize(query.value),
      matches = groups.filter((g) => normalize(g.title).includes(term));
    const pages = Math.max(1, Math.ceil(matches.length / size));
    page = Math.min(page, pages);
    results.replaceChildren();
    pager.replaceChildren();
    count.textContent = `${matches.length} matching subject groups · ${groups.length} indexed labels. Current outcomes have not been established by this episode index.`;
    for (const g of matches.slice((page - 1) * size, page * size)) {
      const article = node("article", "", "broadcast-result");
      article.append(node("h3", g.title));
      article.append(
        node(
          "p",
          `${g.entries.length} guide occurrence${g.entries.length === 1 ? "" : "s"} · First listed ${g.entries[0].date}. Updates and reruns may repeat a subject.`,
        ),
      );
      const linked = g.entries.find((e) => e.catalogId);
      if (linked) {
        const b = node("button", "Open matching gallery file →");
        b.type = "button";
        b.onclick = () => window.archiveOpenCase?.(linked.catalogId);
        article.append(b);
      } else
        article.append(
          node("small", "Alias review pending · No case status inferred"),
        );
      const a = node("a", "Read episode listing ↗");
      a.href = g.entries[0].source;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      article.append(a);
      results.append(article);
    }
    if (pages > 1) {
      for (const [text, delta] of [
        ["← Previous", -1],
        ["Next →", 1],
      ]) {
        const b = node("button", text);
        b.type = "button";
        b.disabled = delta < 0 ? page === 1 : page === pages;
        b.onclick = () => {
          page += delta;
          render();
          count.focus({ preventScroll: true });
        };
        pager.append(b);
      }
      pager.insertBefore(
        node("span", `Page ${page} of ${pages}`),
        pager.lastChild,
      );
    }
  }
  async function load() {
    if (loaded || loading) return;
    loading = true;
    count.textContent = "Loading historical episode labels…";
    try {
      const response = await fetch("research/broadcast-segments.json");
      if (!response.ok) throw Error();
      const records = await response.json(),
        index = new Map();
      for (const r of records) {
        const key = normalize(r.title);
        if (!key || !/^https:\/\/en\.wikipedia\.org\//.test(r.source)) continue;
        if (!index.has(key)) index.set(key, { title: r.title, entries: [] });
        index.get(key).entries.push(r);
      }
      groups = [...index.values()].sort((a, b) =>
        a.title.localeCompare(b.title),
      );
      for (const g of groups)
        g.entries.sort((a, b) => a.date.localeCompare(b.date));
      loaded = true;
      render();
    } catch {
      count.textContent =
        "The supplemental guide could not load. The gallery case files remain available.";
    } finally {
      loading = false;
    }
  }
  guide.addEventListener("toggle", () => {
    if (guide.open) load();
  });
  query.addEventListener("input", () => {
    page = 1;
    if (loaded) render();
    const url = new URL(location.href);
    query.value.trim()
      ? url.searchParams.set("guide", query.value.trim())
      : url.searchParams.delete("guide");
    history.replaceState(null, "", url);
  });
  count.tabIndex = -1;
  const initial = new URLSearchParams(location.search).get("guide");
  if (initial) {
    query.value = initial;
    guide.open = true;
    load();
  }
})();
