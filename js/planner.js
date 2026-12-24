/*
 * Session planner page: reads the form, keeps the plan on the device, and
 * writes the summary, the printed sheet and the calendar file. Nothing is
 * sent anywhere.
 */
import { Calendar } from "./calendar.js";
import { PLACES, addDays, calendarFile, checklist, duration, isOpen, kindOf, KINDS, lengthLabel, longDate, startTimes, summaryText } from "./lib/session.js";
import { CITIES, clock, lightTimes } from "./lib/sun.js";
import { toast } from "./ui.js";

const KEY = "framevision.plan";
const form = document.querySelector("[data-planner]");
const sheet = document.querySelector("[data-summary]");

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
const min = addDays(today(), 1);
const max = addDays(today(), 365);

function firstOpen(kind) {
  let day = addDays(today(), 7);
  while (!isOpen(day, kind)) day = addDays(day, 1);
  return day;
}

function restore() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    /* A corrupt or blocked store only means an empty plan. */
  }
  const asked = new URLSearchParams(location.search);
  const kind = KINDS.some((item) => item.id === asked.get("kind")) ? asked.get("kind") : kindOf(saved.kind).id;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(asked.get("date") || "") ? asked.get("date") : saved.date;
  return {
    kind,
    date: date >= min && date <= max && isOpen(date, kind) ? date : firstOpen(kind),
    time: Number.isInteger(saved.time) ? saved.time : null,
    people: Number.isInteger(saved.people) ? saved.people : 1,
    place: PLACES.some((item) => item.id === (asked.get("place") || saved.place)) ? asked.get("place") || saved.place : "studio",
    city: CITIES.some((item) => item.id === (asked.get("city") || saved.city)) ? asked.get("city") || saved.city : "rzeszow",
    extras: Array.isArray(saved.extras) ? saved.extras : [],
    name: typeof saved.name === "string" ? saved.name : "",
    notes: typeof saved.notes === "string" ? saved.notes : "",
  };
}

if (form) {
  const plan = restore();
  const get = (selector) => form.querySelector(selector);
  const city = () => CITIES.find((item) => item.id === plan.city);
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
    } catch {
      /* A blocked store only means the plan lasts for this page. */
    }
  };

  const calendar = new Calendar(get("[data-calendar]"), {
    value: plan.date,
    min,
    max,
    isOpen: (day) => isOpen(day, plan.kind),
    onChange: (day) => {
      plan.date = day;
      draw();
    },
  });

  function draw() {
    const kind = kindOf(plan.kind);
    if (!kind.places.includes(plan.place)) plan.place = kind.places[0];
    plan.people = Math.min(kind.max, Math.max(1, plan.people));
    if (!isOpen(plan.date, plan.kind)) plan.date = firstOpen(plan.kind);
    calendar.set(plan.date);

    form.querySelectorAll('[name="kind"]').forEach((input) => (input.checked = input.value === plan.kind));
    form.querySelectorAll('[name="place"]').forEach((input) => {
      input.disabled = !kind.places.includes(input.value);
      input.checked = input.value === plan.place;
    });
    form.querySelectorAll('[name="extras"]').forEach((input) => (input.checked = plan.extras.includes(input.value)));
    get("[data-city-field]").hidden = plan.place !== "outdoors";
    get("[data-people-label]").textContent = kind.unit ? "Items to photograph" : plan.kind === "wedding" ? "Guests, about" : "People in the picture";
    const people = get('[name="people"]');
    people.max = kind.max;
    if (document.activeElement !== people) people.value = plan.people;
    get('[data-people="-1"]').disabled = plan.people <= 1;
    get('[data-people="1"]').disabled = plan.people >= kind.max;

    const slots = startTimes(plan, city());
    if (!slots.some((slot) => slot.at === plan.time)) plan.time = (slots.find((slot) => slot.note === "evening gold") || slots.find((slot) => slot.at >= 600) || slots[0])?.at ?? null;
    get("[data-times]").innerHTML = slots
      .map(
        (slot) => `<label class="chip-radio"><input type="radio" name="time" value="${slot.at}"${slot.at === plan.time ? " checked" : ""}><span>${clock(slot.at)}${slot.note ? `<small>${slot.note}</small>` : ""}</span></label>`,
      )
      .join("");
    get("[data-no-times]").hidden = slots.length > 0;
    const light = lightTimes(plan.date, city());
    get("[data-light]").textContent = plan.place === "outdoors" ? `In ${city().name} the sun rises at ${clock(light.sunrise)} and sets at ${clock(light.sunset)} that day.` : "";
    summary(slots.length > 0);
    save();
  }

  function summary(ready) {
    const kind = kindOf(plan.kind);
    const minutes = duration(plan);
    const put = (name, value) => sheet.querySelectorAll(`[data-out="${name}"]`).forEach((node) => (node.textContent = value));
    put("kind", `${kind.name} session`);
    put("date", longDate(plan.date));
    put("time", ready ? `${clock(plan.time)} to ${clock(plan.time + minutes)}` : "Choose another day");
    put("length", lengthLabel(minutes));
    put("place", plan.place === "outdoors" ? `Outdoors, ${city().name}` : PLACES.find((item) => item.id === plan.place).name);
    put("people", `${plan.people}`);
    put("people-label", kind.unit ? "Items" : plan.kind === "wedding" ? "Guests" : "People");
    put("frames", kind.frames);
    put("name", plan.name || "Not given");
    put("notes", plan.notes);
    sheet.querySelector("[data-notes-row]").hidden = !plan.notes;
    const list = sheet.querySelector("[data-list]");
    const items = checklist(plan);
    if (list.dataset.for !== items.join()) {
      list.dataset.for = items.join();
      list.replaceChildren(
        ...items.map((item) => {
          const row = document.createElement("li");
          row.textContent = item;
          return row;
        }),
      );
    }
    sheet.querySelectorAll("[data-needs-time]").forEach((button) => (button.disabled = !ready));
  }

  form.addEventListener("change", (event) => {
    const { name, value, checked } = event.target;
    if (name === "kind") {
      plan.kind = value;
      plan.time = null;
    } else if (name === "place") {
      plan.place = value;
      plan.time = null;
    } else if (name === "city") plan.city = value;
    else if (name === "time") plan.time = Number(value);
    else if (name === "extras") plan.extras = checked ? [...plan.extras, value] : plan.extras.filter((item) => item !== value);
    else if (name === "people") plan.people = Math.round(Number(value)) || 1;
    else return;
    if (name === "time") {
      summary(true);
      save();
    } else {
      if (name === "people") document.activeElement.blur();
      draw();
    }
  });
  form.addEventListener("input", (event) => {
    if (!["name", "notes"].includes(event.target.name)) return;
    plan[event.target.name] = event.target.value.trim();
    summary(plan.time !== null);
    save();
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  form.querySelectorAll("[data-people]").forEach((button) =>
    button.addEventListener("click", () => {
      plan.people += Number(button.dataset.people);
      draw();
    }),
  );

  const cityField = get('[name="city"]');
  cityField.value = plan.city;
  cityField.refresh?.();
  get('[name="name"]').value = plan.name;
  get('[name="notes"]').value = plan.notes;

  sheet.querySelector("[data-print]").addEventListener("click", () => window.print());
  sheet.querySelector("[data-ics]").addEventListener("click", () => {
    const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([calendarFile(plan, city(), stamp)], { type: "text/calendar" }));
    link.download = `framevision-${plan.kind}-${plan.date}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    toast("The calendar file is in your downloads.");
  });
  sheet.querySelector("[data-copy]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(summaryText(plan, city()));
      toast("The plan is copied.");
    } catch {
      toast("Your browser did not allow copying. Print the plan or save the calendar file.");
    }
  });
  sheet.querySelector("[data-reset]").addEventListener("click", () => {
    Object.assign(plan, { kind: "portrait", date: firstOpen("portrait"), time: null, people: 1, place: "studio", extras: [], name: "", notes: "" });
    get('[name="name"]').value = "";
    get('[name="notes"]').value = "";
    draw();
    toast("The plan is cleared.");
  });
  draw();
}
