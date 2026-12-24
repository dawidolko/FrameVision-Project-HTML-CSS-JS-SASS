/*
 * The two scenes of the viewfinder. A room is described as a box seen in
 * perspective: the vanishing point, how far the back wall reaches from it in
 * each direction (shares of the picture) and its distance in metres. That is
 * enough to know how far any point of the picture is from the camera.
 */
export const SCENES = {
  studio: {
    name: "Studio portrait",
    back: "/img/photos/scene-studio-back.webp",
    front: "/img/photos/scene-studio-front.webp",
    frontDistance: 1.8,
    focal: 85,
    ev: 8,
    vanish: [0.4, 0.44],
    wall: [0.2, 0.12, 0.26, 0.14],
    far: 6.5,
    settings: { aperture: 2, shutter: 1 / 250, iso: 400 },
    point: 1,
  },
  barber: {
    name: "Barber shop at night",
    back: "/img/photos/scene-barber-back.webp",
    front: null,
    frontDistance: 0,
    focal: 35,
    ev: 5,
    vanish: [0.52, 0.45],
    wall: [0.3, 0.34, 0.2, 0.14],
    far: 9,
    settings: { aperture: 2.8, shutter: 1 / 60, iso: 1600 },
    point: 7,
  },
};

/* Five by three focus points, as shares of the picture. */
export const POINTS = [0.24, 0.5, 0.76].flatMap((y) => [0.16, 0.33, 0.5, 0.67, 0.84].map((x) => [x, y]));

/* Distance in metres of the room at a point of the picture. */
export function roomDistance(scene, x, y) {
  const dx = x - scene.vanish[0];
  const dy = y - scene.vanish[1];
  const reach = Math.max(1, dx < 0 ? -dx / scene.wall[0] : dx / scene.wall[1], dy < 0 ? -dy / scene.wall[2] : dy / scene.wall[3]);
  return scene.far / reach;
}
