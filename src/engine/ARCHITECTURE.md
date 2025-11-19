# Seed Wars - Biological System Architecture

## Overview

This document describes the new biological type system for Seed Wars v2.0. The architecture follows real biochemistry information flow and is designed for parallel agent implementation.

---

## Information Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ENVIRONMENT (Cell.nutrients)                     │
│                                                                     │
│   Carbon (C)        Nitrogen (N)        Phosphorus (P)             │
│   └── organic       └── decay           └── water                  │
│       matter            toxins              minerals                │
└──────────┬─────────────────┬────────────────────┬───────────────────┘
           │                 │                    │
           ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    UPTAKE (Colony.uptakeRates)                      │
│                                                                     │
│   Modified by: Genome.terrainAffinities, traits (chemotroph, etc)  │
└──────────┬─────────────────┬────────────────────┬───────────────────┘
           │                 │                    │
           ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                SYNTHESIS (Colony.nutrientStockpile → proteins)      │
│                                                                     │
│   ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  │
│   │ STRUCTURAL  │ │ METABOLIC   │ │ OFFENSIVE   │ │ SIGNALING   │  │
│   │   C + N     │ │   C + P     │ │   N + P     │ │  C + N + P  │  │
│   │             │ │             │ │             │ │             │  │
│   │ → defense   │ │ → energy    │ │ → combat    │ │ → spreading │  │
│   └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  │
│                                                                     │
│   Modified by: Genome.synthesisModifiers                           │
└──────────┬─────────────────┬────────────────────┬───────────────────┘
           │                 │                    │
           ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    EXPRESSION (Colony.stats)                        │
│                                                                     │
│   ExpressionMap[] converts protein levels to stat values            │
│   Modified by: Genome.baseStatModifiers                            │
└──────────┬─────────────────┬────────────────────┬───────────────────┘
           │                 │                    │
           ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    TRAITS (Colony.traits)                           │
│                                                                     │
│   TraitRequirement[] defines protein costs to unlock abilities      │
│   Some genomes grant free starting traits                          │
└──────────┬─────────────────┬────────────────────┬───────────────────┘
           │                 │                    │
           ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    ACTIONS (Simulation.tick)                        │
│                                                                     │
│   • Cell survival    • Combat damage    • Spreading                │
│   • Energy gen       • Trait effects    • AI decisions             │
└──────────┬─────────────────────────────────────────┬────────────────┘
           │                                         │
           ▼                                         ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FEEDBACK (Environmental effects)                 │
│                                                                     │
│   • DeathEvent releases nutrients back to Cell.nutrients           │
│   • Nutrient depletion in occupied areas                           │
│   • EnvironmentEvent modifies terrain/nutrients globally           │
└─────────────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
src/engine/
├── types.ts           # All interfaces and type definitions
├── genomes.ts         # 8 genome presets with registry
├── Simulation.ts      # Core game logic (needs refactor)
├── Scenarios.ts       # Campaign levels (needs update)
└── ARCHITECTURE.md    # This file
```

---

## Implementation Tasks for Agents

The type infrastructure is complete. The following tasks can be parallelized:

### Task 1: Simulation Core Refactor
**File**: `Simulation.ts`
**Dependencies**: None (types.ts complete)

- [ ] Update `createGrid()` to initialize Cell.nutrients from TerrainProfile
- [ ] Add `processNutrientUptake()` method
- [ ] Add `processSynthesis()` method
- [ ] Modify `tick()` to use new resource flow
- [ ] Update `addColony()` to accept ColonyConfig with Genome
- [ ] Add `setNutrients()` method to SimulationInterface
- [ ] Implement stat derivation from proteins (EXPRESSION_MAPS)

### Task 2: Colony Factory
**File**: New `ColonyFactory.ts`
**Dependencies**: types.ts, genomes.ts

- [ ] Create `createColony(config: ColonyConfig): Colony`
- [ ] Apply genome modifiers to base stats
- [ ] Initialize proteins from genome
- [ ] Set up uptakeRates from genome.terrainAffinities

### Task 3: Genome Selection UI
**File**: New component `GenomeSelector.tsx`
**Dependencies**: genomes.ts

- [ ] Display all genomes in grid/carousel
- [ ] Show genome stats, traits, difficulty
- [ ] Preview color palette
- [ ] Filter by difficulty/playstyle
- [ ] Emit selection event

### Task 4: Resource Display UI
**File**: Update `GermLineEditor.tsx`
**Dependencies**: types.ts

- [ ] Display nutrient stockpile (C/N/P bars)
- [ ] Display protein reserves (4 types)
- [ ] Show synthesis priorities/queue
- [ ] Replace energy-based costs with protein costs

### Task 5: Cell Visualization
**File**: Update `WorldMap.tsx`
**Dependencies**: types.ts

- [ ] Color cells by dominant nutrient (optional view mode)
- [ ] Show protein-based health indicators
- [ ] Tooltip with cell nutrient breakdown

### Task 6: Scenario Updates
**File**: `Scenarios.ts`
**Dependencies**: Task 1, Task 2

- [ ] Update scenarios to use setNutrients()
- [ ] Add availableGenomes to scenario configs
- [ ] Set starting genomes for player/AI

### Task 7: AI Refactor
**File**: `Simulation.ts` (processAI section)
**Dependencies**: Task 1

- [ ] AI chooses synthesis priorities based on personality
- [ ] AI evaluates protein costs for trait evolution
- [ ] AI adapts to terrain nutrient distribution

### Task 8: History & Analytics
**File**: Update `GameSummary.tsx`
**Dependencies**: types.ts

- [ ] Chart protein history over time
- [ ] Chart nutrient extraction rates
- [ ] Show synthesis efficiency metrics

---

## Key Interfaces Reference

### Colony (Entity)
```typescript
interface Colony {
  // Resources
  energy: number;
  proteins: Proteins;           // structural, metabolic, offensive, signaling
  nutrientStockpile: Nutrients; // carbon, nitrogen, phosphorus

  // Capabilities (derived)
  stats: ColonyStats;
  traits: ColonyTraits;
  uptakeRates: UptakeRates;

  // Identity
  genome: Genome;
}
```

### Cell (Grid)
```typescript
interface Cell {
  nutrients: Nutrients;  // Available C/N/P at this location
  terrain: TerrainType;
  owner: string | null;
  health: number;
}
```

### Genome (Template)
```typescript
interface Genome {
  terrainAffinities: Partial<Record<TerrainType, Partial<UptakeRates>>>;
  synthesisModifiers: Partial<Proteins>;
  baseStatModifiers: Partial<ColonyStats>;
  startingTraits: Partial<ColonyTraits>;
  colorPalette: { primary, secondary, glow };
}
```

---

## Formulas

### Nutrient Uptake (per cell, per tick)
```typescript
for each nutrient in [carbon, nitrogen, phosphorus]:
  available = cell.nutrients[nutrient]
  rate = colony.uptakeRates[nutrient]

  // Apply terrain affinity from genome
  if genome.terrainAffinities[cell.terrain]?.[nutrient]:
    rate = genome.terrainAffinities[cell.terrain][nutrient]

  extracted = available * rate * (cell.health / 100)
  cell.nutrients[nutrient] -= extracted
  colony.nutrientStockpile[nutrient] += extracted
```

### Protein Synthesis (per colony, per tick)
```typescript
for each recipe in SYNTHESIS_RECIPES:
  // Check if we have enough nutrients
  canSynthesize = true
  for each [nutrient, amount] in recipe.inputs:
    if colony.nutrientStockpile[nutrient] < amount:
      canSynthesize = false

  if canSynthesize and colony.energy >= recipe.energyCost:
    // Consume nutrients
    for each [nutrient, amount] in recipe.inputs:
      colony.nutrientStockpile[nutrient] -= amount
    colony.energy -= recipe.energyCost

    // Produce protein
    modifier = colony.genome.synthesisModifiers[recipe.output] || 1.0
    produced = recipe.efficiency * modifier
    colony.proteins[recipe.output] += produced
```

### Stat Expression (derived from proteins)
```typescript
for each map in EXPRESSION_MAPS:
  primaryLevel = colony.proteins[map.primaryProtein] * map.conversionRate

  if map.secondaryProtein:
    secondaryLevel = colony.proteins[map.secondaryProtein] * map.conversionRate * 0.5
    statValue = primaryLevel + secondaryLevel
  else:
    statValue = primaryLevel

  // Apply genome modifier
  genomeBonus = colony.genome.baseStatModifiers[map.stat] || 0
  colony.stats[map.stat] = Math.min(map.maxLevel, statValue + genomeBonus)
```

### Trait Evolution
```typescript
function evolveTrait(colony: Colony, trait: keyof ColonyTraits): boolean {
  const req = TRAIT_REQUIREMENTS.find(r => r.trait === trait)

  // Check protein costs
  for each [protein, cost] in req.proteinCosts:
    if colony.proteins[protein] < cost:
      return false

  // Deduct proteins
  for each [protein, cost] in req.proteinCosts:
    colony.proteins[protein] -= cost

  colony.traits[trait] = true
  return true
}
```

---

## Backward Compatibility

The types.ts file maintains legacy exports for gradual migration:
- `UPGRADE_COSTS` - Old energy-based stat costs
- `TRAIT_COSTS` - Old energy-based trait costs
- `Cell.nutrient?` - Optional legacy field

Migration strategy:
1. Implement new systems alongside old
2. Feature flag to switch between modes
3. Remove legacy code once new system tested

---

## Testing Considerations

### Unit Tests Needed
- Nutrient uptake calculations
- Protein synthesis with genome modifiers
- Stat expression from proteins
- Trait evolution with protein costs
- Genome terrain affinities

### Integration Tests Needed
- Full tick cycle with new resource flow
- Colony creation from ColonyConfig
- Scenario setup with genome selection
- AI decision-making with proteins

### Balance Testing
- Each genome should be viable
- No genome should dominate all scenarios
- Terrain should create meaningful choices
- Early/mid/late game protein curves

---

## Agent Coordination Notes

For parallel implementation:
1. **Task 1 (Simulation)** blocks Tasks 6, 7
2. **Tasks 2, 3, 4, 5** can run in parallel
3. **Task 8** can start after Task 1
4. **All tasks** depend on types.ts (complete)

Recommended agent split:
- **Backend Agent**: Tasks 1, 2, 7
- **Frontend Agent**: Tasks 3, 4, 5, 8
- **Content Agent**: Task 6

---

*Last updated: v2.0 infrastructure phase*
