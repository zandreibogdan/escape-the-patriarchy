# Good Morning, Darling
01. Vite + strict TS + Phaser Canvas at 480 × 270. Original art is drawn to a CanvasTexture.
02. Fixed 120 Hz steps keep the fastest movement under 2 px per tick. Resolve each axis separately against Arcade static bodies. The standalone build and tests query the same map directly.
03. The 30 × 13 Tiled grid uses 1 for solid counters. Spawn and objectives use zero-based tile coordinates. A flood fill validates reachability.
04. Pickup is automatic. IDs form a set, and all three are required.
05. One seated attacker aims at the player on release. Reflected plates interrupt him for three seconds. No boss phases.
06. The Run instance owns all mutable level state. Restart replaces it. Blur pauses play.
07. Ability timers use simulation time. Dash locks direction. NO! expands from the activation point.

Browser tests use installed Google Chrome and an in-process Vite server to avoid requiring a second browser download or leaving child servers running on Windows. The production tests use Vite preview.

## Kitchen artwork

The new art was generated for this prototype using the supplied visual reference. The PNG files in src/assets are 1254 x 1254 pixel, 4 by 4 sprite sheets. Each cell occupies one quarter of the sheet width and height. Replace sprites in the same position, leaving magenta padding. The renderer removes the key colour and trims the cells on load. The Tiled editor swatch remains counter.svg.

- kitchen.png contains stride, step, idle, husband, diploma, book, keys, plate, counter, stove, sink, exit, window, fridge, mixer and plant.
- props.png contains jar, apples, dishes, cake, flowers, vine, clock, pans, toast, salt, pot, bread, single, oven, heart and alert.
- The heroine alternates two running frames and uses a separate idle pose. Left-facing poses mirror the originals. The husband has a single pose. Effects, pickup glints, cooldowns and fonts are rendered at runtime.
- The cached scenery in kitchen.ts uses the original collision grid. Decorative props and the character silhouettes can extend beyond collision tiles. The player's feet mark the collision position. The collision rules, map and ability timings are unchanged.
- Phaser loads the images locally. The offline build embeds both sheets. Rebuild both targets after art changes.

