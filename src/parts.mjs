/*
 * Shared pieces of every page: icons, pictures, header, phone sheet, footer
 * and the document around them. The build joins them with the pages.
 */
import { KINDS, lengthLabel } from "../js/lib/session.js";

export const SITE = "https://framevision.dawidolko.pl";

const line = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
export const ICON = {
  down: '<svg class="icon icon--small" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg>',
  left: line('<path d="m14.5 6-6 6 6 6"/>'),
  right: line('<path d="m9.5 6 6 6-6 6"/>'),
  close: line('<path d="M6 6l12 12M18 6 6 18"/>'),
  menu: line('<path d="M4 8h16M4 16h16"/>'),
  theme: line('<circle cx="12" cy="12" r="8"/><path class="icon__fill" d="M12 4a8 8 0 0 1 0 16z"/>'),
  minus: line('<path d="M6 12h12"/>'),
  plus: line('<path d="M12 6v12M6 12h12"/>'),
  print: line('<path d="M7 9V4h10v5M7 17H4.5V9h15v8H17M7 14h10v6H7z"/>'),
  calendar: line('<path d="M4.5 6h15v14h-15zM4.5 10.5h15M8.5 3.5V8M15.5 3.5V8"/>'),
  copy: line('<path d="M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9"/>'),
  install: line('<path d="M12 4v10m0 0 4-4m-4 4-4-4M5 19.5h14"/>'),
  heart: '<svg class="icon icon--solid" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M7.655 14.916 7.647 14.912a22 22 0 0 1-3.744-2.584C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.25 1 5.797 1 7.153 1.802 8 3.02 8.847 1.802 10.203 1 11.75 1 13.914 1 16 2.836 16 5.5c0 2.85-2.044 5.231-3.886 6.818a22 22 0 0 1-3.769 2.598.75.75 0 0 1-.69 0Z"/></svg>',
  github: '<svg class="icon icon--solid" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>',
  cup: line('<path d="M10 2.5v2M14 2.5v2M6 2.5v2M16 9h1.5a3.5 3.5 0 0 1 0 7H16M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/>'),
};

export const PHOTOS = {
  "studio-portrait": { w: 1500, h: 1000, sizes: [400, 800, 1500], alt: "Man in a denim shirt and bandana photographed in a white studio, the softboxes behind them out of focus" },
  denim: { w: 640, h: 800, sizes: [400, 640], alt: "Bearded man in a denim shirt and bandana leaning against sunlit wooden slats" },
  hat: { w: 640, h: 960, sizes: [400, 640], alt: "Man with a full beard touching the brim of a black hat, wearing an orange sweater" },
  shades: { w: 640, h: 960, sizes: [400, 640], alt: "Man in dark sunglasses and a black shirt looking to the side in low blue light" },
  glasses: { w: 1024, h: 1536, sizes: [400, 800, 1024], alt: "Smiling woman with long brown hair and round glasses in front of a plain grey-beige backdrop" },
  smile: { w: 1024, h: 1536, sizes: [400, 800, 1024], alt: "Man with a short beard in a light sweater in front of a plain grey-beige backdrop" },
  photographer: { w: 1024, h: 1536, sizes: [400, 800, 1024], alt: "Photographer looking past a camera held up to the eye" },
  barber: { w: 812, h: 1217, sizes: [400, 812], alt: "Barber laughing while cutting a customer's hair under a lamp" },
  camora: { w: 1920, h: 1281, sizes: [400, 800, 1400], alt: "Barber shop at night with a neon sign, brick walls and a chequered floor" },
  chairs: { w: 1920, h: 1280, sizes: [400, 800, 1400], alt: "Row of old leather barber chairs on a worn wooden floor" },
  window: { w: 640, h: 940, sizes: [400, 640], alt: "Black and white view through a shop window of a barber at work" },
  room: { w: 1024, h: 683, sizes: [400, 800, 1024], alt: "White photography studio with softboxes, a paper backdrop and a wooden floor" },
  seamless: { w: 1024, h: 1024, sizes: [400, 800, 1024], alt: "Empty studio set: a stool on white paper between two softboxes" },
};

export function photo(name, { sizes = "100vw", eager = false, alt, cls = "" } = {}) {
  const p = PHOTOS[name];
  const url = (w) => `/img/photos/${name}-${w}.webp`;
  const last = p.sizes.at(-1);
  return `<img${cls ? ` class="${cls}"` : ""} src="${url(p.sizes.length > 2 ? p.sizes[1] : last)}" srcset="${p.sizes.map((w) => `${url(w)} ${w}w`).join(", ")}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${alt ?? p.alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

export const KIND_PHOTO = { portrait: "hat", headshot: "glasses", family: "room", wedding: "photographer", product: "seamless" };
export const KIND_LINE = {
  portrait: "One person, one hour, a few good frames",
  headshot: "The same light for the whole team",
  family: "Short, loud and well timed",
  wedding: "A full day, from the first shirt to the last dance",
  product: "Clean angles on white paper",
};

const NAV = [
  ["/gallery/", "Gallery"],
  ["/exposure/", "Exposure simulator"],
  ["/golden-hour/", "Golden hour"],
  ["/studio/", "Studio"],
];

const link = (href, label, path, cls) => `<a class="${cls}" href="${href}"${href === path ? ' aria-current="page"' : ""}>${label}</a>`;
const LOGO = '<svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M3 11V3h8M21 3h8v8M29 21v8h-8M11 29H3v-8"/><circle cx="16" cy="16" r="5"/></svg>';
const support = (cls) => `<a class="${cls}" href="https://github.com/sponsors/dawidolko" target="_blank" rel="noopener">${ICON.github}<span>GitHub Sponsors<span class="sr"> (opens in a new tab)</span></span></a>
          <a class="${cls}" href="https://buycoffee.to/dawidolko" target="_blank" rel="noopener">${ICON.cup}<span>Buy Coffee<span class="sr"> (opens in a new tab)</span></span></a>`;

function header(path) {
  return `<header class="site-header">
      <div class="site-header__row wrap">
        <a class="logo" href="/"${path === "/" ? ' aria-current="page"' : ""}>${LOGO}<span>FrameVision</span></a>
        <nav class="site-nav" aria-label="Main">
          ${link(...NAV[0], path, "site-nav__link")}
          <button type="button" class="site-nav__link${path === "/sessions/" || path === "/what-to-wear/" ? " is-current" : ""}" data-menu-button aria-expanded="false" aria-controls="menu-panel">Sessions ${ICON.down}</button>
          ${NAV.slice(1).map((item) => link(...item, path, "site-nav__link")).join("\n          ")}
        </nav>
        <div class="site-header__tools">
          <div class="nsup" data-nsup>
            <button type="button" class="icon-button nsup__btn" aria-expanded="false" aria-controls="nsup-panel" aria-label="Support the author">${ICON.heart}</button>
            <div class="nsup__panel" id="nsup-panel" hidden>
              <p class="nsup__lead">Support the author</p>
              ${support("nsup__opt")}
            </div>
          </div>
          <button type="button" class="icon-button site-header__theme" data-theme-toggle aria-pressed="false" aria-label="Dark theme">${ICON.theme}</button>
          <a class="button button--main site-header__plan" href="/plan/"${path === "/plan/" ? ' aria-current="page"' : ""}>Plan a session</a>
          <button type="button" class="icon-button site-header__menu" data-sheet-open aria-expanded="false" aria-controls="sheet" aria-label="Menu">${ICON.menu}</button>
        </div>
      </div>
      <div class="menu-panel" id="menu-panel" hidden>
        <div class="menu-panel__row wrap">
          <ul class="menu-panel__kinds">
            ${KINDS.map((kind) => `<li><a href="/sessions/#${kind.id}"><span class="pic">${photo(KIND_PHOTO[kind.id], { sizes: "220px", alt: "" })}</span><strong>${kind.name}</strong><span>${KIND_LINE[kind.id]}</span></a></li>`).join("\n            ")}
          </ul>
          <div class="menu-panel__side">
            <a href="/sessions/">Compare all sessions</a>
            <a href="/what-to-wear/">What to wear</a>
            <a href="/plan/">Plan a session</a>
          </div>
        </div>
      </div>
    </header>
    <dialog class="sheet" id="sheet" aria-label="Menu">
      <div class="sheet__head">
        <a class="logo" href="/">${LOGO}<span>FrameVision</span></a>
        <button type="button" class="icon-button" data-sheet-close aria-label="Close the menu">${ICON.close}</button>
      </div>
      <nav class="sheet__nav" aria-label="Phone">
        ${link("/gallery/", "Gallery", path, "sheet__link")}
        ${link("/sessions/", "Sessions", path, "sheet__link")}
        ${NAV.slice(1).map((item) => link(...item, path, "sheet__link")).join("\n        ")}
        ${link("/what-to-wear/", "What to wear", path, "sheet__link")}
      </nav>
      <a class="button button--main button--wide" href="/plan/">Plan a session</a>
      <div class="sheet__foot">
        <p>Support the author</p>
        <div class="sheet__support">
          ${support("button button--quiet")}
        </div>
        <button type="button" class="button button--quiet button--wide" data-theme-toggle aria-pressed="false">${ICON.theme}<span>Dark theme</span></button>
      </div>
    </dialog>`;
}

function footer() {
  return `<footer class="site-footer">
      <div class="wrap">
        <div class="site-footer__top">
          <div class="site-footer__about">
            <a class="logo" href="/">${LOGO}<span>FrameVision</span></a>
            <p>A demonstration of a photography studio site. The studio does not exist, takes no bookings and stores nothing outside your browser.</p>
          </div>
          <nav class="site-footer__nav" aria-label="Footer">
            <div>
              <h2>Studio</h2>
              <a href="/gallery/">Gallery</a>
              <a href="/sessions/">Sessions</a>
              <a href="/plan/">Session planner</a>
              <a href="/studio/">Team and hours</a>
            </div>
            <div>
              <h2>Learn</h2>
              <a href="/exposure/">Exposure simulator</a>
              <a href="/golden-hour/">Golden hour calculator</a>
              <a href="/what-to-wear/">What to wear</a>
              <a href="https://github.com/dawidolko/FrameVision-Project-HTML-CSS-JS-SASS" target="_blank" rel="noopener">Source code<span class="sr"> (opens in a new tab)</span></a>
            </div>
          </nav>
          <section class="site-footer__support" aria-labelledby="support-title">
            <h2 id="support-title">Support the author</h2>
            <div class="site-footer__buttons">
              ${support("button button--quiet")}
              <button type="button" class="button button--quiet sk-install" data-pwa-install aria-controls="pwa-hint">${ICON.install}<span>Install app</span></button>
            </div>
            <p class="sk-hint" id="pwa-hint" data-pwa-hint hidden>On iPhone or iPad, tap Share, then Add to Home Screen.</p>
          </section>
        </div>
        <p class="site-footer__end">&copy; <span data-year>2026</span> <a href="https://dawidolko.pl/">Dawid Olko</a>. Code under the MIT licence.</p>
      </div>
    </footer>`;
}

const attr = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

export function faq(items) {
  return `<div class="faq">
          ${items.map(([q, a]) => `<details><summary><h3>${q}</h3>${ICON.plus}</summary><p>${a}</p></details>`).join("\n          ")}
        </div>`;
}

export const faqLd = (items) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })),
});

export const crumbs = (name) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">FrameVision</a><span aria-hidden="true">/</span><span aria-current="page">${name}</span></nav>`;

export function render(page, body) {
  const url = SITE + page.path;
  const graph = [
    page.path === "/"
      ? { "@type": "WebSite", name: "FrameVision", url, description: page.description, inLanguage: "en", author: { "@type": "Person", name: "Dawid Olko", jobTitle: "Fullstack / AI Developer", url: "https://dawidolko.pl/" } }
      : { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "FrameVision", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: page.name, item: url }] },
    ...(page.ld || []),
  ];
  const og = `${SITE}/img/og/${page.og}.jpg`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <title>${attr(page.title)}</title>
    <meta name="description" content="${attr(page.description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="FrameVision">
    <meta property="og:locale" content="en_US">
    <meta property="og:title" content="${attr(page.title)}">
    <meta property="og:description" content="${attr(page.description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${og}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${attr(page.ogAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${attr(page.title)}">
    <meta name="twitter:description" content="${attr(page.description)}">
    <meta name="twitter:image" content="${og}">
    <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>
    <meta name="theme-color" content="#e9eceb">
    <link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="preload" href="/fonts/framevision-display.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/framevision-text.woff2" as="font" type="font/woff2" crossorigin>
    ${page.preload || ""}
    <script src="/js/theme.js"></script>
    <link rel="stylesheet" href="/css/main.css">
    <script src="/js/ui.js" type="module"></script>
    ${(page.scripts || []).map((src) => `<script src="/js/${src}" type="module"></script>`).join("\n    ")}
    <script src="/js/nav-support.js" defer></script>
    <script src="/a11y/a11y-panel.js" data-accent="#2b3436" defer></script>
    <script src="/support/support-button.js" defer></script>
    <script src="/pwa.js" defer></script>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to the content</a>
    ${header(page.path)}
    <main id="main" tabindex="-1">
${body}
    </main>
    ${footer()}
  </body>
</html>
`;
}

export { lengthLabel };
