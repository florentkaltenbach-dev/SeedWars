# Project Handover: Seed Wars

## 1. Project Overview
**Seed Wars** is a cellular automaton strategy game where players control a colony of single-celled organisms. The goal is to evolve, expand, and dominate the petri dish against AI competitors and harsh environmental conditions.

**Current Version**: 0.5.0 (Campaign Update)
**Tech Stack**: React, TypeScript, Vite, Vanilla CSS (no Tailwind).

## 2. Architecture & Core Systems

### Engine (`src/engine/`)
The core logic is decoupled from the UI as much as possible.
-   **`Simulation.ts`**: The heart of the game. Handles the grid state, cell interactions (combat, spread), resource management, and the main game tick.
    -   *Key Methods*: `tick()`, `evolveTrait()`, `seedColony()`.
    -   *AI Logic*: Simple state machine in `tick()` that upgrades AI colonies based on biomass thresholds and "personality" types.
-   **`Scenario.ts`**: Defines the campaign levels.
    -   Exports `SCENARIOS` array.
    -   Each scenario has `setup()`, `checkWinCondition()`, `checkLossCondition()`, and `theme`.

### UI Components (`src/components/`)
-   **`GameLoop.tsx`**: The main game container. Manages the `requestAnimationFrame` loop and bridges the React state with the `Simulation` instance. Handles Modals (Intro, Victory/Defeat).
-   **`WorldMap.tsx`**: Renders the grid. Currently uses HTML `div`s. *Performance Note*: For larger grids (>100x100), this should be refactored to use HTML5 Canvas.
-   **`GermLineEditor.tsx`**: The player's control panel for purchasing upgrades and traits.
-   **`ScenarioSelector.tsx`**: The campaign menu. Handles the "Timeline" UI and progression unlocking.
-   **`GameSummary.tsx`**: Post-game stats screen with SVG charts for population/biomass history.

### State Management
-   **Game State**: Held in `Simulation` class, synced to React via `useState` in `GameLoop`.
-   **Persistence**: Campaign progress (`seedwars_completed_scenarios`) is saved in `localStorage`.

## 3. Current Features
-   **Campaign Mode**: 3 distinct Eras with unique themes, objectives, and enemy configurations.
    -   *Era 1*: Survival (Green Theme).
    -   *Era 2*: Competition vs Passive Enemy (Cyan Theme).
    -   *Era 3*: Combat vs Aggressive Enemy (Red Theme).
-   **Sandbox Mode**: Endless play with customizable settings.
-   **Evolution System**:
    -   *Stats*: Aggression, Toxin, Resistance, Metabolism, etc. (Upgradable levels).
    -   *Traits*: Boolean flags like "Aquatic" or "Photosynthesis".
-   **Visuals**: Dark, "premium" aesthetic with neon accents matching the scenario theme.

## 4. Known Issues & Limitations
-   **Performance**: The `WorldMap` rendering can get heavy on large maps.
-   **AI Complexity**: The AI is currently reactive. It doesn't plan ahead or react to specific player strategies (e.g., it doesn't buy Resistance specifically when the player buys Toxin).

## 5. Roadmap & Next Steps for the Next Generation
If you are picking this up, here is where we left off:

### Immediate Priorities
1.  **Environment Cycles**: Implement a `GlobalEvent` system in `Simulation.ts`.
    -   *Idea*: Every 500 ticks, trigger an event (e.g., "Ice Age" -> Energy generation drops, "Volcanic Activity" -> Random tile death).
2.  **Canvas Refactor**: Rewrite `WorldMap.tsx` to use `<canvas>` for 60FPS performance on large worlds.

### Future Features
-   **Multiplayer**: The `Simulation` class is deterministic enough that it could be synchronized across sockets.
-   **More Scenarios**: Add "Era 4: The Singularity" (Cybernetic traits?).
-   **Complex Traits**: Add active abilities (cooldown-based) rather than just passive stats.

## 6. Design Philosophy
-   **Aesthetics Matter**: Do not make it look like a spreadsheet. Keep the "biological/neon" vibe.
-   **Show, Don't Tell**: Use visual cues (cell colors, borders) to show state changes rather than text logs where possible.

Good luck, Progenitor.
