# Agrivoltaic Solar Nursery: interactive 3D walkthrough

A browser-based 3D walkthrough of a hypothetical agrivoltaic nursery, where solar
panels, container plants, workers and drip irrigation share the same land. It runs
entirely in the browser (three.js / WebGL). There is no server code, database or
paid service.

- Live: <https://phd-fernando.github.io/solar-nursery/>
- Unchanged master copy (single 43.6 MB HTML file): [`original/solar_nursery_walkthrough.html`](original/solar_nursery_walkthrough.html),
  served at <https://phd-fernando.github.io/solar-nursery/original/solar_nursery_walkthrough.html>

## Architecture

The application is the master-copy code, split into files. Scene construction,
simulation and interaction logic are unchanged. The loading pipeline has four stages:

1. **`index.html`** shows the introductory screen at once. It is about 7 KB, so it no
   longer waits for 43 MB to download.
2. **`js/preload.js`** downloads every asset listed in `js/asset-manifest.js` in
   parallel. The progress bar follows the bytes received (0–70 %).
3. **`js/main.js`** builds the scene from the downloaded files. Texture and model
   decoding moves the bar from 70 % to 85 %.
4. **`prepareView()`** in `main.js` prepares the GPU: it batches static meshes,
   uploads textures, compiles shaders and draws the first frame (88–100 %). Only then
   does the screen ask you to press any key, click or tap. The application stays
   inert until that point.

**Caching.** Asset URLs carry `?v=<content hash>`. `sw.js` is a service worker whose
scope is this folder only. It serves those files and three.js from a local cache on
repeat visits. HTML, CSS and app scripts are fetched from the network first, so
updates appear immediately.

### Directory structure

```
solar-nursery/
├── index.html                 markup and introductory/loading screen
├── CREDITS.html               asset credits and licences (linked from Settings)
├── README.md                  this file
├── sw.js                      service worker (cache for versioned assets)
├── css/app.css                all styles
├── js/
│   ├── main.js                application: scene, simulation, controls, LOD, loading
│   ├── preload.js             parallel byte-accurate asset downloader
│   └── asset-manifest.js      generated: path, size and hash of every asset
├── assets/
│   ├── textures/<material>/   JPEG/PNG texture maps (soil, steel, grass, road, ...)
│   ├── hdri/                  sky/environment HDRI (half-float EXR)
│   ├── models/plants/         plant GLB models and their distant "impostor" images
│   └── geometry/*.json        compact meshes: worker poses, bench/wheelbarrow,
│                              truck, plant level-of-detail indices
├── vendor/three-0.160.0/      self-hosted three.js r160 (MIT) and loaders
├── original/                  the unchanged original HTML (backup and baseline)
└── tools/
    ├── build_from_original.py the one-time conversion from the original HTML
    ├── harness.py             automated browser test and benchmark
    ├── compare.py             compare two harness runs (functions and pixels)
    └── debug_hook.js          test hook, active only with ?debug in the URL
```

## External dependencies

None at run time beyond the files in this folder. The original loaded three.js r160
from the jsDelivr CDN; that exact version is now self-hosted in `vendor/three-0.160.0/`.

The development tools need Python 3.10+ with `numpy pillow playwright OpenEXR
mozjpeg-lossless-optimization pyoxipng`. The tests use your installed Google Chrome
through Playwright.

## Deployment

The site repository `phd-fernando/phd-fernando.github.io` publishes through GitHub
Actions. Its workflows deploy the whole repository root on every push to `main`, so
this folder is served at `/solar-nursery/`. No workflow or setting changes are needed.

1. Commit changes inside `solar-nursery/`.
2. Push to `main`.
3. Wait about a minute for the *Deploy static content to Pages* run on the Actions tab.

All paths are relative, so the folder also works in any other subdirectory, or locally
with `python -m http.server` run from the folder. It does not work when opened as a
`file://` page, because browsers block module scripts there.

## Replacing a texture or model

1. Overwrite the file in `assets/`, keeping its name. Alternatively, add a new file and
   change its `path` in `js/asset-manifest.js`.
2. Update that entry's `bytes` (the file size) and `hash` (any new string; the first
   10 hex digits of its SHA-256 are used). The hash change makes browsers and the
   service worker fetch the new file.
3. Textures are applied in `js/main.js` by key, for example
   `photoLoader.load(ASSET.grass_diff, ...)`. Search for the key to change tiling
   (`t.repeat.set(...)`) or material settings.
4. Plant models (`assets/models/plants/*.glb`) also have precomputed level-of-detail
   index buffers and baked colours in `assets/geometry/plant_lod.json`. These are tied
   to the vertex order of the current GLB. A different plant model needs new LOD data;
   until it has some, select **Original · full detail** in Settings, which uses only
   the full model.

Run the tests (below) after any replacement.

## Default camera lens

The web edition opens with the **Wide** lens. The master copy opens with Natural.
`tools/build_from_original.py --flip-default-lens` swaps the default
(`let lensMode=...` in `js/main.js` and the `#viewLens` button label in `index.html`).

## Web-edition interface (`--web-ui`)

These changes apply only to the web edition. The master copy in `original/` is unchanged.

- **Intro screen:** shows only the title, the controls as key caps and symbols, and the progress bar. When loading finishes, "▶ Press any key or tap" appears and the gate is kept. Load-stage text appears only if loading fails.
- **Defaults at start:**
  - Ground areas (colours and their labels): OFF
  - Animate time: ON
  - Measurements: ON, as in the master copy

  These defaults are set by triggering each button's own handler just before the gate.
- **Auto tour: Row 1:** walks a counterclockwise loop around solar array 1, seen from above with collision on: the west end, then the aisle between arrays 1 and 2, then the east end, then the entrance road. One loop takes about 55 s at the default walking speed.
  - Corners are rounded by averaging the path over ±3 ft.
  - The heading aims 7 ft ahead along the path, so the view turns while walking and never stops to rotate.
  - The tour speed is 0.4 × the walking-speed slider, with a minimum of 3 ft/s.
  - Any movement key, the joystick, Aerial overview or Reset position stops it.
  - The route is defined in `tools/auto_tour.js` (`tourPath`, x/z in feet).

## Updating the application

To publish a new master copy, regenerate the web edition from it:

```
python tools/build_from_original.py "<master copy>.html" <out>/solar-nursery vendor/three-0.160.0 --flip-default-lens --web-ui
```

Then copy `css/`, `js/`, `assets/` and `index.html` over this folder, keeping
`preload.js`, `sw.js`, `README.md`, `CREDITS.html` and `tools/`. Run the tests, and
replace `original/solar_nursery_walkthrough.html` with the new master copy. Asset
names come from where each asset is used, such as `grass_normalMap` or
`pickupMaterialData_21_map`, so they stay stable between versions. Small edits can also
be made directly in `js/main.js`.

## Simulation parameters (in `js/main.js`)

Search for these strings:

| What | Search for |
|---|---|
| Panel geometry (surface 14.88 ft, 14 ft footprint, 2 ft low edge, row positions, 100 ft rows) | `const panelSurface=14.88` |
| Plant rows and spacing (pots every 3 ft, offsets from each panel row) | `for(const rz of rows){for(let x=3;x<98;x+=3)` |
| Workers, kneeling workers, wheelbarrows | `worker(19,` · `kneelingWorker(69` · `const barrowSites` |
| Walking speed and eye height | `let moveSpeed=12` · `const playerHeight=5.4` |
| Collision and accessibility rules | `function isWalkable` |
| Longitude (80.5° W) and time zone | `4*80.5` in `function solarCalendar` |
| Default date, latitude range and default | `id="solarDate"`, `id="latSlider"` in `index.html` |
| Clear-sky irradiance (peak 1090 W/m²) and UV | `irradiance=daylight>0?1090` |
| Temperature model (shade vs. sun, seasonal) | `const base=14+11*season` |
| Relative humidity model | `const clampRH` |
| Graphics profiles (resolution, shadow map, LOD distances) | `const graphicsProfiles={` |

The temperature and humidity values are illustrative, as the application states. They
are not sensor data or forecasts.

## Testing

```
python tools/harness.py <site-root> "solar-nursery/index.html?debug" out_new
python tools/harness.py <site-root> "solar-nursery/index.html?debug" out_new_m --mobile
python tools/compare.py out_old out_new
```

The harness serves the folder locally, seeds randomness and opens Chrome. It records
loading progress, transfer size, draw calls, triangles, GPU texture memory, JS heap and
console errors. It also exercises the following and saves screenshots from fixed
camera positions:

- walking, touch-look and the joystick;
- the collision map, with and without "Pass pots/pumps";
- the solar clock and climate outputs for 42 date/latitude/time combinations;
- unit conversion and every button;
- the time animation;
- all four graphics profiles.

`--mbps=25` throttles the local server to 25 Mbit/s. `--quick` measures loading only.

## Performance: original vs. web edition

Measured on Windows 11 with Chrome and an RTX 4060 (1440×900), both editions with the
Natural lens and the same seeded scene, so the numbers are like-for-like.

| | Original HTML | Web edition |
|---|---|---|
| Download | 43.6 MB, one file | 26.3 MB assets + 0.95 MB three.js (parallel, cacheable) |
| Ready at 25 Mbit/s (local throttled server) | 25.2 s | 15.4 s |
| Loading bar | 0 % until the whole file arrived | follows bytes received, then each GPU step |
| JS heap after loading | 120–140 MB | 38–58 MB |
| GPU texture memory (estimated) | 356 MB | 313 MB |
| Draw calls, Natural lens: entrance / aisle / under panel / overview | 462 / 392 / 309 / 982 | 406 / 355 / 252 / 774 |
| Console errors | favicon 404 | none |
| Repeat visit | full download again, after GitHub's 10-minute cache | assets served from the service-worker cache |

Frame rate was 150–800 fps on this GPU for both editions, so the desktop result cannot
show a difference. The reductions in draw calls, heap and GPU memory matter most on
phones and integrated graphics.

**Visual equivalence.** With randomness seeded, screenshots of the 3D view match the
original except for single-pixel differences: 0–17 pixels in 1.1 million, on thin vent
slats and on texels that were ±1/255 in the flat steel normal map. Every functional
output matched the original exactly: the collision map, solar and climate values,
units, labels and buttons.

### What changed (all lossless or render-identical)

- **Assets as files.** Base64 data URIs became real files, about 25 % smaller. JPEG and
  PNG files were losslessly re-optimised (8 % smaller, pixels verified identical).
- **HDRI.** It was stored as 32-bit float; it is now half-float, produced with three.js's
  own conversion. The decoded GPU data is bit-identical, and the file went from 6.1 MB
  to 1.8 MB.
- **Steel normal map.** The 2048² map was constant (99.99 % of texels identical). It is
  now a 4×4 texture of the same value, saving about 22 MB of GPU memory.
- **Steel roughness and metalness.** The two grayscale maps now share one GPU texture
  (G and B channels), saving about 22 MB of GPU memory.
- **Instancing.** Identical static parts that the original tile batcher left as single
  meshes (support posts, footings, pump parts) are now instanced across the site.
- **three.js.** Self-hosted, pinned to r160 and minified, instead of loaded from a CDN.
- **Loading.** Byte-accurate progress, parallel downloads, a service-worker cache, no
  favicon 404, and a credits page.

## Known limitations and possible next steps

These were not done because each changes the image slightly or needs a decision:

- **GPU texture compression (KTX2/Basis).** This would cut GPU texture memory about
  4–6× (to roughly 60–80 MB), which matters most on phones. UASTC is near-lossless but
  not bit-exact, and ETC1S is visibly softer. It needs the `basisu` encoder and
  three.js's KTX2Loader.
- **Smaller plant textures in the Balanced/Performance profiles.** The two plant models
  carry three 2048² textures each (about 134 MB of GPU memory). Using 1024² versions
  only in the lower profiles would save about 100 MB there, while the Original and High
  profiles keep full detail.
- **Merged measurement lines.** This saves about 120–200 more draw calls while
  measurements are visible. three.js sorts transparent objects per object, so merging
  changes which overlapping annotation draws on top at a few pixels.
- **Offline use** needs one complete visit first. After that, cached assets load without
  a network.
