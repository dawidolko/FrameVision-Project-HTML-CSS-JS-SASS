/*
 * Exposure and lens arithmetic for the viewfinder: the stop scales, the meter
 * reading, the size of the blur disc and the depth of field. Pure functions,
 * shared by the page, the shader set-up and the tests.
 */

export const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
export const SHUTTERS = [1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1];
export const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];

/* Engraved values are rounded (f/5.6 is really f/5.657), so the arithmetic uses the exact stop. */
export function exactAperture(n) {
  return Math.pow(2, Math.round(2 * Math.log2(n)) / 2);
}

/* 1/125 and 1/60 are engraved roundings of 1/128 and 1/64. */
export function exactShutter(t) {
  return Math.pow(2, Math.round(Math.log2(t)));
}

/* Exposure value of the camera settings, referred to ISO 100. */
export function cameraEv({ aperture, shutter, iso }) {
  const n = exactAperture(aperture);
  return Math.log2((n * n) / exactShutter(shutter)) - Math.log2(iso / 100);
}

/* How far the picture is from a correct exposure, in stops. Positive is too bright. */
export function meter(settings, sceneEv) {
  return sceneEv - cameraEv(settings);
}

/* The shutter speed on the scale that brings the meter closest to the wanted value. */
export function autoShutter({ aperture, iso }, sceneEv, compensation = 0) {
  let best = SHUTTERS[0];
  let gap = Infinity;
  for (const shutter of SHUTTERS) {
    const off = Math.abs(meter({ aperture, shutter, iso }, sceneEv) - compensation);
    if (off < gap - 1e-9) {
      gap = off;
      best = shutter;
    }
  }
  return best;
}

/*
 * Diameter of the blur disc as a share of the picture width: thin lens,
 * distances in metres, focal length in millimetres, 36 mm wide sensor.
 */
export function blurShare(focal, aperture, focus, distance) {
  const f = focal / 1000;
  const disc = (f * f * Math.abs(distance - focus)) / (exactAperture(aperture) * distance * (focus - f));
  return disc / 0.036;
}

/* Near and far limit of acceptable sharpness for a 0.03 mm circle of confusion. */
export function depthOfField(focal, aperture, focus) {
  const f = focal / 1000;
  const hyperfocal = (f * f) / (exactAperture(aperture) * 0.00003) + f;
  const near = (focus * (hyperfocal - f)) / (hyperfocal + focus - 2 * f);
  const far = focus >= hyperfocal ? Infinity : (focus * (hyperfocal - f)) / (hyperfocal - focus);
  return { near, far, total: far - near };
}

/* Hand shake as a share of the picture width: nothing up to 1/focal, then it grows with the time. */
export function shakeShare(focal, shutter, tripod = false) {
  if (tripod) return 0;
  const limit = 1 / focal;
  const t = exactShutter(shutter);
  return t <= limit * 1.1 ? 0 : Math.min(0.05, 0.0014 * (t / limit));
}

export function shutterLabel(t) {
  return t >= 1 ? `${t} s` : `1/${Math.round(1 / t)}`;
}

export function meterLabel(stops) {
  const rounded = Math.round(stops * 10) / 10;
  if (Math.abs(rounded) < 0.35) return "Correct exposure";
  const size = Math.abs(rounded);
  const count = Number.isInteger(size) ? String(size) : size.toFixed(1);
  return `${count} ${size === 1 ? "stop" : "stops"} too ${rounded > 0 ? "bright" : "dark"}`;
}

/*
 * Small assignments for the exposure page. Each one looks only at the
 * settings and the numbers that follow from them.
 */
export const ASSIGNMENTS = [
  {
    id: "melt",
    title: "Melt the background",
    text: "Keep the sitter sharp and the room behind soft, with the exposure within half a stop.",
    hint: "Open the aperture to f/2 or wider and focus on the sitter.",
    done: (s) => s.scene === "studio" && s.focusOnFront && s.aperture <= 2 && Math.abs(s.meter) <= 0.5,
  },
  {
    id: "deep",
    title: "Keep the whole barber shop sharp",
    text: "From the first chairs to the back wall, correctly exposed. The light is low, so something has to give.",
    hint: "Use f/8 or smaller, put the camera on the tripod and take a long time.",
    done: (s) => s.scene === "barber" && s.aperture >= 8 && s.shake === 0 && Math.abs(s.meter) <= 0.5,
  },
  {
    id: "clean",
    title: "Low light without grain",
    text: "Photograph the barber shop at ISO 400 or lower, sharp and correctly exposed.",
    hint: "The tripod lets you use a slow shutter speed instead of a high ISO.",
    done: (s) => s.scene === "barber" && s.iso <= 400 && s.shake === 0 && Math.abs(s.meter) <= 0.5,
  },
  {
    id: "high",
    title: "A bright, airy portrait",
    text: "Expose the studio portrait one stop brighter than the meter asks, on purpose.",
    hint: "Set the mode to manual and slow the shutter speed until the meter shows +1.",
    done: (s) => s.scene === "studio" && s.focusOnFront && s.shake === 0 && s.meter >= 0.7 && s.meter <= 1.3,
  },
];
