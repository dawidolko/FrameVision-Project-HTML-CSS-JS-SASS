/*
 * What every page shares: the wide menu, the phone sheet, the theme button,
 * the select component, short messages and the entrance of sections.
 * wideMenu: Wide menu: a button and the panel it opens.
 * selects: Select: the native control stays in the form and keeps the value; a button and a listbox take over
 * what is seen and used.
 */

const root = document.documentElement;

export function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) {
    box = document.createElement("div");
    box.className = "toast";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  box.textContent = "";
  requestAnimationFrame(() => {
    box.textContent = message;
    box.classList.add("is-on");
  });
  clearTimeout(box.timer);
  box.timer = setTimeout(() => box.classList.remove("is-on"), 4200);
}

function wideMenu() {
  const button = document.querySelector("[data-menu-button]");
  const panel = document.getElementById("menu-panel");
  if (!button || !panel) return;
  const set = (open, back) => {
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (!open && back) button.focus();
  };
  button.addEventListener("click", () => set(panel.hidden));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) set(false, true);
  });
  document.addEventListener("click", (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) set(false);
  });
  panel.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== button) set(false);
  });
}

function sheet() {
  const open = document.querySelector("[data-sheet-open]");
  const dialog = document.getElementById("sheet");
  if (!open || !dialog) return;
  open.addEventListener("click", () => {
    dialog.showModal();
    open.setAttribute("aria-expanded", "true");
  });
  dialog.addEventListener("close", () => open.setAttribute("aria-expanded", "false"));
  dialog.querySelector("[data-sheet-close]").addEventListener("click", () => dialog.close());
  matchMedia("(min-width: 1080px)").addEventListener("change", (event) => event.matches && dialog.open && dialog.close());
}

function theme() {
  const buttons = document.querySelectorAll("[data-theme-toggle]");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
  const name = () => {
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(isDark())));
    document.querySelector('meta[name="theme-color"]').content = isDark() ? "#191d1e" : "#e9eceb";
  };
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("framevision.theme", next);
      } catch {
        /* A blocked store only means the choice lasts for this page. */
      }
      name();
    }),
  );
  system.addEventListener("change", name);
  name();
}

let selects = 0;
export function enhanceSelect(native) {
  selects += 1;
  const id = native.id || `select-${selects}`;
  const label = document.querySelector(`label[for="${native.id}"]`);
  const box = document.createElement("div");
  box.className = "select";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "select__button";
  button.id = `${id}-button`;
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", `${id}-list`);
  if (label) {
    label.id ||= `${id}-label`;
    button.setAttribute("aria-labelledby", label.id);
    label.addEventListener("click", (event) => {
      event.preventDefault();
      button.focus();
    });
  }
  button.innerHTML = '<span class="select__value"></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg>';
  const list = document.createElement("ul");
  list.className = "select__list";
  list.id = `${id}-list`;
  list.setAttribute("role", "listbox");
  if (label) list.setAttribute("aria-labelledby", label.id);
  list.hidden = true;
  let active = 0;
  let typed = "";
  let typing;

  const rows = () => [...list.children];
  const show = () => (button.querySelector(".select__value").textContent = native.selectedOptions[0]?.textContent || "");
  const fill = () => {
    list.replaceChildren(
      ...[...native.options].map((option, index) => {
        const row = document.createElement("li");
        row.id = `${id}-option-${index}`;
        row.className = "select__option";
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(option.selected));
        row.innerHTML = '<span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
        row.firstElementChild.textContent = option.textContent;
        row.addEventListener("click", () => choose(index));
        row.addEventListener("pointermove", () => mark(index));
        return row;
      }),
    );
  };
  const mark = (index) => {
    active = Math.min(native.options.length - 1, Math.max(0, index));
    rows().forEach((row, i) => row.classList.toggle("is-active", i === active));
    button.setAttribute("aria-activedescendant", `${id}-option-${active}`);
    rows()[active]?.scrollIntoView({ block: "nearest" });
  };
  const set = (open) => {
    if (open === !list.hidden) return;
    list.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (open) {
      const room = innerHeight - button.getBoundingClientRect().bottom;
      list.classList.toggle("is-above", room < 260 && button.getBoundingClientRect().top > room);
      fill();
      mark(native.selectedIndex);
    } else button.removeAttribute("aria-activedescendant");
  };
  const choose = (index) => {
    set(false);
    if (native.selectedIndex === index) return;
    native.selectedIndex = index;
    show();
    native.dispatchEvent(new Event("change", { bubbles: true }));
  };
  button.addEventListener("click", () => set(list.hidden));
  button.addEventListener("keydown", (event) => {
    const open = !list.hidden;
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      set(false);
    } else if (["Enter", " "].includes(event.key) && open) {
      event.preventDefault();
      choose(active);
    } else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      if (open) mark(active + (event.key === "ArrowDown" ? 1 : -1));
      else set(true);
    } else if (["Home", "End"].includes(event.key)) {
      event.preventDefault();
      set(true);
      mark(event.key === "Home" ? 0 : native.options.length - 1);
    } else if (event.key === "Tab") set(false);
    else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey) {
      clearTimeout(typing);
      typed += event.key.toLowerCase();
      typing = setTimeout(() => (typed = ""), 600);
      const hit = [...native.options].findIndex((option) => option.textContent.toLowerCase().startsWith(typed));
      if (hit >= 0) {
        set(true);
        mark(hit);
      }
    }
  });
  document.addEventListener("click", (event) => !box.contains(event.target) && set(false));
  button.addEventListener("blur", () => setTimeout(() => !box.contains(document.activeElement) && set(false), 120));
  native.before(box);
  box.append(button, list, native);
  native.tabIndex = -1;
  native.setAttribute("aria-hidden", "true");
  native.classList.add("select__native");
  native.refresh = show;
  show();
}

wideMenu();
sheet();
theme();
document.querySelectorAll("select[data-select]").forEach(enhanceSelect);
document.querySelectorAll("[data-year]").forEach((node) => (node.textContent = new Date().getFullYear()));
