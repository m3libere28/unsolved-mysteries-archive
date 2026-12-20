const cases = [
  {
    id: "01",
    title: "Patricia Meehan",
    category: "Missing persons",
    place: "Circle, Montana",
    year: "1989",
    status: "Unresolved",
    art: "",
    x: 31,
    y: 26,
    summary:
      "After a road collision near Circle, Patricia Meehan walked away. Her whereabouts remain unknown in the show's archive.",
    intro:
      "Patricia Meehan was last seen on April 20, 1989. The official series archive describes a collision on a rural Montana road, followed by her departure from the scene on foot.",
    timeline: [
      "April 20, 1989 — A collision occurs near Circle, Montana.",
      "After the collision — Witnesses see the driver walk away.",
      "Following five days — Ground and aerial searches find no trace, according to the series.",
    ],
    evidence:
      "The vehicle was traced to Meehan. The series records later reported sightings, but those reports do not establish her present whereabouts.",
    theories:
      "The show's historical account raises possible memory loss. That is a hypothesis, not a confirmed diagnosis or an established explanation for her disappearance.",
    sources: [
      {
        title: "Unsolved Mysteries — Patricia Meehan (listed Open)",
        url: "https://unsolved.com/gallery/patricia-meehan/",
      },
    ],
    reviewed: "2026-12-20",
  },
  {
    id: "02",
    title: "Berkshires UFO",
    category: "UFOs",
    place: "Berkshire County, Massachusetts",
    year: "1969",
    status: "Unresolved",
    art: "ufo",
    x: 82,
    y: 31,
    summary:
      "Residents recall unusual lights and encounters on a September evening. Their stories became a Netflix-era episode.",
    intro:
      "On September 1, 1969, residents in Berkshire County reported unusual aerial experiences. The series revisits accounts from people in Great Barrington and nearby Sheffield.",
    timeline: [
      "September 1, 1969 — Residents report unusual lights and encounters.",
      "2020 — The Netflix revival features the accounts in Berkshires UFO.",
    ],
    evidence:
      "The official episode account presents recollections from Tommy Warner, Melanie Baumann, the Reed family and Jane Green. This archive summarizes witness reports; it does not independently verify their extraordinary interpretations.",
    theories:
      "An unidentified sighting does not establish an extraterrestrial origin. The selected sources do not provide a conclusive physical explanation.",
    sources: [
      {
        title: "Unsolved Mysteries — Berkshires UFO",
        url: "https://unsolved.com/gallery/berkshires-ufo/",
      },
      {
        title: "Spectrum News — Berkshires episode announcement, June 22, 2020",
        url: "https://spectrumnews1.com/ca/la/news/2020/06/21/unsolved-mysteries-berkshires",
      },
    ],
    reviewed: "2026-12-20",
  },
  {
    id: "03",
    title: "Resurrection Mary",
    category: "Paranormal",
    place: "Justice, Illinois · Chicago area",
    year: "1939–1989",
    status: "Unresolved",
    art: "paranormal",
    x: 62,
    y: 37,
    summary:
      "A disappearing passenger near Resurrection Cemetery became one of the Chicago area's enduring ghost stories.",
    intro:
      "The series explores the Resurrection Mary legend through accounts of a young woman said to vanish near Resurrection Cemetery. These are reported experiences and folklore, rather than verified evidence of a haunting.",
    timeline: [
      "1939 — Jerry Palus dates his reported dance-hall encounter to this year.",
      "January 1979 — A cab driver reports a disappearing passenger near the cemetery.",
      "1980 and 1989 — Additional witnesses describe encounters in the series account.",
    ],
    evidence:
      "The episode relies on witness narratives and local folklore. The official page asks whether the story is a haunting or an urban myth; it does not establish a supernatural cause.",
    theories:
      "Folklore, mistaken perception and paranormal interpretations surround the story. No identity or supernatural explanation is confirmed here. Unresolved describes the legend, not an active criminal investigation.",
    sources: [
      {
        title: "Unsolved Mysteries — Resurrection Mary",
        url: "https://unsolved.com/gallery/resurrection-mary/",
      },
    ],
    reviewed: "2026-12-20",
  },
  {
    id: "04",
    title: "Mia Zapata",
    category: "Solved cases",
    place: "Seattle, Washington",
    year: "1993",
    status: "Solved",
    art: "solved",
    x: 17,
    y: 18,
    summary:
      "The Gits' singer was killed in 1993. Years later, a DNA match helped bring a conviction.",
    intro:
      "Mia Zapata, the 27-year-old singer of Seattle band the Gits, was killed on July 7, 1993. Her friends and the music community supported efforts to find answers.",
    timeline: [
      "July 7, 1993 — Zapata is killed in Seattle.",
      "About ten years later — A DNA database match leads to an arrest, according to the show's update.",
      "Case update — The series records a first-degree murder conviction and a 36-year sentence.",
    ],
    evidence:
      "The official series update identifies a DNA match as the breakthrough and records Jesus Mezquia's conviction. The archive marks the case solved.",
    theories:
      "The conviction supersedes the earlier speculative scenarios in the original broadcast. This summary does not repeat unsubstantiated allegations from the page's public comments.",
    sources: [
      {
        title: "Unsolved Mysteries — Mia Zapata, solved case update",
        url: "https://unsolved.com/gallery/mia-zapata/",
      },
    ],
    reviewed: "2026-12-20",
  },
];
let category = "All cases";
const filters = document.querySelector("#filters");
["All cases", ...new Set(cases.map((c) => c.category))].forEach((label) => {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = () => {
    category = label;
    render();
  };
  filters.append(b);
});
function render() {
  [...filters.children].forEach((b) => {
    b.classList.toggle("active", b.textContent === category);
    b.setAttribute("aria-pressed", b.textContent === category);
  });
  const q = document.querySelector("#search").value.trim().toLowerCase();
  const found = cases.filter(
    (c) =>
      (category === "All cases" || c.category === category) &&
      `${c.title} ${c.place} ${c.status} ${c.summary}`
        .toLowerCase()
        .includes(q),
  );
  document.querySelector("#cards").innerHTML = found
    .map(
      (c) =>
        `<button class="card" data-id="${c.id}"><div class="art ${c.art}"><span class="art-label">CASE FILE / ${c.id}</span></div><div class="card-body"><div class="meta"><span>${c.category.toUpperCase()}</span><span class="status ${c.status === "Solved" || c.status === "Explained" ? "resolved" : ""}">● ${c.status.toUpperCase()}</span></div><h3>${c.title}</h3><p>${c.summary}</p><div class="card-bottom"><span>${c.place} / ${c.year}</span><span>OPEN FILE ↗</span></div></div></button>`,
    )
    .join("");
  document.querySelector("#empty").hidden = found.length > 0;
  document
    .querySelectorAll(".card")
    .forEach((b) => (b.onclick = () => openCase(b.dataset.id)));
}
const dialog = document.querySelector("#detail");
function openCase(id) {
  const c = cases.find((c) => c.id === id);
  document.querySelector("#detail-body").innerHTML =
    `<p class="eyebrow">CASE FILE ${c.id} / ${c.category.toUpperCase()} / ${c.status.toUpperCase()}</p><h2 id="case-title">${c.title}</h2><p class="case-note">Status reflects the linked series archive, not live police records. Source notes reviewed ${c.reviewed}. Unresolved reports and witness accounts are not proof of a particular explanation.</p><p>${c.intro}</p><h3>Timeline</h3><ol>${c.timeline.map((t) => `<li>${t}</li>`).join("")}</ol><h3>What the record shows</h3><p>${c.evidence}</p><h3>What remains uncertain</h3><p>${c.theories}</p><h3>Sources & further reading</h3><ul class="sources">${c.sources.map((source) => `<li><a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title} ↗</a></li>`).join("")}</ul><p class="eyebrow">${c.place.toUpperCase()} · ${c.year}</p>`;
  dialog.showModal();
}
document.querySelector("#close").onclick = () => dialog.close();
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
document.querySelector("#search").addEventListener("input", render);
cases.forEach((c) => {
  const b = document.createElement("button");
  b.className =
    "pin" +
    (c.status === "Solved" || c.status === "Explained" ? " resolved" : "");
  b.style.left = c.x + "%";
  b.style.top = c.y + "%";
  b.textContent = c.id;
  b.setAttribute("aria-label", `Open ${c.title}`);
  b.onclick = () => openCase(c.id);
  document.querySelector("#markers").append(b);
});
let audio,
  oscillators = [],
  gain;
document.querySelector("#sound").onclick = async () => {
  const b = document.querySelector("#sound");
  b.disabled = true;
  try {
    if (!audio) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) throw new Error("Audio unavailable");
      audio = new AudioEngine();
      gain = audio.createGain();
      gain.gain.value = 0.025;
      gain.connect(audio.destination);
      [55, 82.41, 110.3].forEach((f) => {
        let o = audio.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        o.connect(gain);
        o.start();
        oscillators.push(o);
      });
    }
    if (b.getAttribute("aria-pressed") === "true") {
      await audio.suspend();
      b.setAttribute("aria-pressed", "false");
      b.textContent = "◉ Sound off";
    } else {
      await audio.resume();
      b.setAttribute("aria-pressed", "true");
      b.textContent = "◉ Sound on";
    }
  } catch (error) {
    b.setAttribute("aria-pressed", "false");
    b.textContent = "◉ Sound unavailable";
    b.title = "Atmospheric audio is unavailable in this browser.";
  } finally {
    b.disabled = false;
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && audio) {
    audio.suspend().catch(() => {});
    const b = document.querySelector("#sound");
    b.setAttribute("aria-pressed", "false");
    b.textContent = "◉ Sound off";
  }
});
render();
