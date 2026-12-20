(() => {
  "use strict";
  function remember() {
    try {
      localStorage.setItem("archive-entry-seen", "true");
    } catch {}
  }
  document
    .querySelectorAll('a[href^="index.html"]')
    .forEach((a) => a.addEventListener("click", remember));
  document.querySelector("form").addEventListener("submit", remember);
})();
