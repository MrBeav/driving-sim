# London Shift

A Three.js driving prototype on two fictional London circuits of 1.48 km and 2.24 km. Drive a black cab or freight lorry in left-hand traffic. Stop inside the lime bay for a second to collect, then follow the next marker and stop again to earn £16.50 or £48. Earnings stay in this browser.

## Run locally

Install Node.js with npm and Python 3. From the project root run

```sh
npm ci
npm start
```

Open http://localhost:8080 in a modern browser. On Windows use `py -m http.server 8080 -d dist` if python3 is unavailable. The install script copies the pinned Three.js files and licence into dist/vendor. Serve dist as static files after installation.

## Drive

- W or up accelerates. S or down brakes and then reverses. Space holds the brake.
- A and D or the left and right arrows steer. The route assists steering on bends.
- C cycles through chase, right-hand-drive cockpit and elevated views. Escape opens the menu.
- The cockpit has a working steering wheel, speed display and simulated rev counter. Engine audio starts on a driving input and can be muted from the menu.
- Select the Aldwych extension in the shift menu to add two stops per role. Switching routes reloads the page with the taxi selected and preserves saved earnings.
- On touchscreens hold the arrow buttons. Tap pause to change jobs, recover your vehicle or change quality.
- Mobile disables dynamic shadows and planar reflections. High and Ultra enable them with 1024 and 2048 pixel reflection targets respectively. Touch devices start on High and desktop devices on Ultra. If frame rates drop, switch to Mobile in the pause menu.

## Rendering and scope

The WebGL2 path generates 4096 × 4096 asphalt and brick façade maps. Vehicles and landmarks use procedural geometry and solid materials. A sky probe uses a generated 1672 × 941 dusk cloud image. The taxi is built from curved body sections. Street lamps, vehicle headlights and the segmented brake lights add accents at dusk. Twelve hemisphere rays per façade vertex estimate occlusion and a warm bounce contribution from neighbouring building bounds. The road uses a distorted planar reflection. The scene has no full path tracing or multi-bounce GI.

A software triangle renderer runs automatically when WebGL2 is unavailable. It draws a textured sky with an approximate screen-space reflection effect, omits dynamic shadows and can show clipping. The menu identifies it as Software. The WebGL2 path uses a separate planar reflection pass. The landmark models and road layout are illustrative. Handling, collisions and traffic are simplified. There are no train or flight jobs in this version.

Run `npm test` to simulate 20 stops across both routes and check both payout schedules without a GPU.
