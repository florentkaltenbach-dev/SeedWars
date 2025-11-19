import {
  Cell,
  Colony,
  ColonyStats,
  ColonyTraits,
  GameState,
  HistoryEntry,
  TerrainType,
  SimulationInterface,
  Nutrients,
  Proteins,
  UptakeRates,
  ColonyConfig,
  DEFAULT_STATS,
  DEFAULT_TRAITS,
  DEFAULT_PROTEINS,
  DEFAULT_UPTAKE_RATES,
  TERRAIN_PROFILES,
  SYNTHESIS_RECIPES,
  EXPRESSION_MAPS,
  TRAIT_REQUIREMENTS,
} from './types';
import { DEFAULT_GENOME } from './genomes';

export class Simulation implements SimulationInterface {
  private state: GameState;
  private width: number;
  private height: number;

  constructor(width: number = 50, height: number = 50) {
    this.width = width;
    this.height = height;
    this.state = this.createInitialState(width, height);
  }

  private createInitialState(width: number, height: number): GameState {
    return {
      grid: this.createGrid(width, height),
      colonies: new Map(),
      tick: 0,
      paused: true,
      speed: 1,
      winner: null,
      history: [],
      terrainProfiles: new Map(Object.entries(TERRAIN_PROFILES) as [TerrainType, typeof TERRAIN_PROFILES[TerrainType]][]),
      availableGenomes: [],
      activeEvents: [],
      deathEvents: [],
    };
  }

  private createGrid(width: number, height: number): Cell[][] {
    const grid: Cell[][] = [];
    for (let y = 0; y < height; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < width; x++) {
        const terrain: TerrainType = 'normal';
        const profile = TERRAIN_PROFILES[terrain];

        // Initialize nutrients from terrain profile with some randomness
        const nutrients: Nutrients = {
          carbon: profile.baseNutrients.carbon + (Math.random() * 20 - 10),
          nitrogen: profile.baseNutrients.nitrogen + (Math.random() * 10 - 5),
          phosphorus: profile.baseNutrients.phosphorus + (Math.random() * 10 - 5),
        };

        row.push({
          x,
          y,
          owner: null,
          health: 0,
          terrain,
          nutrients,
          // Legacy compatibility
          nutrient: nutrients.carbon + nutrients.nitrogen + nutrients.phosphorus,
        });
      }
      grid.push(row);
    }
    return grid;
  }

  getState(): GameState {
    return this.state;
  }

  // Create a colony from config with genome support
  createColonyFromConfig(config: ColonyConfig): Colony {
    const genome = config.genome || DEFAULT_GENOME;

    // Apply genome modifiers to base stats
    const stats: ColonyStats = { ...DEFAULT_STATS };
    for (const [stat, modifier] of Object.entries(genome.baseStatModifiers)) {
      if (stat in stats) {
        stats[stat as keyof ColonyStats] = Math.max(0,
          DEFAULT_STATS[stat as keyof ColonyStats] + (modifier as number)
        );
      }
    }

    // Apply starting traits from genome
    const traits: ColonyTraits = { ...DEFAULT_TRAITS };
    for (const [trait, value] of Object.entries(genome.startingTraits)) {
      if (trait in traits && value) {
        traits[trait as keyof ColonyTraits] = true;
      }
    }

    // Calculate uptake rates from genome
    const uptakeRates: UptakeRates = { ...DEFAULT_UPTAKE_RATES };

    // Apply starting proteins
    const proteins: Proteins = {
      ...DEFAULT_PROTEINS,
      ...config.startingProteins,
    };

    return {
      id: config.id,
      name: config.name,
      color: config.color,
      isPlayer: config.isPlayer,
      biomass: 0,
      energy: config.startingEnergy ?? 50,
      proteins,
      nutrientStockpile: { carbon: 0, nitrogen: 0, phosphorus: 0 },
      stats,
      traits,
      uptakeRates,
      genome,
      personality: config.personality,
      synthesisPriority: 'metabolic', // Default priority
    };
  }

  addColony(colony: Colony, startX: number, startY: number, radius: number = 2): void {
    this.state.colonies.set(colony.id, colony);

    // Seed initial cells
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = startX + dx;
        const y = startY + dy;
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
          if (dx * dx + dy * dy <= radius * radius) {
            const cell = this.state.grid[y][x];
            if (!cell.owner) {
              cell.owner = colony.id;
              cell.health = 100;
            }
          }
        }
      }
    }
  }

  // Convenience method for adding colony from config
  addColonyFromConfig(config: ColonyConfig, startX: number, startY: number, radius: number = 2): void {
    const colony = this.createColonyFromConfig(config);
    this.addColony(colony, startX, startY, radius);
  }

  setTerrain(x: number, y: number, terrain: TerrainType): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      const cell = this.state.grid[y][x];
      cell.terrain = terrain;

      // Update nutrients based on new terrain
      const profile = TERRAIN_PROFILES[terrain];
      cell.nutrients = {
        carbon: profile.baseNutrients.carbon + (Math.random() * 10 - 5),
        nitrogen: profile.baseNutrients.nitrogen + (Math.random() * 5 - 2.5),
        phosphorus: profile.baseNutrients.phosphorus + (Math.random() * 5 - 2.5),
      };
      cell.nutrient = cell.nutrients.carbon + cell.nutrients.nitrogen + cell.nutrients.phosphorus;
    }
  }

  setNutrient(x: number, y: number, value: number): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      // Legacy method - distribute evenly across nutrient types
      const cell = this.state.grid[y][x];
      cell.nutrient = Math.max(0, Math.min(100, value));
      cell.nutrients = {
        carbon: value * 0.5,
        nitrogen: value * 0.3,
        phosphorus: value * 0.2,
      };
    }
  }

  setNutrients(x: number, y: number, nutrients: Nutrients): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      const cell = this.state.grid[y][x];
      cell.nutrients = { ...nutrients };
      cell.nutrient = nutrients.carbon + nutrients.nitrogen + nutrients.phosphorus;
    }
  }

  tick(): void {
    if (this.state.paused || this.state.winner) return;

    this.state.tick++;

    // Clear death events from previous tick
    this.state.deathEvents = [];

    // Phase 1: Nutrient uptake from environment
    this.processNutrientUptake();

    // Phase 2: Protein synthesis from nutrients
    this.processSynthesis();

    // Phase 3: Derive stats from proteins
    this.deriveAllStats();

    // Phase 4: Process cell actions (regeneration, combat, spreading)
    this.processCellActions();

    // Phase 5: Regenerate nutrients in environment
    this.processNutrientRegeneration();

    // Phase 6: Update colony biomass
    this.updateBiomass();

    // Phase 7: AI decisions
    this.processAI();

    // Record history every 10 ticks
    if (this.state.tick % 10 === 0) {
      this.recordHistory();
    }
  }

  private processNutrientUptake(): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.state.grid[y][x];
        if (!cell.owner) continue;

        const colony = this.state.colonies.get(cell.owner)!;
        const genome = colony.genome;
        const terrain = cell.terrain;

        // Get uptake rates (genome terrain affinity or default)
        let rates = { ...colony.uptakeRates };
        const terrainAffinity = genome.terrainAffinities[terrain];
        if (terrainAffinity) {
          rates = {
            carbon: terrainAffinity.carbon ?? rates.carbon,
            nitrogen: terrainAffinity.nitrogen ?? rates.nitrogen,
            phosphorus: terrainAffinity.phosphorus ?? rates.phosphorus,
          };
        }

        // Apply trait bonuses
        if (colony.traits.photosynthesis && terrain !== 'water') {
          rates.carbon *= 1.5; // Photosynthesis bonus to carbon
        }
        if (colony.traits.chemotroph && terrain === 'toxic') {
          rates.nitrogen *= 2.0; // Chemotroph bonus in toxic
        }
        if (colony.traits.lithotroph && terrain === 'barren') {
          rates.phosphorus *= 2.5; // Lithotroph bonus in barren
        }

        // Extract nutrients based on cell health
        const healthFactor = cell.health / 100;

        for (const nutrient of ['carbon', 'nitrogen', 'phosphorus'] as const) {
          const available = cell.nutrients[nutrient];
          const extracted = available * rates[nutrient] * healthFactor;

          cell.nutrients[nutrient] -= extracted;
          colony.nutrientStockpile[nutrient] += extracted;
        }

        // Update legacy nutrient field
        cell.nutrient = cell.nutrients.carbon + cell.nutrients.nitrogen + cell.nutrients.phosphorus;
      }
    }
  }

  private processSynthesis(): void {
    for (const colony of this.state.colonies.values()) {
      const genome = colony.genome;

      // Try to synthesize each protein type
      for (const recipe of SYNTHESIS_RECIPES) {
        // Check if we have enough nutrients and energy
        let canSynthesize = colony.energy >= recipe.energyCost;

        for (const [nutrient, amount] of Object.entries(recipe.inputs)) {
          if (colony.nutrientStockpile[nutrient as keyof Nutrients] < (amount as number)) {
            canSynthesize = false;
            break;
          }
        }

        if (canSynthesize) {
          // Consume nutrients
          for (const [nutrient, amount] of Object.entries(recipe.inputs)) {
            colony.nutrientStockpile[nutrient as keyof Nutrients] -= amount as number;
          }
          colony.energy -= recipe.energyCost;

          // Produce protein with genome modifier
          const modifier = genome.synthesisModifiers[recipe.output] ?? 1.0;
          const produced = recipe.efficiency * modifier;
          colony.proteins[recipe.output] += produced;
        }
      }

      // Generate energy from metabolic proteins
      const energyFromMetabolism = colony.proteins.metabolic * 0.1;
      colony.energy += energyFromMetabolism;
    }
  }

  private deriveAllStats(): void {
    for (const colony of this.state.colonies.values()) {
      this.deriveStats(colony);
    }
  }

  private deriveStats(colony: Colony): void {
    const genome = colony.genome;

    for (const map of EXPRESSION_MAPS) {
      let statValue = colony.proteins[map.primaryProtein] * map.conversionRate;

      if (map.secondaryProtein) {
        statValue += colony.proteins[map.secondaryProtein] * map.conversionRate * 0.5;
      }

      // Apply genome base modifier
      const genomeBonus = genome.baseStatModifiers[map.stat] ?? 0;
      statValue += genomeBonus;

      // Clamp to max level
      colony.stats[map.stat] = Math.max(0, Math.min(map.maxLevel, statValue));
    }
  }

  private processCellActions(): void {
    const changes: Array<{ x: number; y: number; newOwner: string | null; newHealth: number }> = [];

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.state.grid[y][x];

        if (cell.owner) {
          const colony = this.state.colonies.get(cell.owner)!;

          // Regeneration
          if (cell.health < 100) {
            cell.health = Math.min(100, cell.health + colony.stats.regeneration * 0.5);
          }

          // Terrain effects
          const profile = TERRAIN_PROFILES[cell.terrain];
          if (profile.hazardDamage > 0) {
            let takeDamage = true;

            // Check for adaptations
            if (cell.terrain === 'toxic' && (colony.traits.armored || colony.traits.chemotroph)) {
              takeDamage = false;
            }
            if (cell.terrain === 'water' && colony.traits.aquatic) {
              takeDamage = false;
            }

            if (takeDamage) {
              cell.health -= profile.hazardDamage;
            }
          }

          // Death check
          if (cell.health <= 0) {
            // Release nutrients back to environment
            const released: Nutrients = {
              carbon: 5 + colony.nutrientStockpile.carbon * 0.01,
              nitrogen: 3 + colony.nutrientStockpile.nitrogen * 0.01,
              phosphorus: 2 + colony.nutrientStockpile.phosphorus * 0.01,
            };

            cell.nutrients.carbon += released.carbon;
            cell.nutrients.nitrogen += released.nitrogen;
            cell.nutrients.phosphorus += released.phosphorus;

            this.state.deathEvents.push({
              x, y,
              formerOwner: cell.owner,
              nutrientsReleased: released,
              tick: this.state.tick,
            });

            changes.push({ x, y, newOwner: null, newHealth: 0 });
            continue;
          }

          // Combat with neighbors
          const neighbors = this.getNeighbors(x, y);
          for (const neighbor of neighbors) {
            if (neighbor.owner && neighbor.owner !== cell.owner) {
              const enemyColony = this.state.colonies.get(neighbor.owner)!;

              // Attack damage
              let damage = colony.stats.aggression * 2;
              damage -= enemyColony.stats.resistance * 0.5;
              if (enemyColony.traits.armored) damage *= 0.5;
              damage = Math.max(0.5, damage);

              neighbor.health -= damage;

              // Toxin damage
              if (colony.stats.toxin > 0) {
                neighbor.health -= colony.stats.toxin * 0.5;
              }

              // Parasitic steal (now steals proteins too)
              if (colony.traits.parasitic) {
                const steal = Math.min(1, enemyColony.biomass);
                enemyColony.biomass -= steal;
                colony.biomass += steal * 0.5;

                // Also steal some proteins
                for (const protein of ['structural', 'metabolic', 'offensive', 'signaling'] as const) {
                  const proteinSteal = Math.min(0.5, enemyColony.proteins[protein] * 0.05);
                  enemyColony.proteins[protein] -= proteinSteal;
                  colony.proteins[protein] += proteinSteal * 0.7;
                }
              }
            }
          }

          // Quorum sensing bonus
          if (colony.traits.quorumSensing) {
            const ownNeighbors = neighbors.filter(n => n.owner === colony.id).length;
            if (ownNeighbors >= 3) {
              cell.health = Math.min(100, cell.health + 0.5); // Bonus regen
              colony.energy += 0.1 * ownNeighbors; // Bonus energy
            }
          }

          // Spreading
          if (Math.random() < colony.stats.spreadRate * 0.02) {
            const emptyNeighbors = neighbors.filter(n => !n.owner);
            if (emptyNeighbors.length > 0) {
              const target = emptyNeighbors[Math.floor(Math.random() * emptyNeighbors.length)];

              // Check terrain compatibility
              if (target.terrain === 'water' && !colony.traits.aquatic) {
                continue;
              }

              // Spreading costs signaling proteins
              if (colony.proteins.signaling >= 0.5) {
                colony.proteins.signaling -= 0.5;
                changes.push({
                  x: target.x,
                  y: target.y,
                  newOwner: colony.id,
                  newHealth: 50
                });
              }
            }
          }

          // Spore cloud spreading (non-adjacent)
          if (colony.traits.sporeCloud && Math.random() < 0.005) {
            const rx = x + Math.floor(Math.random() * 10) - 5;
            const ry = y + Math.floor(Math.random() * 10) - 5;
            if (rx >= 0 && rx < this.width && ry >= 0 && ry < this.height) {
              const target = this.state.grid[ry][rx];
              if (!target.owner && (target.terrain !== 'water' || colony.traits.aquatic)) {
                if (colony.proteins.signaling >= 2) {
                  colony.proteins.signaling -= 2;
                  changes.push({ x: rx, y: ry, newOwner: colony.id, newHealth: 30 });
                }
              }
            }
          }
        }
      }
    }

    // Apply changes
    for (const change of changes) {
      const cell = this.state.grid[change.y][change.x];
      cell.owner = change.newOwner;
      cell.health = change.newHealth;
    }
  }

  private processNutrientRegeneration(): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.state.grid[y][x];
        const profile = TERRAIN_PROFILES[cell.terrain];

        // Regenerate nutrients up to capacity
        cell.nutrients.carbon = Math.min(
          profile.capacities.carbon,
          cell.nutrients.carbon + profile.regenerationRate.carbon
        );
        cell.nutrients.nitrogen = Math.min(
          profile.capacities.nitrogen,
          cell.nutrients.nitrogen + profile.regenerationRate.nitrogen
        );
        cell.nutrients.phosphorus = Math.min(
          profile.capacities.phosphorus,
          cell.nutrients.phosphorus + profile.regenerationRate.phosphorus
        );

        // Update legacy field
        cell.nutrient = cell.nutrients.carbon + cell.nutrients.nitrogen + cell.nutrients.phosphorus;
      }
    }
  }

  private updateBiomass(): void {
    for (const colony of this.state.colonies.values()) {
      colony.biomass = 0;
    }
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.state.grid[y][x];
        if (cell.owner) {
          const colony = this.state.colonies.get(cell.owner)!;
          colony.biomass += cell.health / 100;
        }
      }
    }
  }

  private processAI(): void {
    for (const colony of this.state.colonies.values()) {
      if (colony.isPlayer || !colony.personality) continue;

      // AI synthesis priority based on personality
      this.updateAISynthesisPriority(colony);

      // AI trait evolution
      this.processAITraitEvolution(colony);
    }
  }

  private updateAISynthesisPriority(colony: Colony): void {
    const personality = colony.personality || 'passive';

    // Set synthesis priority based on personality and current state
    const priorities: Record<string, keyof Proteins> = {
      aggressive: 'offensive',
      defensive: 'structural',
      expansionist: 'signaling',
      passive: 'metabolic',
    };

    colony.synthesisPriority = priorities[personality];

    // Adaptive: if low on a critical resource, prioritize it
    if (colony.proteins.structural < 5 && colony.stats.resistance < 2) {
      colony.synthesisPriority = 'structural';
    } else if (colony.proteins.signaling < 3 && colony.stats.spreadRate < 2) {
      colony.synthesisPriority = 'signaling';
    }
  }

  private processAITraitEvolution(colony: Colony): void {
    // AI tries to evolve traits based on personality
    const traitPreferences: Record<string, (keyof ColonyTraits)[]> = {
      aggressive: ['parasitic', 'armored'],
      defensive: ['armored', 'chemotroph', 'lithotroph'],
      expansionist: ['sporeCloud', 'aquatic', 'quorumSensing'],
      passive: ['photosynthesis', 'quorumSensing'],
    };

    const preferences = traitPreferences[colony.personality || 'passive'];

    for (const trait of preferences) {
      if (!colony.traits[trait]) {
        if (this.evolveTrait(colony.id, trait)) {
          break; // Only evolve one trait per tick
        }
      }
    }
  }

  // Updated to use protein costs
  evolveTrait(colonyId: string, trait: keyof ColonyTraits): boolean {
    const colony = this.state.colonies.get(colonyId);
    if (!colony) return false;

    if (colony.traits[trait]) return false;

    const requirement = TRAIT_REQUIREMENTS.find(r => r.trait === trait);
    if (!requirement) return false;

    // Check protein costs
    for (const [protein, cost] of Object.entries(requirement.proteinCosts)) {
      if (colony.proteins[protein as keyof Proteins] < (cost as number)) {
        return false;
      }
    }

    // Deduct proteins
    for (const [protein, cost] of Object.entries(requirement.proteinCosts)) {
      colony.proteins[protein as keyof Proteins] -= cost as number;
    }

    colony.traits[trait] = true;
    return true;
  }

  // Legacy method for backward compatibility
  upgradeColonyStat(colonyId: string, stat: keyof ColonyStats): boolean {
    const colony = this.state.colonies.get(colonyId);
    if (!colony) return false;

    // In new system, stats are derived from proteins
    // This method now boosts the relevant protein instead
    const statToProtein: Record<keyof ColonyStats, keyof Proteins> = {
      aggression: 'offensive',
      toxin: 'offensive',
      resistance: 'structural',
      metabolism: 'metabolic',
      spreadRate: 'signaling',
      regeneration: 'structural',
    };

    const protein = statToProtein[stat];
    const cost = 10; // Base energy cost

    if (colony.energy < cost) return false;

    colony.energy -= cost;
    colony.proteins[protein] += 5; // Add proteins

    // Re-derive stats
    this.deriveStats(colony);

    return true;
  }

  private getNeighbors(x: number, y: number): Cell[] {
    const neighbors: Cell[] = [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];

    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
        neighbors.push(this.state.grid[ny][nx]);
      }
    }

    return neighbors;
  }

  private recordHistory(): void {
    const entry: HistoryEntry = {
      tick: this.state.tick,
      populations: {},
      biomass: {},
      proteins: {},
      nutrients: {},
    };

    for (const colony of this.state.colonies.values()) {
      let population = 0;
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          if (this.state.grid[y][x].owner === colony.id) {
            population++;
          }
        }
      }
      entry.populations[colony.id] = population;
      entry.biomass[colony.id] = colony.biomass;
      entry.proteins![colony.id] = { ...colony.proteins };
      entry.nutrients![colony.id] = { ...colony.nutrientStockpile };
    }

    this.state.history.push(entry);
  }

  setPaused(paused: boolean): void {
    this.state.paused = paused;
  }

  setSpeed(speed: number): void {
    this.state.speed = Math.max(0.5, Math.min(5, speed));
  }

  setWinner(colonyId: string | null): void {
    this.state.winner = colonyId;
  }

  getPlayerColony(): Colony | undefined {
    for (const colony of this.state.colonies.values()) {
      if (colony.isPlayer) return colony;
    }
    return undefined;
  }

  getPopulation(colonyId: string): number {
    let count = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.state.grid[y][x].owner === colonyId) {
          count++;
        }
      }
    }
    return count;
  }

  reset(width?: number, height?: number): void {
    this.width = width || this.width;
    this.height = height || this.height;
    this.state = this.createInitialState(this.width, this.height);
  }
}
