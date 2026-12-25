/* Session planner: the form on the left, the plan it makes on the right. */
import { EXTRAS, KINDS, lengthLabel, PLACES } from "../../js/lib/session.js";
import { CITIES } from "../../js/lib/sun.js";
import { crumbs, faq, faqLd, ICON, KIND_PHOTO, photo } from "../parts.mjs";

const QUESTIONS = [
  ["Is my plan sent to anyone?", "No. There is no server behind the planner. The plan is kept in the storage of this browser until you clear it."],
  ["How does the planner choose the hour of an outdoor session?", "It works out when the sun sets in the city you picked and counts back, so that the session ends as the light does. In the morning it starts at sunrise."],
  ["Can I put the session in my calendar?", "Yes. The calendar file opens in Google Calendar, Apple Calendar and Outlook, with the checklist in the description."],
];

export default {
  path: "/plan/",
  name: "Session planner",
  title: "Photo Session Planner: Date, Time, Checklist | FrameVision",
  description: "Choose the kind of session, a day and an hour, and get a plan with a checklist to print or add to your calendar. Nothing you type leaves your browser.",
  og: "plan",
  ogAlt: "Session planner with five kinds of session in pictures and a summary of the plan",
  scripts: ["planner.js"],
  ld: [{ "@type": "WebApplication", name: "FrameVision session planner", url: "https://framevision.dawidolko.pl/plan/", applicationCategory: "LifestyleApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", isAccessibleForFree: true }, faqLd(QUESTIONS)],
  body: () => `
      <section class="wrap page-head">
        ${crumbs("Session planner")}
        <h1>Photo session planner</h1>
        <p class="lead">Choose what you need and take the plan with you. This is a demonstration: nothing is sent and nobody will call.</p>
      </section>
      <section class="wrap planner">
        <form class="planner__form" data-planner novalidate>
          <fieldset class="field-set"><legend>What are we photographing?</legend>
            <div class="kinds">
              ${KINDS.map((kind, i) => `<label class="kind-card"><input type="radio" name="kind" value="${kind.id}"${i ? "" : " checked"}><span class="pic">${photo(KIND_PHOTO[kind.id], { sizes: "180px", alt: "" })}</span><span class="kind-card__text"><strong>${kind.name}</strong><small>from ${lengthLabel(kind.minutes)}</small></span></label>`).join("\n              ")}
            </div>
          </fieldset>
          <fieldset class="field-set"><legend>Where?</legend>
            <div class="places">
              ${PLACES.map((place, i) => `<label class="radio-card"><input type="radio" name="place" value="${place.id}"${i ? "" : " checked"}><span><strong>${place.name}</strong><small>${place.text}</small></span></label>`).join("\n              ")}
            </div>
            <div class="field field--city" data-city-field hidden>
              <label for="city">City</label>
              <select id="city" name="city" data-select>${CITIES.map((city) => `<option value="${city.id}">${city.name}</option>`).join("")}</select>
              <p class="field__help" data-light></p>
            </div>
          </fieldset>
          <fieldset class="field-set"><legend>When?</legend>
            <div class="when">
              <div class="calendar" data-calendar></div>
              <div class="when__times">
                <p class="field__label" id="times-label">Start</p>
                <div class="times" role="radiogroup" aria-labelledby="times-label" data-times></div>
                <p class="note" data-no-times hidden>The session is longer than that day is open. Choose a weekday or fewer people.</p>
                <p class="field__help">Closed on Sundays, except for weddings.</p>
              </div>
            </div>
          </fieldset>
          <fieldset class="field-set"><legend>Who and what else?</legend>
            <div class="who">
              <div class="field"><label for="people" data-people-label>People in the picture</label>
                <div class="stepper"><button type="button" class="icon-button" data-people="-1" aria-label="One fewer">${ICON.minus}</button><input id="people" name="people" type="number" inputmode="numeric" min="1" max="3" value="1"><button type="button" class="icon-button" data-people="1" aria-label="One more">${ICON.plus}</button></div>
              </div>
              <div class="extras">
                ${EXTRAS.map((extra) => `<label class="check"><input type="checkbox" name="extras" value="${extra.id}"><i aria-hidden="true"></i><span>${extra.name}<small>+${extra.minutes} min</small></span></label>`).join("\n                ")}
              </div>
            </div>
            <div class="who">
              <div class="field"><label for="name">Name on the plan <span>optional</span></label><input id="name" name="name" type="text" autocomplete="name" maxlength="80"></div>
              <div class="field"><label for="notes">Notes <span>optional</span></label><textarea id="notes" name="notes" rows="3" maxlength="600"></textarea></div>
            </div>
          </fieldset>
        </form>
        <aside class="summary" data-summary aria-label="Your plan">
          <h2 data-out="kind">Portrait session</h2>
          <p class="summary__date" data-out="date">Choose a day</p>
          <p class="summary__time" data-out="time">10:00 to 11:00</p>
          <dl>
            <div><dt>Length</dt><dd data-out="length">1 h</dd></div>
            <div><dt>Where</dt><dd data-out="place">In the studio</dd></div>
            <div><dt data-out="people-label">People</dt><dd data-out="people">1</dd></div>
            <div><dt>Finished pictures</dt><dd data-out="frames">10 to 15</dd></div>
            <div><dt>Name</dt><dd data-out="name">Not given</dd></div>
            <div data-notes-row hidden><dt>Notes</dt><dd data-out="notes"></dd></div>
          </dl>
          <h3>Bring</h3>
          <ul class="ticks" data-list><li>Two tops in plain, mid-tone colours</li></ul>
          <div class="summary__actions">
            <button type="button" class="button button--main button--wide" data-ics data-needs-time>${ICON.calendar}<span>Save to calendar</span></button>
            <button type="button" class="button" data-print data-needs-time>${ICON.print}<span>Print</span></button>
            <button type="button" class="button" data-copy data-needs-time>${ICON.copy}<span>Copy</span></button>
          </div>
          <p class="summary__note">Nothing is sent. The plan is kept on this device. <button type="button" class="link-button" data-reset>Clear it</button></p>
        </aside>
      </section>
      <section class="band wrap narrow"><h2>About the planner</h2>${faq(QUESTIONS)}</section>`,
};
