# Travel map reel (script 40): what was really tested, 28 December 2026

All trips are invented. No real location data was used.

1. Prompt, sent once to logged-out ChatGPT in a browser:

> Google Maps Timeline ke export jaisi ek file banao, naam Timeline.json. Format: semanticSegments, har safar ka startTime, endTime aur timelinePath, har point mein point aur time. Har safar ke 6 point rakho. Sirf sheher ka beech ka point lo, ghar ka pata nahi. Time mein +05:30 likho. Meri trips: Hyderabad se Dubai 10 Feb 2026, Dubai se Paris 13 Feb, Paris se London 17 Feb, London se Hyderabad 21 Feb

It answered with the JSON in travelmap-chatgpt.json (values copied from the page) and said it is a sample, not GPS data.

2. Timeline Visualizer (github.com/mahlernim/google-timeline-visualizer, commit 125d339):
   - Python version: 24 points, 15,865.1 km, portrait 480x852, 10 s video made.
   - Browser version, run from its own code: file opened, "exact dates" and Portrait work, 15 s MP4 made. Image map setting, with blank stand-in map pictures, because CARTO is blocked in the cloud.
   - A made-up year of home to cafe trips also made a video: 787.2 km, one line.

Not tested: exporting the file from a phone (steps are from support.google.com/maps/answer/6258979; Rajat confirmed the button exists), the Android app, the live site.
