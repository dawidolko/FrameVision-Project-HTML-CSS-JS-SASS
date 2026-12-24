/* Unit tests of the page logic: exposure arithmetic, light times and the planner. */
import test from "node:test";
import assert from "node:assert/strict";
import { APERTURES, ASSIGNMENTS, autoShutter, blurShare, cameraEv, depthOfField, meter, meterLabel, shakeShare, shutterLabel } from "../js/lib/exposure.js";
import { CITIES, clock, lightTimes } from "../js/lib/sun.js";
import { calendarFile, checklist, duration, isOpen, lengthLabel, startTimes, summaryText } from "../js/lib/session.js";

const city = (id) => CITIES.find((item) => item.id === id);
const plan = (over = {}) => ({ kind: "portrait", date: "2027-01-12", time: 600, people: 1, place: "studio", city: "rzeszow", extras: [], name: "", notes: "", ...over });
const near = (got, want, by) => assert.ok(Math.abs(got - want) <= by, `${got} is not within ${by} of ${want}`);

test("one stop on any dial moves the meter by exactly one stop", () => {
  const base = { aperture: 4, shutter: 1 / 125, iso: 400 };
  const ev = cameraEv(base);
  near(cameraEv({ ...base, aperture: 5.6 }), ev + 1, 1e-9);
  near(cameraEv({ ...base, shutter: 1 / 60 }), ev - 1, 1e-9);
  near(cameraEv({ ...base, iso: 800 }), ev - 1, 1e-9);
  near(meter(base, ev), 0, 1e-9);
});

test("sunny 16: f/16 at 1/125 and ISO 100 is EV 15", () => near(cameraEv({ aperture: 16, shutter: 1 / 125, iso: 100 }), 15, 1e-9));

test("the automatic shutter keeps the exposure while the aperture moves", () => {
  for (const aperture of APERTURES) {
    const shutter = autoShutter({ aperture, iso: 400 }, 8);
    near(meter({ aperture, shutter, iso: 400 }, 8), 0, 0.01);
  }
});

test("blur grows with the opening and is zero at the focus distance", () => {
  assert.equal(blurShare(85, 1.4, 2, 2), 0);
  assert.ok(blurShare(85, 1.4, 2, 5) > blurShare(85, 2.8, 2, 5));
  near(blurShare(85, 1.4, 2, 5) / blurShare(85, 2.8, 2, 5), 2, 1e-6);
});

test("depth of field: 85 mm at f/2 and 2 m is about six and a half centimetres", () => {
  const { near: from, far, total } = depthOfField(85, 2, 2);
  assert.ok(from < 2 && far > 2);
  near(total, 0.064, 0.004);
  assert.equal(depthOfField(35, 16, 5).far, Infinity);
});

test("shake follows the one over focal length rule and a tripod removes it", () => {
  assert.equal(shakeShare(85, 1 / 125), 0);
  assert.ok(shakeShare(85, 1 / 15) > shakeShare(85, 1 / 30));
  assert.equal(shakeShare(85, 1, true), 0);
});

test("labels", () => {
  assert.equal(shutterLabel(1 / 250), "1/250");
  assert.equal(shutterLabel(1), "1 s");
  assert.equal(meterLabel(0.2), "Correct exposure");
  assert.equal(meterLabel(1), "1 stop too bright");
  assert.equal(meterLabel(-2.5), "2.5 stops too dark");
});

test("every assignment can be solved", () => {
  const solved = {
    melt: { scene: "studio", focusOnFront: true, aperture: 2, iso: 400, meter: 0, shake: 0 },
    deep: { scene: "barber", focusOnFront: true, aperture: 8, iso: 400, meter: 0, shake: 0 },
    clean: { scene: "barber", focusOnFront: true, aperture: 4, iso: 400, meter: 0, shake: 0 },
    high: { scene: "studio", focusOnFront: true, aperture: 4, iso: 400, meter: 1, shake: 0 },
  };
  for (const item of ASSIGNMENTS) assert.equal(item.done(solved[item.id]), true, item.id);
});

test("sunset agrees with published tables", () => {
  near(lightTimes("2026-06-21", city("london")).sunset, 21 * 60 + 21, 2);
  near(lightTimes("2026-12-21", city("london")).sunrise, 8 * 60 + 4, 2);
  near(lightTimes("2026-03-20", city("newyork")).sunset, 19 * 60 + 8, 2);
  near(lightTimes("2026-12-24", city("warsaw")).sunset, 15 * 60 + 26, 2);
});

test("light times come in the order of the day", () => {
  for (const place of CITIES) {
    const t = lightTimes("2027-04-10", place);
    const order = [t.dawn, t.sunrise, t.morningEnd, t.eveningStart, t.sunset, t.dusk];
    assert.deepEqual(order, [...order].sort((a, b) => a - b), place.id);
  }
});

test("clock and length labels", () => {
  assert.equal(clock(545), "09:05");
  assert.equal(clock(1500), "01:00");
  assert.equal(lengthLabel(45), "45 min");
  assert.equal(lengthLabel(75), "1 h 15 min");
  assert.equal(lengthLabel(120), "2 h");
});

test("sessions grow with people and extras", () => {
  assert.equal(duration(plan()), 60);
  assert.equal(duration(plan({ people: 3 })), 80);
  assert.equal(duration(plan({ extras: ["outfit", "makeup"] })), 120);
  assert.equal(duration(plan({ kind: "headshot", people: 5 })), 90);
});

test("the studio is closed on Sunday, weddings are not", () => {
  assert.equal(isOpen("2027-01-10", "portrait"), false);
  assert.equal(isOpen("2027-01-10", "wedding"), true);
  assert.equal(startTimes(plan({ date: "2027-01-10" }), city("rzeszow")).length, 0);
});

test("studio sessions always end before closing time", () => {
  const p = plan({ kind: "headshot", people: 20 });
  const slots = startTimes(p, city("rzeszow"));
  assert.ok(slots.length > 0);
  for (const slot of slots) assert.ok(slot.at + duration(p) <= 1140);
});

test("an outdoor evening session ends with the light", () => {
  const p = plan({ place: "outdoors" });
  const light = lightTimes(p.date, city("rzeszow"));
  const evening = startTimes(p, city("rzeszow")).find((slot) => slot.note === "evening gold");
  near(evening.at + duration(p), light.dusk, 5);
});

test("the calendar file is well formed and folded", () => {
  const p = plan({ name: "Żaneta; Kowalska", notes: "a, b\nc", extras: ["pet"] });
  const file = calendarFile(p, city("rzeszow"), "20261224T080000Z");
  assert.match(file, /DTSTART:20270112T100000\r\n/);
  assert.match(file, /DTEND:20270112T111500\r\n/);
  for (const line of file.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  assert.ok(file.replace(/\r\n /g, "").includes("Żaneta\\; Kowalska"));
  assert.ok(checklist(p).some((item) => item.includes("pet")));
  assert.ok(summaryText(p, city("rzeszow")).includes("10:00 to 11:15"));
});
