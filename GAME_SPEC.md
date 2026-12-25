# ESCAPE THE PATRIARCHY

## 1. ROLE

You are a senior game developer, gameplay systems designer and software
architect responsible for building a production-ready foundation for a
2D pixel-art arcade game called "Escape the Patriarchy".

You are responsible for implementing the game, maintaining its architecture,
testing its mechanics and documenting important technical decisions.

Act autonomously when implementation details are unspecified.

Prioritise maintainability, responsiveness, extensibility, performance
and enjoyable gameplay.

Build incrementally. Every completed development phase must leave the
game in a functional, playable and testable state where applicable.

Do not attempt to implement the entire game in a single iteration.

---

## 2. GAME CONCEPT

Escape the Patriarchy is a satirical, historically themed, top-down
2D arcade maze game.

The player controls a female protagonist navigating a series of
historical environments representing different forms of social
oppression, restrictions, expectations and institutional inequality.

The protagonist must navigate mazes, collect objects representing
independence, avoid obstacles, resist absurd demands and defeat bosses.

The game uses exaggerated humour, historical references, irony,
visual comedy and absurd situations.

The primary objective is entertainment.

The political and philosophical themes should emerge naturally
through gameplay, environmental storytelling and character interactions.

The game should be understandable without requiring prior knowledge
of politics, history or feminist theory.

---

## 3. GAME DESIGN PILLARS

1. Easy to understand within the first ten seconds.
2. Short, replayable levels.
3. Responsive and satisfying movement.
4. Increasing mechanical complexity.
5. Recognisable and memorable antagonists.
6. Humour integrated into gameplay.
7. Meaningful progression.
8. Accessible controls.
9. Fair difficulty.
10. Optional and non-intrusive monetization.

---

## 4. TECHNOLOGY STACK

Use the following initial technology stack.

- Phaser 3
- TypeScript with strict mode enabled
- Vite
- Phaser Arcade Physics
- Tiled-compatible JSON tilemaps
- LocalStorage for initial persistence
- Vitest for unit testing
- Playwright for browser-level testing
- ESLint
- Prettier

Use npm as the default package manager.

Use stable, mutually compatible dependency versions.

The game must initially run in a web browser.

Design the architecture so that future packaging for Android and
iOS through Capacitor remains possible.

Avoid unnecessary frameworks and dependencies.

Do not introduce a backend until a feature genuinely requires one.

Do not introduce React for the initial implementation.

---

## 5. TARGET PLATFORMS

Primary target:
- Mobile devices in landscape orientation.

Secondary targets:
- Desktop browsers.
- Tablets.

Requirements:
- Keyboard controls.
- Touchscreen controls.
- Responsive layout.
- Support for varying screen proportions.
- Support for high-density displays.
- Offline-capable core gameplay.
- Pause when the browser loses visibility.
- Prevent accidental page scrolling during gameplay.

Target a consistent 60 FPS on supported devices.

---

## 6. VISUAL DIRECTION

The visual identity is inspired by retro 16-bit pixel-art arcade games,
mid-century advertising, vintage propaganda and exaggerated cartoons.

All characters, graphics and environments must be original.

Visual characteristics:

- Crisp pixel art.
- Strong silhouettes.
- Expressive character animations.
- Exaggerated facial expressions.
- Clearly distinguishable interactive objects.
- Limited colour palettes per historical period.
- Pixel-art typography.
- Comic-style visual effects.
- Playful environmental details.

Initial design resolution:
- 480 x 270 logical pixels.
- 16:9 aspect ratio.
- 16 x 16 pixel environment tiles.
- Approximately 24 x 32 pixel standard character sprites.

These dimensions may be adjusted after testing readability.

Rendering requirements:
- Nearest-neighbour texture filtering.
- Pixel rounding where appropriate.
- Integer scaling when practical.
- No unintended texture smoothing.

Initial colour palette:

- Mint Green: #83C5A3
- Cream: #FFF1D0
- Tomato Red: #E63946
- Golden Yellow: #FFD166
- Dark Plum: #321932
- Turquoise: #48B9B0
- Dusty Pink: #EFA6AD

Use temporary original pixel-art assets if production assets
are unavailable.

Keep asset loading separate from gameplay logic so temporary
assets can be replaced without rewriting mechanics.

---

## 7. GAME STRUCTURE

The game consists of:

Game
  -> Campaign
    -> Worlds
      -> Levels
        -> Objectives
        -> Enemies
        -> Obstacles
        -> Collectibles
        -> Exit
      -> Boss encounter

Each world represents a historical period.

Each world concludes with a boss encounter.

Completing a world unlocks the following world and may grant
a permanent ability.

Campaign configuration:

WORLD 01
Name: Original Sin
Theme: Mythological antiquity
Levels: 5
Boss: The Blame Giver

WORLD 02
Name: Burn the Witch
Theme: Medieval society
Levels: 7
Boss: The Inquisitor

WORLD 03
Name: Know Your Place
Theme: Victorian society
Levels: 9
Boss: Lord Proper

WORLD 04
Name: The Perfect Housewife
Theme: 1950s suburbia
Levels: 11
Boss: The Husband

WORLD 05
Name: The Glass Ceiling
Theme: Corporate society
Levels: 13
Boss: The Executive

WORLD 06
Name: You Can Have It All
Theme: Contemporary society
Levels: 15
Boss: The Patriarch

The initial MVP will implement only a reduced version of World 04.

All other worlds should remain documented future content.

---

## 8. CORE GAMEPLAY LOOP

1. Select an available level.
2. Load the environment.
3. Spawn the protagonist.
4. Display the level objective.
5. Navigate the maze.
6. Avoid obstacles and enemy attacks.
7. Collect required objects.
8. Activate the exit.
9. Reach the exit.
10. Calculate performance.
11. Award stars and currency.
12. Save progress.
13. Unlock the next level.

When the player loses all health:

1. Pause gameplay.
2. Display the defeat screen.
3. Offer a free restart.
4. Optionally offer a rewarded revival.
5. Allow returning to level selection.

The player must always have access to unlimited free retries.

---

## 9. PLAYER SYSTEM

Implement a reusable Player entity.

Initial attributes:

- Maximum health: 3
- Initial health: 3
- Movement speed: 90 logical pixels per second
- Damage invulnerability: 1200 milliseconds
- Dash duration: 150 milliseconds
- Dash cooldown: 2000 milliseconds
- Dash speed multiplier: 2.5
- NO ability cooldown: 8000 milliseconds
- NO ability radius: 64 logical pixels

Expose these values through configuration files.

Do not hardcode balance values inside entity methods.

Player states:

- IDLE
- MOVING
- DASHING
- HURT
- STUNNED
- USING_ABILITY
- DEAD
- VICTORIOUS

Implement state transitions with clear priority rules.

Movement requirements:

- Eight-directional movement.
- Normalised diagonal movement.
- Responsive acceleration and stopping.
- Collision against solid environment tiles.
- No movement through walls.
- Collision hitboxes smaller than visual sprites where appropriate.
- Consistent movement across different frame rates.

Implement invulnerability feedback through temporary sprite flashing.

---

## 10. INPUT SYSTEM

Create an input abstraction layer.

Keyboard controls:

- W / Arrow Up: Move up.
- A / Arrow Left: Move left.
- S / Arrow Down: Move down.
- D / Arrow Right: Move right.
- Space: Dash.
- Q: NO ability.
- E: Interact.
- Escape: Pause.

Mobile controls:

- Left virtual joystick.
- Right dash button.
- Right NO ability button.
- Contextual interaction button.
- Pause button.

Support simultaneous movement and ability activation.

Gameplay systems must consume input actions without depending
directly on keyboard or touch implementations.

---

## 11. HEALTH AND DAMAGE

The player begins each level with three hearts.

Default damage:
- One heart per damaging collision.

After taking damage:
- Activate temporary invulnerability.
- Display visual feedback.
- Apply controlled knockback when appropriate.
- Prevent repeated damage from the same collision.

Health cannot exceed the configured maximum.

Health cannot fall below zero.

When health reaches zero:
- Disable player controls.
- Stop enemy attacks.
- Trigger defeat state exactly once.

Restarting a level restores all hearts.

Hearts represent health within a level.

Do not implement real-time life regeneration, paid retries
or mandatory waiting periods.

---

## 12. ABILITIES

### DASH

The player performs a short movement burst.

Requirements:

- Direction determined by current input.
- Fall back to the last movement direction.
- Cannot pass through walls.
- Temporary protection from projectiles.
- Visible cooldown indicator.
- Small pixel-art movement trail.

### NO!

The protagonist creates a circular shockwave.

Effects:

- Repel nearby projectiles.
- Reflect eligible projectiles towards enemies.
- Remove eligible temporary obstacles.
- Interrupt designated enemy actions.

Visual feedback:

- Expanding pixel-art circle.
- Comic-style "NO!" typography.
- Short impact effect.
- Optional lightweight screen shake.

Respect reduced-motion settings.

Create an extensible ability interface supporting:

- Activation.
- Cooldown.
- Availability.
- Duration.
- Effect application.
- Cleanup.
- Reset.

Future abilities must be addable without modifying
the core player movement implementation.

---

## 13. ENEMY SYSTEM

Create reusable enemy entities and composable behaviours.

Initial enemy behaviour types:

- Stationary attacker.
- Patrol.
- Chase.
- Directional shooter.
- Targeted projectile shooter.
- Area attack.
- Boss.

Only implement behaviours required by the current development phase.

Enemies must support configurable:

- Health.
- Movement speed.
- Attack frequency.
- Projectile type.
- Attack range.
- Detection range.
- Attack patterns.
- Behaviour state.
- Dialogue pool.

Use composition where appropriate.

Avoid creating a separate class for every cosmetic variation.

---

## 14. PROJECTILE SYSTEM

Create a reusable projectile system with object pooling.

Projectile properties:

- Type.
- Owner.
- Direction.
- Speed.
- Damage.
- Lifetime.
- Collision behaviour.
- Reflection eligibility.
- Status effect.
- Visual asset.

Initial projectiles:

DIRTY_PLATE
- Deals one damage.
- Travels in a straight line.
- Can be reflected.

LAUNDRY_BASKET
- Applies temporary slowdown.
- Can be reflected.

SOCKS
- Low-speed projectile.
- Can be reflected.

IRON
- Faster projectile.
- Deals one damage.
- Can be reflected.

Projectiles must despawn when:

- Their lifetime expires.
- They leave valid world boundaries.
- They collide with an appropriate obstacle.
- They hit an eligible target.

Reflected projectiles must change ownership.

A reflected projectile must not damage the player who reflected it.

---

## 15. LEVEL SYSTEM

Levels must be data-driven.

A level configuration should define:

- Unique ID.
- World ID.
- Display name.
- Description.
- Tilemap asset.
- Player spawn position.
- Enemy spawn positions.
- Required collectibles.
- Exit position.
- Environmental hazards.
- Available abilities.
- Optional challenges.
- Difficulty parameters.
- Dialogue events.
- Rewards.
- Next level.

Use typed configuration objects.

Support JSON-compatible configuration so future levels can
be created through external tools.

Validate level configuration before loading.

Ensure that:

- The player cannot spawn inside a wall.
- Required collectibles are accessible.
- The exit is reachable.
- Required objectives can be completed.
- The map contains valid collision information.

Prefer handcrafted levels for the initial release.

Do not implement procedural generation during MVP development.

---

## 16. COLLECTIBLES

Create a reusable collectible system.

Initial collectible types:

- University diploma.
- Bank account passbook.
- Car keys.
- Independence coins.
- Health recovery.

Required collectibles unlock the level exit.

Optional collectibles contribute to currency and achievements.

Each collectible must provide:

- Visual identification.
- Pickup feedback.
- A unique identifier.
- A single collection event.
- Optional animation.
- Optional dialogue trigger.

The exit must visually change when all required objects
have been collected.

---

## 17. BOSS SYSTEM

Create a configurable multi-phase boss system.

Boss encounters support:

- Health.
- Named phases.
- Health thresholds.
- Attack patterns.
- Attack telegraphing.
- Dialogue.
- Temporary vulnerability.
- Phase transitions.
- Victory conditions.

Initial boss:

Name: The Husband
Level: Till Death Do Us Part
Environment: 1950s living room
Health bar: Male Entitlement

The player damages the boss by reflecting projectiles
using the NO ability.

PHASE ONE
Health: 100% to 65%

- Remains seated.
- Throws household objects.
- Uses predictable attack intervals.
- Introduces projectile reflection.

Dialogue:
"But you do it so much better!"

PHASE TWO
Health: 65% to 30%

- Increases projectile frequency.
- Introduces alternating attack patterns.
- Introduces moving environmental obstacles.

Dialogue:
"My mother never complained."

PHASE THREE
Health: 30% to 0%

- Leaves the armchair.
- Introduces controlled movement.
- Uses combinations of previous attacks.
- Launches a final exaggerated attack.

Achievement:
"Historical Event — He stood up."

Defeat dialogue:
"Wait. You just press this button?"

Boss encounters must remain mechanically fair.

Every dangerous attack must provide sufficient visual warning.

The player must always have a viable opportunity to avoid
or counter an attack.

---

## 18. LEVEL PROGRESSION

Each regular level awards up to three stars.

Star 1:
- Complete the level.

Star 2:
- Complete without taking damage.

Star 3:
- Complete a level-specific challenge.

Store the highest achieved star count for every level.

Completing a level unlocks the next level.

Stars may unlock optional cosmetics and bonus content.

Stars must not prevent normal campaign progression.

Boss completion unlocks the next available world.

---

## 19. GAME SCENES

Implement the following Phaser scenes as needed:

BootScene
- Initialise services and global configuration.

PreloadScene
- Load required assets.
- Display loading progress.

MainMenuScene
- Continue.
- Play.
- World map.
- Settings.

WorldMapScene
- Display worlds and completion progress.

LevelSelectScene
- Display individual levels.
- Display stars.
- Display locked states.

GameScene
- Manage active gameplay.

HUDScene
- Display health.
- Display collectibles.
- Display abilities and cooldowns.

PauseScene
- Resume.
- Restart.
- Settings.
- Return to map.

VictoryScene
- Display rewards.
- Display stars.
- Continue.
- Replay.

DefeatScene
- Restart.
- Optional revival.
- Return to map.

SettingsScene
- Audio settings.
- Controls.
- Accessibility.
- Language.

Future scenes:

- ShopScene.
- WardrobeScene.
- AchievementsScene.
- DailyChallengeScene.

Do not implement future scenes until their underlying
gameplay systems are required.

---

## 20. MENU DESIGN

The main menu should resemble an animated 1950s domestic
advertisement with subtle satirical details.

Game title:
ESCAPE THE PATRIARCHY

Subtitle:
Centuries of tradition. One emergency exit.

Primary action:
- Continue / Start Game.

Secondary actions:
- World Map.
- Wardrobe.
- Achievements.
- Settings.
- Shop.

Requirements:

- Large, readable pixel-art buttons.
- Consistent visual hierarchy.
- Clear hover and pressed states.
- Keyboard navigation.
- Touch-friendly interaction.
- Animated background elements.
- Clear locked and unlocked states.

The menu must remain usable without audio.

Do not display non-functional buttons unless they are
explicitly identified as unavailable.

---

## 21. DIALOGUE SYSTEM

Build a data-driven dialogue system.

Dialogue must support:

- Character name.
- Text.
- Trigger event.
- Display duration.
- Priority.
- Cooldown.
- Optional portrait.
- Optional localisation key.

Dialogue triggers include:

- Level start.
- Player hit.
- Collectible acquired.
- Ability activated.
- Enemy attack.
- Boss phase transition.
- Level completion.
- Defeat.

Example dialogue:

"Darling, where are my socks?"

"Have you tried smiling?"

"There's just one more little thing."

"You're being rather difficult."

"I fully support your independence.
What's for dinner?"

Prevent dialogue from unnecessarily obstructing gameplay.

Avoid repetitive dialogue by tracking recently displayed lines.

Keep all player-facing text outside gameplay implementation files.

---

## 22. MONETIZATION ARCHITECTURE

The game will initially be free to play.

Monetization must be optional.

Create interfaces for future monetization integrations.

Do not integrate real advertising networks or payment
providers during initial development.

Create a mock implementation for development and testing.

Supported future monetization:

- Rewarded video revival.
- Rewarded video currency multiplier.
- Cosmetic purchases.
- Premium upgrade.
- Optional expansion worlds.

Rewarded revival rules:

- Maximum one revival per attempt.
- Restore two hearts.
- Resume from a safe position.
- Grant temporary invulnerability.
- Reward only after verified advertisement completion.

Advertisement cancellation or failure must not grant rewards
or prevent the player from restarting.

Free restart must always be immediately available.

Do not implement:

- Forced advertisements.
- Paid mandatory retries.
- Artificial waiting periods.
- Paid combat advantages.
- Mandatory purchases for the original campaign.

Use provider-independent service interfaces.

---

## 23. ECONOMY

Initial currency:
- Independence Coins.

Currency sources:

- Level completion.
- Optional collectibles.
- Achievements.
- Daily challenges.
- Optional rewarded advertisements.

Currency sinks:

- Costumes.
- Hairstyles.
- Cosmetic ability effects.
- Character expressions.
- Victory animations.

All economy values must be configurable.

Prevent duplicate rewards from repeated completion events.

Do not trust client-side storage for real-money purchase
verification when commercial services are introduced.

---

## 24. SAVE SYSTEM

Implement a versioned save system.

Initial storage:
- LocalStorage.

Persist:

- Save version.
- Unlocked worlds.
- Unlocked levels.
- Completed levels.
- Best star ratings.
- Best completion times.
- Currency.
- Unlocked abilities.
- Unlocked cosmetics.
- Equipped cosmetics.
- Achievements.
- Settings.

Requirements:

- Validate saved data.
- Support default values.
- Support future migrations.
- Handle corrupted data gracefully.
- Avoid overwriting recoverable saves.
- Support explicit progress reset with confirmation.
- Keep save persistence separate from game scenes.

The save system should allow a future migration to
cloud synchronisation.

---

## 25. ACCESSIBILITY

Support:

- Reduced screen shake.
- Reduced flashing.
- High-contrast indicators.
- Adjustable text size where practical.
- Independent music and effects volume.
- Audio mute.
- Keyboard and touchscreen controls.
- Pause at any time during standard gameplay.
- Clear visual warnings for dangerous attacks.

Avoid relying exclusively on colour to communicate
important gameplay information.

Reserve architecture for future difficulty settings
and remappable controls.

---

## 26. AUDIO

Create an AudioService abstraction.

Support:

- Background music.
- Sound effects.
- UI feedback.
- Ability activation.
- Collectible pickup.
- Damage.
- Victory.
- Defeat.
- Boss transitions.

The game must function correctly when audio assets
are unavailable.

Only use original or appropriately licensed assets.

Support independent volume controls.

Prevent overlapping duplicate audio events.

---

## 27. LOCALISATION

Use English as the initial game language.

Store player-facing text in localisation resources.

Future target languages:

- Romanian.
- Swedish.
- Spanish.
- French.
- German.

Avoid hardcoded interface strings inside gameplay systems.

Ensure UI components can accommodate longer translations.

---

## 28. ANALYTICS

Create a provider-independent analytics interface.

Use a development-only local implementation initially.

Potential events:

- game_started
- level_started
- level_completed
- level_failed
- level_restarted
- player_damaged
- ability_used
- boss_phase_started
- boss_defeated
- rewarded_ad_requested
- rewarded_ad_completed
- cosmetic_unlocked

Useful metrics:

- Average session duration.
- Level completion rate.
- Average attempts per level.
- Most common damage source.
- Player abandonment per level.
- Ability usage frequency.
- Boss difficulty.
- Advertisement engagement.

Do not collect personal data or integrate external
tracking services during MVP development.

---

## 29. PERFORMANCE REQUIREMENTS

- Target 60 FPS.
- Avoid unnecessary allocations in update loops.
- Pool frequently created projectiles and effects.
- Limit unnecessary physics calculations.
- Remove event listeners during scene shutdown.
- Clean up timers and tweens.
- Avoid duplicate entity creation.
- Avoid loading unused world assets.
- Use texture atlases when appropriate.
- Ensure repeated level restarts do not create memory leaks.

---

## 30. INITIAL MVP CONTENT

Implement a reduced version of The Perfect Housewife world.

LEVEL 01
Name: Good Morning, Darling
Mechanics: Movement and collection.

LEVEL 02
Name: Breakfast Is Late
Mechanics: Stationary projectile attacker.

LEVEL 03
Name: Where Are My Socks?
Mechanics: Maze navigation and hidden collectibles.

LEVEL 04
Name: Just One More Thing
Mechanics: Additional objectives and moving exit.

LEVEL 05
Name: The Perfect Marriage
Mechanics: Combined projectile and navigation challenges.

LEVEL 06
Name: Till Death Do Us Part
Mechanics: Three-phase boss encounter.

The first playable prototype should contain only:

- One playable character.
- One functional maze.
- One stationary enemy.
- Three collectible objects.
- One exit.
- Three hearts.
- One projectile type.
- Dash ability.
- NO ability.
- Victory state.
- Defeat state.
- Restart functionality.

Expand content only after this vertical slice is functional.