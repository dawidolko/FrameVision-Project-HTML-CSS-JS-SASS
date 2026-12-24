/*
 * Markup of the viewfinder, used on the home page and on the simulator page.
 * The still photograph is there first; the script draws the live picture over it.
 */
import { ICON } from "./parts.mjs";

const dial = (name, label, low, high, value) => `<div class="dial" data-dial="${name}">
              <div class="dial__top"><span class="dial__label" id="dial-${name}">${label}</span><span class="dial__ends">${low} <i aria-hidden="true"></i> ${high}</span></div>
              <div class="dial__body">
                <button type="button" class="dial__step" data-step="-1" aria-label="${label}: previous value">${ICON.left}</button>
                <div class="dial__ring" role="slider" tabindex="0" aria-labelledby="dial-${name}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="1" aria-valuetext="${value}"><div class="dial__scale"><span class="is-on">${value}</span></div></div>
                <button type="button" class="dial__step" data-step="1" aria-label="${label}: next value">${ICON.right}</button>
              </div>
            </div>`;

const seg = (name, attribute, legend, options) => `<fieldset class="segment"><legend class="sr">${legend}</legend>${options
  .map(([value, text], i) => `<label><input type="radio" name="${name}" value="${value}" ${attribute}${i ? "" : " checked"}><span>${text}</span></label>`)
  .join("")}</fieldset>`;

export const finder = (extra = "") => `<div class="finder" data-finder data-scene="studio" data-exposure="ok">
          <div class="finder__view">
            <div class="finder__frame">
              <img class="finder__still" src="/img/photos/studio-portrait-1500.webp" srcset="/img/photos/studio-portrait-800.webp 800w, /img/photos/studio-portrait-1500.webp 1500w" sizes="(min-width: 1100px) 66vw, 100vw" width="1500" height="1000" alt="View through a camera: a portrait in a white studio, or a barber shop at night. Sharpness, brightness and grain follow the settings below." fetchpriority="high">
              <canvas class="finder__canvas" aria-hidden="true"></canvas>
              <div class="finder__points" role="radiogroup" aria-label="Focus point"></div>
              <span class="finder__mark" aria-hidden="true"></span>
              <span class="finder__curtain" aria-hidden="true"></span>
            </div>
            <div class="finder__strip">
              <output class="finder__numbers" aria-label="Settings"><span data-read="shutter">1/250</span><span data-read="aperture">f/2</span><span data-read="iso">ISO 400</span></output>
              <div class="meter" aria-hidden="true"><span class="meter__scale"><i>-3</i><i>-2</i><i>-1</i><i>0</i><i>+1</i><i>+2</i><i>+3</i></span><span class="meter__needle"></span></div>
              <span class="finder__distance"><span class="sr">Focus distance </span><span data-read="distance">1.8 m</span></span>
            </div>
          </div>
          <div class="finder__deck">
            <div class="finder__dials">
            ${dial("aperture", "Aperture", "soft", "deep", "f/2")}
            ${dial("shutter", "Shutter", "freeze", "blur", "1/250")}
            ${dial("iso", "Sensitivity", "clean", "grain", "400")}
            </div>
            <div class="finder__side">
              <div class="finder__switches">
                ${seg("scene", "data-scene", "Scene", [["studio", "Studio portrait"], ["barber", "Night interior"]])}
                ${seg("mode", "data-mode", "Exposure mode", [["auto", "Auto shutter"], ["manual", "Manual"]])}
                <label class="switch"><input type="checkbox" role="switch" data-tripod><i aria-hidden="true"></i><span>Tripod</span></label>
              </div>
              <button type="button" class="shutter" data-shoot><span class="shutter__button" aria-hidden="true"></span><span class="shutter__label">Take the picture</span></button>
            </div>
            <p class="finder__advice"><strong data-read="meter">Correct exposure</strong> <span data-read="advice">Correct and steady. Press the shutter.</span></p>
          </div>
          <div class="roll">
            <div class="roll__head"><h2 class="roll__title">Your roll</h2><p>The last eight pictures, kept on this device.</p><button type="button" class="link-button" data-clear>Empty the roll</button></div>
            <ul class="roll__list"></ul>
          </div>
          <p class="sr" role="status" data-read="status"></p>${extra}
        </div>`;
