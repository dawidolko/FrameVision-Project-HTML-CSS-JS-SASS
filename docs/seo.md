# Search plan

One page answers one intent. The site is in English only.

| Phrase people type | Page | Title |
| --- | --- | --- |
| photography studio website demo, interactive camera | `/` | Photography Studio with a Working Viewfinder |
| portrait photography gallery, studio portraits | `/gallery/` | Portrait and Studio Photography Gallery |
| types of photo sessions, how long does a portrait session take | `/sessions/` | Photo Session Types Compared: Time, People |
| photo session planner, photo shoot checklist | `/plan/` | Photo Session Planner: Date, Time, Checklist |
| exposure triangle simulator, aperture simulator, depth of field | `/exposure/` | Exposure Triangle Simulator: Aperture, ISO |
| golden hour calculator, golden hour London, sunset for photographers | `/golden-hour/` | Golden Hour Calculator for Photographers |
| what to wear for a photo session, colours for portraits | `/what-to-wear/` | What to Wear for a Portrait Photo Session |
| photography studio, team, hours | `/studio/` | The Photography Studio: Room, Team and Hours |

Rules, checked by `tests/site.test.mjs`: title under 60 characters with the phrase first, description of 90 to 154 characters, one `h1`, no skipped heading level, own canonical address, valid structured data, every link and picture exists, nothing loaded from another host.

Structured data says only what is true. There is no `LocalBusiness`, because the studio does not exist.
