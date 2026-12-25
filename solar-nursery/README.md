# Agrivoltaic Solar Nursery 4.16

## Deploy

Use this complete solar-nursery folder in place of the previous one. Keep other pages untouched. GitHub Pages serves the files directly. For local testing run `python -m http.server 8000` here and visit http://localhost:8000/. See OFFLINE.md for the single-file export. No editing, installation or build is required for the upload.

## Controls

Explore hides overlays. Inspect shows nearby measurements. Analyze shows growing zones and simulated conditions. Tap the clock to expand it. Tools opens individual layers, settings, the overview and reset, audio, irrigation and motion. Turn off Nearby only to see measurements across the site. Press Esc to release the mouse or close a panel.

The quick tour lasts about 98 seconds and keeps the selected time of day. The camera pauses at the irrigation pump for three seconds, follows the pots around the far corner and frames the end of the array for four seconds. Moving or touching the scene takes control. The default manual speed remains 12 ft/s. Most display preferences persist when browser storage is available. Sound and permission to walk through pots reset on each visit.

## Rendering

Automatic quality samples frame intervals while walking. It can lower resolution, shadow detail and distant plant detail or raise them again. Choose a fixed setting for repeatable comparisons. Motion respects reduced-motion preferences on first use. Sound is synthesized locally. Irrigation drops, breathing, wind, contact shadows and cloud motion are illustrative. The sky uses the existing panorama. Clouds do not change the simulated clear-sky irradiance.

Ten surface textures use lossy KTX2 compression. A local Basis Universal WebAssembly decoder selects BC7, ASTC, ETC2, S3TC or uncompressed pixels based on device support. Other textures retain their original formats except two resized steel maps. Credits and outstanding attribution checks are in CREDITS.html.

## Maintenance

The deployed code lives in index.html, css/app.css and js/main.js. Export the same implementation with tools/pack_offline.py. Keep the archived v2.13 source in original/ intact. HISTORY.md records the earlier conversion and its historical measurements. Those numbers and former interface descriptions predate 3.4.

For a rebuild from that archived input, run the following from this folder using the Python dependencies in HISTORY.md and an empty output directory.

    python tools/build_from_original.py original/solar_nursery_walkthrough.html ../stage vendor/three-0.160.0 --flip-default-lens --web-ui

The build applies the intro and release34 templates and reuses the bundled GPU and resized steel assets. Preserve the packaged tools, archive and documentation when updating. If changing source textures, regenerate the corresponding GPU assets from the uncompressed staging inputs with tools/compress.sh, ImageMagick and a BASISU path to the Basis Universal 1.15 encoder before rebuilding. Never apply the release template twice to the same generated code.

## Educational tour

Select Guided tour at startup or Guided tour in the main view. Quick tour is available in Tools. Learn more pauses the route. Previous and Next jump between stops. Exit tour, a movement key or touching the scene restores free exploration. Published guidance links require a connection. The lesson text, markers and visualization run offline.

The electrical boundary is a demonstration. The tour does not certify a real site or model actual worker heat stress. The six-foot example uses the existing nominal clearance labels. The solar clock is illustrative and holds while the camera is stationary.

Maintain the stop text and camera in tools/lesson.js, the interface in tools/lesson.html and tools/lesson.css, and the integration in tools/upgrade35.py. The build applies this step after the 3.4.3 templates.

### 4.5
The opening includes a 23-second introduction and an additional worker taking notes. The guide reaches the fence map after 225 seconds and stays there. Use Pause, Next and Previous to read at your own pace. The blue accessible strips cover four 7 × 100 ft areas beneath the arrays. The three yellow 12 × 100 ft gaps include walking space. The 6,400 ft² total excludes outer margins. A bracket identifies the inaccessible 7 ft strip in the side view. The camera follows the kneeling worker’s helmet into this view. The separate manual time-dependent light overlay remains available.

In the middle aisle the outer line of 32 hibiscus pots disappears together with the plants, shadows and irrigation lateral in one step, widening the gap from 6.77 to 8.77 feet. A separate bracket marks the extra 2 feet beside the original measurement. All pots return together after the comparison. The tour holds one view for 20 seconds while markers identify the restroom supplies and drinking water. Red, pink and yellow flowers distinguish planting lines. The map on the fence between the restroom and parking is schematic.

Card timing and camera paths are in tools/lesson.js, projected dimensions in tools/frame.js, and rebuild integration in tools/upgrade35.py. The current web folder can be uploaded directly.

### 4.6

Each 100 ft table carries 26 columns of two portrait modules. The 2,256 × 1,133 × 35 mm envelope follows the LONGi Hi-MO 5 reference. Two module lengths leave 23.4 mm across the slope for the center gap and edge margins. The original 14.88 ft slope and 14 ft footprint give a 19.8° tilt. At an illustrative 540 W per module, 208 modules provide 112.32 kW DC of nameplate capacity.

Walk along the access road to see the four white string inverters. Behind the striped barrier, AC collection feeds the transformer and medium-voltage switchgear. The substation is beyond the fence. Open Details on the irrigation safety card to read about this circuit. The weather mast is illustrative. The tour uses simulated weather.

The wiring paths, supports, bonding, disconnects and buried feeders illustrate component locations. String sizing, voltage limits, electrical protection, clearances, drainage, wind loading and foundations require site-specific engineering. The rendering is for education only.

Maintain the module geometry in tools/array46.js and the station in tools/power46.js. The existing upgrade35.py step inserts both during regeneration.

Engineering references

- [LONGi Hi-MO 5 technical brief](https://static.longi.com/Hi_MO_5_Release_0629_No42_Technical_Brief_f1a1cc51a7.pdf#page=6)
- [IFC utility-scale PV guide](https://ppp.worldbank.org/public-private-partnership/sites/ppp.worldbank.org/files/2022-03/IFC_Solar_Report_Web__08_05.pdf)
- [DOE DC string cable management](https://www.energy.gov/cmei/femp/solar-photovoltaic-cable-management-best-practices-dc-string-cables)

### 4.7

Choose Analyze → Underground utilities. Toggle Power, Drinking water, Wastewater, Irrigation, Data and Service access independently. View site plan traces the same routes past the fence. Hide utilities closes the layer. The layer starts off and closes for guided tours and other modes.

A hypothetical agricultural well and filter manifold feed the four row booster pumps. An independent potable service supplies the restroom, sink and drinking fountain. The septic tank sits behind the restroom with a conceptual off-site drainfield. The irrigation source, service boundaries, sanitary connections and maintenance areas are scenario assumptions. The drawing does not establish easements, groundwater levels, required setbacks, utility depths or a permitted wastewater design. Colors are for the simulation only.

Maintain coordinates and added equipment in tools/site47.js, switches and plan in tools/net47.js and styles in tools/net47.css. The v4.6 upgrade script now includes this step. Rebuild the web edition before exporting the offline edition.

### 4.8

The guided tour has six stops and takes 5 min 02 s to reach the map. The introduction uses fixed close-ups of the string inverter, irrigation filters near Row 4, booster pump, electrical compound and weather station. The welfare stop identifies the shelter, wash station and plumbed fountain, then looks behind the restroom at the septic system.

The numbered callouts match the names in the active card. Colored lines trace the selected networks below ground. This is an educational view with exaggerated line weights and schematic depths. The pressure dials are static illustrations. The weather station does not supply measured data. During free exploration choose Analyze → Underground utilities to view the full plan.

Edit tools/guide48.js for cutaways, captions, marker locations and utility rendering. Timing lives in tools/lesson.js. Press Pause or Details to hold the current view. Next and Previous step through the individual cards. Leaving the walkthrough during a close-up restores the walker to the main route.

### 4.9

The guided tour runs continuously for 6 min 31 s through seven stops. It starts at the gate, turns to the worker, then follows the relocated well and filters past the inverter and pump to the aisle. The permanent restroom and fountain remain in place. After the welfare stop, the camera lifts over the service road. It follows the irrigation and electrical feeders, crosses to the equipment area, then returns toward the potable and wastewater connections before descending at the map. The underground view is automatic only during this section. Manual Next and Previous skip to the selected card.

The well and filters now occupy a pad beside Row 1. Moving the well is a layout assumption, subject to engineering and water-quality review. The colored lines illustrate routes and do not specify safe digging depths. The cleanout is between the restroom and septic tank.

Camera keys are in tools/guide48.js (ride49). Card times are in tools/lesson.js. Rebuild with the supplied upgrade script before packing. Earlier release descriptions document historical behavior.

### 4.10

The route reaches the map after 6 minutes 18 seconds. The move from the pump to the aisle takes four seconds. The utility sequence starts at the restroom with potable water and wastewater, turns toward the gate to show irrigation and the arrays, then rotates to the electrical compound. The final view descends to the map beside the high-voltage warning. The former map location carries a field sanitation and worker safety summary. The summary does not replace workplace postings.

The aisle measurements at the 69 ft position use depth-tested 3D dashes and end caps. Maintain these in tools/aisle410.js and the safety board in tools/boards410.js.

### 4.11

The final camera descends along the entrance fence to the site map beside the PPE warning board behind the worker.

### 4.12

The guided tour uses a filtered frame interval with a maximum 50 ms step. Long stalls can extend playback. Automatic graphics settings can reduce cost while the camera moves. Manual settings stay fixed. The camera holds its pose while readers view cards. If regenerating js/main.js from the legacy 4.11 scripts, run python tools/smooth412.py once afterward. The current web files already include the changes.

### 4.13

Choose Analyze → Worker facilities → Portable. Select a service visit to see a dedicated potable-water truck or a vacuum truck beside the pickup. Select No vehicle to clear the bay. Switch to Permanent to restore the restroom and its utility routes. The service visits are alternative scenarios. Truck positions illustrate access needs and are not a turning-radius or site approval study.

The seven-stop tour reaches the map at 7 min 25 s of simulation time. Stop 5 compares the facilities and shows separate contractor visits. Stop 6 traces permanent utilities. Exit restores the previous selection. The scenario is hypothetical and does not represent a utility company's policy. No cost calculator is included.

Use the packaged js/main.js as the source for future changes. Run tools/pack_offline.py to export it. tools/upgrade413.py and tools/portable413.js record the one-time migration from a 4.12 main.js. Do not apply it again to the current build.

### 4.14

Both guided and quick playback hold the selected hour. The manual clock and solar animation remain available outside playback. The aisle stop uses a foreground pot-to-pot ruler at 48 ft along the row and the 12 ft panel gap at 51 ft. Both are ahead of the wheelbarrow. The camera frames the T ends in the viewport beside or above the caption.

The turf and exterior grass now stop at the road and parking apron boundaries. The road surface height is unchanged. The one-time upgrade from 4.13 is recorded in tools/upgrade414.py. The shipped main.js already contains the changes.

### 4.15

The tour presents a hypothetical utility hosting a grower in exchange for vegetation upkeep. Headers identify the utility host, grower and shared decisions. Stop 6 closes with the grower’s participation decision and the utility’s choice of offer. Open Details on the last decision for the Stackelberg interpretation. The scripted comparison uses no price assumptions or optimization solver. Playback reaches the entrance map at 8 min 05 s of simulation time.

Crew badges identify work roles in the illustration only. The leaf marks nursery work, the bolt solar work, the droplet drinking water service and the tank sanitation service. They do not establish safety qualifications or access rights. The fence directory illustrates the same four marks.

The release files already contain the updates. The card copy and crew drawing routines are in tools/cards415.js and tools/crews415.js. The one-time migration tools/upgrade415.py expects the 4.14 main.js. Use the shipped js/main.js for new edits.

### 4.16

Each guided card starts with a potential benefit of shared land use and shows how the utility or grower could achieve it. The closing cards explain the grower’s participation threshold and the utility’s choice of terms. The route, timing, facilities, safety references and controls remain as in 4.15. Current card copy lives in js/main.js and tools/cards415.js.
