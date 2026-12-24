/*
 * Month calendar for choosing one day. Follows the grid pattern: arrow keys
 * move by a day or a week, Page Up and Page Down by a month, Home and End go
 * to the ends of the week.
 */
import { addDays, longDate, weekday } from "./lib/session.js";

const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export class Calendar {
  constructor(root, { value, min, max, isOpen, onChange }) {
    Object.assign(this, { root, value, min, max, isOpen, onChange });
    this.cursor = value;
    root.innerHTML = `
      <div class="calendar__head">
        <p class="calendar__month" aria-live="polite"></p>
        <button type="button" class="icon-button" data-go="-1" aria-label="Previous month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button>
        <button type="button" class="icon-button" data-go="1" aria-label="Next month"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button>
      </div>
      <table role="grid" aria-label="Day of the session">
        <thead><tr>${NAMES.map((name) => `<th scope="col" abbr="${name}">${name.slice(0, 2)}</th>`).join("")}</tr></thead>
        <tbody></tbody>
      </table>`;
    root.querySelectorAll("[data-go]").forEach((button) =>
      button.addEventListener("click", () => {
        this.cursor = this.shiftMonth(this.cursor, Number(button.dataset.go));
        this.draw();
      }),
    );
    root.addEventListener("click", (event) => {
      const day = event.target.closest("[data-day]");
      if (day && day.getAttribute("aria-disabled") !== "true") this.choose(day.dataset.day);
    });
    root.querySelector("table").addEventListener("keydown", (event) => this.key(event));
    this.draw();
  }

  clamp(day) {
    return day < this.min ? this.min : day > this.max ? this.max : day;
  }

  shiftMonth(day, by) {
    const [y, m, d] = day.split("-").map(Number);
    const last = new Date(Date.UTC(y, m - 1 + by + 1, 0)).getUTCDate();
    return this.clamp(new Date(Date.UTC(y, m - 1 + by, Math.min(d, last))).toISOString().slice(0, 10));
  }

  key(event) {
    const column = (weekday(this.cursor) + 6) % 7;
    const to = {
      ArrowRight: () => addDays(this.cursor, 1),
      ArrowLeft: () => addDays(this.cursor, -1),
      ArrowDown: () => addDays(this.cursor, 7),
      ArrowUp: () => addDays(this.cursor, -7),
      Home: () => addDays(this.cursor, -column),
      End: () => addDays(this.cursor, 6 - column),
      PageUp: () => this.shiftMonth(this.cursor, -1),
      PageDown: () => this.shiftMonth(this.cursor, 1),
    }[event.key];
    if (!to) return;
    event.preventDefault();
    this.cursor = this.clamp(to());
    this.draw();
    this.root.querySelector(`[data-day="${this.cursor}"]`)?.focus();
  }

  choose(day) {
    this.value = day;
    this.cursor = day;
    this.draw();
    this.root.querySelector(`[data-day="${day}"]`)?.focus();
    this.onChange(day);
  }

  set(day) {
    this.value = day;
    if (day) this.cursor = day;
    this.draw();
  }

  draw() {
    const [y, m] = this.cursor.split("-").map(Number);
    const first = `${this.cursor.slice(0, 8)}01`;
    const start = addDays(first, -((weekday(first) + 6) % 7));
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const weeks = Math.ceil((((weekday(first) + 6) % 7) + days) / 7);
    this.root.querySelector(".calendar__month").textContent = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
    this.root.querySelector('[data-go="-1"]').disabled = first <= this.min;
    this.root.querySelector('[data-go="1"]').disabled = this.max < addDays(first, days);
    let html = "";
    for (let week = 0; week < weeks; week += 1) {
      html += "<tr>";
      for (let i = 0; i < 7; i += 1) {
        const day = addDays(start, week * 7 + i);
        if (day.slice(0, 7) !== this.cursor.slice(0, 7)) {
          html += "<td></td>";
          continue;
        }
        const off = day < this.min || day > this.max || !this.isOpen(day);
        html += `<td role="gridcell" aria-selected="${day === this.value}"><button type="button" data-day="${day}" tabindex="${day === this.cursor ? 0 : -1}" aria-disabled="${off}" aria-pressed="${day === this.value}" aria-label="${longDate(day)}${off ? ", not available" : ""}">${Number(day.slice(8))}</button></td>`;
      }
      html += "</tr>";
    }
    this.root.querySelector("tbody").innerHTML = html;
  }
}
