# Solar Nursery release 4.10

Deploy the entire solar-nursery folder at its existing path. No build or dependency installation is needed to publish. Preserve the other website folders.

The untouched original/solar_nursery_walkthrough.html is the v2.13 source for tools/build_from_original.py. Keep the original build flags --flip-default-lens --web-ui when regenerating the web code. Preserve the rest of the web folder, including preload.js, the service worker, tools and credits.

To export a standalone, offline copy of the current web edition, run this from solar-nursery with Python 3.10 or newer.

    python tools/pack_offline.py ../solar_nursery_walkthrough.html

The exported file includes the runtime, credits, styles, and compressed assets. Use a modern WebGL browser with gzip DecompressionStream support. The packed export is a deliverable. Do not feed it back into build_from_original.py. Keep future source edits in the master and build templates, then regenerate the web edition and pack the offline copy.

The service worker's cache cleanup now targets only solar-nursery-v caches. See CREDITS.html for outstanding source attribution checks.
