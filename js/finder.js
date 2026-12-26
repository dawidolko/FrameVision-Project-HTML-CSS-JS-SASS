/*
 * The working viewfinder: joins the lens renderer, the three rings, the focus
 * points, the meter and the roll of pictures taken. Settings and small copies
 * of the pictures stay on the visitor's device.
 * defaults: The simulator starts from a plain middle setting, so that no assignment is solved for the
 * visitor.
 * Without WebGL2 the still photograph stays and only its brightness follows the rings.
 * readOutline: A small copy of the sitter's transparency, to know what a focus point lies on.
 * save: Draws the chosen picture again at full size, then goes back to the live view.
 */
import { APERTURES, ASSIGNMENTS, ISOS, SHUTTERS, autoShutter, depthOfField, meter, meterLabel, shakeShare, shutterLabel } from "./lib/exposure.js";
import { POINTS, SCENES, roomDistance } from "./lib/scenes.js";
import { Dial } from "./dial.js";
import { Lens } from "./lens.js";
import { toast } from "./ui.js";

const ROLL_KEY = "framevision.roll";
const DONE_KEY = "framevision.assignments";
const ROLL_SIZE = 8;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11yp-motion");

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* A full or blocked store only means the roll lasts for this page. */
  }
}

export class Finder {
  constructor(root) {
    this.root = root;
    this.find = (selector) => root.querySelector(selector);
    this.frame = this.find(".finder__frame");
    this.canvas = this.find("canvas");
    this.sceneId = "studio";
    this.tripod = false;
    this.auto = true;
    this.lab = Boolean(this.find("[data-assignments]"));
    this.settings = this.defaults();
    this.spot = POINTS[SCENES.studio.point];
    this.roll = read(ROLL_KEY, []).slice(0, ROLL_SIZE);
    this.done = new Set(read(DONE_KEY, []));
    this.outline = null;
    this.view = null;
    this.buildPoints();
    this.buildDials();
    this.wire();
    this.update();
    this.drawRoll();
    this.drawAssignments();
    this.start();
  }

  get scene() {
    return SCENES[this.sceneId];
  }

  defaults() {
    return { ...this.scene.settings, ...(this.lab ? { aperture: 5.6 } : {}) };
  }

  async start() {
    try {
      this.lens = new Lens(this.canvas);
      await this.lens.load(this.scene);
    } catch {
      this.lens = null;
      this.root.classList.add("is-still");
      this.update();
      return;
    }
    this.readOutline();
    this.update();
    new ResizeObserver(() => this.fit()).observe(this.frame);
    this.fit();
    this.canvas.addEventListener("webglcontextlost", () => {
      this.root.classList.remove("is-live");
    });
    if (!calm()) this.view = { ...this.target(), focus: this.target().focus * 0.55 };
    this.animate();
    requestAnimationFrame(() => this.root.classList.add("is-live"));
  }

  fit() {
    if (!this.lens) return;
    const box = this.frame.getBoundingClientRect();
    if (!box.width) return;
    this.lens.resize(box.width, box.height, Math.min(devicePixelRatio || 1, 1600 / box.width, 2));
    this.paint();
  }

  readOutline() {
    this.outline = null;
    if (!this.scene.front) return;
    const image = this.lens.image(this.scene.front);
    const small = document.createElement("canvas");
    small.width = 150;
    small.height = 100;
    const context = small.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, 150, 100);
    this.outline = context.getImageData(0, 0, 150, 100).data;
  }

  onFront([x, y]) {
    if (!this.scene.front) return false;
    if (!this.outline) return x > 0.27 && x < 0.6 && y > 0.12;
    const px = Math.min(149, Math.max(0, Math.round(x * 149)));
    const py = Math.min(99, Math.max(0, Math.round(y * 99)));
    return this.outline[(py * 150 + px) * 4 + 3] > 120;
  }

  distance() {
    return this.onFront(this.spot) ? this.scene.frontDistance : roomDistance(this.scene, ...this.spot);
  }

  buildPoints() {
    const group = this.find(".finder__points");
    this.points = POINTS.map(([x, y], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "finder__point";
      button.style.left = `${x * 100}%`;
      button.style.top = `${y * 100}%`;
      button.setAttribute("role", "radio");
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.focusOn(POINTS[index], index);
      });
      button.addEventListener("keydown", (event) => this.pointKey(event, index));
      return button;
    });
    group.replaceChildren(...this.points);
  }

  pointKey(event, index) {
    const column = index % 5;
    const row = Math.floor(index / 5);
    const to = {
      ArrowRight: row * 5 + Math.min(4, column + 1),
      ArrowLeft: row * 5 + Math.max(0, column - 1),
      ArrowDown: Math.min(2, row + 1) * 5 + column,
      ArrowUp: Math.max(0, row - 1) * 5 + column,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.points[to].focus();
    this.focusOn(POINTS[to], to);
  }

  buildDials() {
    const make = (name, values, label) =>
      new Dial(this.find(`[data-dial="${name}"]`), {
        values,
        label,
        onChange: (value) => {
          this.settings[name] = value;
          this.update();
        },
      });
    this.dials = {
      aperture: make("aperture", APERTURES, (value) => `f/${value}`),
      shutter: make("shutter", SHUTTERS, shutterLabel),
      iso: make("iso", ISOS, String),
    };
  }

  wire() {
    this.frame.addEventListener("click", (event) => {
      const box = this.frame.getBoundingClientRect();
      this.focusOn([(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height], -1);
    });
    this.root.querySelectorAll("[data-scene]").forEach((input) =>
      input.addEventListener("change", () => input.checked && this.setScene(input.value)),
    );
    this.root.querySelectorAll("[data-mode]").forEach((input) =>
      input.addEventListener("change", () => {
        if (!input.checked) return;
        this.auto = input.value === "auto";
        this.update();
      }),
    );
    this.find("[data-tripod]")?.addEventListener("change", (event) => {
      this.tripod = event.target.checked;
      this.update();
    });
    this.find("[data-shoot]").addEventListener("click", () => this.shoot());
    this.find("[data-clear]")?.addEventListener("click", () => {
      this.roll = [];
      write(ROLL_KEY, this.roll);
      this.drawRoll();
      this.find("[data-shoot]").focus();
    });
  }

  async setScene(id, settings) {
    this.sceneId = id;
    this.settings = settings ? { ...settings } : this.defaults();
    if (!settings) this.spot = POINTS[this.scene.point];
    if (id === "barber" && !settings) this.setTripod(false);
    this.root.dataset.scene = id;
    const still = this.find(".finder__still");
    if (still) still.src = id === "studio" ? "/img/photos/studio-portrait-1500.webp" : this.scene.back;
    this.root.querySelectorAll("[data-scene]").forEach((input) => (input.checked = input.value === id));
    if (this.lens) {
      try {
        await this.lens.load(this.scene);
      } catch {
        toast("The picture could not be loaded. Check the connection and try again.");
        return;
      }
      if (this.sceneId !== id) return;
      this.readOutline();
      this.view = null;
    }
    this.update();
  }

  setTripod(on) {
    this.tripod = on;
    const input = this.find("[data-tripod]");
    if (input) input.checked = on;
  }

  focusOn(spot, index) {
    this.spot = spot;
    this.root.classList.remove("is-locked");
    void this.frame.offsetWidth;
    this.update(index);
  }

  target() {
    const shake = shakeShare(this.scene.focal, this.settings.shutter, this.tripod);
    return { aperture: this.settings.aperture, focus: this.distance(), ev: this.meter(), iso: this.settings.iso, shake };
  }

  meter() {
    return meter(this.settings, this.scene.ev);
  }

  update(pointIndex) {
    if (this.auto) this.settings.shutter = autoShutter(this.settings, this.scene.ev);
    const { aperture, shutter, iso } = this.settings;
    Object.entries(this.dials).forEach(([name, dial]) => dial.set(this.settings[name]));
    this.dials.shutter.setDisabled(this.auto);

    const chosen = pointIndex ?? POINTS.findIndex((point) => point[0] === this.spot[0] && point[1] === this.spot[1]);
    this.points.forEach((button, index) => {
      const on = index === chosen;
      button.setAttribute("aria-checked", String(on));
      button.tabIndex = on || (chosen < 0 && index === 7) ? 0 : -1;
      const place = POINTS[index];
      const what = this.onFront(place) ? "the sitter" : `the room, ${roomDistance(this.scene, ...place).toFixed(1)} m away`;
      button.setAttribute("aria-label", `Focus point ${(index % 5) + 1} of row ${Math.floor(index / 5) + 1}, on ${what}`);
    });
    const mark = this.find(".finder__mark");
    mark.style.left = `${this.spot[0] * 100}%`;
    mark.style.top = `${this.spot[1] * 100}%`;
    this.root.classList.add("is-locked");

    const off = this.meter();
    const distance = this.distance();
    this.text("aperture", `f/${aperture}`);
    this.text("shutter", shutterLabel(shutter));
    this.text("iso", `ISO ${iso}`);
    this.text("distance", `${distance.toFixed(1)} m`);
    this.text("meter", meterLabel(off));
    this.root.style.setProperty("--meter", Math.max(-3, Math.min(3, off)));
    this.root.style.setProperty("--still-light", Math.pow(2, off / 2.2).toFixed(3));
    this.root.dataset.exposure = Math.abs(off) < 0.35 ? "ok" : off > 0 ? "over" : "under";

    const depth = depthOfField(this.scene.focal, aperture, distance);
    const metres = (value) => (value === Infinity ? "the horizon" : `${value.toFixed(2)} m`);
    this.text("depth", depth.far === Infinity ? "to the horizon" : depth.total < 1 ? `${(depth.total * 100).toFixed(depth.total < 0.2 ? 1 : 0)} cm` : `${depth.total.toFixed(1)} m`);
    this.text("depth-range", `Sharp from ${metres(depth.near)} to ${metres(depth.far)}`);
    this.text("lens", `${this.scene.focal} mm`);
    const shake = shakeShare(this.scene.focal, shutter, this.tripod);
    this.text("advice", this.advice(off, shake, iso));
    this.check(off, shake);

    if (this.lens) {
      if (calm() || !this.view) this.view = this.target();
      this.animate();
    }
  }

  advice(off, shake, iso) {
    if (off > 0.35) return this.auto ? "The shutter is at its fastest. Close the aperture or lower the ISO." : "Too much light. Close the aperture, shorten the time or lower the ISO.";
    if (off < -0.35) return this.auto ? "The shutter is at its slowest. Open the aperture or raise the ISO." : "Too little light. Open the aperture, lengthen the time or raise the ISO.";
    if (shake > 0) return `Hands shake at ${shutterLabel(this.settings.shutter)}. Use the tripod or a time of 1/${this.scene.focal} or faster.`;
    if (iso >= 3200) return "Correct, but grainy. A wider aperture or a slower time would let you lower the ISO.";
    return "Correct and steady. Press the shutter.";
  }

  text(name, value) {
    this.root.querySelectorAll(`[data-read="${name}"]`).forEach((node) => {
      if (node.textContent !== value) node.textContent = value;
    });
  }

  animate() {
    if (this.running || !this.lens) return;
    this.running = true;
    const step = () => {
      const goal = this.target();
      let moving = false;
      if (!this.view || calm()) this.view = goal;
      else {
        for (const key of Object.keys(goal)) {
          const gap = goal[key] - this.view[key];
          if (Math.abs(gap) > Math.abs(goal[key]) * 0.004 + 0.0002) {
            this.view[key] += gap * 0.2;
            moving = true;
          } else this.view[key] = goal[key];
        }
      }
      this.paint();
      if (moving) requestAnimationFrame(step);
      else this.running = false;
    };
    requestAnimationFrame(step);
  }

  paint() {
    if (this.lens && this.view) this.lens.draw(this.scene, this.view);
  }

  shoot() {
    this.root.classList.remove("is-shooting");
    void this.root.offsetWidth;
    this.root.classList.add("is-shooting");
    setTimeout(() => this.root.classList.remove("is-shooting"), 260);
    const small = document.createElement("canvas");
    small.width = 330;
    small.height = 220;
    const context = small.getContext("2d");
    if (this.lens) {
      this.view = this.target();
      this.paint();
      context.drawImage(this.canvas, 0, 0, 330, 220);
    } else {
      context.filter = `brightness(${Math.pow(2, this.meter() / 2.2)})`;
      context.drawImage(this.find(".finder__still"), 0, 0, 330, 220);
    }
    this.roll.unshift({ scene: this.sceneId, settings: { ...this.settings }, spot: this.spot, tripod: this.tripod, auto: this.auto, picture: small.toDataURL("image/jpeg", 0.82) });
    this.roll.length = Math.min(this.roll.length, ROLL_SIZE);
    write(ROLL_KEY, this.roll);
    this.drawRoll(true);
    this.text("status", `Picture taken: ${shutterLabel(this.settings.shutter)}, f/${this.settings.aperture}, ISO ${this.settings.iso}. ${meterLabel(this.meter())}.`);
  }

  drawRoll(fresh = false) {
    const list = this.find(".roll__list");
    if (!list) return;
    this.root.classList.toggle("has-roll", this.roll.length > 0);
    list.replaceChildren(
      ...this.roll.map((shot, index) => {
        const item = document.createElement("li");
        item.className = "roll__item";
        if (fresh && index === 0) item.classList.add("is-new");
        const label = `${shutterLabel(shot.settings.shutter)}  f/${shot.settings.aperture}  ISO ${shot.settings.iso}`;
        const open = document.createElement("button");
        open.type = "button";
        open.className = "roll__open";
        open.setAttribute("aria-label", `Load the settings of this picture: ${label}`);
        const image = document.createElement("img");
        image.src = shot.picture;
        image.alt = "";
        image.width = 330;
        image.height = 220;
        const caption = document.createElement("span");
        caption.textContent = label;
        open.append(image, caption);
        open.addEventListener("click", () => this.recall(shot));
        const save = document.createElement("button");
        save.type = "button";
        save.className = "roll__save";
        save.setAttribute("aria-label", `Save this picture as a file: ${label}`);
        save.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19.5h14"/></svg>';
        save.addEventListener("click", () => this.save(shot));
        item.append(open, save);
        return item;
      }),
    );
  }

  async recall(shot) {
    this.setTripod(shot.tripod);
    this.auto = shot.auto;
    this.root.querySelectorAll("[data-mode]").forEach((input) => (input.checked = (input.value === "auto") === shot.auto));
    this.spot = shot.spot;
    await this.setScene(shot.scene, shot.settings);
    this.frame.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }

  async save(shot) {
    await this.recall(shot);
    const send = (blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `framevision-f${shot.settings.aperture}-iso${shot.settings.iso}.jpg`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    };
    if (!this.lens) {
      send(await (await fetch(shot.picture)).blob());
      return;
    }
    this.view = this.target();
    this.lens.resize(1500, 1000, 1);
    this.paint();
    this.canvas.toBlob((blob) => {
      send(blob);
      this.fit();
      toast("The picture is saved to your downloads.");
    }, "image/jpeg", 0.92);
  }

  check(off, shake) {
    if (!this.find("[data-assignments]")) return;
    const state = { scene: this.sceneId, focusOnFront: this.onFront(this.spot), ...this.settings, meter: off, shake };
    let news = "";
    for (const item of ASSIGNMENTS) {
      if (!this.done.has(item.id) && item.done(state)) {
        this.done.add(item.id);
        news = item.title;
      }
    }
    if (news) {
      write(DONE_KEY, [...this.done]);
      this.drawAssignments();
      if (this.lens) toast(`Assignment solved: ${news}`);
    }
  }

  drawAssignments() {
    const box = this.find("[data-assignments]");
    if (!box) return;
    box.querySelectorAll("[data-assignment]").forEach((item) => {
      const solved = this.done.has(item.dataset.assignment);
      item.classList.toggle("is-done", solved);
      item.querySelector("[data-state]").textContent = solved ? "Solved" : "Open";
    });
    this.text("score", `${this.done.size} of ${ASSIGNMENTS.length} solved`);
  }
}

const root = document.querySelector("[data-finder]");
if (root) new Finder(root);
