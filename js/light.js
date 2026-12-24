/*
 * Golden hour page: works out the light of a chosen day and place, draws the
 * course of the day and a table of the year for that place.
 */
import { CITIES, clock, lightTimes } from "./lib/sun.js";
import { addDays, longDate } from "./lib/session.js";

const root = document.querySelector("[data-light-tool]");

if (root) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const city = root.querySelector('[name="city"]');
  const day = root.querySelector('[name="date"]');
  day.value = today;

  const put = (name, value) => root.querySelectorAll(`[data-out="${name}"]`).forEach((node) => (node.textContent = value));

  const draw = () => {
    const place = CITIES.find((item) => item.id === city.value);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(day.value) ? day.value : today;
    const t = lightTimes(date, place);
    put("day", `${longDate(date)}, ${place.name}`);
    put("sunrise", clock(t.sunrise));
    put("sunset", clock(t.sunset));
    put("morning", `${clock(t.dawn)} to ${clock(t.morningEnd)}`);
    put("evening", `${clock(t.eveningStart)} to ${clock(t.dusk)}`);
    const length = t.sunset - t.sunrise;
    put("length", `${Math.floor(length / 60)} h ${length % 60} min`);
    const bar = root.querySelector("[data-course]");
    for (const [name, value] of Object.entries(t)) bar.style.setProperty(`--${name}`, `${((value ?? 0) / 1440) * 100}%`);
    root.querySelector("[data-plan]").href = `/plan/?kind=portrait&place=outdoors&city=${place.id}&date=${date}`;

    const year = Number(date.slice(0, 4));
    const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    root.querySelector("[data-table-city]").textContent = place.name;
    root.querySelector("[data-year-table]").innerHTML = names
      .map((name, index) => {
        const month = lightTimes(`${year}-${String(index + 1).padStart(2, "0")}-15`, place);
        return `<tr><th scope="row">15 ${name}</th><td>${clock(month.sunrise)}</td><td>${clock(month.dawn)} to ${clock(month.morningEnd)}</td><td>${clock(month.eveningStart)} to ${clock(month.dusk)}</td><td>${clock(month.sunset)}</td></tr>`;
      })
      .join("");
  };
  root.addEventListener("change", draw);
  root.querySelectorAll("[data-shift]").forEach((button) =>
    button.addEventListener("click", () => {
      day.value = addDays(day.value || today, Number(button.dataset.shift));
      draw();
    }),
  );
  draw();
}
