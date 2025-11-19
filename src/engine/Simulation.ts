import {
  Cell,
  Colony,
  ColonyStats,
  ColonyTraits,
  GameState,
  HistoryEntry,
  TerrainType,
  SimulationInterface,
  DEFAULT_STATS,
  DEFAULT_TRAITS,
  UPGRADE_COSTS,
  TRAIT_COSTS,
} from './types';

export class Simulation implements SimulationInterface {
  private state: GameState;
  private width: number;
  private height: number;

  constructor(width: number = 50, height: number = 50) {
    this.width = width;
    this.height = height;
    this.state = {
      grid: this.createGrid(width, height),
      colonies: new Map(),
      tick: 0,
      paused: true,
      speed: 1,
      winner: null,
      history: [],
    };
  }

  private createGrid(width: number, height: number): Cell[][] {
    const grid: Cell[][] = [];
    for (let y = 0; y < height; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < width; x++) {
        row.push({
          x,
          y,
          owner: null,
          health: 0,
          terrain: 'normal',
          nutrient: 50 + Math.random() * 30,
        });
      }
      grid.push(row);
    }
    return grid;
  }

  getState(): GameState {
    return this.state;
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

  setTerrain(x: number, y: number, terrain: TerrainType): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.state.grid[y][x].terrain = terrain;
    }
  }

  setNutrient(x: number, y: number, value: number): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.state.grid[y][x].nutrient = Math.max(0, Math.min(100, value));
    }
  }

  tick(): void {
    if (this.state.paused || this.state.winner) return;

    this.state.tick++;

    // Process each cell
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

          // Energy generation
          let energyGain = cell.nutrient * 0.01 * colony.stats.metabolism;
          if (colony.traits.photosynthesis) {
            energyGain *= 1.5;
          }
          if (cell.terrain === 'rich') {
            energyGain *= 2;
          } else if (cell.terrain === 'barren') {
            energyGain *= 0.3;
          }
          colony.energy += energyGain;

          // Terrain effects
          if (cell.terrain === 'toxic' && !colony.traits.armored) {
            cell.health -= 2;
          }
          if (cell.terrain === 'water' && !colony.traits.aquatic) {
            cell.health -= 1;
          }

          // Death check
          if (cell.health <= 0) {
            changes.push({ x, y, newOwner: null, newHealth: 0 });
          }

          // Combat with neighbors
          const neighbors = this.getNeighbors(x, y);
          for (const neighbor of neighbors) {
            if (neighbor.owner && neighbor.owner !== cell.owner) {
              const enemyColony = this.state.colonies.get(neighbor.owner)!;

              // Attack
              let damage = colony.stats.aggression * 2;
              damage -= enemyColony.stats.resistance * 0.5;
              if (enemyColony.traits.armored) damage *= 0.5;
              damage = Math.max(0.5, damage);

              neighbor.health -= damage;

              // Toxin damage
              if (colony.stats.toxin > 0) {
                neighbor.health -= colony.stats.toxin * 0.5;
              }

              // Parasitic steal
              if (colony.traits.parasitic && enemyColony.biomass > 0) {
                const steal = Math.min(1, enemyColony.biomass);
                enemyColony.biomass -= steal;
                colony.biomass += steal * 0.5;
              }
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

              changes.push({
                x: target.x,
                y: target.y,
                newOwner: colony.id,
                newHealth: 50
              });
            }
          }

          // Spore cloud spreading (non-adjacent)
          if (colony.traits.sporeCloud && Math.random() < 0.005) {
            const rx = x + Math.floor(Math.random() * 10) - 5;
            const ry = y + Math.floor(Math.random() * 10) - 5;
            if (rx >= 0 && rx < this.width && ry >= 0 && ry < this.height) {
              const target = this.state.grid[ry][rx];
              if (!target.owner && (target.terrain !== 'water' || colony.traits.aquatic)) {
                changes.push({ x: rx, y: ry, newOwner: colony.id, newHealth: 30 });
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

    // Update colony biomass counts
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

    // AI logic
    this.processAI();

    // Record history every 10 ticks
    if (this.state.tick % 10 === 0) {
      this.recordHistory();
    }
  }

  private processAI(): void {
    for (const colony of this.state.colonies.values()) {
      if (colony.isPlayer || !colony.personality) continue;

      const threshold = this.getAIUpgradeThreshold(colony.personality);

      if (colony.energy >= threshold) {
        const upgrade = this.chooseAIUpgrade(colony);
        if (upgrade) {
          this.upgradeColonyStat(colony.id, upgrade);
        }
      }
    }
  }

  private getAIUpgradeThreshold(personality: string): number {
    switch (personality) {
      case 'aggressive': return 30;
      case 'defensive': return 40;
      case 'expansionist': return 25;
      default: return 50;
    }
  }

  private chooseAIUpgrade(colony: Colony): keyof ColonyStats | null {
    const affordable: Array<keyof ColonyStats> = [];

    for (const stat of Object.keys(colony.stats) as Array<keyof ColonyStats>) {
      const level = colony.stats[stat];
      if (level < 5) {
        const cost = UPGRADE_COSTS[stat][level];
        if (colony.energy >= cost) {
          affordable.push(stat);
        }
      }
    }

    if (affordable.length === 0) return null;

    // Personality-based preference
    const preferred: Record<string, Array<keyof ColonyStats>> = {
      aggressive: ['aggression', 'toxin', 'spreadRate'],
      defensive: ['resistance', 'regeneration', 'metabolism'],
      expansionist: ['spreadRate', 'metabolism', 'regeneration'],
      passive: ['metabolism', 'regeneration', 'resistance'],
    };

    const prefs = preferred[colony.personality || 'passive'];
    for (const pref of prefs) {
      if (affordable.includes(pref)) return pref;
    }

    return affordable[Math.floor(Math.random() * affordable.length)];
  }

  upgradeColonyStat(colonyId: string, stat: keyof ColonyStats): boolean {
    const colony = this.state.colonies.get(colonyId);
    if (!colony) return false;

    const currentLevel = colony.stats[stat];
    if (currentLevel >= 5) return false;

    const cost = UPGRADE_COSTS[stat][currentLevel];
    if (colony.energy < cost) return false;

    colony.energy -= cost;
    colony.stats[stat] = currentLevel + 1;
    return true;
  }

  evolveTrait(colonyId: string, trait: keyof ColonyTraits): boolean {
    const colony = this.state.colonies.get(colonyId);
    if (!colony) return false;

    if (colony.traits[trait]) return false;

    const cost = TRAIT_COSTS[trait];
    if (colony.energy < cost) return false;

    colony.energy -= cost;
    colony.traits[trait] = true;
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
    this.state = {
      grid: this.createGrid(this.width, this.height),
      colonies: new Map(),
      tick: 0,
      paused: true,
      speed: 1,
      winner: null,
      history: [],
    };
  }
}
