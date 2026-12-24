/* Exposure simulator: the viewfinder with assignments and the theory beside it. */
import { ASSIGNMENTS } from "../../js/lib/exposure.js";
import { crumbs, faq, faqLd, ICON } from "../parts.mjs";
import { finder } from "../finder.mjs";

const QUESTIONS = [
  ["What is the exposure triangle?", "Aperture, shutter speed and ISO. Each changes the brightness of the picture, and each has a side effect: aperture changes the depth of field, shutter speed changes motion blur, ISO changes grain."],
  ["What is one stop?", "Twice as much light, or half as much. From f/4 to f/2.8, from 1/125 to 1/60 and from ISO 200 to ISO 400 are one stop each, so any one can make up for another."],
  ["Which aperture blurs the background?", "A low number such as f/1.4 or f/2. Distance helps as much: move the sitter away from the wall and come closer with the camera."],
  ["How slow can I hold a camera by hand?", "As a rule of thumb, one over the focal length: 1/85 of a second or faster with an 85 mm lens. Stabilised lenses allow more, moving people allow less."],
];

export default {
  path: "/exposure/",
  name: "Exposure simulator",
  title: "Exposure Triangle Simulator: Aperture, ISO | FrameVision",
  description: "Learn aperture, shutter speed and ISO on a live picture. See background blur, camera shake and grain change, read the meter and solve four assignments.",
  og: "exposure",
  ogAlt: "Exposure simulator showing a barber shop at night with the camera settings",
  scripts: ["finder.js"],
  preload: '<link rel="preload" as="image" href="/img/photos/studio-portrait-1500.webp" imagesrcset="/img/photos/studio-portrait-800.webp 800w, /img/photos/studio-portrait-1500.webp 1500w" imagesizes="(min-width: 1100px) 66vw, 100vw" fetchpriority="high">',
  ld: [{ "@type": "WebApplication", name: "FrameVision exposure simulator", url: "https://framevision.dawidolko.pl/exposure/", applicationCategory: "EducationalApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript and WebGL 2", isAccessibleForFree: true }, faqLd(QUESTIONS)],
  body: () => `
      <section class="wrap page-head page-head--tight">
        ${crumbs("Exposure simulator")}
        <h1>Exposure triangle simulator</h1>
        <p class="lead">Aperture, shutter speed and ISO on a live picture. Solve the four assignments and you know what each ring is for.</p>
      </section>
      <section class="wrap lab" aria-label="Simulator">
        ${finder(`
          <div class="lab__side">
            <dl class="lab__facts">
              <div><dt>Depth of field</dt><dd data-read="depth">7 cm</dd></div>
              <div><dt>Lens</dt><dd data-read="lens">85 mm</dd></div>
              <div class="lab__range"><dt class="sr">Sharp range</dt><dd data-read="depth-range">Sharp from 1.77 m to 1.83 m</dd></div>
            </dl>
            <div class="assignments" data-assignments>
              <div class="assignments__head"><h2>Assignments</h2><p data-read="score">0 of ${ASSIGNMENTS.length} solved</p></div>
              <ol>
                ${ASSIGNMENTS.map((item) => `<li data-assignment="${item.id}"><div><strong>${item.title}</strong><span class="state" data-state>Open</span></div><p>${item.text}</p><details><summary>Hint</summary><p>${item.hint}</p></details></li>`).join("\n                ")}
              </ol>
            </div>
          </div>`)}
      </section>
      <section class="band wrap">
        <h2>What each ring does</h2>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Side effects of aperture, shutter speed and ISO">
          <table class="table">
            <thead><tr><th scope="col">Ring</th><th scope="col">For more light</th><th scope="col">What it costs</th><th scope="col">Start with</th></tr></thead>
            <tbody>
              <tr><th scope="row">Aperture</th><td>A lower number: f/2 instead of f/4</td><td>Less of the scene is sharp</td><td>f/2 for one face, f/5.6 for a group, f/8 for a room</td></tr>
              <tr><th scope="row">Shutter speed</th><td>A longer time: 1/60 instead of 1/250</td><td>Hands and people blur</td><td>1/250 for people, 1/500 for children, any time on a tripod</td></tr>
              <tr><th scope="row">ISO</th><td>A higher number: 1600 instead of 400</td><td>Grain, first in the shadows</td><td>100 outdoors, 400 by a window, 1600 indoors at night</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section class="band wrap duo prose">
        <div>
          <h2>A way to work</h2>
          <p>Choose the ring that matters for the picture first. For a portrait that is the aperture, for a running child the shutter speed. Set the second ring to a safe value, then let the third bring the meter to zero.</p>
          <p>The auto shutter mode does the last step for you, as aperture priority does on a real camera (A or Av on the mode dial).</p>
        </div>
        <div>
          <h2>How the picture is calculated</h2>
          <p>The diameter of the blur on the sensor is <span class="formula">c = f² · |d − s| / (N · d · (s − f))</span>, with the focal length f, the aperture N, the focus distance s and the distance d of the point. The simulator works this out for every point and draws the disc.</p>
          <p>The studio is lit to about EV 8 and the barber shop to EV 5, both at ISO 100. The sitter and the room are two photographs put together for this page.</p>
        </div>
      </section>
      <section class="band wrap narrow"><h2>Questions about exposure</h2>${faq(QUESTIONS)}<p class="after"><a class="more" href="/golden-hour/">Next: find the golden hour ${ICON.arrow}</a></p></section>`,
};
