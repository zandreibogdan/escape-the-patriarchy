# Escape the Patriarchy • Good Morning, Darling

Open Play.html in Chrome to play immediately. No install or server is needed.
Use WASD or arrows to collect the diploma, passbook and keys. Exit at the top right.
Space dashes. Press Q just before a plate arrives to send it back. Esc pauses. R resets. M toggles sound. V opens sound settings (music, effects, voices), which persist locally.
After unlocking the exit, stand near a bottle and press E to tip it over. The spill temporarily slows the pursuing husband, not the heroine.

## Development

Play online at https://zandreibogdan.github.io/escape-the-patriarchy/.
Pushes to `master` run the offline simulation tests, rebuild the standalone game,
and deploy it to GitHub Pages. No manual `gh-pages` branch update is needed.

Use Node 24. Run npm ci and npm run dev for the Phaser 3 / Arcade / Vite entry point.
Run npm run typecheck, npm run lint, npm test and npm run build.
Run npm run test:e2e with Google Chrome installed. Playwright starts a local Vite server on port 5187. To test dist after building, set TEST_PRODUCTION=1 in the environment first. Run npm run dev for local development.
See docs/DECISIONS.md for the level data, timing, placeholder art and collision adapters.

## Standalone build and validation

npm run build:offline regenerates Play.html from the TypeScript modules and JSON using Node 24 without installed packages. npm run test:offline runs the gameplay simulation tests under node:test. npm run test:chrome uses Playwright and installed Chrome to drive the standalone game via keyboard events and save screenshots. It uses a controlled frame clock.

The standalone build and offline Chrome check succeeded, including victory, defeat, sack interaction and replay. Type checking, ESLint, 36 unit tests, 24 offline simulation tests, the production build and all 6 production browser tests passed, including the rising and chase phases and actual playback of all three WAV files. The standalone renderer uses Canvas 2D and direct grid checks in place of Phaser's scene and Arcade static bodies. Vite flags the bundled engine size (about 1.5 MB minified). Keyboard and multitouch controls. Includes synthesized sound effects, original music and spoken voices. Saved progress and campaign beyond this room remain future work.

## Pressure escalation

Plates and socks are available from the start; irons join after two objectives. All thrown objects fly above the counters, while the heroine remains blocked by them. Seated throw intervals fall from 2.4 to 2.1 to 1.85 seconds as collectibles are acquired. The third object starts a 1.35-second rising warning and unlocks the exit. The husband then chases through corridors at 62 px/s and stops to throw every 3.1 seconds. Contact damages the heroine but never blocks her movement; dash protects her, and a direct NO! wave temporarily stuns the pursuing enemy. He cannot enter the 24-pixel exit safety zone. The attack pattern and velocity are locked during the 0.65-second warning; reflected projectiles home toward the moving antagonist. See `TODO.md` for audio/localization and human balancing questions.

## Audio assets

The mixer uses local WAV files in `src/assets/audio/`: `music.wav` (32-second original swing loop), `hero.wav` (2-second NO! activation), and `husband.wav` (4-second occasional attack dialogue). These original Sound recordings are 48 kHz stereo PCM16, verified for duration, peak levels and non-silent signal. Voice playback is rate-limited and the heroine's response takes priority. The music pauses with gameplay; settings persist separately from level state. Both Vite and Play.html include all three recordings. Missing audio assets are labeled in the settings window and do not break the game. Subjective listening and loop seam review still need to be done by a human listener.

## Interaction and dialogue pass

All three projectiles use one shared hand anchor for the held sprite and actual launch position, with a short seated follow-through and continuous vertical settling. The sock is now one striped, contrasting heel-and-toe sock; plates spin, socks tumble and irons glide with a small wobble. Pickup-specific English dialogue appears in the HUD; the existing unrelated husband recording is suppressed while these unvoiced lines are displayed. Two spill bottles unlock with the exit. Press E within 17 logical pixels; active spills last 12 seconds and reduce the pursuing antagonist's movement speed to 42% within a 20-pixel radius. They do not block or slow the heroine. Restart clears dialogue and restores sacks. Their placement and balance are provisional.

## Attack patterns and playtesting

After the first pickup, occasional lead attacks aim ahead of actual movement, with a HUD warning. After the second pickup, double throws add two individual warnings 1.05 seconds apart, followed by extra recovery. Reflection and direct NO stun can cancel an unfinished burst. The final pursuit uses all three patterns. See `docs/PLAYTEST.md` for the six-order automated balance matrix and a human playtest checklist. No new audio or additional campaign content was added.




## Mobile play and visibility
Open Play.html or run npm run dev. Touch devices use a draggable eight-way stick and separate Dash, NO!, Pause, Sound and contextual Tip buttons. Tap the board to resume or retry. Landscape gives the largest view of this wide room. In portrait the complete room stays visible above the controls. Both spill bottles appear when the third item opens the exit. Look for a gold arrow and press E or tap Tip nearby. The blue pool slows pursuit for up to 12 seconds. Keyboard controls and warning timings are unchanged.

## Portrait experiment
Open Portrait-Play.html directly or use npm run dev and visit /Portrait.html. The regular / and Play.html still run the original kitchen. npm run build produces both browser entries. npm run build:portrait regenerates the portrait offline file. See docs/PORTRAIT_SPEC.md. Drag anywhere in the room to steer, release to stop, tap NO! to reflect and use the switch, and tap Dash to evade. WASD/arrows, Space, Q, Escape, V and R also work.
