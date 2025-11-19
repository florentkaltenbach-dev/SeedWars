import { ScenarioConfig, ColonyConfig, Nutrients, SimulationInterface } from './types';
import {
  GENOME_PROGENITOR,
  GENOME_THERMOPHILE,
  GENOME_PHOTOTROPH,
  GENOME_PREDATOR,
  GENOME_HALOPHILE,
  GENOME_COLONIZER,
  GENOME_FORTRESS,
  GENOME_SYMBIONT,
} from './genomes';

export const SCENARIOS: ScenarioConfig[] = [
  // ERA 1: SURVIVAL
  {
    id: 'era1_genesis',
    name: 'Genesis',
    era: 1,
    description: 'Your colony awakens in an empty petri dish. Survive and grow to 500 biomass.',
    theme: {
      primary: '#00ff88',
      secondary: '#004422',
      accent: '#88ffcc',
      background: '#0a1a0f',
    },
    gridSize: { width: 40, height: 40 },
    objectives: ['Reach 500 biomass', 'Survive 1000 ticks'],
    availableGenomes: ['progenitor', 'phototroph', 'symbiont'],
    startingGenome: 'progenitor',
    setup: (sim: SimulationInterface) => {
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#00ff88',
        isPlayer: true,
        genome: GENOME_PROGENITOR,
        startingEnergy: 50,
        startingProteins: { structural: 15, metabolic: 15, signaling: 10 },
      };
      sim.addColonyFromConfig(playerConfig, 20, 20, 3);

      // Add rich terrain patches with high nutrients
      for (let i = 0; i < 5; i++) {
        const x = Math.floor(Math.random() * 40);
        const y = Math.floor(Math.random() * 40);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            sim.setTerrain(x + dx, y + dy, 'rich');
            // Rich zones have abundant carbon and nitrogen
            const nutrients: Nutrients = {
              carbon: 80 + Math.random() * 20,
              nitrogen: 60 + Math.random() * 20,
              phosphorus: 40 + Math.random() * 15,
            };
            sim.setNutrients(x + dx, y + dy, nutrients);
          }
        }
      }
    },
    checkWinCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass >= 500 : false;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass <= 0 && state.tick > 100 : false;
    },
  },
  {
    id: 'era1_hostile',
    name: 'Hostile Environment',
    era: 1,
    description: 'The dish is filled with toxic zones. Adapt or perish.',
    theme: {
      primary: '#00ff88',
      secondary: '#004422',
      accent: '#88ffcc',
      background: '#0a1a0f',
    },
    gridSize: { width: 50, height: 50 },
    objectives: ['Reach 300 biomass', 'Navigate toxic zones'],
    availableGenomes: ['progenitor', 'thermophile', 'fortress'],
    startingGenome: 'progenitor',
    setup: (sim: SimulationInterface) => {
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#00ff88',
        isPlayer: true,
        genome: GENOME_PROGENITOR,
        startingEnergy: 75,
        startingProteins: { structural: 20, metabolic: 10, signaling: 8 },
      };
      sim.addColonyFromConfig(playerConfig, 25, 25, 2);

      // Toxic zones - high nitrogen but dangerous
      for (let i = 0; i < 8; i++) {
        const x = Math.floor(Math.random() * 50);
        const y = Math.floor(Math.random() * 50);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9) {
              sim.setTerrain(x + dx, y + dy, 'toxic');
              // Toxic zones are rich in nitrogen (from decay)
              const nutrients: Nutrients = {
                carbon: 30 + Math.random() * 10,
                nitrogen: 80 + Math.random() * 20,
                phosphorus: 40 + Math.random() * 10,
              };
              sim.setNutrients(x + dx, y + dy, nutrients);
            }
          }
        }
      }

      // Rich oases - safe havens
      for (let i = 0; i < 4; i++) {
        const x = Math.floor(Math.random() * 50);
        const y = Math.floor(Math.random() * 50);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            sim.setTerrain(x + dx, y + dy, 'rich');
            const nutrients: Nutrients = {
              carbon: 90,
              nitrogen: 60,
              phosphorus: 45,
            };
            sim.setNutrients(x + dx, y + dy, nutrients);
          }
        }
      }
    },
    checkWinCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass >= 300 : false;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass <= 0 && state.tick > 100 : false;
    },
  },

  // ERA 2: COMPETITION
  {
    id: 'era2_neighbor',
    name: 'The Neighbor',
    era: 2,
    description: 'A passive colony shares your dish. Outgrow them peacefully... or not.',
    theme: {
      primary: '#00ccff',
      secondary: '#002244',
      accent: '#88ddff',
      background: '#0a0f1a',
    },
    gridSize: { width: 60, height: 60 },
    objectives: ['Control 60% of the dish', 'Outcompete the rival'],
    availableGenomes: ['progenitor', 'phototroph', 'colonizer', 'symbiont'],
    startingGenome: 'progenitor',
    setup: (sim: SimulationInterface) => {
      // Player colony
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#00ccff',
        isPlayer: true,
        genome: GENOME_PROGENITOR,
        startingEnergy: 100,
        startingProteins: { structural: 10, metabolic: 15, signaling: 15 },
      };
      sim.addColonyFromConfig(playerConfig, 15, 30, 3);

      // Rival colony - Phototroph genome (passive, energy-efficient)
      const rivalConfig: ColonyConfig = {
        id: 'rival',
        name: 'Colony Beta',
        color: '#ffaa00',
        isPlayer: false,
        genome: GENOME_PHOTOTROPH,
        personality: 'passive',
        startingEnergy: 100,
        startingProteins: { metabolic: 25, signaling: 10 },
      };
      sim.addColonyFromConfig(rivalConfig, 45, 30, 3);

      // Water barrier in the middle - high phosphorus
      for (let y = 10; y < 50; y++) {
        for (let x = 28; x < 32; x++) {
          sim.setTerrain(x, y, 'water');
          const nutrients: Nutrients = {
            carbon: 20,
            nitrogen: 15,
            phosphorus: 70 + Math.random() * 20,
          };
          sim.setNutrients(x, y, nutrients);
        }
      }
    },
    checkWinCondition: (state) => {
      let playerCells = 0;
      let totalCells = 0;
      for (const row of state.grid) {
        for (const cell of row) {
          if (cell.owner) {
            totalCells++;
            if (cell.owner === 'player') playerCells++;
          }
        }
      }
      return totalCells > 0 && (playerCells / totalCells) >= 0.6;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      const rival = state.colonies.get('rival');
      if (!player || !rival) return false;
      return player.biomass <= 0 || (rival.biomass > player.biomass * 3 && state.tick > 500);
    },
  },
  {
    id: 'era2_expansion',
    name: 'Territorial Expansion',
    era: 2,
    description: 'Race to claim the nutrient-rich zones before your competitor.',
    theme: {
      primary: '#00ccff',
      secondary: '#002244',
      accent: '#88ddff',
      background: '#0a0f1a',
    },
    gridSize: { width: 70, height: 70 },
    objectives: ['Control all 4 rich zones', 'Dominate the dish'],
    availableGenomes: ['progenitor', 'colonizer', 'halophile', 'symbiont'],
    startingGenome: 'colonizer',
    setup: (sim: SimulationInterface) => {
      // Player colony with Colonizer genome (fast spreading)
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#00ccff',
        isPlayer: true,
        genome: GENOME_COLONIZER,
        startingEnergy: 150,
        startingProteins: { signaling: 30, metabolic: 10 },
      };
      sim.addColonyFromConfig(playerConfig, 35, 35, 2);

      // Rival colony - also uses Colonizer genome
      const rivalConfig: ColonyConfig = {
        id: 'rival',
        name: 'Colony Gamma',
        color: '#ff6600',
        isPlayer: false,
        genome: GENOME_COLONIZER,
        personality: 'expansionist',
        startingEnergy: 150,
        startingProteins: { signaling: 30, metabolic: 10 },
      };
      sim.addColonyFromConfig(rivalConfig, 10, 10, 2);

      // Four corner rich zones - nutrient hotspots
      const corners = [[10, 60], [60, 10], [60, 60], [10, 10]];
      for (const [cx, cy] of corners) {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16) {
              sim.setTerrain(cx + dx, cy + dy, 'rich');
              const nutrients: Nutrients = {
                carbon: 100,
                nitrogen: 80,
                phosphorus: 60,
              };
              sim.setNutrients(cx + dx, cy + dy, nutrients);
            }
          }
        }
      }
    },
    checkWinCondition: (state) => {
      const corners = [[10, 60], [60, 10], [60, 60], [10, 10]];
      let controlled = 0;
      for (const [cx, cy] of corners) {
        let playerCells = 0;
        let totalCells = 0;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16 && cy + dy >= 0 && cx + dx >= 0) {
              totalCells++;
              if (state.grid[cy + dy]?.[cx + dx]?.owner === 'player') {
                playerCells++;
              }
            }
          }
        }
        if (playerCells > totalCells * 0.5) controlled++;
      }
      return controlled >= 4;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass <= 0 && state.tick > 100 : false;
    },
  },

  // ERA 3: COMBAT
  {
    id: 'era3_warfare',
    name: 'Total Warfare',
    era: 3,
    description: 'An aggressive enemy seeks your destruction. Fight or be consumed.',
    theme: {
      primary: '#ff3366',
      secondary: '#441122',
      accent: '#ff88aa',
      background: '#1a0a0f',
    },
    gridSize: { width: 60, height: 60 },
    objectives: ['Eliminate the enemy', 'Survive the onslaught'],
    availableGenomes: ['progenitor', 'predator', 'fortress', 'thermophile'],
    startingGenome: 'fortress',
    setup: (sim: SimulationInterface) => {
      // Player with Fortress genome (defensive)
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#ff3366',
        isPlayer: true,
        genome: GENOME_FORTRESS,
        startingEnergy: 200,
        startingProteins: { structural: 40, metabolic: 15, offensive: 10 },
      };
      sim.addColonyFromConfig(playerConfig, 15, 30, 4);

      // Enemy with Predator genome (aggressive)
      const enemyConfig: ColonyConfig = {
        id: 'enemy',
        name: 'Destroyer',
        color: '#9900ff',
        isPlayer: false,
        genome: GENOME_PREDATOR,
        personality: 'aggressive',
        startingEnergy: 200,
        startingProteins: { offensive: 40, metabolic: 10 },
      };
      sim.addColonyFromConfig(enemyConfig, 45, 30, 4);

      // Battlefield terrain - some toxic areas for nitrogen extraction
      for (let i = 0; i < 4; i++) {
        const x = 25 + Math.floor(Math.random() * 10);
        const y = 20 + Math.floor(Math.random() * 20);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            sim.setTerrain(x + dx, y + dy, 'toxic');
          }
        }
      }
    },
    checkWinCondition: (state) => {
      const enemy = state.colonies.get('enemy');
      return enemy ? enemy.biomass <= 0 && state.tick > 200 : false;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass <= 0 && state.tick > 100 : false;
    },
  },
  {
    id: 'era3_siege',
    name: 'The Siege',
    era: 3,
    description: 'Surrounded by enemies. Break through or be annihilated.',
    theme: {
      primary: '#ff3366',
      secondary: '#441122',
      accent: '#ff88aa',
      background: '#1a0a0f',
    },
    gridSize: { width: 80, height: 80 },
    objectives: ['Survive 2000 ticks', 'Eliminate at least one enemy'],
    availableGenomes: ['fortress', 'predator', 'thermophile', 'symbiont'],
    startingGenome: 'fortress',
    setup: (sim: SimulationInterface) => {
      // Player in center with Fortress genome
      const playerConfig: ColonyConfig = {
        id: 'player',
        name: 'Progenitor',
        color: '#ff3366',
        isPlayer: true,
        genome: GENOME_FORTRESS,
        startingEnergy: 300,
        startingProteins: { structural: 50, metabolic: 20, offensive: 15, signaling: 10 },
      };
      sim.addColonyFromConfig(playerConfig, 40, 40, 5);

      // Three surrounding enemies with different genomes
      const enemies = [
        { id: 'enemy1', x: 10, y: 40, color: '#9900ff', genome: GENOME_PREDATOR },
        { id: 'enemy2', x: 70, y: 40, color: '#ff9900', genome: GENOME_COLONIZER },
        { id: 'enemy3', x: 40, y: 10, color: '#00ff99', genome: GENOME_THERMOPHILE },
      ];

      for (const e of enemies) {
        const enemyConfig: ColonyConfig = {
          id: e.id,
          name: `Aggressor ${e.id.slice(-1)}`,
          color: e.color,
          isPlayer: false,
          genome: e.genome,
          personality: 'aggressive',
          startingEnergy: 150,
          startingProteins: { offensive: 20, signaling: 15 },
        };
        sim.addColonyFromConfig(enemyConfig, e.x, e.y, 3);
      }

      // Add some strategic resource zones
      const resourceZones = [[25, 25], [55, 25], [25, 55], [55, 55]];
      for (const [zx, zy] of resourceZones) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9) {
              sim.setTerrain(zx + dx, zy + dy, 'rich');
              const nutrients: Nutrients = {
                carbon: 90,
                nitrogen: 70,
                phosphorus: 50,
              };
              sim.setNutrients(zx + dx, zy + dy, nutrients);
            }
          }
        }
      }
    },
    checkWinCondition: (state) => {
      if (state.tick < 2000) return false;
      const player = state.colonies.get('player');
      if (!player || player.biomass <= 0) return false;

      // Check if at least one enemy eliminated
      for (const [id, colony] of state.colonies) {
        if (id.startsWith('enemy') && colony.biomass <= 0) {
          return true;
        }
      }
      return false;
    },
    checkLossCondition: (state) => {
      const player = state.colonies.get('player');
      return player ? player.biomass <= 0 && state.tick > 100 : false;
    },
  },
];

export const SANDBOX_CONFIG: Omit<ScenarioConfig, 'checkWinCondition' | 'checkLossCondition'> = {
  id: 'sandbox',
  name: 'Sandbox',
  era: 0,
  description: 'Endless mode. Customize and experiment with all genomes.',
  theme: {
    primary: '#ffffff',
    secondary: '#333333',
    accent: '#888888',
    background: '#111111',
  },
  gridSize: { width: 100, height: 100 },
  objectives: ['No objectives - play freely'],
  availableGenomes: ['progenitor', 'thermophile', 'phototroph', 'predator', 'halophile', 'colonizer', 'fortress', 'symbiont'],
  startingGenome: 'progenitor',
  setup: (sim: SimulationInterface) => {
    const playerConfig: ColonyConfig = {
      id: 'player',
      name: 'Progenitor',
      color: '#00ff88',
      isPlayer: true,
      genome: GENOME_PROGENITOR,
      startingEnergy: 500,
      startingProteins: { structural: 30, metabolic: 30, offensive: 20, signaling: 20 },
    };
    sim.addColonyFromConfig(playerConfig, 50, 50, 5);

    // Create diverse terrain
    // Rich zones
    for (let i = 0; i < 8; i++) {
      const x = Math.floor(Math.random() * 100);
      const y = Math.floor(Math.random() * 100);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) {
            sim.setTerrain(x + dx, y + dy, 'rich');
          }
        }
      }
    }

    // Water areas
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(Math.random() * 100);
      const y = Math.floor(Math.random() * 100);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) {
            sim.setTerrain(x + dx, y + dy, 'water');
          }
        }
      }
    }

    // Toxic zones
    for (let i = 0; i < 4; i++) {
      const x = Math.floor(Math.random() * 100);
      const y = Math.floor(Math.random() * 100);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          sim.setTerrain(x + dx, y + dy, 'toxic');
        }
      }
    }

    // Barren zones
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(Math.random() * 100);
      const y = Math.floor(Math.random() * 100);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          sim.setTerrain(x + dx, y + dy, 'barren');
        }
      }
    }
  },
};
