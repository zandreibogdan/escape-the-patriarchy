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
