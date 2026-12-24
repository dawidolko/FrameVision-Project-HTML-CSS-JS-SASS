/*
 * Makes the social pictures, the app icons and the README screenshots from
 * the running site. Needs a Chromium: PLAYWRIGHT=<path to playwright-core>
 * CHROME=<path to the browser> node tools/og.mjs, with the server started.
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

const CARDS = [
  ["home", "/", "A photography studio you can look through", ".finder__view"],
  ["gallery", "/gallery/", "Portrait and studio photography gallery", ".wall"],
  ["sessions", "/sessions/", "Five kinds of photo session, compared", "#portrait img"],
  ["plan", "/plan/", "Photo session planner", ".planner"],
  ["exposure", "/exposure/", "Exposure triangle simulator", ".finder__view", barber],
  ["golden-hour", "/golden-hour/", "Golden hour calculator", ".light__result"],
  ["what-to-wear", "/what-to-wear/", "What to wear for a portrait photo session", ".compare"],
  ["studio", "/studio/", "The photography studio", ".room img"],
];

if (!only || only === "og") {
  mkdirSync(`${ROOT}img/og`, { recursive: true });
  for (const [name, path, title, selector, before] of CARDS) {
    const page = await open(path, { viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.5 });
    if (before) await before(page);
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center", behavior: "instant" }), selector);
    await page.waitForTimeout(500);
    const box = await page.locator(selector).first().boundingBox();
    const shot = (await page.screenshot({ clip: { x: Math.max(0, box.x), y: Math.max(73, box.y), width: Math.min(box.width, 1200 - Math.max(0, box.x)), height: Math.min(box.height - Math.max(0, 73 - box.y), 900 - Math.max(73, box.y)) } })).toString("base64");
    await page.context().close();
    const card = await open("/404.html", { viewport: { width: 1200, height: 630 } });
    await card.evaluate(
      ({ title, shot }) => {
        document.body.innerHTML = `<div style="display:grid;grid-template-columns:470px 1fr;width:1200px;height:630px;background:var(--ground)"><div style="display:flex;flex-direction:column;justify-content:space-between;padding:52px 40px 52px 56px"><span class="logo" style="font-size:30px">${document.querySelector(".logo__mark").outerHTML}<span>FrameVision</span></span><h1 style="font-size:50px;margin:0">${title}</h1><span style="font-size:22px;color:var(--muted)">framevision.dawidolko.pl</span></div><div style="background:url(data:image/png;base64,${shot}) 0 0/cover"></div></div>`;
        document.querySelector(".logo svg").style.cssText = "width:42px;height:42px";
      },
      { title, shot },
    );
    await card.waitForTimeout(300);
    writeFileSync(`${ROOT}img/og/${name}.jpg`, await card.screenshot({ type: "jpeg", quality: 86 }));
    await card.context().close();
  }
}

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
