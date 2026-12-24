/* Gallery: thirteen photographs, four filters and the lightbox. */
import { crumbs, ICON, photo, PHOTOS, SITE } from "../parts.mjs";

const SHOTS = [
  ["studio-portrait", "portrait", "portrait", "Denim in the white room", "Two photographs in one: the portrait from Hard light, set into the white studio for the viewfinder on the home page."],
  ["hat", "portrait", "portrait", "The hat", "Dark hat, dark beard, one strong colour. The eyes are the brightest point, so you look there first."],
  ["barber", "work", "headshot", "Friday, last customer", "The lamp in the picture is also the light of the picture. The barber laughs because nobody asked for a smile."],
  ["camora", "place", "product", "Barber shop at night", "Only the neon and the lamps light the room. A scene like this needs a tripod or a high ISO."],
  ["shades", "portrait", "portrait", "Blue hour", "Exposed for the skin, with the rest left dark. The cold colour does the work of a backdrop."],
  ["glasses", "portrait", "headshot", "Headshot, grey paper", "Even light on both cheeks and a plain ground. No reflection in the glasses, because the light stands high."],
  ["room", "studio", "family", "The studio, morning", "Paper backdrop, softboxes, wooden floor. The simulator uses this room."],
  ["window", "work", "portrait", "Through the window", "Without colour the glass, the letters and the two people become one drawing of light and dark."],
  ["denim", "portrait", "portrait", "Hard light", "Direct sun gives shadows with an edge. The raised hand and the turned face keep them off the eyes."],
  ["chairs", "place", "product", "Four chairs", "Nobody in the picture, and yet it is about people. The worn floor tells how many have sat here."],
  ["photographer", "work", "wedding", "Behind the camera", "One eye behind the camera, one in front of it. Focus lies on the eye, the lens is already soft."],
  ["seamless", "studio", "product", "Before the first frame", "White paper swept to the floor, so there is no line behind the subject."],
  ["smile", "portrait", "headshot", "Headshot, same light", "Same ground, same light, same distance as the first headshot, so the two can stand side by side."],
];
const FILTERS = [["all", "All"], ["portrait", "Portraits"], ["work", "At work"], ["place", "Places"], ["studio", "The studio"]];

export default {
  path: "/gallery/",
  name: "Gallery",
  title: "Portrait and Studio Photography Gallery | FrameVision",
  description: "Portraits, people at work, interiors and the studio itself: thirteen photographs with notes on the light in a gallery that works from the keyboard.",
  og: "gallery",
  ogAlt: "Photographs from the gallery side by side",
  scripts: ["gallery.js"],
  ld: [
    {
      "@type": "ImageGallery",
      name: "FrameVision gallery",
      url: `${SITE}/gallery/`,
      image: SHOTS.map(([id, , , title]) => ({ "@type": "ImageObject", name: title, contentUrl: `${SITE}/img/photos/${id}-${PHOTOS[id].sizes.at(-1)}.webp`, description: PHOTOS[id].alt })),
    },
  ],
  body: () => `
      <section class="wrap page-head">
        ${crumbs("Gallery")}
        <h1>Portrait and studio photography gallery</h1>
        <div class="filters">
          <div class="filters__chips" role="group" aria-label="Filter the photographs">
            ${FILTERS.map(([id, name]) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="${id === "all"}">${name} <span>${id === "all" ? SHOTS.length : SHOTS.filter((shot) => shot[1] === id).length}</span></button>`).join("\n            ")}
          </div>
          <p class="filters__count" role="status" data-count>${SHOTS.length} photographs</p>
        </div>
      </section>
      <section class="wrap" aria-label="Photographs">
        <ul class="wall" data-gallery>
          ${SHOTS.map(([id, kind, plan, title, note], i) => {
            const p = PHOTOS[id];
            return `<li style="--ratio:${(p.w / p.h).toFixed(4)}" data-kind="${kind}" data-plan="${plan}" data-title="${title}" data-note="${note}"><a href="/img/photos/${id}-${p.sizes.at(-1)}.webp">${photo(id, { sizes: `(min-width: 900px) ${Math.round((p.w / p.h) * 26)}vw, (min-width: 560px) 50vw, 100vw`, eager: i === 0 })}<span class="wall__title">${title}</span></a></li>`;
          }).join("\n          ")}
        </ul>
      </section>
      <section class="band wrap duo">
        <div><h2>Read the light</h2><p>Look at the shadow under the nose and the bright point in the eye: together they tell where the light stood and how large it was. Every photograph carries a short note, open one to read it.</p></div>
        <div><h2>Try it yourself</h2><p>The simulator has the same white room and the same barber shop. Open the aperture and watch the softboxes melt.</p><a class="more" href="/exposure/">Open the exposure simulator ${ICON.arrow}</a></div>
      </section>
      <dialog class="lightbox" id="lightbox" aria-label="Photograph">
        <div class="lightbox__bar"><span data-place>1 / ${SHOTS.length}</span><button type="button" class="icon-button" data-close aria-label="Close">${ICON.close}</button></div>
        <div class="lightbox__stage" data-stage>
          <button type="button" class="icon-button lightbox__prev" data-prev aria-label="Previous photograph">${ICON.left}</button>
          <img data-large src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="">
          <button type="button" class="icon-button lightbox__next" data-next aria-label="Next photograph">${ICON.right}</button>
        </div>
        <div class="lightbox__text" aria-live="polite"><div><h2 data-title></h2><p data-note></p></div><a class="button button--invert" data-plan href="/plan/">Plan one like this</a></div>
      </dialog>`,
};
