/*
 * A lens ring: an engraved scale that slides under a fixed mark. It is one
 * slider for assistive technology, and answers to dragging, tapping a value,
 * the two step buttons and the arrow, Home and End keys.
 * STEP: Width of one value on the scale, the same as in the stylesheet.
 */
const STEP = 56;

export class Dial {
  constructor(root, { values, label, onChange }) {
    this.values = values;
    this.label = label;
    this.onChange = onChange;
    this.index = 0;
    this.ring = root.querySelector(".dial__ring");
    this.scale = root.querySelector(".dial__scale");
    this.scale.replaceChildren(
      ...values.map((value) => {
        const tick = document.createElement("span");
        tick.textContent = label(value);
        return tick;
      }),
    );
    root.querySelectorAll("[data-step]").forEach((button) => {
      button.addEventListener("click", () => this.move(this.index + Number(button.dataset.step), true));
    });
    this.buttons = [...root.querySelectorAll("[data-step]")];
    this.ring.setAttribute("aria-valuemin", "0");
    this.ring.setAttribute("aria-valuemax", String(values.length - 1));
    this.ring.addEventListener("keydown", (event) => this.key(event));
    this.ring.addEventListener("pointerdown", (event) => this.grab(event));
    this.root = root;
    this.show();
  }

  key(event) {
    const to = { ArrowRight: this.index + 1, ArrowUp: this.index + 1, ArrowLeft: this.index - 1, ArrowDown: this.index - 1, Home: 0, End: this.values.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.move(to, true);
  }

  grab(event) {
    if (event.button || this.disabled) return;
    const startX = event.clientX;
    const startIndex = this.index;
    let moved = false;
    this.ring.setPointerCapture(event.pointerId);
    const drag = (e) => {
      const shift = e.clientX - startX;
      if (!moved && Math.abs(shift) < 5) return;
      moved = true;
      this.ring.classList.add("is-dragging");
      const place = Math.min(this.values.length - 0.7, Math.max(-0.3, startIndex - shift / STEP));
      this.scale.style.setProperty("--at", place);
      this.move(Math.round(place), true, true);
    };
    const drop = (e) => {
      this.ring.removeEventListener("pointermove", drag);
      this.ring.removeEventListener("pointerup", drop);
      this.ring.removeEventListener("pointercancel", drop);
      this.ring.classList.remove("is-dragging");
      if (!moved && e.type === "pointerup") {
        const box = this.ring.getBoundingClientRect();
        this.move(startIndex + Math.round((e.clientX - box.left - box.width / 2) / STEP), true);
      }
      this.show();
    };
    this.ring.addEventListener("pointermove", drag);
    this.ring.addEventListener("pointerup", drop);
    this.ring.addEventListener("pointercancel", drop);
  }

  move(to, tell = false, keepScale = false) {
    const index = Math.min(this.values.length - 1, Math.max(0, to));
    const changed = index !== this.index;
    this.index = index;
    this.show(keepScale);
    if (changed && tell) this.onChange(this.values[index]);
  }

  set(value) {
    const index = this.values.indexOf(value);
    if (index >= 0) this.move(index);
  }

  setDisabled(disabled) {
    this.disabled = disabled;
    this.root.classList.toggle("is-auto", disabled);
    this.ring.setAttribute("aria-disabled", String(disabled));
    this.ring.tabIndex = disabled ? -1 : 0;
    this.show();
  }

  show(keepScale) {
    if (!keepScale) this.scale.style.setProperty("--at", this.index);
    this.ring.setAttribute("aria-valuenow", String(this.index));
    this.ring.setAttribute("aria-valuetext", this.label(this.values[this.index]));
    [...this.scale.children].forEach((tick, i) => tick.classList.toggle("is-on", i === this.index));
    this.buttons.forEach((button) => {
      const next = this.index + Number(button.dataset.step);
      button.disabled = Boolean(this.disabled) || next < 0 || next >= this.values.length;
    });
  }
}
