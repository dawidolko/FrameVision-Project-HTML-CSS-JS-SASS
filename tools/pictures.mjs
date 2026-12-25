/*
 * Makes the app icons and the README screenshots from the running site. The
 * pictures of shared links (img/og) are not drawn here: standard/share in
 * github.com/dawidolko/dawidolko photographs the pages and adds the band. Needs a Chromium: PLAYWRIGHT=<path to playwright-core>
 * CHROME=<path to the browser> node tools/pictures.mjs, with the server started.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright-core");
const BASE = process.env.BASE || "http://localhost:4361";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const only = process.argv[2];

const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const open = async (path, options) => {
  const context = await browser.newContext({ serviceWorkers: "block", colorScheme: "light", ...options });
  const page = await context.newPage();
  await page.goto(BASE + path);
  await page.addStyleTag({ content: ".supb,.a11yp-toggle,[class*=a11yp-]:not(html){display:none!important}" });
  await page.waitForTimeout(1800);
  return page;
};
const barber = async (page) => {
  await page.evaluate(() => document.querySelector("input[value=barber]").click());
  await page.waitForTimeout(1800);
};

if (!only || only === "icons") {
  const svg = readFileSync(`${ROOT}img/favicon.svg`, "utf8");
  const page = await open("/404.html", { viewport: { width: 512, height: 512 } });
  for (const [file, size, radius] of [["icon-512.png", 512, true], ["icon-192.png", 192, true], ["icon-maskable-512.png", 512, false], ["apple-touch-icon.png", 180, false]]) {
    await page.setViewportSize({ width: size, height: size });
    const drawn = radius ? svg : svg.replace(' rx="6"', "").replace(/<path/, '<g transform="translate(3.2 3.2) scale(.8)"><path').replace("</svg>", "</g></svg>");
    await page.evaluate((s) => {
      document.documentElement.style.background = "transparent";
      document.body.style.background = "transparent";
      document.body.innerHTML = `<div style="position:fixed;inset:0;display:grid">${s}</div>`;
    }, drawn);
    writeFileSync(ROOT + file, await page.screenshot({ omitBackground: true }));
  }
}

if (!only || only === "readme") {
  const shots = [
    ["desktop", "/", { viewport: { width: 1440, height: 900 } }],
    ["simulator", "/exposure/", { viewport: { width: 1440, height: 1000 }, colorScheme: "dark" }, barber],
    ["planner", "/plan/", { viewport: { width: 1440, height: 1000 } }],
    ["mobile", "/", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ];
  mkdirSync(`${ROOT}docs/readme`, { recursive: true });
  for (const [name, path, options, before] of shots) {
    const page = await open(path, options);
    if (before) await before(page);
    writeFileSync(`${ROOT}docs/readme/${name}.png`, await page.screenshot());
    await page.context().close();
  }
}
await browser.close();
