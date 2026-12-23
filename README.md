# Closing Time

A first-person horror prototype built with TypeScript and Three.js. See the [game design](docs/Closing_Time_Game_Design_Document.pdf) for the longer story and planned features.

Use Node 22.12+ or Node 24. Run `npm ci`, then `npm run dev`. Use `npm run build` for strict type checking and a production bundle in dist. A WebGL 2 browser is required.

## Playing

Walk with WASD and look using the mouse or left and right arrow keys. If mouse capture is unavailable, drag to look. Press E near gold items, checkout or the exit. F toggles the flashlight. P pauses. On touchscreens drag the left half to walk and the right half to look.

## Smoke test

- Start and collect milk, bread, eggs and coffee in the central aisle. Check that each disappears and the list updates.
- At blackout keep the Watcher in view while backing toward checkout. Reject the transaction and return to the exit without touching the Watcher.
- Replay and turn away after blackout. Wait for capture and verify that a new game restores all four items.

This version compresses the story into a short shopping trip and one escape route. The fuse quest, additional endings and platform integration are future work.
