# Escape the Patriarchy • Good Morning, Darling

Open Play.html in Chrome to play immediately. No install or server is needed.
Use WASD or arrows to collect the diploma, passbook and keys. Exit at the top right.
Space dashes. Press Q just before a plate arrives to send it back. Esc pauses. R resets.

## Development

Use Node 24. Run npm ci and npm run dev for the Phaser 3 / Arcade / Vite entry point.
Run npm run typecheck, npm run lint, npm test and npm run build.
Run npm run test:e2e with Google Chrome installed. Playwright starts a local Vite server on port 5187. To test dist after building, set TEST_PRODUCTION=1 in the environment first. Run npm run dev for local development.
See docs/DECISIONS.md for the level data, timing, placeholder art and collision adapters.

## Standalone build and validation

npm run build:offline regenerates Play.html from the TypeScript modules and JSON using Node 24 without installed packages. npm run test:offline runs the seven simulation tests under node:test. npm run test:chrome uses Playwright and installed Chrome to drive the standalone game via keyboard events and save screenshots. It uses a controlled frame clock.

The standalone build and all three offline checks succeeded, including victory, defeat and replay. The standalone renderer uses Canvas 2D and direct grid checks in place of Phaser's scene and Arcade static bodies. Type checking, ESLint, seven Vitest tests, Vite production build and two Phaser Chrome tests passed. Vite flags the bundled engine size (about 1.5 MB minified). Desktop keyboard only. No sound, saved progress or campaign beyond this room.

