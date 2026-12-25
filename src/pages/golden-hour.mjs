/* Golden hour calculator with a table of the year and advice for the soft light. */
import { CITIES } from "../../js/lib/sun.js";
import { crumbs, faq, faqLd, ICON } from "../parts.mjs";
import { shot } from "../shots.mjs";

const QUESTIONS = [
  ["What is the golden hour in photography?", "The time shortly after sunrise and before sunset when the sun stands low. Its light passes through more air, which makes it warmer and softer. This page counts from 4 degrees under the horizon to 6 degrees over it."],
  ["How long does the golden hour last?", "It depends on the season and the latitude. In Kraków it takes about an hour in March and September and close to an hour and twenty minutes in June and December. Close to the equator it is shorter."],
  ["Is the golden hour the same as the blue hour?", "No. The blue hour comes when the sun is between about 4 and 8 degrees under the horizon and the light has no direction. It suits cities and lit windows more than faces."],
  ["Does the golden hour work when it is cloudy?", "Clouds take away the colour but leave soft, even light, which is easy to work with. Watch the edge of the clouds: the sun often comes through in the last ten minutes."],
];

export default {
  path: "/golden-hour/",
  name: "Golden hour",
  title: "Golden Hour Calculator for Photographers | FrameVision",
  description: "Sunrise, sunset and golden hour for any day in Kraków, Warsaw, London, Berlin, New York and more, with a table of the year and tips for portraits.",
  og: "golden-hour",
  ogAlt: "Golden hour calculator with the times for Rzeszów and the course of the day as a bar",
  scripts: ["light.js"],
  ld: [{ "@type": "WebApplication", name: "FrameVision golden hour calculator", url: "https://framevision.dawidolko.pl/golden-hour/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", isAccessibleForFree: true }, faqLd(QUESTIONS)],
  body: () => `
      <div data-light-tool>
      <section class="wrap page-head">
        ${crumbs("Golden hour")}
        <h1>Golden hour calculator</h1>
        <p class="lead">The soft light of any day, in eight cities. The times are local and include daylight saving.</p>
        <div class="light">
          <div class="light__form">
            <div class="field"><label for="light-city">City</label><select id="light-city" name="city" data-select>${CITIES.map((city) => `<option value="${city.id}">${city.name}</option>`).join("")}</select></div>
            <div class="field"><label for="light-date">Day</label><div class="day-field"><button type="button" class="icon-button" data-shift="-1" aria-label="Day before">${ICON.left}</button><input id="light-date" name="date" type="date"><button type="button" class="icon-button" data-shift="1" aria-label="Day after">${ICON.right}</button></div></div>
            <a class="button button--main" data-plan href="/plan/?kind=portrait&amp;place=outdoors">Plan a session in this light</a>
          </div>
          <div class="light__result">
            <p class="light__day" data-out="day" role="status">Today</p>
            <div class="light__main">
              <div><span>Morning gold</span><strong data-out="morning">07:10 to 08:35</strong></div>
              <div><span>Evening gold</span><strong data-out="evening">14:35 to 15:55</strong></div>
            </div>
            <div class="course" data-course aria-hidden="true"><div class="course__bar"><i class="course__gold course__gold--am"></i><i class="course__day"></i><i class="course__gold course__gold--pm"></i></div><div class="course__hours"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>
            <dl class="light__facts"><div><dt>Sunrise</dt><dd data-out="sunrise">07:35</dd></div><div><dt>Sunset</dt><dd data-out="sunset">15:30</dd></div><div><dt>Daylight</dt><dd data-out="length">7 h 55 min</dd></div></dl>
          </div>
        </div>
      </section>
      <section class="band wrap">
        <h2>The year in <span data-table-city>Rzeszów</span></h2>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Golden hour by month">
          <table class="table table--numbers">
            <thead><tr><th scope="col">Day</th><th scope="col">Sunrise</th><th scope="col">Morning gold</th><th scope="col">Evening gold</th><th scope="col">Sunset</th></tr></thead>
            <tbody data-year-table>%YEAR%</tbody>
          </table>
        </div>
      </section>
      </div>
      <section class="band wrap duo duo--picture">
        ${shot("denim", { sizes: "(min-width: 900px) 55vw, 100vw" })}
        <div class="prose">
          <h2>Four ways to use low sun</h2>
          <h3>From behind</h3><p>Put the sun behind the hair and expose for the face. Open the aperture and shade the lens with your hand.</p>
          <h3>From the side</h3><p>Turn the sitter until the nose shadow touches the cheek. A white wall or shirt on the other side fills the dark half.</p>
          <h3>Through something</h3><p>Slats, leaves or a fence draw stripes on a face. Move the sitter, not the camera, until an eye is in the light.</p>
          <h3>After it is gone</h3><p>Ten minutes after sunset the sky is one enormous softbox. Raise the ISO and carry on.</p>
          <a class="more" href="/what-to-wear/">What to wear for warm light</a>
        </div>
      </section>
      <section class="band wrap narrow"><h2>Questions about the golden hour</h2>${faq(QUESTIONS)}</section>`,
};
