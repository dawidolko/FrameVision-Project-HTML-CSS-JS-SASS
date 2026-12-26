/*
 * Build: joins the page parts into finished HTML files at the root of the
 * repository (GitHub Pages serves them from there), compiles the stylesheet
 * and writes the sitemap and llms.txt.
 * yearTable: The table of the year is in the page before any script runs.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as sass from "sass";
import { CITIES, clock, lightTimes } from "../js/lib/sun.js";
import { render, SITE } from "../src/parts.mjs";
import home from "../src/pages/home.mjs";
import gallery from "../src/pages/gallery.mjs";
import sessions from "../src/pages/sessions.mjs";
import plan from "../src/pages/plan.mjs";
import exposure from "../src/pages/exposure.mjs";
import goldenHour from "../src/pages/golden-hour.mjs";
import whatToWear from "../src/pages/what-to-wear.mjs";
import studio from "../src/pages/studio.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UPDATED = "2026-12-24";
export const PAGES = [home, gallery, sessions, plan, exposure, goldenHour, whatToWear, studio];

const write = (path, text) => {
  const file = join(ROOT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

function yearTable() {
  const city = CITIES[0];
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return months
    .map((name, index) => {
      const t = lightTimes(`2027-${String(index + 1).padStart(2, "0")}-15`, city);
      return `<tr><th scope="row">15 ${name}</th><td>${clock(t.sunrise)}</td><td>${clock(t.dawn)} to ${clock(t.morningEnd)}</td><td>${clock(t.eveningStart)} to ${clock(t.dusk)}</td><td>${clock(t.sunset)}</td></tr>`;
    })
    .join("");
}

for (const page of PAGES) {
  write(`${page.path.slice(1)}index.html`, render(page, page.body().replace("%YEAR%", yearTable())));
}

const missing = {
  path: "/404.html",
  name: "Page not found",
  title: "Page not found | FrameVision",
  description: "This address does not match any page of FrameVision.",
  og: "home",
  ogAlt: "FrameVision",
};
write(
  "404.html",
  render(missing, `
      <section class="wrap page-head lost">
        <h1>This frame is empty</h1>
        <p class="lead">There is no page at this address. It may have moved, or the link has a typing error.</p>
        <div class="hero__actions"><a class="button button--main" href="/">Back to the viewfinder</a><a class="button" href="/gallery/">Open the gallery</a></div>
      </section>`)
    .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">')
    .replace(/<script type="application\/ld\+json">.*?<\/script>\n/s, ""),
);

write("css/main.css", `${sass.compile(join(ROOT, "sass/main.scss"), { style: "compressed" }).css}\n`);

write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((page) => `  <url>\n    <loc>${SITE}${page.path}</loc>\n    <lastmod>${UPDATED}</lastmod>\n  </url>`).join("\n")}\n</urlset>\n`,
);

write(
  "llms.txt",
  `# FrameVision\n\n> Demonstration site of a photography studio with a working viewfinder: aperture, shutter speed, ISO and focus change a live picture. The studio itself is invented and takes no bookings.\n\n## Pages\n\n${PAGES.map((page) => `- [${page.name}](${SITE}${page.path}): ${page.description}`).join("\n")}\n\n## Source\n\n- [GitHub repository](https://github.com/dawidolko/FrameVision-Project-HTML-CSS-JS-SASS): HTML, SCSS and JavaScript without a framework, MIT licence.\n`,
);

console.log(`Built ${PAGES.length} pages, 404.html, css/main.css, sitemap.xml and llms.txt`);
