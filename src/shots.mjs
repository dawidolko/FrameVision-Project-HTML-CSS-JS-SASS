/*
 * The photographs of the gallery with their titles and notes, and the linked
 * picture tile that every page uses: the photograph fills the frame, the title
 * lies on it and the first sentence of the note slides up on hover or focus.
 */
import { photo } from "./parts.mjs";

export const SHOTS = [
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

const firstSentence = (note) => note.split(/(?<=\.)\s/)[0];

export function shot(id, { sizes, eager, cls = "", line = true } = {}) {
  const [, kind, , title, note] = SHOTS.find((item) => item[0] === id);
  return `<a class="shot${cls ? ` ${cls}` : ""}" href="/gallery/?kind=${kind}">${photo(id, { sizes, eager })}<span class="shot__label"><strong>${title}</strong>${line ? `<span class="shot__line"><span>${firstSentence(note)}</span></span>` : ""}</span></a>`;
}
