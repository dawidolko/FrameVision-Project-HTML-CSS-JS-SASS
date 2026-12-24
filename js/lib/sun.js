/*
 * Sunrise, sunset and golden hour for a date and a place, after the NOAA
 * solar equations. Accurate to a minute or two away from the poles.
 */

export const CITIES = [
  { id: "rzeszow", name: "Rzeszów", country: "Poland", lat: 50.041, lon: 21.999, tz: "Europe/Warsaw" },
  { id: "krakow", name: "Kraków", country: "Poland", lat: 50.065, lon: 19.945, tz: "Europe/Warsaw" },
  { id: "warsaw", name: "Warsaw", country: "Poland", lat: 52.23, lon: 21.012, tz: "Europe/Warsaw" },
  { id: "gdansk", name: "Gdańsk", country: "Poland", lat: 54.352, lon: 18.647, tz: "Europe/Warsaw" },
  { id: "berlin", name: "Berlin", country: "Germany", lat: 52.52, lon: 13.405, tz: "Europe/Berlin" },
  { id: "london", name: "London", country: "United Kingdom", lat: 51.507, lon: -0.128, tz: "Europe/London" },
  { id: "madrid", name: "Madrid", country: "Spain", lat: 40.417, lon: -3.703, tz: "Europe/Madrid" },
  { id: "newyork", name: "New York", country: "United States", lat: 40.713, lon: -74.006, tz: "America/New_York" },
];

const RAD = Math.PI / 180;

/* Minutes after midnight UTC when the sun passes the given altitude, or null when it never does. */
export function crossing(dateIso, lat, lon, altitude, rising) {
  const [y, m, d] = dateIso.split("-").map(Number);
  const midnight = Date.UTC(y, m - 1, d);
  let minutes = 720 - lon * 4;
  for (let i = 0; i < 4; i += 1) {
    const jc = (midnight / 86400000 + 2440587.5 + minutes / 1440 - 2451545) / 36525;
    const l0 = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
    const an = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
    const ec = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
    const c =
      Math.sin(an * RAD) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) +
      Math.sin(2 * an * RAD) * (0.019993 - 0.000101 * jc) +
      Math.sin(3 * an * RAD) * 0.000289;
    const node = 125.04 - 1934.136 * jc;
    const lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(node * RAD);
    const tilt = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(node * RAD);
    const decl = Math.asin(Math.sin(tilt * RAD) * Math.sin(lambda * RAD));
    const vy = Math.tan((tilt / 2) * RAD) ** 2;
    const eq =
      (4 / RAD) *
      (vy * Math.sin(2 * l0 * RAD) -
        2 * ec * Math.sin(an * RAD) +
        4 * ec * vy * Math.sin(an * RAD) * Math.cos(2 * l0 * RAD) -
        0.5 * vy * vy * Math.sin(4 * l0 * RAD) -
        1.25 * ec * ec * Math.sin(2 * an * RAD));
    const cosH =
      (Math.sin(altitude * RAD) - Math.sin(lat * RAD) * Math.sin(decl)) / (Math.cos(lat * RAD) * Math.cos(decl));
    if (cosH > 1 || cosH < -1) return null;
    const hour = Math.acos(cosH) / RAD;
    minutes = 720 - 4 * (lon + (rising ? hour : -hour)) - eq;
  }
  return minutes;
}

function localMinutes(dateIso, utcMinutes, tz) {
  if (utcMinutes === null) return null;
  const [y, m, d] = dateIso.split("-").map(Number);
  const moment = new Date(Date.UTC(y, m - 1, d) + Math.round(utcMinutes) * 60000);
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(moment);
  const pick = (type) => Number(parts.find((part) => part.type === type).value);
  return pick("hour") * 60 + pick("minute");
}

/*
 * Local times, in minutes after midnight. Golden hour here means the sun
 * between 4 degrees under and 6 degrees over the horizon.
 */
export function lightTimes(dateIso, city) {
  const at = (altitude, rising) => localMinutes(dateIso, crossing(dateIso, city.lat, city.lon, altitude, rising), city.tz);
  return {
    dawn: at(-4, true),
    sunrise: at(-0.833, true),
    morningEnd: at(6, true),
    eveningStart: at(6, false),
    sunset: at(-0.833, false),
    dusk: at(-4, false),
  };
}

export function clock(minutes) {
  if (minutes === null || minutes === undefined) return "none";
  const whole = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
