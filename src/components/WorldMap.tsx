import React, { useMemo } from 'react';
import { Cell, Colony, ThemeColors } from '../engine/types';

interface WorldMapProps {
  grid: Cell[][];
  colonies: Map<string, Colony>;
  theme: ThemeColors;
}

export const WorldMap: React.FC<WorldMapProps> = ({ grid, colonies, theme }) => {
  const cellSize = useMemo(() => {
    const maxSize = Math.min(600, window.innerWidth - 400);
    return Math.max(4, Math.floor(maxSize / grid.length));
  }, [grid.length]);

  const getTerrainColor = (terrain: string): string => {
    switch (terrain) {
      case 'water': return '#0044aa';
      case 'toxic': return '#442200';
      case 'rich': return '#224400';
      case 'barren': return '#1a1a1a';
      default: return '#0d0d0d';
    }
  };

  const getCellColor = (cell: Cell): string => {
    if (!cell.owner) {
      return getTerrainColor(cell.terrain);
    }

    const colony = colonies.get(cell.owner);
    if (!colony) return '#333';

    // Adjust brightness based on health
    const healthFactor = cell.health / 100;
    const color = colony.color;

    // Parse hex color
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    // Apply health factor
    const nr = Math.floor(r * healthFactor);
    const ng = Math.floor(g * healthFactor);
    const nb = Math.floor(b * healthFactor);

    return `rgb(${nr}, ${ng}, ${nb})`;
  };

  const getCellBorder = (cell: Cell): string => {
    if (!cell.owner) return 'none';

    const colony = colonies.get(cell.owner);
    if (!colony) return 'none';

    if (cell.health > 80) {
      return `1px solid ${colony.color}44`;
    }
    return 'none';
  };

  return (
    <div
      className="world-map"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${grid[0]?.length || 0}, ${cellSize}px)`,
        gap: '0px',
        background: theme.background,
        padding: '10px',
        borderRadius: '8px',
        boxShadow: `0 0 30px ${theme.primary}22`,
      }}
    >
      {grid.map((row, y) =>
        row.map((cell, x) => (
          <div
            key={`${x}-${y}`}
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: getCellColor(cell),
              border: getCellBorder(cell),
              boxSizing: 'border-box',
              transition: 'background-color 0.1s ease',
            }}
            title={`(${x}, ${y}) - ${cell.terrain}${cell.owner ? ` - ${colonies.get(cell.owner)?.name}` : ''}`}
          />
        ))
      )}
    </div>
  );
};
