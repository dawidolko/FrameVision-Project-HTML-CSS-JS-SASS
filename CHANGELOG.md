# Changelog

## 2.1.1 (2026-12-26)

New pictures for shared links.

- Every shared page has a new picture: the page itself above a band with the logo, the name and the address.

## 2.1.0 (2026-12-24)

### Added

- Answers to the pointer and the keyboard: photographs grow inside their frames, the marks of the viewfinder close in, captions slide up, links draw a line, buttons fill from the left. Nothing moves with reduced motion, and on touch screens the captions stay open.
- Titles on the photographs of the home page, the studio and the team; the pictures of the sessions lead to the gallery.

### Changed

- New type: a heavy wide display face made from Hubot Sans with Source Sans 3 for the text, both served from the site.
- Square corners, no arrows after links, square list marks, shorter gaps between sections, the introduction of a page beside its title.
- The page margin on wide screens leaves room for the two round buttons.

### Fixed

- The table of sessions made the page wider than the phone.

## 2.0.0 (2026-12-24)

### Added

- Viewfinder on the home page: aperture, shutter and ISO rings, focus points, a light meter, tripod, two scenes and a shutter button. The blur is drawn with WebGL 2 from the thin lens formula.
- A roll of the last eight pictures, kept on the device; every picture can be saved as a JPEG file or used to bring back its settings.
- `/exposure/`: the viewfinder with depth of field figures and four assignments.
- `/gallery/`: thirteen photographs, filters kept in the address, a lightbox for mouse, touch and keyboard.
- `/plan/`: a session planner with a calendar, start times that follow the opening hours or the sunset, a checklist, a printed sheet and a calendar file.
- `/golden-hour/`: sunrise, sunset and golden hour for eight cities, with a table of the year.
- `/sessions/`, `/what-to-wear/` and `/studio/`, each with its own title, description, social picture and structured data.
- Dark theme, wide menu, phone menu, own select, breadcrumbs, 42 tests.

### Changed

- New look: neutral grey ground, one red, Instrument Sans served from the site.
- The pages are built from `src/` by `npm run build`; the finished files stay in the repository, so GitHub Pages still serves them without a build.

### Removed

- Pictures and icons of a barber shop that had nothing to do with a studio, the invented reviews, the invented telephone number and e-mail address, Font Awesome.

### Fixed

- Names under two of the three team portraits were swapped.
- The booking form asked for a telephone number and dropped it silently. The planner says that nothing is sent.
