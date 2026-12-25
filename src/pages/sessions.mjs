/* Sessions: what each kind involves, with a table to compare them. */
import { KINDS, lengthLabel, PLACES } from "../../js/lib/session.js";
import { crumbs, faq, faqLd, KIND_PHOTO } from "../parts.mjs";
import { shot } from "../shots.mjs";

const TEXT = {
  portrait: ["One person in front of one large light. We start with ten frames that nobody will ever see, because the first ten are always stiff. After that the shoulders drop and the session begins.", ["You choose between the white room and a place outdoors", "Up to three people, or one person and a dog", "Pictures for a profile, a wall or a gift"]],
  headshot: ["Everybody gets the same distance, the same light and the same background, so a person who joins next year still matches the rest of the page.", ["About 15 minutes for each further person", "We can come to your office with a backdrop", "Crops for a website, a badge and a round profile picture"]],
  family: ["Children give you twenty good minutes. The light is ready before they come in, the toys are out, and the group picture is taken first.", ["Grandparents and babies in the first quarter of an hour", "A break for snacks is part of the plan", "In the studio, in a park or in your living room"]],
  wedding: ["Two photographers, from the first ironed shirt to the last dance. One stays with the couple, the other with the guests.", ["Group pictures from your list, in 25 minutes", "Fifteen minutes for the two of you at sunset", "A plan of the day agreed two weeks before"]],
  product: ["Your things on white paper, from the angles your shop needs, with a colour chart in the first frame so that red stays red.", ["Front, side, detail and one picture in use", "The same framing for the whole range", "Transparent background on request"]],
};
const QUESTIONS = [
  ["How long does a portrait photo session take?", "Plan one hour for one person. A second outfit adds 15 minutes, hair and make-up about 45."],
  ["How many photographs come out of a session?", "A portrait session usually ends with 10 to 15 finished pictures, a family session with 20 to 30. For headshots count three to five for each person."],
  ["What happens to an outdoor session when it rains?", "Light rain under a tree gives soft, even light. For a storm, agree on a second date when you agree on the first."],
  ["Can I book one of these sessions?", "No, FrameVision is a demonstration. The planner shows how such a tool can work and leaves the finished plan with you."],
];

export default {
  path: "/sessions/",
  name: "Sessions",
  title: "Photo Session Types Compared: Time, People | FrameVision",
  description: "Portrait, headshot, family, wedding and product photography compared: how long each takes, how many people fit and how many pictures come out.",
  og: "sessions",
  ogAlt: "Table that compares the kinds of photo session by time, people and place",
  ld: [faqLd(QUESTIONS)],
  body: () => `
      <section class="wrap page-head">
        ${crumbs("Sessions")}
        <h1>Five kinds of photo session, compared</h1>
        <p class="lead">Choose by time, place and the number of people. Every row opens the planner with that session filled in.</p>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Sessions compared">
          <table class="table">
            <thead><tr><th scope="col">Session</th><th scope="col">Time from</th><th scope="col">For</th><th scope="col">Finished pictures</th><th scope="col">Where</th><th scope="col"><span class="sr">Plan</span></th></tr></thead>
            <tbody>
              ${KINDS.map((kind) => `<tr><th scope="row"><a href="#${kind.id}">${kind.name}</a></th><td>${lengthLabel(kind.minutes)}</td><td>up to ${kind.max} ${kind.unit || (kind.id === "wedding" ? "guests" : "people")}</td><td>${kind.frames}</td><td>${kind.places.map((id) => ({ studio: "studio", outdoors: "outdoors", yours: "your place" })[id]).join(", ")}</td><td><a class="more" href="/plan/?kind=${kind.id}">Plan<span class="sr"> a ${kind.name.toLowerCase()} session</span></a></td></tr>`).join("\n              ")}
            </tbody>
          </table>
        </div>
      </section>
      ${KINDS.map(
        (kind, i) => `<section class="wrap kind${i % 2 ? " kind--flip" : ""}" id="${kind.id}">
        ${shot({ ...KIND_PHOTO, portrait: "denim", family: "room", wedding: "photographer" }[kind.id], { sizes: "(min-width: 900px) 55vw, 100vw" })}
        <div class="kind__text">
          <h2>${kind.name}</h2>
          <p>${TEXT[kind.id][0]}</p>
          <ul class="ticks">${TEXT[kind.id][1].map((item) => `<li>${item}</li>`).join("")}</ul>
          <a class="button" href="/plan/?kind=${kind.id}">Plan ${kind.id === "portrait" ? "a portrait" : kind.id === "headshot" ? "headshots" : `a ${kind.id} session`}</a>
        </div>
      </section>`,
      ).join("\n      ")}
      <section class="band wrap narrow"><h2>Questions about sessions</h2>${faq(QUESTIONS)}</section>`,
  places: PLACES,
};
