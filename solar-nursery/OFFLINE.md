# Solar Nursery release 4.23

Deploy the entire solar-nursery folder at its existing path. No build or dependency installation is needed to publish. Preserve the other website folders.

The untouched original/solar_nursery_walkthrough.html is the v2.13 source for tools/build_from_original.py. Keep the original build flags --flip-default-lens --web-ui when regenerating the web code. Preserve the rest of the web folder, including preload.js, the service worker, tools and credits.

To export a standalone, offline copy of the current web edition, run this from solar-nursery with Python 3.10 or newer.

    python tools/pack_offline.py ../solar_nursery_walkthrough.html

The exported file includes the runtime, credits, styles, and compressed assets. Use a modern WebGL browser with gzip DecompressionStream support. The packed export is a deliverable. Do not feed it back into build_from_original.py. Keep future source edits in the master and build templates, then regenerate the web edition and pack the offline copy.

The service worker's cache cleanup now targets only solar-nursery-v caches. See CREDITS.html for outstanding source attribution checks.
For the v4.17 pump geometry, run python tools/upgrade417.py after the prior web upgrades and before packing.
Run python tools/upgrade418.py once after the v4.17 changes to apply the revised opening cards and dimension guides.
For v4.19, apply python tools/upgrade419.py once after v4.18 to update cards 6 through 25.
For v4.20 use the included web files directly. The card source is tools/cards420.json. The upgrade script runs once against v4.19. Preserve the final v4.20 CSS when rebuilding.
For v4.21, apply tools/upgrade421.py once after v4.20. The tour cards are unchanged.
For v4.22, run tools/upgrade422.py once after v4.21.
Run tools/upgrade423.py once on v4.22 for v4.23.
