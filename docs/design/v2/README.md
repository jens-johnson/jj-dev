# Immersive concepts / phase 1

These are separate Home-hero and first-scroll studies, not site implementations. Run from the repository root:

```sh
python3 -m http.server 8765 --directory docs/design/v2
```

Open `/concepts/terrain/`, `/concepts/mycelium/`, or `/concepts/specimen/`. Use the theme buttons and scroll or activate “Explore the work”. Writing and Lab links open the existing site. The background is a decorative WebGL scene; content and controls are HTML. CSS provides a static atmosphere if the local Three.js module or WebGL is unavailable. Reduced motion stops the animation loop and displays a composed frame. Procedural visuals are invented; they use no location or personal telemetry. Service labels are visual examples, not live status or a representation of real wiring.

The six-frame strips in `previews/` show day, sunset and night, each at the hero and first scroll. Frames were captured with reduced motion for consistency: they show changes of state, not a recording of animation. Theme stills are 1440 pixels wide. The locally vendored Three.js is MIT licensed; see `vendor/THREE_LICENSE.txt`. Fraunces and IBM Plex Mono are in `vendor/` with their licenses.

**Limits:** Terrain camera movement and pointer response are sketches, not a finished waypoint system or physically lit day/night cycle. Mycelium is a generative branching network with moving particles, not a live topology or a cursor-grown simulation. Specimen crossfades a wireframe with pointer/scroll, rather than running a digitising shader. The first-scroll content is a single real project excerpt; no complete pages, loading choreography, production performance profile or formal accessibility/contrast audit are represented. All three need real-device performance and visual review before a production choice.
