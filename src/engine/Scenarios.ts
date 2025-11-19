import { ScenarioConfig, DEFAULT_STATS, DEFAULT_TRAITS } from './types';
import { Simulation } from './Simulation';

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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#00ff88',
        isPlayer: true,
        biomass: 0,
        energy: 50,
        stats: { ...DEFAULT_STATS },
        traits: { ...DEFAULT_TRAITS },
      }, 20, 20, 3);

      // Add some rich terrain patches
      for (let i = 0; i < 5; i++) {
        const x = Math.floor(Math.random() * 40);
        const y = Math.floor(Math.random() * 40);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            sim.setTerrain(x + dx, y + dy, 'rich');
            sim.setNutrient(x + dx, y + dy, 80 + Math.random() * 20);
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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#00ff88',
        isPlayer: true,
        biomass: 0,
        energy: 75,
        stats: { ...DEFAULT_STATS },
        traits: { ...DEFAULT_TRAITS },
      }, 25, 25, 2);

      // Toxic zones
      for (let i = 0; i < 8; i++) {
        const x = Math.floor(Math.random() * 50);
        const y = Math.floor(Math.random() * 50);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9) {
              sim.setTerrain(x + dx, y + dy, 'toxic');
            }
          }
        }
      }

      // Rich oases
      for (let i = 0; i < 4; i++) {
        const x = Math.floor(Math.random() * 50);
        const y = Math.floor(Math.random() * 50);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            sim.setTerrain(x + dx, y + dy, 'rich');
            sim.setNutrient(x + dx, y + dy, 90);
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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#00ccff',
        isPlayer: true,
        biomass: 0,
        energy: 100,
        stats: { ...DEFAULT_STATS },
        traits: { ...DEFAULT_TRAITS },
      }, 15, 30, 3);

      sim.addColony({
        id: 'rival',
        name: 'Colony Beta',
        color: '#ffaa00',
        isPlayer: false,
        biomass: 0,
        energy: 100,
        stats: { ...DEFAULT_STATS },
        traits: { ...DEFAULT_TRAITS },
        personality: 'passive',
      }, 45, 30, 3);

      // Water barrier in the middle
      for (let y = 10; y < 50; y++) {
        for (let x = 28; x < 32; x++) {
          sim.setTerrain(x, y, 'water');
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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#00ccff',
        isPlayer: true,
        biomass: 0,
        energy: 150,
        stats: { ...DEFAULT_STATS, spreadRate: 2 },
        traits: { ...DEFAULT_TRAITS },
      }, 35, 35, 2);

      sim.addColony({
        id: 'rival',
        name: 'Colony Gamma',
        color: '#ff6600',
        isPlayer: false,
        biomass: 0,
        energy: 150,
        stats: { ...DEFAULT_STATS, spreadRate: 2 },
        traits: { ...DEFAULT_TRAITS },
        personality: 'expansionist',
      }, 10, 10, 2);

      // Four corner rich zones
      const corners = [[10, 60], [60, 10], [60, 60], [10, 10]];
      for (const [cx, cy] of corners) {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16) {
              sim.setTerrain(cx + dx, cy + dy, 'rich');
              sim.setNutrient(cx + dx, cy + dy, 100);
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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#ff3366',
        isPlayer: true,
        biomass: 0,
        energy: 200,
        stats: { ...DEFAULT_STATS, resistance: 2 },
        traits: { ...DEFAULT_TRAITS },
      }, 15, 30, 4);

      sim.addColony({
        id: 'enemy',
        name: 'Destroyer',
        color: '#9900ff',
        isPlayer: false,
        biomass: 0,
        energy: 200,
        stats: { ...DEFAULT_STATS, aggression: 3, toxin: 1 },
        traits: { ...DEFAULT_TRAITS },
        personality: 'aggressive',
      }, 45, 30, 4);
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
    setup: (sim: Simulation) => {
      sim.addColony({
        id: 'player',
        name: 'Progenitor',
        color: '#ff3366',
        isPlayer: true,
        biomass: 0,
        energy: 300,
        stats: { ...DEFAULT_STATS, resistance: 2, regeneration: 2 },
        traits: { ...DEFAULT_TRAITS },
      }, 40, 40, 5);

      // Three surrounding enemies
      const enemies = [
        { id: 'enemy1', x: 10, y: 40, color: '#9900ff' },
        { id: 'enemy2', x: 70, y: 40, color: '#ff9900' },
        { id: 'enemy3', x: 40, y: 10, color: '#00ff99' },
      ];

      for (const e of enemies) {
        sim.addColony({
          id: e.id,
          name: `Aggressor ${e.id.slice(-1)}`,
          color: e.color,
          isPlayer: false,
          biomass: 0,
          energy: 150,
          stats: { ...DEFAULT_STATS, aggression: 2 },
          traits: { ...DEFAULT_TRAITS },
          personality: 'aggressive',
        }, e.x, e.y, 3);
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
  description: 'Endless mode. Customize and experiment.',
  theme: {
    primary: '#ffffff',
    secondary: '#333333',
    accent: '#888888',
    background: '#111111',
  },
  gridSize: { width: 100, height: 100 },
  objectives: ['No objectives - play freely'],
  setup: (sim: Simulation) => {
    sim.addColony({
      id: 'player',
      name: 'Progenitor',
      color: '#00ff88',
      isPlayer: true,
      biomass: 0,
      energy: 500,
      stats: { ...DEFAULT_STATS },
      traits: { ...DEFAULT_TRAITS },
    }, 50, 50, 5);
  },
};
