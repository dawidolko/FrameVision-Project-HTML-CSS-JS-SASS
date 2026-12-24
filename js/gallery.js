/*
 * Gallery: filters that live in the address and a lightbox that works with
 * the mouse, a swipe and the keyboard (arrows, Home, End, Escape).
 */
const wall = document.querySelector("[data-gallery]");
const chips = [...document.querySelectorAll("[data-filter]")];
const items = wall ? [...wall.querySelectorAll("[data-kind]")] : [];
const count = document.querySelector("[data-count]");
const box = document.getElementById("lightbox");
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11yp-motion");

let shown = items;
let current = 0;
let opener = null;

function apply(kind, remember) {
  const run = () => {
    shown = items.filter((item) => kind === "all" || item.dataset.kind === kind);
    items.forEach((item) => (item.hidden = !shown.includes(item)));
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.filter === kind)));
    count.textContent = `${shown.length} ${shown.length === 1 ? "photograph" : "photographs"}`;
  };
  if (remember && document.startViewTransition && !calm()) document.startViewTransition(run);
  else run();
  if (remember) {
    const url = new URL(location.href);
    if (kind === "all") url.searchParams.delete("kind");
    else url.searchParams.set("kind", kind);
    history.replaceState(null, "", url);
  }
}

function show(index) {
  current = (index + shown.length) % shown.length;
  const link = shown[current].querySelector("a");
  const source = link.querySelector("img");
  const image = box.querySelector("[data-large]");
  image.src = link.getAttribute("href");
  image.alt = source.alt;
  image.width = Number(source.getAttribute("width"));
  image.height = Number(source.getAttribute("height"));
  box.querySelector("[data-title]").textContent = shown[current].dataset.title;
  box.querySelector("[data-note]").textContent = shown[current].dataset.note;
  box.querySelector("[data-place]").textContent = `${current + 1} / ${shown.length}`;
  const plan = box.querySelector("[data-plan]");
  plan.href = `/plan/?kind=${shown[current].dataset.plan}`;
  for (const next of [current + 1, current - 1]) new Image().src = shown[(next + shown.length) % shown.length].querySelector("a").getAttribute("href");
}

if (wall && box) {
  chips.forEach((chip) => chip.addEventListener("click", () => apply(chip.dataset.filter, true)));
  const wanted = new URLSearchParams(location.search).get("kind");
  apply(chips.some((chip) => chip.dataset.filter === wanted) ? wanted : "all", false);

  wall.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    opener = link;
    show(shown.indexOf(link.closest("[data-kind]")));
    box.showModal();
  });
  box.querySelector("[data-prev]").addEventListener("click", () => show(current - 1));
  box.querySelector("[data-next]").addEventListener("click", () => show(current + 1));
  box.querySelector("[data-close]").addEventListener("click", () => box.close());
  box.addEventListener("click", (event) => event.target.hasAttribute("data-stage") && box.close());
  box.addEventListener("keydown", (event) => {
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: shown.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    show(to);
  });
  box.addEventListener("close", () => {
    const link = shown[current]?.querySelector("a") || opener;
    link?.focus();
  });
  let startX = null;
  box.addEventListener("pointerdown", (event) => (startX = event.pointerType === "mouse" ? null : event.clientX));
  box.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const shift = event.clientX - startX;
    if (Math.abs(shift) > 50) show(current + (shift < 0 ? 1 : -1));
    startX = null;
  });
}
