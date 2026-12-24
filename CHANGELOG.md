# Changelog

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
