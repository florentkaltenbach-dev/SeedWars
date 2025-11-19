// ═══════════════════════════════════════════════════════════════════════════
// SEED WARS - GENOME PRESETS
// ═══════════════════════════════════════════════════════════════════════════
//
// Each genome represents a distinct biological strategy/playstyle.
// Players select a genome before starting a scenario.
//
// Design Philosophy:
// - Each genome should feel meaningfully different
// - Trade-offs create strategic depth (no "best" genome)
// - Terrain affinities create map-dependent choices
// - Difficulty ratings guide new players
//
// ═══════════════════════════════════════════════════════════════════════════

import { Genome } from './types';

/**
 * Standard balanced organism - good for learning
 */
export const GENOME_PROGENITOR: Genome = {
  id: 'progenitor',
  name: 'Progenitor',
  description: 'The ancestral strain. Balanced capabilities with no specialization. Adapts to any environment but excels in none.',

  terrainAffinities: {
    normal: { carbon: 0.12, nitrogen: 0.10, phosphorus: 0.06 },
    // Slightly better than default in normal terrain
  },

  synthesisModifiers: {
    structural: 1.0,
    metabolic: 1.0,
    offensive: 1.0,
    signaling: 1.0,
  },

  baseStatModifiers: {},  // No bonuses or penalties

  startingTraits: {},

  colorPalette: {
    primary: '#4ade80',    // Green
    secondary: '#22c55e',
    glow: '#86efac',
  },

  playstyle: 'balanced',
  difficulty: 1,
};

/**
 * Heat-loving extremophile - thrives in toxic/harsh conditions
 */
export const GENOME_THERMOPHILE: Genome = {
  id: 'thermophile',
  name: 'Thermophile',
  description: 'Extremophile adapted to harsh conditions. Thrives in toxic environments where others perish. Weak in water.',

  terrainAffinities: {
    toxic: { carbon: 0.15, nitrogen: 0.25, phosphorus: 0.10 },  // Excellent in toxic
    normal: { carbon: 0.08, nitrogen: 0.06, phosphorus: 0.04 }, // Below average elsewhere
    water: { carbon: 0.02, nitrogen: 0.01, phosphorus: 0.02 },  // Very poor in water
  },

  synthesisModifiers: {
    structural: 1.3,   // +30% structural (heat resistance)
    metabolic: 1.1,    // +10% metabolic
    offensive: 0.8,    // -20% offensive
    signaling: 0.9,    // -10% signaling
  },

  baseStatModifiers: {
    resistance: 2,     // Naturally tough
    regeneration: 1,
    spreadRate: -1,    // Slower spreading
  },

  startingTraits: {
    chemotroph: true,  // Free toxic adaptation
  },

  colorPalette: {
    primary: '#f97316',    // Orange
    secondary: '#ea580c',
    glow: '#fdba74',
  },

  playstyle: 'defensive',
  difficulty: 2,
};

/**
 * Light-harvesting autotroph - energy efficient but fragile
 */
export const GENOME_PHOTOTROPH: Genome = {
  id: 'phototroph',
  name: 'Phototroph',
  description: 'Plant-like organism that harvests light for energy. Exceptional metabolism but poor combat abilities.',

  terrainAffinities: {
    rich: { carbon: 0.20, nitrogen: 0.08, phosphorus: 0.06 },   // Loves rich soil
    normal: { carbon: 0.15, nitrogen: 0.06, phosphorus: 0.04 },
    barren: { carbon: 0.05, nitrogen: 0.02, phosphorus: 0.02 }, // Struggles without organics
  },

  synthesisModifiers: {
    structural: 0.8,   // -20% structural (soft tissue)
    metabolic: 1.5,    // +50% metabolic (photosynthesis)
    offensive: 0.5,    // -50% offensive (peaceful)
    signaling: 1.2,    // +20% signaling (hormone signals)
  },

  baseStatModifiers: {
    metabolism: 3,     // Excellent energy production
    regeneration: 1,
    aggression: -1,    // Weak attacker
    toxin: -1,
  },

  startingTraits: {
    photosynthesis: true,  // Free photosynthesis
  },

  colorPalette: {
    primary: '#84cc16',    // Lime green
    secondary: '#65a30d',
    glow: '#bef264',
  },

  playstyle: 'expansionist',
  difficulty: 2,
};

/**
 * Aggressive predator - combat focused
 */
export const GENOME_PREDATOR: Genome = {
  id: 'predator',
  name: 'Predator',
  description: 'Aggressive hunter that feeds on other colonies. High combat power but struggles to sustain without enemies.',

  terrainAffinities: {
    normal: { carbon: 0.08, nitrogen: 0.12, phosphorus: 0.08 },
    toxic: { carbon: 0.06, nitrogen: 0.15, phosphorus: 0.06 },  // Feeds on death
  },

  synthesisModifiers: {
    structural: 0.9,
    metabolic: 0.7,    // -30% metabolic (inefficient)
    offensive: 1.6,    // +60% offensive
    signaling: 0.8,    // -20% signaling
  },

  baseStatModifiers: {
    aggression: 2,
    toxin: 1,
    metabolism: -1,    // Needs to hunt for energy
    regeneration: -1,
  },

  startingTraits: {
    parasitic: true,   // Free parasitic ability
  },

  colorPalette: {
    primary: '#ef4444',    // Red
    secondary: '#dc2626',
    glow: '#fca5a5',
  },

  playstyle: 'aggressive',
  difficulty: 3,
};

/**
 * Aquatic specialist - dominates water terrain
 */
export const GENOME_HALOPHILE: Genome = {
  id: 'halophile',
  name: 'Halophile',
  description: 'Salt-loving organism that thrives in aquatic environments. Excellent phosphorus extraction but weak on land.',

  terrainAffinities: {
    water: { carbon: 0.12, nitrogen: 0.10, phosphorus: 0.25 },  // Dominates water
    normal: { carbon: 0.06, nitrogen: 0.05, phosphorus: 0.08 },
    barren: { carbon: 0.03, nitrogen: 0.02, phosphorus: 0.03 }, // Poor on dry land
  },

  synthesisModifiers: {
    structural: 1.1,
    metabolic: 1.2,    // +20% metabolic
    offensive: 0.9,
    signaling: 1.3,    // +30% signaling (water currents)
  },

  baseStatModifiers: {
    spreadRate: 2,     // Fast in water
    metabolism: 1,
    resistance: -1,    // Soft membrane
  },

  startingTraits: {
    aquatic: true,     // Free aquatic adaptation
  },

  colorPalette: {
    primary: '#06b6d4',    // Cyan
    secondary: '#0891b2',
    glow: '#67e8f9',
  },

  playstyle: 'expansionist',
  difficulty: 2,
};

/**
 * Rapid colonizer - fast spreading but weak individually
 */
export const GENOME_COLONIZER: Genome = {
  id: 'colonizer',
  name: 'Colonizer',
  description: 'Optimized for rapid expansion. Individual cells are weak but the swarm overwhelms. Quantity over quality.',

  terrainAffinities: {
    normal: { carbon: 0.12, nitrogen: 0.08, phosphorus: 0.06 },
    rich: { carbon: 0.15, nitrogen: 0.10, phosphorus: 0.08 },
  },

  synthesisModifiers: {
    structural: 0.6,   // -40% structural (disposable cells)
    metabolic: 1.0,
    offensive: 0.7,    // -30% offensive
    signaling: 1.8,    // +80% signaling (coordination)
  },

  baseStatModifiers: {
    spreadRate: 3,     // Very fast spreading
    resistance: -2,    // Very fragile
    regeneration: -1,
  },

  startingTraits: {
    sporeCloud: true,  // Free long-range spreading
  },

  colorPalette: {
    primary: '#a855f7',    // Purple
    secondary: '#9333ea',
    glow: '#d8b4fe',
  },

  playstyle: 'expansionist',
  difficulty: 3,
};

/**
 * Fortress builder - slow but extremely durable
 */
export const GENOME_FORTRESS: Genome = {
  id: 'fortress',
  name: 'Fortress',
  description: 'Defensive specialist with reinforced cell walls. Nearly impervious to attack but painfully slow to expand.',

  terrainAffinities: {
    barren: { carbon: 0.10, nitrogen: 0.08, phosphorus: 0.08 },  // Adapted to harsh
    normal: { carbon: 0.08, nitrogen: 0.06, phosphorus: 0.05 },
  },

  synthesisModifiers: {
    structural: 1.8,   // +80% structural
    metabolic: 0.9,
    offensive: 1.0,
    signaling: 0.5,    // -50% signaling (slow coordination)
  },

  baseStatModifiers: {
    resistance: 3,
    regeneration: 2,
    spreadRate: -2,    // Very slow
    metabolism: -1,
  },

  startingTraits: {
    armored: true,     // Free armor
    lithotroph: true,  // Extract minerals
  },

  colorPalette: {
    primary: '#78716c',    // Stone gray
    secondary: '#57534e',
    glow: '#a8a29e',
  },

  playstyle: 'defensive',
  difficulty: 3,
};

/**
 * Symbiotic organism - benefits from proximity to own cells
 */
export const GENOME_SYMBIONT: Genome = {
  id: 'symbiont',
  name: 'Symbiont',
  description: 'Cooperative organism that gains strength from proximity. Powerful in clusters but vulnerable when isolated.',

  terrainAffinities: {
    normal: { carbon: 0.10, nitrogen: 0.08, phosphorus: 0.06 },
    rich: { carbon: 0.12, nitrogen: 0.10, phosphorus: 0.08 },
  },

  synthesisModifiers: {
    structural: 1.1,
    metabolic: 1.1,
    offensive: 1.0,
    signaling: 1.4,    // +40% signaling (communication)
  },

  baseStatModifiers: {
    regeneration: 1,   // Heals neighbors
  },

  startingTraits: {
    quorumSensing: true,  // Free coordination bonus
  },

  colorPalette: {
    primary: '#f472b6',    // Pink
    secondary: '#ec4899',
    glow: '#f9a8d4',
  },

  playstyle: 'specialist',
  difficulty: 2,
};

// ═══════════════════════════════════════════════════════════════════════════
// GENOME REGISTRY
// ═══════════════════════════════════════════════════════════════════════════

/**
 * All available genomes indexed by ID
 */
export const GENOME_REGISTRY: Record<string, Genome> = {
  progenitor: GENOME_PROGENITOR,
  thermophile: GENOME_THERMOPHILE,
  phototroph: GENOME_PHOTOTROPH,
  predator: GENOME_PREDATOR,
  halophile: GENOME_HALOPHILE,
  colonizer: GENOME_COLONIZER,
  fortress: GENOME_FORTRESS,
  symbiont: GENOME_SYMBIONT,
};

/**
 * Default genome for new players
 */
export const DEFAULT_GENOME = GENOME_PROGENITOR;

/**
 * Get all genomes as an array (for UI selection)
 */
export function getAllGenomes(): Genome[] {
  return Object.values(GENOME_REGISTRY);
}

/**
 * Get genomes filtered by difficulty
 */
export function getGenomesByDifficulty(difficulty: 1 | 2 | 3): Genome[] {
  return getAllGenomes().filter(g => g.difficulty === difficulty);
}

/**
 * Get genomes filtered by playstyle
 */
export function getGenomesByPlaystyle(playstyle: Genome['playstyle']): Genome[] {
  return getAllGenomes().filter(g => g.playstyle === playstyle);
}

/**
 * Validate that a genome ID exists
 */
export function isValidGenomeId(id: string): boolean {
  return id in GENOME_REGISTRY;
}

/**
 * Get genome by ID with fallback to default
 */
export function getGenomeById(id: string): Genome {
  return GENOME_REGISTRY[id] || DEFAULT_GENOME;
}
