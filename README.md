<p align="center">
  <a href="https://framevision.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="FrameVision: a studio portrait seen through a working viewfinder" width="100%"></a>
</p>

# FrameVision

> **A photography studio you can look through**: turn the aperture, shutter and ISO rings and the picture reacts as in a real camera

**FrameVision** is a demonstration site of a photography studio. Its hero is a working viewfinder: tap to focus, change the exposure, press the shutter and keep the pictures on a roll. Around it stand a gallery, a session planner, an exposure simulator with assignments and a golden hour calculator.

It is written in HTML, SCSS and vanilla JavaScript. There is no framework, no tracker and no request to another host.

![HTML5](https://img.shields.io/badge/HTML5-semantic-E34F26?logo=html5&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-SCSS-CC6699?logo=sass&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![WebGL](https://img.shields.io/badge/WebGL-2-990000?logo=webgl&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://framevision.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **A viewfinder with real optics.** The size of the blur at every point comes from the focal length, the aperture and the focus distance. The room and the sitter are blurred separately, so edges stay clean. Slow shutter speeds add hand shake, high ISO adds grain.
- **A light meter and an automatic mode** that keeps the exposure while the aperture moves.
- **A roll of eight pictures** on the device. Each one can be saved as a 1500 by 1000 pixel JPEG or used to bring its settings back.
- **Four assignments** on the simulator page, checked from the settings themselves.
- **A gallery** with filters kept in the address and a lightbox for mouse, swipe and keyboard.
- **A session planner** with a keyboard calendar. Studio times follow the opening hours, outdoor times end with the light of the chosen city. The plan can be printed, copied or saved as a calendar file. Nothing is sent.
- **A golden hour calculator** after the NOAA solar equations, for eight cities and any day.
- **Light and dark theme**, installable as an app, usable from the keyboard, still when motion is reduced.

## Pages

| Address          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `/`              | The viewfinder and the way into the other pages.           |
| `/gallery/`      | Thirteen photographs with notes.                           |
| `/sessions/`     | Five kinds of session, compared.                           |
| `/plan/`         | The session planner.                                       |
| `/exposure/`     | The simulator with assignments and theory.                 |
| `/golden-hour/`  | The light of any day.                                      |
| `/what-to-wear/` | Clothes and colours for portraits.                         |
| `/studio/`       | Room, team, hours, and what is made up on this site.       |

## Screenshots

<p align="center">
  <img src="docs/readme/desktop.webp" alt="FrameVision on a desktop screen: headline, viewfinder and rings" width="74%">
  <img src="docs/readme/mobile.webp" alt="FrameVision on a phone" width="22%">
</p>
<p align="center">
  <img src="docs/readme/simulator.webp" alt="Exposure simulator in the dark theme" width="49%">
  <img src="docs/readme/planner.webp" alt="Session planner with calendar and summary" width="49%">
</p>

## Demo

<p align="center">
  <img src="docs/readme/demo.webp" alt="The aperture opens and closes, then the scene changes to a barber shop at night" width="80%">
</p>

## Technology Stack

| Technology     | Role                                                          |
| -------------- | ------------------------------------------------------------- |
| **HTML5**      | Finished pages in the repository, built from parts in `src/`. |
| **SCSS**       | Tokens, controls and one partial for each area.               |
| **JavaScript** | ES modules without a bundler.                                 |
| **WebGL 2**    | One fragment shader for blur, shake, exposure and grain.      |
| **node:test**  | Logic tests and checks of the built pages.                    |

## Getting Started

Node.js 20 or newer is needed only to change the site. To look at it, any static server will do.

```bash
git clone https://github.com/dawidolko/FrameVision-Project-HTML-CSS-JS-SASS.git
cd FrameVision-Project-HTML-CSS-JS-SASS
npm install
npm run build    # writes the pages, css/main.css, sitemap.xml and llms.txt
npm start        # http://localhost:4361
npm test
```

GitHub Pages serves the repository root, so commit the built files together with the source. `tools/pictures.mjs` makes the icons and the README screenshots again; the pictures of shared links come from [standard/share](https://github.com/dawidolko/dawidolko/tree/main/standard/share).

## Accessibility

The rings are sliders with arrow keys, the focus points a radio group, the calendar a grid. An accessibility panel in the corner of every page changes text size, contrast, font and motion, and remembers the choice on the device.

## Project Structure

```
FrameVision-Project-HTML-CSS-JS-SASS/
├── src/              # page parts and pages, joined by the build
├── tools/            # build, local server, pictures
├── sass/             # tokens, base, controls, frame, finder, pages, print
├── js/
│   ├── lib/          # exposure, scenes, sun, session: pure and tested
│   ├── lens.js       # WebGL renderer
│   ├── finder.js     # viewfinder, roll, assignments
│   └── gallery.js  planner.js  calendar.js  light.js  ui.js
├── tests/            # logic and page checks
├── img/photos/       # web sizes, img/originals/ holds the sources
├── */index.html      # built pages
└── docs/seo.md       # which page answers which search
```

The titles are set in a wide cut of [Hubot Sans](https://github.com/github/hubot-sans) and the text in [Source Sans 3](https://github.com/adobe-fonts/source-sans), both under the SIL Open Font License, see `fonts/OFL-framevision-display.txt` and `fonts/OFL-framevision-text.txt`.

## Support

If FrameVision was useful to you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
