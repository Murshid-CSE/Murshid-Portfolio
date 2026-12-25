# Murshid S · Computer Networks & Security

An interactive portfolio with 12 views. Start at the globe on Home. Projects, Experience, About and Contact each have a dedicated page, and each project opens its own case study.

Use `#home`, `#work`, `#experience`, `#about` or `#contact` to link directly to a page. For an individual case study, use `#work/` followed by `routeproof`, `relayflow`, `verifyflow`, `govchain`, `dataforge`, `pair-notes` or `safewalk`. These addresses work from a static server and the standalone file. The browser’s Back button returns to the filtered gallery and restores its scroll position.

## Explore

- Choose Projects, Experience, About or Contact at the four bright nodes surrounding Earth. A signal travels from the hub to the selected node and lights its branches. The header traces the route from the current section to the next. On small screens, the menu folds the same network into a vertical path.
- Tab to any destination and press Enter to follow it. Escape cancels an in-flight selection. The globe's pause control turns off animated navigation, as does the system reduced-motion preference.
- Drag the globe or use the arrow keys. Select a city to see a minimum-hop path to Chennai. While Chennai is visible, the next navigation pulse follows that route first. With keyboard focus on the globe, Enter cycles through visible cities and Home resets the view.
- In RouteProof, cut the primary link, restore the return route, then reset the lab. The animation replays the Meridian Campus example. The case study links to the steps for reproducing it.
- Each public case study links to the running application, the repository, and a test or results file. Pair Notes and SafeWalk have dedicated views labeled as private prototypes. Each project has an interactive network illustration. These simulations run locally and do not generate traffic or report live measurements.
- The site honors reduced motion and has a pause control. The offline edition includes all site assets. External projects and social profiles require an internet connection.

## Run locally

Use Node.js 24 and npm. From the directory containing package.json, run the following commands.

```sh
npm ci
npm test
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The build generates two editions.

- `dist/` contains the static website. Serve its contents from any static host, including a subdirectory.
- `offline/Murshid-S-Portfolio.html` opens directly from disk with fonts, images, styles and scripts embedded.

## Maintain

- Update education, the introduction and contact links in `index.html`. Edit public projects, test findings, links and experience in `src/projects.js`.
- The drawing helpers in `src/graphics.js` serve the individual simulations in `src/visuals.js` and the destination animations in `src/transit.js`. Interactions live in `src/main.js`, with layouts and motion in `src/style.css` and `src/views.css`.
- The navigation controller in `src/navigation.js` measures the live links, draws their SVG paths, and coordinates focus, history and section transitions. The canvas in `src/synapses.js` caches branching fibres at each viewport size and draws pulses using the globe’s animation clock.
- `src/globe.js` projects geographic points and animated arcs onto a canvas. A breadth-first search finds a minimum-hop path across the simulated network. Cities and connections are illustrative. The site collects no traffic or visitor location data.
- `npm run map` regenerates `src/land.js` from [Natural Earth public domain data](https://www.naturalearthdata.com/about/terms-of-use/) via world-atlas. The mask is checked in, so ordinary builds need no map generation.
- Website assets belong in `static/`. Only the production build is intended for hosting. Font and icon acknowledgements are included in the generated editions.
