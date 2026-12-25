/* Gallery: thirteen photographs, four filters and the lightbox. */
import { crumbs, ICON, photo, PHOTOS, SITE } from "../parts.mjs";
import { SHOTS } from "../shots.mjs";

const FILTERS = [["all", "All"], ["portrait", "Portraits"], ["work", "At work"], ["place", "Places"], ["studio", "The studio"]];

export default {
  path: "/gallery/",
  name: "Gallery",
  title: "Portrait and Studio Photography Gallery | FrameVision",
  description: "Portraits, people at work, interiors and the studio itself: thirteen photographs with notes on the light in a gallery that works from the keyboard.",
  og: "gallery",
  ogAlt: "Gallery of portraits and studio photographs with filters by kind",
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
        <p class="lead">Thirteen photographs, each with a short note on its light. Open one to read it.</p>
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
            return `<li style="--ratio:${(p.w / p.h).toFixed(4)}" data-kind="${kind}" data-plan="${plan}" data-title="${title}" data-note="${note}"><a class="shot" href="/img/photos/${id}-${p.sizes.at(-1)}.webp">${photo(id, { sizes: `(min-width: 900px) ${Math.round((p.w / p.h) * 26)}vw, (min-width: 560px) 50vw, 100vw`, eager: i === 0 })}<span class="shot__label"><strong>${title}</strong></span></a></li>`;
          }).join("\n          ")}
        </ul>
      </section>
      <section class="band wrap duo">
        <div><h2>Read the light</h2><p>Look at the shadow under the nose and the bright point in the eye: together they tell where the light stood and how large it was.</p></div>
        <div><h2>Try it yourself</h2><p>The simulator has the same white room and the same barber shop. Open the aperture and watch the softboxes melt.</p><a class="more" href="/exposure/">Open the exposure simulator</a></div>
      </section>
      <dialog class="lightbox" id="lightbox" aria-label="Photograph">
        <div class="lightbox__bar"><span data-place>1 / ${SHOTS.length}</span><button type="button" class="icon-button" data-close aria-label="Close">${ICON.close}</button></div>
        <div class="lightbox__stage" data-stage>
          <button type="button" class="icon-button lightbox__prev" data-prev aria-label="Previous photograph">${ICON.left}</button>
          <img data-large src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" width="1500" height="1000" alt="">
          <button type="button" class="icon-button lightbox__next" data-next aria-label="Next photograph">${ICON.right}</button>
        </div>
        <div class="lightbox__text" aria-live="polite"><div><h2 data-title></h2><p data-note></p></div><a class="button button--invert" data-plan href="/plan/">Plan one like this</a></div>
      </dialog>`,
};
