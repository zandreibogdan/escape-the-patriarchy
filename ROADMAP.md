| Phase | Deliverable | Priority |
|---|---|---|
| 01 | Project initialization and rendering | Critical |
| 02 | Player movement and collisions | Critical |
| 03 | Maze and tilemap system | Critical |
| 04 | Collectibles and exit | Critical |
| 05 | Enemy and projectile system | Critical |
| 06 | Health, damage and defeat | Critical |
| 07 | Dash and NO! abilities | Critical |
| 08 | HUD and menus | High |
| 09 | Mobile controls | High |
| 10 | Level progression and persistence | High |
| 11 | Five regular levels | High |
| 12 | Boss encounter | High |
| 13 | Dialogue and visual comedy | High |
| 14 | Pixel-art production assets | High |
| 15 | Audio and visual polish | Medium |
| 16 | Achievements and economy | Medium |
| 17 | Monetization simulation | Medium |
| 18 | Playtesting and balancing | Critical |
| 19 | Mobile packaging | Future |
| 20 | Additional historical worlds | Future |

## Playable slice

Phases 01–07 are implemented. Offline verification passed. Phaser and Vite verified with seven unit tests and two Chrome tests covering loss, victory and replay. Type checking, lint and production build passed.

| Phase | Implementation | Evidence |
|---|---|---|
| 01 | src/main.ts, src/game/art.ts, scripts/offline.mjs | Standalone Chrome startup and screenshots |
| 02 | src/game/controller.ts and run.ts | Diagonal speed, wall and dash tests |
| 03 | src/game/kitchen.json and config.ts | Reachability and full route |
| 04 | Run pickup set and exit condition | Locked door, 3/3 victory |
| 05 | Pooled plates and seated attacker | Attack and return hit tests |
| 06 | Player immunity and restart | Chrome loss, key and click reset |
| 07 | Timed dash and NO! | Cooldown, protection, reflection and stun |

Minimal HUD included with the slice. See README.md for commands and remaining verification. Future phases unchanged.

Kitchen visual pass: detailed sprites, cached room, bitmap lettering and HUD implemented for the slice. Production Chrome tests passed. Full campaign artwork remains out of scope.
07.5 animation pass complete. Directional running, idle and damage poses, seated throw cycle, reflection, pickups, exit and result effects verified. Audio and difficulty playtesting remain open.
Husband leg anatomy and sprite anchoring corrected. Eleven unit tests, both production browser tests and the build passed.
07.5 follow-up: hand-aligned mirrored plate release, opaque depth-sorted foreground scenery, and interactive synthesized sound effects with mute. Music and difficulty playtesting remain open.

15 (audio pass): independent persistent music/effects/voice mixer and local audio loading implemented, with music pause/resume and gameplay-triggered character voices. Original recordings recovered and integrated into both builds after network access was restored. Asset durations and audio levels verified; subjective listening and loop seam review remain open, as do difficulty playtesting and the full menu.

18 (initial balance iteration): all projectiles are airborne, with distinct plate, socks, and iron speeds, sprites, and impact cues. Four collectible-driven pressure stages shorten attack recovery and introduce irons while preserving the original warning window, reflection, and a valid escape route. 22 unit tests, 12 offline simulation tests, the standalone Chrome route, all 5 production browser tests, type checking, lint, and Vite build passed. Human difficulty playtesting and the proposed mobile antagonist are open in TODO.md.

18 (final escape iteration): collection of the third object unlocks the exit and triggers a 1.35-second rise, followed by maze-aware pursuit, alternating running and throws, direct NO! and reflected projectile stuns, contact damage, and a protected exit radius. Original 16-cell antagonist sprite sheet integrated. 27 unit tests, 17 offline simulation tests, standalone Chrome escape/restart and all 5 production browser tests passed; typecheck, lint and production build succeeded. Human balancing and refinement of the two-pose rise and mobile throw animation remain open.

13/18 (interaction iteration): continuous hand-anchored projectile release in seated and pursuing poses, single striped sock, kind-specific angular motion, collectible-triggered English text dialogue, and two E-activated single-use sacks with temporary pursuit slowdown. 30 unit tests, 19 offline simulation tests, keyboard-only standalone Chrome escape/restart including the spill interaction, all 5 production browser tests, typecheck, lint and production build passed. Human playtesting, production voice/localization and further animation refinement remain open.

13/18 (attack variety and balance): configurable predictive attacks and two-shot bursts with individual warnings, longer recovery, stun interruption, locked target reticle, and sparse attack dialogue/anger marks. All six collectible permutations completed with movement alone and with reactive NO/E in deterministic simulations. 35 unit tests, 23 offline simulation tests, standalone Chrome escape/restart including both new attack cues, 5 production browser tests, typecheck, lint and production build passed. Human playtesting remains open; protocol and automated baseline recorded in `docs/PLAYTEST.md`.
18/19 - First player feedback and mobile browser controls. Uniform movement rendering, centered layout, touch stick and actions, exit-triggered pixel spills, relocated fridge and cleaner warnings. Physical device testing remains open.
Portrait experiment — The Last Word is a separate playable room for mobile comparison. Next evaluate steering precision, visibility and the pantry puzzle on physical phones.
