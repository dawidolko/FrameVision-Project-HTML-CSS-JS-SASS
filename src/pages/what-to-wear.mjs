/* Guide: clothes for a photo session, with colours that can be compared on a portrait. */
import { crumbs, faq, faqLd } from "../parts.mjs";
import { shot } from "../shots.mjs";

const QUESTIONS = [
  ["What colours look best in portrait photos?", "Mid tones: olive, rust, navy, burgundy, denim, grey. They are darker than the face and lighter than the shadows, so the eye goes to the face first."],
  ["Can I wear white or black to a photo session?", "Yes, with a plan. White glows and needs a darker background, black loses its folds and needs a light from the side. Off-white and charcoal are easier."],
  ["What should a family wear for photos?", "Two or three colours for everybody, in different amounts. Matching clothes look like a uniform. Lay everything on a bed and take a phone picture: if one item jumps out, change it."],
  ["What should I wear for a business headshot?", "What you wear to an important meeting, one size smaller rather than larger. Only the collar and the shoulders show, so those must sit well."],
];

export default {
  path: "/what-to-wear/",
  name: "What to wear",
  title: "What to Wear for a Portrait Photo Session | FrameVision",
  description: "Colours, patterns and necklines that work in portraits, a table by kind of session, and a list to check the evening before the photo shoot.",
  og: "what-to-wear",
  ogAlt: "Three portraits side by side under the title What to wear for a portrait photo session",
  ld: [
    { "@type": "Article", headline: "What to wear for a portrait photo session", image: "https://framevision.dawidolko.pl/img/og/what-to-wear.jpg", inLanguage: "en", datePublished: "2026-12-24", author: { "@type": "Person", name: "Dawid Olko", url: "https://dawidolko.pl/" }, mainEntityOfPage: "https://framevision.dawidolko.pl/what-to-wear/" },
    faqLd(QUESTIONS),
  ],
  body: () => `
      <section class="wrap page-head">
        ${crumbs("What to wear")}
        <h1>What to wear for a portrait photo session</h1>
        <p class="lead">A camera sees contrast first and clothes second. Choose things that leave the face as the brightest, sharpest part of the picture.</p>
      </section>
      <section class="wrap compare">
        <figure>${shot("hat", { sizes: "(min-width: 800px) 33vw, 100vw", eager: true, line: false })}<figcaption><strong>One strong colour.</strong> It works because everything else is dark or neutral.</figcaption></figure>
        <figure>${shot("denim", { sizes: "(min-width: 800px) 33vw, 100vw", line: false })}<figcaption><strong>Texture instead of pattern.</strong> Washed denim keeps its folds in hard light.</figcaption></figure>
        <figure>${shot("glasses", { sizes: "(min-width: 800px) 33vw, 100vw", line: false })}<figcaption><strong>Tone on tone.</strong> A light knit on a light ground leaves only the face and the glasses.</figcaption></figure>
      </section>
      <section class="band wrap">
        <h2>By kind of session</h2>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Clothes by kind of session">
          <table class="table">
            <thead><tr><th scope="col">Session</th><th scope="col">Wear</th><th scope="col">Avoid</th><th scope="col">Background that helps</th></tr></thead>
            <tbody>
              <tr><th scope="row">Portrait</th><td>Plain knit, denim, linen, an open collar</td><td>Large logos, fine stripes</td><td>Grey paper, a wall 3 m behind</td></tr>
              <tr><th scope="row">Headshot</th><td>A jacket that closes, a plain shirt</td><td>Fine checks, they shimmer on screens</td><td>Light grey, the same for everybody</td></tr>
              <tr><th scope="row">Family</th><td>Two or three shared colours, layers</td><td>The same T-shirt for all</td><td>Grass, a living room, white paper</td></tr>
              <tr><th scope="row">Outdoors at sunset</th><td>Cream, rust, olive, dark green</td><td>Neon, it colours the chin</td><td>Trees or a field with the sun behind</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section class="band wrap duo prose">
        <div><h2>Necklines, sleeves, glasses</h2><p>A V-neck or an open collar makes the neck longer, a high collar frames the jaw. Sleeves to the wrist or the elbow keep the attention on the face, a sleeve that ends at the widest part of the arm does not.</p><p>Keep your glasses on if you wear them every day. Tilt them down by a few millimetres and the reflection of the light goes away.</p></div>
        <div><h2>The evening before</h2><ul class="ticks"><li>Iron or steam, then hang, never fold</li><li>Empty the pockets</li><li>Check collars for make-up and pet hair</li><li>Take off a tight watch or hair band an hour before</li><li>Pack one plain spare top</li></ul><a class="button" href="/plan/?kind=portrait">Get a checklist for your session</a></div>
      </section>
      <section class="band wrap narrow"><h2>Questions about clothes</h2>${faq(QUESTIONS)}<p class="after"><a class="more" href="/golden-hour/">Check the light on your day</a></p></section>`,
};
