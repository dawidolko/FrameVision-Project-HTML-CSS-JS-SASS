/*
 * Runs before the first paint: puts the saved light or dark theme on <html>,
 * so the page never flashes in the wrong one. Without a saved choice the
 * stylesheet follows the system.
 */
(function () {
  try {
    var saved = localStorage.getItem("framevision.theme");
    if (saved === "light" || saved === "dark") document.documentElement.setAttribute("data-theme", saved);
  } catch {
    /* A blocked store only means the system theme applies. */
  }
  document.documentElement.classList.add("js");
})();
