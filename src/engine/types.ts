export interface Colony {
  id: string;
  name: string;
  color: string;
  isPlayer: boolean;
  biomass: number;
  energy: number;
  stats: ColonyStats;
  traits: ColonyTraits;
  personality?: AIPersonality;
}

export interface ColonyStats {
  aggression: number;      // Combat damage dealt
  toxin: number;           // Poison damage over time
  resistance: number;      // Defense against attacks
  metabolism: number;      // Energy efficiency
  spreadRate: number;      // Expansion speed
  regeneration: number;    // Health recovery
}

export interface ColonyTraits {
  aquatic: boolean;        // Can spread through water tiles
  photosynthesis: boolean; // Generates energy from light
  sporeCloud: boolean;     // Can spread to non-adjacent tiles
  armored: boolean;        // Reduced damage taken
  parasitic: boolean;      // Steals biomass from enemies
}

export type AIPersonality = 'passive' | 'aggressive' | 'defensive' | 'expansionist';

export interface Cell {
  x: number;
  y: number;
  owner: string | null;    // Colony ID or null
  health: number;          // 0-100
  terrain: TerrainType;
  nutrient: number;        // 0-100, resource density
}

export type TerrainType = 'normal' | 'water' | 'toxic' | 'rich' | 'barren';

export interface GameState {
  grid: Cell[][];
  colonies: Map<string, Colony>;
  tick: number;
  paused: boolean;
  speed: number;
  winner: string | null;
  history: HistoryEntry[];
}

export interface HistoryEntry {
  tick: number;
  populations: Record<string, number>;
  biomass: Record<string, number>;
}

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
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

export interface SimulationInterface {
  getState(): GameState;
  addColony(colony: Colony, startX: number, startY: number, radius?: number): void;
  setTerrain(x: number, y: number, terrain: TerrainType): void;
  setNutrient(x: number, y: number, value: number): void;
}

export const DEFAULT_STATS: ColonyStats = {
  aggression: 1,
  toxin: 0,
  resistance: 1,
  metabolism: 1,
  spreadRate: 1,
  regeneration: 1,
};

export const DEFAULT_TRAITS: ColonyTraits = {
  aquatic: false,
  photosynthesis: false,
  sporeCloud: false,
  armored: false,
  parasitic: false,
};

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
};
