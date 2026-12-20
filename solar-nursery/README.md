# Agrivoltaic Solar Nursery 3.4

## Deploy

Use this complete solar-nursery folder in place of the previous one. Keep other pages untouched. GitHub Pages serves the files directly. For local testing run `python -m http.server 8000` here and visit http://localhost:8000/. See OFFLINE.md for the single-file export. No editing, installation or build is required for the upload.

## Controls

Explore hides overlays. Inspect shows nearby measurements. Analyze shows growing zones and simulated conditions. Tap the clock to expand it. Tools opens individual layers, settings, the overview and reset, audio, irrigation and motion. Turn off Nearby only to see measurements across the site. Press Esc to release the mouse or close a panel.

The guided tour lasts about 87 seconds and runs from 09:00 to 17:00. Moving or touching the scene takes control. The default manual speed remains 12 ft/s. Most display preferences persist when browser storage is available. Sound and permission to walk through pots reset on each visit.

## Rendering

Automatic quality samples frame intervals while walking. It can lower resolution, shadow detail and distant plant detail or raise them again. Choose a fixed setting for repeatable comparisons. Motion respects reduced-motion preferences on first use. Sound is synthesized locally. Irrigation drops, breathing, wind, contact shadows and cloud motion are illustrative. The sky uses the existing panorama. Clouds do not change the simulated clear-sky irradiance.

Ten surface textures use lossy KTX2 compression. A local Basis Universal WebAssembly decoder selects BC7, ASTC, ETC2, S3TC or uncompressed pixels based on device support. Other textures retain their original formats except two resized steel maps. Credits and outstanding attribution checks are in CREDITS.html.

## Maintenance

The deployed code lives in index.html, css/app.css and js/main.js. Export the same implementation with tools/pack_offline.py. Keep the archived v2.13 source in original/ intact. HISTORY.md records the earlier conversion and its historical measurements. Those numbers and former interface descriptions predate 3.4.

For a rebuild from that archived input, run the following from this folder using the Python dependencies in HISTORY.md and an empty output directory.

    python tools/build_from_original.py original/solar_nursery_walkthrough.html ../stage vendor/three-0.160.0 --flip-default-lens --web-ui

The build applies the intro and release34 templates and reuses the bundled GPU and resized steel assets. Preserve the packaged tools, archive and documentation when updating. If changing source textures, regenerate the corresponding GPU assets from the uncompressed staging inputs with tools/compress.sh, ImageMagick and a BASISU path to the Basis Universal 1.15 encoder before rebuilding. Never apply the release template twice to the same generated code.
