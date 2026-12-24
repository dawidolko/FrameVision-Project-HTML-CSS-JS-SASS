/* Home: the working viewfinder, then the way into every other page. */
import { KINDS, lengthLabel } from "../../js/lib/session.js";
import { faq, faqLd, ICON, KIND_LINE, KIND_PHOTO, photo } from "../parts.mjs";
import { finder } from "../finder.mjs";

const QUESTIONS = [
  ["Is FrameVision a real photography studio?", "No. It is a demonstration site by Dawid Olko. The people, the address and the hours are examples, and no session can be booked."],
  ["Does the session planner send my details anywhere?", "No. The plan is worked out in your browser and stays on your device. You can print it, copy it or save it as a calendar file."],
  ["How does the viewfinder know what to blur?", "The distance of every part of the scene is known. From the focal length, the aperture and the focus distance the page works out how large the blur of each point would be on a full-frame sensor, and draws it."],
  ["Can I keep the pictures I take?", "Yes. Each picture on the roll has a save button that writes a 1500 by 1000 pixel JPEG file."],
];

export default {
  path: "/",
  name: "Home",
  title: "Photography Studio with a Working Viewfinder | FrameVision",
  description: "Set the aperture, shutter and ISO and see the picture react. Browse the gallery and plan a portrait, family, wedding or product session.",
  og: "home",
  ogAlt: "Viewfinder with a studio portrait and the aperture, shutter and ISO rings below it",
  scripts: ["finder.js"],
  preload: '<link rel="preload" as="image" href="/img/photos/studio-portrait-1500.webp" imagesrcset="/img/photos/studio-portrait-800.webp 800w, /img/photos/studio-portrait-1500.webp 1500w" imagesizes="(min-width: 1100px) 66vw, 100vw" fetchpriority="high">',
  ld: [faqLd(QUESTIONS)],
  body: () => `
      <section class="hero wrap" id="home">
        <div class="hero__text">
          <h1>A photography studio you can look through</h1>
          <p class="lead">Turn the rings, tap the picture to focus and press the shutter. Blur, light and grain change as they do in a real camera.</p>
          <div class="hero__actions">
            <a class="button button--main button--large" href="/plan/">Plan a session</a>
            <a class="button button--large" href="/gallery/">See the gallery</a>
          </div>
        </div>
        ${finder()}
      </section>

      <section class="band" id="gallery">
        <div class="wrap">
          <div class="head"><h2>From the gallery</h2><a class="more" href="/gallery/">All photographs ${ICON.arrow}</a></div>
          <div class="spread">
            <a class="spread__a" href="/gallery/?kind=portrait">${photo("hat", { sizes: "(min-width: 800px) 30vw, 50vw" })}</a>
            <a class="spread__b" href="/gallery/?kind=place">${photo("camora", { sizes: "(min-width: 800px) 45vw, 100vw" })}</a>
            <a class="spread__c" href="/gallery/?kind=work">${photo("barber", { sizes: "(min-width: 800px) 25vw, 50vw" })}</a>
            <a class="spread__d" href="/gallery/?kind=portrait">${photo("shades", { sizes: "(min-width: 800px) 22vw, 50vw" })}</a>
            <a class="spread__e" href="/gallery/?kind=work">${photo("window", { sizes: "(min-width: 800px) 22vw, 50vw" })}</a>
          </div>
        </div>
      </section>

      <section class="band wrap" id="services">
        <div class="head"><h2>Sessions</h2><a class="more" href="/sessions/">Compare them ${ICON.arrow}</a></div>
        <ul class="rows">
          ${KINDS.map(
            (kind) => `<li><a href="/plan/?kind=${kind.id}">${photo(KIND_PHOTO[kind.id], { sizes: "120px", alt: "" })}<strong>${kind.name}</strong><span class="rows__line">${KIND_LINE[kind.id]}</span><span class="rows__time">from ${lengthLabel(kind.minutes)}</span><span class="rows__go">Plan ${ICON.arrow}</span></a></li>`,
          ).join("\n          ")}
        </ul>
      </section>

      <section class="band band--ink" id="learn">
        <div class="wrap duo">
          <div>
            <h2>Know the light before you arrive</h2>
            <p>The last hour before sunset flatters every face, and it moves by hours between June and December. The calculator gives the times for your day and city, and the planner builds an outdoor session around them.</p>
            <a class="button button--invert" href="/golden-hour/">Find the golden hour</a>
          </div>
          <ul class="linklist">
            <li><a href="/exposure/"><strong>Exposure simulator</strong><span>Four assignments with aperture, shutter and ISO</span>${ICON.arrow}</a></li>
            <li><a href="/golden-hour/"><strong>Golden hour calculator</strong><span>Sunrise, sunset and soft light for eight cities</span>${ICON.arrow}</a></li>
            <li><a href="/what-to-wear/"><strong>What to wear</strong><span>Colours, patterns and necklines that photograph well</span>${ICON.arrow}</a></li>
          </ul>
        </div>
      </section>

      <section class="band wrap duo duo--picture" id="about">
        ${photo("room", { sizes: "(min-width: 900px) 55vw, 100vw" })}
        <div>
          <h2>One white room, three photographers</h2>
          <p>Daylight from two tall windows, a 3 metre paper backdrop, softboxes on rails and a make-up table by the door. That is the whole studio, and it is enough.</p>
          <a class="more" href="/studio/">Meet the team ${ICON.arrow}</a>
        </div>
      </section>

      <section class="band wrap narrow" id="faq">
        <h2>Questions</h2>
        ${faq(QUESTIONS)}
      </section>`,
};
