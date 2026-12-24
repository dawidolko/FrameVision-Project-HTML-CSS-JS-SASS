/* Gallery: thirteen photographs, four filters and the lightbox. */
import { crumbs, ICON, photo, PHOTOS, SITE } from "../parts.mjs";

const SHOTS = [
  ["studio-portrait", "portrait", "portrait", "Denim in the white room", "Studio, 85 mm, wide open. The softboxes behind fall out of focus."],
  ["hat", "portrait", "portrait", "The hat", "Window light from the left, plain wall far behind."],
  ["barber", "work", "headshot", "Friday, last customer", "One lamp overhead and a fast lens. Nobody posed."],
  ["camora", "place", "product", "Barber shop at night", "Tripod, small aperture, a long time. Only the neon and the lamps light the room."],
  ["shades", "portrait", "portrait", "Blue hour", "Deep shade, exposed for the skin, the rest left dark."],
  ["glasses", "portrait", "headshot", "Headshot, grey paper", "Large softbox at 45 degrees and a reflector under the chin."],
  ["room", "studio", "family", "The studio, morning", "Two windows, paper backdrop, softboxes on rails."],
  ["window", "work", "portrait", "Through the window", "Black and white hides the traffic light reflected in the glass."],
  ["denim", "portrait", "portrait", "Hard light", "Low sun through wooden slats. Shadows with an edge."],
  ["chairs", "place", "product", "Four chairs", "Available light, camera at knee height so the chairs stand tall."],
  ["photographer", "work", "wedding", "Behind the camera", "Taken in a break between two set-ups."],
  ["seamless", "studio", "product", "Before the first frame", "White paper swept to the floor, so there is no line behind the subject."],
  ["smile", "portrait", "headshot", "Headshot, same light", "The same set-up as for the whole team, so the pictures match."],
];
const FILTERS = [["all", "All"], ["portrait", "Portraits"], ["work", "At work"], ["place", "Places"], ["studio", "The studio"]];

export default {
  path: "/gallery/",
  name: "Gallery",
  title: "Portrait and Studio Photography Gallery | FrameVision",
  description: "Portraits, people at work, interiors and the studio itself: thirteen photographs with notes on the light, in a gallery that works from the keyboard.",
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
        <div><h2>How these were lit</h2><p>Most portraits here use one large light and one reflector. The interiors use no added light at all, only a tripod and patience. Every photograph carries a short note, open one to read it.</p></div>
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
