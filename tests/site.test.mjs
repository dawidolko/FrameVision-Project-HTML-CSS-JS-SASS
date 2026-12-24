/* Checks of the built pages: headings, titles, descriptions, links, pictures and the sitemap. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(ROOT + path, "utf8");
const sitemap = read("sitemap.xml");
const paths = [...sitemap.matchAll(/<loc>https:\/\/framevision\.dawidolko\.pl(\/.*?)<\/loc>/g)].map((match) => match[1]);
const pages = paths.map((path) => ({ path, html: read(`${path.slice(1)}index.html`) }));
const pick = (html, pattern) => html.match(pattern)?.[1];

test("the sitemap lists eight pages with a date", () => {
  assert.equal(paths.length, 8);
  assert.equal([...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)].length, 8);
});

test("titles and descriptions are unique and of the right length", () => {
  const titles = pages.map((page) => pick(page.html, /<title>(.*?)<\/title>/));
  const descriptions = pages.map((page) => pick(page.html, /<meta name="description" content="(.*?)">/));
  assert.equal(new Set(titles).size, pages.length);
  assert.equal(new Set(descriptions).size, pages.length);
  titles.forEach((title) => assert.ok(title.length < 60, `${title.length}: ${title}`));
  descriptions.forEach((text) => assert.ok(text.length >= 90 && text.length < 155, `${text.length}: ${text}`));
});

for (const { path, html } of pages) {
  test(`${path} has one h1, its own canonical, valid data and no heading jumps`, () => {
    assert.equal([...html.matchAll(/<h1[\s>]/g)].length, 1);
    assert.equal(pick(html, /<link rel="canonical" href="(.*?)">/), `https://framevision.dawidolko.pl${path}`);
    const data = JSON.parse(pick(html, /<script type="application\/ld\+json">(.*?)<\/script>/s));
    assert.ok(data["@graph"].length >= 1);
    const body = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    let last = 0;
    for (const [, level] of body.matchAll(/<h([1-6])[\s>]/g)) {
      assert.ok(Number(level) <= last + 1, `h${last} is followed by h${level}`);
      last = Number(level);
    }
  });

  test(`${path} links only to things that exist`, () => {
    for (const [, target] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const clean = target.replace(/&amp;/g, "&").split(/[?#]/)[0];
      assert.ok(existsSync(ROOT + clean.slice(1) + (clean.endsWith("/") ? "index.html" : "")), target);
      const anchor = target.split("#")[1];
      if (anchor) assert.ok(read(`${clean.slice(1)}index.html`).includes(`id="${anchor}"`), target);
    }
    for (const [, set] of html.matchAll(/srcset="([^"]*)"/g)) {
      for (const part of set.split(", ")) assert.ok(existsSync(ROOT + part.split(" ")[0].slice(1)), part);
    }
    assert.ok(existsSync(`${ROOT}${pick(html, /og:image" content="https:\/\/framevision\.dawidolko\.pl\/(.*?)"/)}`));
  });

  test(`${path} describes its pictures and loads nothing from elsewhere`, () => {
    for (const [tag] of html.matchAll(/<img[^>]*>/g)) assert.match(tag, /\salt="/, tag);
    assert.doesNotMatch(html, /(?:src|srcset)="https?:/);
    assert.doesNotMatch(html, /<link rel="(?:stylesheet|preload)"[^>]*href="https?:/);
    assert.doesNotMatch(html, /\u2014/);
  });
}
