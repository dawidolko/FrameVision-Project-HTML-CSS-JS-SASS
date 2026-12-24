/*
 * The rules of the session planner: kinds of session, how long they take,
 * when the demonstration studio is open, which start times fit, the checklist
 * and the calendar file. Nothing here touches the page or the network.
 */
import { clock, lightTimes } from "./sun.js";

export const KINDS = [
  { id: "portrait", name: "Portrait", title: "Portrait session", minutes: 60, extra: 10, max: 3, places: ["studio", "outdoors"], frames: "10 to 15" },
  { id: "headshot", name: "Business headshots", title: "Headshot session", minutes: 30, extra: 15, max: 20, places: ["studio", "yours"], frames: "3 to 5 each" },
  { id: "family", name: "Family", title: "Family session", minutes: 75, extra: 5, max: 12, places: ["studio", "outdoors", "yours"], frames: "20 to 30" },
  { id: "wedding", name: "Wedding", title: "Wedding day", minutes: 480, extra: 0, max: 200, places: ["yours"], frames: "300 to 500" },
  { id: "product", name: "Product", title: "Product session", minutes: 120, extra: 12, max: 40, places: ["studio"], frames: "4 of each item", unit: "items" },
];

export const PLACES = [
  { id: "studio", name: "In the studio", text: "Controlled light, any weather" },
  { id: "outdoors", name: "Outdoors", text: "Timed to the last light of the day" },
  { id: "yours", name: "At your place", text: "We bring the light and the backdrop" },
];

export const EXTRAS = [
  { id: "outfit", name: "Second outfit", minutes: 15 },
  { id: "makeup", name: "Time for hair and make-up", minutes: 45 },
  { id: "pet", name: "A pet joins in", minutes: 15 },
];

/* Opening hours in minutes after midnight, Sunday first. */
export const HOURS = [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [600, 1080]];

export const kindOf = (id) => KINDS.find((kind) => kind.id === id) || KINDS[0];

export function duration(plan) {
  const kind = kindOf(plan.kind);
  const more = Math.max(0, plan.people - (kind.unit ? 4 : kind.id === "family" ? 4 : 1));
  const extras = EXTRAS.filter((extra) => plan.extras.includes(extra.id)).reduce((sum, extra) => sum + extra.minutes, 0);
  return kind.minutes + (kind.id === "wedding" ? 0 : more * kind.extra) + extras;
}

export function lengthLabel(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function weekday(dateIso) {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(dateIso, days) {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/* Weddings happen on any day; everything else needs an open studio. */
export function isOpen(dateIso, kindId) {
  return kindId === "wedding" || HOURS[weekday(dateIso)] !== null;
}

/*
 * Start times, half an hour apart. Outdoors there are at most two: one that
 * ends with the morning gold and one that ends at dusk.
 */
export function startTimes(plan, city) {
  if (!plan.date || !isOpen(plan.date, plan.kind)) return [];
  const minutes = duration(plan);
  if (plan.kind === "wedding") return [480, 540, 600, 660, 720].map((at) => ({ at, note: "" }));
  if (plan.place === "outdoors") {
    const light = lightTimes(plan.date, city);
    const out = [];
    const extras = EXTRAS.some((extra) => extra.id === "makeup" && plan.extras.includes(extra.id)) ? 45 : 0;
    if (light.sunrise !== null) out.push({ at: Math.round((light.sunrise - extras) / 5) * 5, note: "morning gold" });
    if (light.dusk !== null) out.push({ at: Math.floor((light.dusk - minutes) / 5) * 5, note: "evening gold" });
    return out.filter((slot) => slot.at >= 0 && slot.at + minutes < 1440).sort((a, b) => a.at - b.at);
  }
  const [open, close] = HOURS[weekday(plan.date)];
  const out = [];
  for (let at = open; at + minutes <= close; at += 30) out.push({ at, note: "" });
  return out;
}

export function checklist(plan) {
  const list = {
    portrait: ["Two tops in plain, mid-tone colours", "One picture you like, to show the mood", "A comb and a lint roller"],
    headshot: ["The jacket you wear to meetings, pressed", "A plain shirt without a fine check", "The size your website or badge needs"],
    family: ["Clothes in two or three colours that go together", "A favourite toy for the youngest", "Snacks and water for the break"],
    wedding: ["The plan of the day with addresses", "A list of the group photographs you want", "A phone number of one person who is not getting married"],
    product: ["Two clean pieces of every item", "The background colour your shop uses", "A list of the angles you need"],
  }[plan.kind].slice();
  if (plan.extras.includes("outfit")) list.push("The second outfit on a hanger");
  if (plan.extras.includes("makeup")) list.push("Arrive with a clean face and dry hair");
  if (plan.extras.includes("pet")) list.push("A lead, treats and a towel for the pet");
  if (plan.place === "outdoors") list.push("A warm layer for the breaks and shoes that may get wet");
  if (plan.place === "yours") list.push("About 3 by 4 metres of free floor near a window");
  return list;
}

export function longDate(dateIso) {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function summaryText(plan, city) {
  const kind = kindOf(plan.kind);
  const minutes = duration(plan);
  const place = PLACES.find((item) => item.id === plan.place);
  const lines = [
    kind.title,
    `${longDate(plan.date)}, ${clock(plan.time)} to ${clock(plan.time + minutes)} (${lengthLabel(minutes)})`,
    plan.place === "outdoors" ? `Outdoors, ${city.name}` : place.name,
    `${kind.unit ? "Items" : "People"}: ${plan.people}`,
  ];
  if (plan.name) lines.push(`Name: ${plan.name}`);
  if (plan.notes) lines.push(`Notes: ${plan.notes}`);
  lines.push("", "Bring:", ...checklist(plan).map((item) => `- ${item}`));
  return lines.join("\n");
}

const escapeIcs = (text) => text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

/* Lines of a calendar file may hold 75 octets; longer ones continue on the next line after a space. */
function fold(line) {
  const out = [];
  let part = "";
  let size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    if (size + bytes > 74) {
      out.push(part);
      part = " ";
      size = 1;
    }
    part += char;
    size += bytes;
  }
  out.push(part);
  return out.join("\r\n");
}

/* A floating-time calendar event: it shows the hour the visitor chose in any time zone. */
export function calendarFile(plan, city, stamp) {
  const day = plan.date.replace(/-/g, "");
  const at = (minutes) => {
    const date = addDays(plan.date, Math.floor(minutes / 1440)).replace(/-/g, "");
    return `${minutes >= 1440 ? date : day}T${clock(minutes).replace(":", "")}00`;
  };
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FrameVision//Session planner//EN",
    "BEGIN:VEVENT",
    `UID:${day}-${plan.time}-${plan.kind}@framevision.dawidolko.pl`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${at(plan.time)}`,
    `DTEND:${at(plan.time + duration(plan))}`,
    `SUMMARY:${escapeIcs(`${kindOf(plan.kind).title} (plan)`)}`,
    `DESCRIPTION:${escapeIcs(summaryText(plan, city))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
