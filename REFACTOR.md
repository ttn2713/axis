# AXIS v2 Refactor Notes

## Product decisions confirmed

- One chapter, three levels.
- Tower defense first. Towers are the primary damage source; the player covers leaks and controls space.
- The core at the origin is the loss condition. If core HP reaches zero, the level fails.
- The player can be knocked out, but revives near the core after a short delay. Player death does not fail the level.
- The healer repairs the core.
- Waves start 40 seconds after the previous wave finishes spawning. Waves may overlap.
- Building works during combat without pausing the simulation.
- Keep all existing content: equation towers, fireball tower, healer, melee combo, boss, crescent enemies, gold, 40-second intervals.
- Player level and XP persist across levels. Tower levels reset when a level starts.
- Use native ES modules. No bundler is required.

## Proposed level skeleton

| Level | Waves | New content | Core HP | Starting gold |
| --- | ---: | --- | ---: | ---: |
| 1. Axis | 4 | line towers, fireball tower, triangles | 20 | 5 |
| 2. Crescent | 5 | crescent flyers, healer pressure | 20 | 6 |
| 3. Warden | 6 | boss, mixed wave overlap | 25 | 8 |

These numbers are a starting point for playtesting, not final balance.

## Rules that still need playtesting

- Core damage per normal enemy hit: 1.
- Core damage per boss hit: 3.
- Player revival delay: 3 seconds.
- Player respawns at the core with full HP.
- The healer fires a healing projectile at the core instead of the player.
- Building placement and demolition are real-time during combat. The equation editor remains a modal and pauses the simulation.
- Existing player-centered build range and rewind behavior remain.
- Wave overlap is intentional pressure, not a bug.

## Architecture target

```text
index.html
game.js                  temporary ES-module entry
src/
  config/                constants, costs, tuning
  data/                  levels, waves, enemies, buildings
  math/                  equation.js (done), geometry.js
  core/                  state factory, loop, input
  systems/               player, waves, enemies, boss, buildings, combat, core
  render/                camera, world, entities, effects, hud
  ui/                    menu, level select, build bar, config, results
tests/
```

## Migration order

1. Pure modules and tests first. Equation math is extracted and tested.
2. Level and wave data tables. Done.
3. Core state and level lifecycle. Done.
4. Core defense, enemy targeting, player revival, healer target. Done.
5. Real-time building and build UI. Done.
6. Split rendering and DOM UI out of the simulation. In progress.
7. Remove dead state, CSS and assets.
8. Measure performance; cache fireball range results and font/style lookups only if measurements justify it.

## Current status

- ES-module entry and native modules are active.
- Extracted modules: equation, geometry, static constants, level data, run-state factory, progress persistence, wave planning, enemy/Boss spawning, building creation/upgrade/demolition rules, tower targeting and damage, fireball range math, arena rendering.
- 41 unit tests pass, including balance constraints for starting gold, core pressure, 40-second waves and tower-primary melee tuning.
- Headless browser smoke test is in `tests/browser-smoke.py` and passes.
- Level select, core HP, core failure, player revival, healer-to-core, real-time building, 40-second overlap, player-level persistence and per-level tower reset are implemented.
- Browser smoke covers: load, start, core damage, core failure, retry, fireball placement/equation configuration, player down/revive, all three level clears, level 3 boss and next-level lock.
- Fireball range analysis is cached per building and invalidated when its equation changes.
- Body font lookup is cached instead of read every frame.
- `README.md` documents the HTTP requirement, tests and current rules.
- `game.js` is now about 6,020 lines. Simulation, gameplay rendering and DOM code are still mixed; further extraction is required.
- Unused `findGroundImpact`, `START_POINTS`, `impactX` building field, `levelBanner` and the obsolete paused-build notice were removed.
- Three unreferenced assets were removed.
- Balance is not final. Player damage, wave counts, starting gold and core HP need playtesting.

## Known current issues

- `game.js` is still a large single module: 6,196 lines after the equation extraction.
- `resetGame` manually restores many fields; a state factory is needed.
- Building behavior is spread across validation, placement, selection and drawing switches.
- Fireball range is recalculated every frame per tower, before the cooldown check.
- Several style lookups and grid strokes run every frame.
- Dead state and assets remain.
- No browser-level tests yet; only equation tests exist.

## Verification required for each migration step

- Equation tests: `node --test`.
- Load through HTTP with no console errors.
- Start, build, configure, upgrade, clear a wave, take core damage, lose, retry.
- A 300-frame headless smoke test.
- Compare screenshots before and after structural-only steps.
