/* Studio: the room, the team, the hours and what is made up on this site. */
import { crumbs, photo } from "../parts.mjs";
import { shot } from "../shots.mjs";

const TEAM = [
  ["glasses", "Olivia Garcia", "Headshots and families", "Talks until you forget the camera."],
  ["photographer", "William Brown", "Weddings", "Walks 20 kilometres on a good Saturday."],
  ["smile", "James Smith", "Products and light", "Knows which lamp hums."],
];

export default {
  path: "/studio/",
  name: "Studio",
  title: "The Photography Studio: Room, Team and Hours | FrameVision",
  description: "A white room with two windows, a paper backdrop and softboxes on rails, three photographers and the opening hours of the FrameVision demonstration.",
  og: "studio",
  ogAlt: "White photography studio with softboxes and a laptop on a stand",
  body: () => `
      <section class="wrap page-head">
        ${crumbs("Studio")}
        <h1>The photography studio</h1>
        <p class="lead">Sixty square metres, two windows to the north and enough height to hang a light over a standing person.</p>
      </section>
      <section class="wrap room">
        ${shot("room", { sizes: "100vw", eager: true })}
        <dl class="specs">
          <div><dt>Backdrop</dt><dd>White, grey and black paper, 2.7 m wide</dd></div>
          <div><dt>Light</dt><dd>Two softboxes and one octagon on ceiling rails</dd></div>
          <div><dt>Make-up</dt><dd>A table with a lit mirror by the door</dd></div>
          <div><dt>Access</dt><dd>Ground floor, 90 cm door, no step</dd></div>
        </dl>
      </section>
      <section class="band wrap" id="team">
        <h2>Photographers</h2>
        <ul class="team">
          ${TEAM.map(([id, name, role, line]) => `<li><div class="team__photo">${photo(id, { sizes: "(min-width: 800px) 33vw, 100vw", alt: `Portrait of ${name}` })}<div class="team__label"><h3>${name}</h3><p>${role}</p></div></div><p>${line}</p></li>`).join("\n          ")}
        </ul>
      </section>
      <section class="band wrap duo" id="contact">
        <div>
          <h2>Hours</h2>
          <dl class="hours"><div><dt>Monday to Friday</dt><dd>9:00 to 19:00</dd></div><div><dt>Saturday</dt><dd>10:00 to 18:00</dd></div><div><dt>Sunday</dt><dd>weddings only</dd></div></dl>
        </div>
        <div>
          <h2>What is real here</h2>
          <p>The viewfinder, the planner and the light calculator work. The studio, its team and its hours are examples written for this site, so there is no address to visit and no number to call.</p>
          <p>For the site itself, write to the author through <a href="https://dawidolko.pl/">dawidolko.pl</a>.</p>
          <a class="more" href="/plan/">Try the session planner</a>
        </div>
      </section>`,
};
