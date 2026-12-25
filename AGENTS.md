# AGENT DEVELOPMENT INSTRUCTIONS

## 1. PROJECT PURPOSE

This repository contains Escape the Patriarchy, a 2D pixel-art
arcade maze game.

Read GAME_SPEC.md before starting implementation.

Treat GAME_SPEC.md as the primary game design document.

Keep implementation decisions consistent with the specification.

When requirements are ambiguous, choose the simplest maintainable
solution and document significant assumptions.

## 2. DEVELOPMENT PRINCIPLES

- Use strict TypeScript.
- Avoid unnecessary dependencies.
- Avoid premature optimisation.
- Avoid premature abstraction.
- Prefer composition over deep inheritance.
- Keep gameplay configuration separate from implementation.
- Keep rendering separate from pure game rules where practical.
- Keep platform integrations behind service interfaces.
- Make incremental, testable changes.
- Preserve existing working functionality.
- Do not silently remove features.
- Do not introduce unrelated features.
- Do not implement future systems before they are needed.

## 3. PROJECT STRUCTURE

Use the following structure as the project grows.

src/
  main.ts

  game/
    Game.ts
    GameConfig.ts

    scenes/
      BootScene.ts
      PreloadScene.ts
      MainMenuScene.ts
      WorldMapScene.ts
      LevelSelectScene.ts
      GameScene.ts
      HUDScene.ts
      PauseScene.ts
      VictoryScene.ts
      DefeatScene.ts
      SettingsScene.ts

    entities/
      player/
      enemies/
      bosses/
      projectiles/
      collectibles/
      obstacles/

    abilities/
      DashAbility.ts
      NoAbility.ts

    systems/
      InputSystem.ts
      CollisionSystem.ts
      DamageSystem.ts
      ProjectileSystem.ts
      ObjectiveSystem.ts
      AbilitySystem.ts
      DialogueSystem.ts
      ProgressionSystem.ts

    services/
      SaveService.ts
      AudioService.ts
      AnalyticsService.ts
      MonetizationService.ts
      LocalizationService.ts

    config/
      player.config.ts
      abilities.config.ts
      enemies.config.ts
      projectiles.config.ts
      economy.config.ts

    content/
      worlds/
      levels/
      bosses/
      dialogues/
      achievements/

    ui/
      components/
      controls/
      menus/
      hud/

    types/
    events/
    utils/

  assets/
    sprites/
    tilesets/
    tilemaps/
    animations/
    fonts/
    audio/

  locales/
    en.json

tests/
  unit/
  integration/
  e2e/

docs/
  ARCHITECTURE.md
  GAME_DESIGN.md
  ROADMAP.md
  DECISIONS.md
  ASSET_GUIDE.md

Do not create empty files solely to satisfy this structure.

Create modules as functionality is implemented.

## 4. ARCHITECTURAL RULES

Scenes are responsible for orchestrating gameplay.

Entities are responsible for entity-specific behaviour.

Systems coordinate interactions between entities.

Services manage persistence and external integrations.

Configuration files contain balance and content values.

UI components present game state and emit user actions.

Avoid placing all gameplay logic inside GameScene.

Avoid circular dependencies.

Avoid global mutable state where practical.

Use typed events for communication between independent systems
when direct dependencies would create unnecessary coupling.

Every system must have a clearly defined lifecycle.

## 5. DATA-DRIVEN DESIGN

New levels should be addable primarily through configuration.

New projectile variations should reuse existing behaviour
whenever possible.

New historical worlds should reuse the core gameplay engine.

Changing a player's health, movement speed or ability cooldown
must not require editing the underlying gameplay system.

Separate:

- Game rules.
- Game content.
- Visual representation.
- Platform services.
- Balance configuration.

## 6. CODE QUALITY

- Use descriptive variable and function names.
- Avoid unexplained numeric constants.
- Avoid any unless technically justified.
- Use explicit types at module boundaries.
- Keep methods focused.
- Document complex gameplay calculations.
- Remove unused code and imports.
- Avoid unnecessary comments explaining obvious behaviour.
- Maintain consistent formatting.

## 7. TESTING

Implement automated tests for:

- Health calculations.
- Damage invulnerability.
- Ability cooldowns.
- Movement normalisation.
- Projectile reflection.
- Collectible tracking.
- Level completion.
- Star calculation.
- Save validation.
- Save migration.
- Reward duplication prevention.
- Boss phase transitions.

Use browser-level tests for:

- Game startup.
- Main menu navigation.
- Player movement.
- Level restart.
- Victory flow.
- Defeat flow.
- Persistence after reload.

Test systems as they are introduced.

Do not claim tests passed without executing them.

## 8. REQUIRED COMMANDS

Maintain working npm scripts for:

npm run dev
npm run build
npm run typecheck
npm run lint
npm run test
npm run test:e2e

Before completing an implementation phase:

1. Run type checking.
2. Run linting.
3. Run relevant automated tests.
4. Run production build.
5. Verify the game visually when browser tools are available.
6. Resolve errors introduced by the changes.

## 9. ASSET POLICY

Use original or appropriately licensed assets.

Do not download unverified third-party assets.

Prefer temporary original pixel-art graphics over copying
existing commercial game assets.

Keep temporary assets clearly identifiable.

Document:

- Asset dimensions.
- Animation frames.
- Asset keys.
- Required replacement files.
- Licensing information where applicable.

Missing production artwork must not block implementation
of core gameplay.

## 10. DEVELOPMENT REPORTING

After every development phase, report:

- Features implemented.
- Important architectural decisions.
- Files created or modified.
- Tests executed.
- Known limitations.
- Remaining work.
- Instructions for running the game.

Update ROADMAP.md after completing each phase.

Maintain a record of important architectural decisions
in DECISIONS.md.

## 11. SCOPE CONTROL

Do not:

- Implement all campaign worlds immediately.
- Integrate real payment providers.
- Integrate real advertising networks.
- Introduce authentication.
- Introduce a database without a concrete requirement.
- Add multiplayer.
- Introduce procedural generation during the MVP.
- Rewrite working systems without a documented reason.

Prioritise a polished playable prototype.