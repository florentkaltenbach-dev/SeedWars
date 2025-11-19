import React from 'react';
import { Colony, HistoryEntry, ThemeColors } from '../engine/types';

interface GameSummaryProps {
  result: 'victory' | 'defeat';
  history: HistoryEntry[];
  colonies: Map<string, Colony>;
  theme: ThemeColors;
  onClose: () => void;
}

export const GameSummary: React.FC<GameSummaryProps> = ({
  result,
  history,
  colonies,
  theme,
  onClose,
}) => {
  const maxBiomass = Math.max(
    ...history.flatMap((h) => Object.values(h.biomass)),
    1
  );
  const maxPopulation = Math.max(
    ...history.flatMap((h) => Object.values(h.populations)),
    1
  );

  const generatePath = (
    data: HistoryEntry[],
    getValue: (entry: HistoryEntry, colonyId: string) => number,
    colonyId: string,
    max: number,
    width: number,
    height: number
  ): string => {
    if (data.length === 0) return '';

    const points = data.map((entry, i) => {
      const x = (i / Math.max(data.length - 1, 1)) * width;
      const y = height - (getValue(entry, colonyId) / max) * height;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  };

  const chartWidth = 400;
  const chartHeight = 150;

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: theme.background,
          border: `2px solid ${result === 'victory' ? theme.primary : '#ff3366'}`,
          borderRadius: '12px',
          padding: '30px',
          maxWidth: '600px',
          width: '90%',
        }}
      >
        <h2
          style={{
            color: result === 'victory' ? theme.primary : '#ff3366',
            margin: '0 0 20px 0',
            textAlign: 'center',
            fontSize: '28px',
          }}
        >
          {result === 'victory' ? 'VICTORY' : 'DEFEAT'}
        </h2>

        <p
          style={{
            color: theme.accent,
            textAlign: 'center',
            marginBottom: '30px',
          }}
        >
          {result === 'victory'
            ? 'Your colony has achieved dominance!'
            : 'Your colony has been eliminated.'}
        </p>

        {/* Biomass Chart */}
        <div style={{ marginBottom: '30px' }}>
          <h4
            style={{
              color: theme.accent,
              margin: '0 0 10px 0',
              fontSize: '12px',
            }}
          >
            BIOMASS OVER TIME
          </h4>
          <svg
            width={chartWidth}
            height={chartHeight}
            style={{
              background: `${theme.secondary}44`,
              borderRadius: '4px',
            }}
          >
            {Array.from(colonies.values()).map((colony) => (
              <path
                key={colony.id}
                d={generatePath(
                  history,
                  (e, id) => e.biomass[id] || 0,
                  colony.id,
                  maxBiomass,
                  chartWidth,
                  chartHeight
                )}
                fill="none"
                stroke={colony.color}
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>

        {/* Population Chart */}
        <div style={{ marginBottom: '30px' }}>
          <h4
            style={{
              color: theme.accent,
              margin: '0 0 10px 0',
              fontSize: '12px',
            }}
          >
            POPULATION OVER TIME
          </h4>
          <svg
            width={chartWidth}
            height={chartHeight}
            style={{
              background: `${theme.secondary}44`,
              borderRadius: '4px',
            }}
          >
            {Array.from(colonies.values()).map((colony) => (
              <path
                key={colony.id}
                d={generatePath(
                  history,
                  (e, id) => e.populations[id] || 0,
                  colony.id,
                  maxPopulation,
                  chartWidth,
                  chartHeight
                )}
                fill="none"
                stroke={colony.color}
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            marginBottom: '30px',
          }}
        >
          {Array.from(colonies.values()).map((colony) => (
            <div
              key={colony.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  background: colony.color,
                  borderRadius: '2px',
                }}
              />
              <span style={{ color: theme.accent, fontSize: '11px' }}>
                {colony.name}
              </span>
            </div>
          ))}
        </div>

        {/* Final Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '10px',
            marginBottom: '30px',
          }}
        >
          {Array.from(colonies.values()).map((colony) => (
            <div
              key={colony.id}
              style={{
                background: `${colony.color}22`,
                border: `1px solid ${colony.color}44`,
                borderRadius: '6px',
                padding: '10px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  color: colony.color,
                  fontWeight: 'bold',
                  fontSize: '11px',
                  marginBottom: '5px',
                }}
              >
                {colony.name}
              </div>
              <div style={{ color: '#aaa', fontSize: '10px' }}>
                Final: {Math.floor(colony.biomass)} biomass
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={onClose}
            style={{
              background: theme.primary,
              color: theme.background,
              border: 'none',
              borderRadius: '6px',
              padding: '12px 30px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            CONTINUE
          </button>
        </div>
      </div>
    </div>
  );
};
