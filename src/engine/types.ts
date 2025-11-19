// ═══════════════════════════════════════════════════════════════════════════
// SEED WARS - BIOLOGICAL TYPE SYSTEM v2.0
// ═══════════════════════════════════════════════════════════════════════════
//
// Architecture follows biological information flow:
// Environment → Uptake → Synthesis → Genome → Expression → Actions → Feedback
//
// Interface Dependency Graph:
// ┌─────────────────────────────────────────────────────────────┐
// │ TerrainProfile → Cell.nutrients                             │
// │       ↓                                                     │
// │ Colony.uptakeRates ← Genome.terrainAffinities               │
// │       ↓                                                     │
// │ Colony.proteins ← SynthesisRecipe[]                         │
// │       ↓                                                     │
// │ Genome.synthesisModifiers                                   │
// │       ↓                                                     │
// │ ExpressionMap[] → Colony.stats                              │
// │       ↓                                                     │
// │ TraitRequirement[] → Colony.traits                          │
// │       ↓                                                     │
// │ Colony (actions) → DeathEvent → Cell.nutrients (feedback)   │
// └─────────────────────────────────────────────────────────────┘
//
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 1: ENVIRONMENT (Grid-level, per-cell resources)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Core biochemical nutrients available in the environment
 * These are extracted by cells and converted to proteins
 */
export interface Nutrients {
  carbon: number;      // 0-100: Primary building block, from organic matter
  nitrogen: number;    // 0-100: For amino acids, from decay/toxins
  phosphorus: number;  // 0-100: For DNA/ATP, from water/minerals
}

/**
 * Default nutrient values for initialization
 */
export const DEFAULT_NUTRIENTS: Nutrients = {
  carbon: 50,
  nitrogen: 30,
  phosphorus: 20,
};

/**
 * Terrain types define environmental conditions
 */
export type TerrainType = 'normal' | 'water' | 'toxic' | 'rich' | 'barren';

/**
 * Configuration for how terrain affects nutrient availability
 */
export interface TerrainProfile {
  type: TerrainType;
  baseNutrients: Nutrients;       // Starting nutrient distribution
  regenerationRate: Nutrients;    // Per-tick nutrient replenishment
  capacities: Nutrients;          // Maximum nutrient levels
  movementCost: number;           // Energy cost to spread here (1.0 = normal)
  hazardDamage: number;           // Damage per tick to non-adapted cells
}

/**
 * Single grid cell in the simulation
 */
export interface Cell {
  x: number;
  y: number;
  owner: string | null;           // Colony ID or null (unclaimed)
  health: number;                 // 0-100: Cell viability
  terrain: TerrainType;
  nutrients: Nutrients;           // Available nutrients at this location

  // Legacy compatibility - will be derived from nutrients.carbon + nitrogen + phosphorus
  nutrient?: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 2: UPTAKE (Nutrient absorption capabilities)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Efficiency rates for extracting each nutrient type
 * Values 0-1 represent percentage of available nutrients absorbed per tick
 */
export interface UptakeRates {
  carbon: number;
  nitrogen: number;
  phosphorus: number;
}

/**
 * Default uptake rates for a standard organism
 */
export const DEFAULT_UPTAKE_RATES: UptakeRates = {
  carbon: 0.1,
  nitrogen: 0.08,
  phosphorus: 0.05,
};

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 3: SYNTHESIS (Protein production from nutrients)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Protein types that colonies can synthesize
 * Each enables different capabilities
 */
export interface Proteins {
  structural: number;  // C + N → defense, cell integrity, armor
  metabolic: number;   // C + P → energy efficiency, growth
  offensive: number;   // N + P → combat damage, toxins
  signaling: number;   // C + N + P → coordination, spreading
}

/**
 * Default protein levels for new colonies
 */
export const DEFAULT_PROTEINS: Proteins = {
  structural: 10,
  metabolic: 10,
  offensive: 0,
  signaling: 5,
};

/**
 * Recipe for synthesizing a protein from nutrients
 */
export interface SynthesisRecipe {
  output: keyof Proteins;         // Which protein is produced
  inputs: Partial<Nutrients>;     // Required nutrient amounts
  efficiency: number;             // Base conversion rate (0-1)
  energyCost: number;             // Energy consumed per synthesis
}

/**
 * Standard synthesis recipes based on biochemistry
 */
export const SYNTHESIS_RECIPES: SynthesisRecipe[] = [
  {
    output: 'structural',
    inputs: { carbon: 2, nitrogen: 1 },
    efficiency: 0.8,
    energyCost: 1,
  },
  {
    output: 'metabolic',
    inputs: { carbon: 2, phosphorus: 1 },
    efficiency: 0.7,
    energyCost: 2,
  },
  {
    output: 'offensive',
    inputs: { nitrogen: 1, phosphorus: 1 },
    efficiency: 0.6,
    energyCost: 3,
  },
  {
    output: 'signaling',
    inputs: { carbon: 1, nitrogen: 1, phosphorus: 1 },
    efficiency: 0.5,
    energyCost: 4,
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 4: GENOME (Genetic template modifying all layers)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Genetic template that defines a colony's biological identity
 * Creates variations/instances with different playstyles
 */
export interface Genome {
  id: string;
  name: string;                   // Display name: "Thermophile", "Phototroph"
  description: string;            // Flavor text explaining the organism

  // Modify uptake efficiency based on terrain
  terrainAffinities: Partial<Record<TerrainType, Partial<UptakeRates>>>;

  // Multiply protein synthesis rates (1.0 = normal, 1.5 = +50%)
  synthesisModifiers: Partial<Proteins>;

  // Starting stat bonuses/penalties (added to base stats)
  baseStatModifiers: Partial<ColonyStats>;

  // Starting trait unlocks (free traits)
  startingTraits: Partial<ColonyTraits>;

  // Visual identity
  colorPalette: {
    primary: string;
    secondary: string;
    glow: string;
  };

  // Gameplay hints for AI and UI
  playstyle: 'aggressive' | 'defensive' | 'expansionist' | 'specialist' | 'balanced';
  difficulty: 1 | 2 | 3;          // 1 = beginner friendly, 3 = advanced
}

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 5: EXPRESSION (Stats derived from proteins)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Colony statistics that determine behavior
 * Now DERIVED from protein levels rather than purchased directly
 */
export interface ColonyStats {
  aggression: number;      // Combat damage dealt (from offensive)
  toxin: number;           // Poison damage over time (from offensive)
  resistance: number;      // Defense against attacks (from structural)
  metabolism: number;      // Energy/nutrient efficiency (from metabolic)
  spreadRate: number;      // Expansion speed (from signaling)
  regeneration: number;    // Health recovery (from structural)
}

/**
 * Default stats for new colonies
 */
export const DEFAULT_STATS: ColonyStats = {
  aggression: 1,
  toxin: 0,
  resistance: 1,
  metabolism: 1,
  spreadRate: 1,
  regeneration: 1,
};

/**
 * Mapping from proteins to stats
 * Defines how protein reserves translate to capabilities
 */
export interface ExpressionMap {
  stat: keyof ColonyStats;
  primaryProtein: keyof Proteins;
  secondaryProtein?: keyof Proteins;  // Optional co-factor
  conversionRate: number;              // Protein units → stat level
  maxLevel: number;                    // Cap for this stat
}

/**
 * Standard expression mappings
 */
export const EXPRESSION_MAPS: ExpressionMap[] = [
  { stat: 'aggression', primaryProtein: 'offensive', conversionRate: 0.1, maxLevel: 10 },
  { stat: 'toxin', primaryProtein: 'offensive', secondaryProtein: 'metabolic', conversionRate: 0.05, maxLevel: 5 },
  { stat: 'resistance', primaryProtein: 'structural', conversionRate: 0.1, maxLevel: 10 },
  { stat: 'metabolism', primaryProtein: 'metabolic', conversionRate: 0.08, maxLevel: 10 },
  { stat: 'spreadRate', primaryProtein: 'signaling', conversionRate: 0.1, maxLevel: 10 },
  { stat: 'regeneration', primaryProtein: 'structural', secondaryProtein: 'metabolic', conversionRate: 0.05, maxLevel: 5 },
];

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 6: TRAITS (Boolean abilities unlocked by proteins)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Special abilities that can be unlocked
 */
export interface ColonyTraits {
  aquatic: boolean;        // Can spread through water tiles
  photosynthesis: boolean; // Generates energy from light (bonus C)
  sporeCloud: boolean;     // Can spread to non-adjacent tiles
  armored: boolean;        // Reduced damage taken
  parasitic: boolean;      // Steals resources from enemies

  // New traits enabled by protein system
  chemotroph: boolean;     // Bonus N from toxic terrain
  lithotroph: boolean;     // Bonus P from barren terrain
  quorumSensing: boolean;  // Bonus when adjacent to own cells
}

/**
 * Default traits (all disabled)
 */
export const DEFAULT_TRAITS: ColonyTraits = {
  aquatic: false,
  photosynthesis: false,
  sporeCloud: false,
  armored: false,
  parasitic: false,
  chemotroph: false,
  lithotroph: false,
  quorumSensing: false,
};

/**
 * Requirements to unlock a trait
 */
export interface TraitRequirement {
  trait: keyof ColonyTraits;
  proteinCosts: Partial<Proteins>;    // One-time cost to unlock
  proteinMinimums?: Partial<Proteins>; // Ongoing requirement (trait disabled if below)
  description: string;                 // UI tooltip
}

/**
 * Standard trait unlock requirements
 */
export const TRAIT_REQUIREMENTS: TraitRequirement[] = [
  {
    trait: 'aquatic',
    proteinCosts: { signaling: 50 },
    description: 'Membrane adaptations allow survival in water',
  },
  {
    trait: 'photosynthesis',
    proteinCosts: { metabolic: 75 },
    description: 'Chloroplast-like organelles generate energy from light',
  },
  {
    trait: 'sporeCloud',
    proteinCosts: { signaling: 100 },
    description: 'Release spores that can colonize distant cells',
  },
  {
    trait: 'armored',
    proteinCosts: { structural: 60 },
    description: 'Reinforced cell wall reduces damage taken',
  },
  {
    trait: 'parasitic',
    proteinCosts: { offensive: 80, metabolic: 40 },
    description: 'Extract resources from enemy cells on contact',
  },
  {
    trait: 'chemotroph',
    proteinCosts: { metabolic: 50, offensive: 25 },
    description: 'Metabolize toxic compounds for nitrogen',
  },
  {
    trait: 'lithotroph',
    proteinCosts: { metabolic: 60 },
    description: 'Extract phosphorus from mineral-poor terrain',
  },
  {
    trait: 'quorumSensing',
    proteinCosts: { signaling: 40 },
    description: 'Coordinate with nearby cells for bonuses',
  },
];

// Legacy cost system (for backward compatibility during transition)
export const UPGRADE_COSTS: Record<keyof ColonyStats, number[]> = {
  aggression: [10, 25, 50, 100, 200],
  toxin: [15, 30, 60, 120, 240],
  resistance: [10, 25, 50, 100, 200],
  metabolism: [20, 40, 80, 160, 320],
  spreadRate: [15, 35, 70, 140, 280],
  regeneration: [10, 20, 40, 80, 160],
};

export const TRAIT_COSTS: Record<keyof ColonyTraits, number> = {
  aquatic: 50,
  photosynthesis: 75,
  sporeCloud: 100,
  armored: 60,
  parasitic: 120,
  chemotroph: 65,
  lithotroph: 70,
  quorumSensing: 45,
};

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 7: COLONY (Aggregate entity)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * AI behavior patterns
 */
export type AIPersonality = 'passive' | 'aggressive' | 'defensive' | 'expansionist';

/**
 * Complete colony entity with all biological systems
 */
export interface Colony {
  id: string;
  name: string;
  color: string;
  isPlayer: boolean;

  // Resources
  biomass: number;                // Derived from cell health (sum of health/100)
  energy: number;                 // Generated from metabolic proteins
  proteins: Proteins;             // Protein reserves for upgrades/abilities

  // Nutrient stockpile (extracted but not yet synthesized)
  nutrientStockpile: Nutrients;

  // Capabilities
  stats: ColonyStats;             // Derived from proteins + genome modifiers
  traits: ColonyTraits;           // Unlocked by protein investment
  uptakeRates: UptakeRates;       // Base rates modified by genome + traits

  // Identity
  genome: Genome;                 // Genetic template

  // AI control
  personality?: AIPersonality;

  // Synthesis priorities (for AI and automation)
  synthesisPriority: keyof Proteins;
}

// ═══════════════════════════════════════════════════════════════════════════
// LAYER 8: FEEDBACK & EVENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Event when a cell dies, releasing nutrients
 */
export interface DeathEvent {
  x: number;
  y: number;
  formerOwner: string;
  nutrientsReleased: Nutrients;
  tick: number;
}

/**
 * Environmental event that affects the grid
 */
export interface EnvironmentEvent {
  id: string;
  name: string;
  description: string;
  duration: number;               // Ticks until event ends
  effects: {
    nutrientModifier?: Partial<Nutrients>;  // Multiply nutrient regen
    terrainSpread?: TerrainType;            // Spread this terrain type
    globalDamage?: number;                  // Damage to all cells
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * History entry for tracking game progression
 */
export interface HistoryEntry {
  tick: number;
  populations: Record<string, number>;
  biomass: Record<string, number>;
  proteins?: Record<string, Proteins>;      // Track protein history
  nutrients?: Record<string, Nutrients>;    // Track nutrient extraction
}

/**
 * Complete game state
 */
export interface GameState {
  grid: Cell[][];
  colonies: Map<string, Colony>;
  tick: number;
  paused: boolean;
  speed: number;
  winner: string | null;
  history: HistoryEntry[];

  // New biological systems
  terrainProfiles: Map<TerrainType, TerrainProfile>;
  availableGenomes: Genome[];
  activeEvents: EnvironmentEvent[];
  deathEvents: DeathEvent[];      // Recent deaths for feedback processing
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENARIO & THEME
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Visual theme colors
 */
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

/**
 * Interface for Simulation class (dependency injection)
 */
export interface SimulationInterface {
  getState(): GameState;
  addColony(colony: Colony, startX: number, startY: number, radius?: number): void;
  addColonyFromConfig(config: ColonyConfig, startX: number, startY: number, radius?: number): void;
  createColonyFromConfig(config: ColonyConfig): Colony;
  setTerrain(x: number, y: number, terrain: TerrainType): void;
  setNutrient(x: number, y: number, value: number): void;
  setNutrients(x: number, y: number, nutrients: Nutrients): void;
}

/**
 * Scenario configuration for campaign levels
 */
export interface ScenarioConfig {
  id: string;
  name: string;
  era: number;
  description: string;
  theme: ThemeColors;
  gridSize: { width: number; height: number };
  setup: (sim: SimulationInterface) => void;
  checkWinCondition: (state: GameState) => boolean;
  checkLossCondition: (state: GameState) => boolean;
  objectives: string[];

  // New scenario options
  availableGenomes?: string[];    // IDs of genomes available in this scenario
  startingGenome?: string;        // Default genome for player
  environmentEvents?: EnvironmentEvent[];  // Scripted events
}

// ═══════════════════════════════════════════════════════════════════════════
// TERRAIN PROFILES (Configuration Data)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Standard terrain configurations
 */
export const TERRAIN_PROFILES: Record<TerrainType, TerrainProfile> = {
  normal: {
    type: 'normal',
    baseNutrients: { carbon: 50, nitrogen: 30, phosphorus: 20 },
    regenerationRate: { carbon: 0.1, nitrogen: 0.05, phosphorus: 0.02 },
    capacities: { carbon: 80, nitrogen: 50, phosphorus: 40 },
    movementCost: 1.0,
    hazardDamage: 0,
  },
  rich: {
    type: 'rich',
    baseNutrients: { carbon: 80, nitrogen: 50, phosphorus: 30 },
    regenerationRate: { carbon: 0.2, nitrogen: 0.1, phosphorus: 0.05 },
    capacities: { carbon: 100, nitrogen: 80, phosphorus: 60 },
    movementCost: 1.0,
    hazardDamage: 0,
  },
  water: {
    type: 'water',
    baseNutrients: { carbon: 20, nitrogen: 10, phosphorus: 70 },
    regenerationRate: { carbon: 0.05, nitrogen: 0.02, phosphorus: 0.15 },
    capacities: { carbon: 40, nitrogen: 30, phosphorus: 100 },
    movementCost: 2.0,
    hazardDamage: 1,  // Damage if not aquatic
  },
  toxic: {
    type: 'toxic',
    baseNutrients: { carbon: 30, nitrogen: 80, phosphorus: 40 },
    regenerationRate: { carbon: 0.05, nitrogen: 0.2, phosphorus: 0.05 },
    capacities: { carbon: 50, nitrogen: 100, phosphorus: 60 },
    movementCost: 1.5,
    hazardDamage: 2,  // Damage if not armored/chemotroph
  },
  barren: {
    type: 'barren',
    baseNutrients: { carbon: 10, nitrogen: 10, phosphorus: 10 },
    regenerationRate: { carbon: 0.01, nitrogen: 0.01, phosphorus: 0.01 },
    capacities: { carbon: 20, nitrogen: 20, phosphorus: 20 },
    movementCost: 0.5,
    hazardDamage: 0,
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// UTILITY TYPES (For future agent work)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Action types for the simulation tick
 * Future agents can extend this for new mechanics
 */
export type SimulationAction =
  | { type: 'SPREAD'; from: Cell; to: Cell; colony: string }
  | { type: 'ATTACK'; attacker: Cell; defender: Cell; damage: number }
  | { type: 'DEATH'; cell: Cell; nutrients: Nutrients }
  | { type: 'SYNTHESIZE'; colony: string; protein: keyof Proteins; amount: number }
  | { type: 'EVOLVE_TRAIT'; colony: string; trait: keyof ColonyTraits }
  | { type: 'ENVIRONMENT_EVENT'; event: EnvironmentEvent };

/**
 * Result of processing a single tick
 * Useful for debugging and replay systems
 */
export interface TickResult {
  tick: number;
  actions: SimulationAction[];
  stateChanges: {
    cellsChanged: number;
    coloniesUpdated: string[];
    eventsTriggered: string[];
  };
}

/**
 * Configuration for creating a new colony
 * Simplifies colony initialization
 */
export interface ColonyConfig {
  id: string;
  name: string;
  color: string;
  isPlayer: boolean;
  genome: Genome;
  personality?: AIPersonality;
  startingEnergy?: number;
  startingProteins?: Partial<Proteins>;
}

/**
 * Validation result for genome compatibility
 */
export interface GenomeValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
