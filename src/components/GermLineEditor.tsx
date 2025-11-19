import React from 'react';
import { Colony, ColonyStats, ColonyTraits, UPGRADE_COSTS, TRAIT_COSTS, ThemeColors } from '../engine/types';

interface GermLineEditorProps {
  colony: Colony;
  onUpgradeStat: (stat: keyof ColonyStats) => void;
  onEvolveTrait: (trait: keyof ColonyTraits) => void;
  theme: ThemeColors;
}

export const GermLineEditor: React.FC<GermLineEditorProps> = ({
  colony,
  onUpgradeStat,
  onEvolveTrait,
  theme,
}) => {
  const statLabels: Record<keyof ColonyStats, string> = {
    aggression: 'Aggression',
    toxin: 'Toxin',
    resistance: 'Resistance',
    metabolism: 'Metabolism',
    spreadRate: 'Spread Rate',
    regeneration: 'Regeneration',
  };

  const traitLabels: Record<keyof ColonyTraits, string> = {
    aquatic: 'Aquatic',
    photosynthesis: 'Photosynthesis',
    sporeCloud: 'Spore Cloud',
    armored: 'Armored',
    parasitic: 'Parasitic',
  };

  const traitDescriptions: Record<keyof ColonyTraits, string> = {
    aquatic: 'Can spread through water',
    photosynthesis: '+50% energy generation',
    sporeCloud: 'Can spread to distant tiles',
    armored: '-50% damage taken',
    parasitic: 'Steal enemy biomass',
  };

  return (
    <div className="germline-editor" style={{
      background: `${theme.background}ee`,
      border: `1px solid ${theme.primary}44`,
      borderRadius: '8px',
      padding: '15px',
      minWidth: '280px',
    }}>
      <h3 style={{ color: theme.primary, margin: '0 0 15px 0', fontSize: '14px' }}>
        GERMLINE EDITOR
      </h3>

      <div style={{ marginBottom: '15px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '10px',
          padding: '8px',
          background: `${theme.primary}11`,
          borderRadius: '4px',
        }}>
          <span style={{ color: theme.accent }}>Energy</span>
          <span style={{ color: theme.primary, fontWeight: 'bold' }}>
            {Math.floor(colony.energy)}
          </span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '8px',
          background: `${theme.primary}11`,
          borderRadius: '4px',
        }}>
          <span style={{ color: theme.accent }}>Biomass</span>
          <span style={{ color: theme.primary, fontWeight: 'bold' }}>
            {Math.floor(colony.biomass)}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ color: theme.accent, margin: '0 0 10px 0', fontSize: '12px' }}>
          STATS
        </h4>
        {(Object.keys(colony.stats) as Array<keyof ColonyStats>).map((stat) => {
          const level = colony.stats[stat];
          const cost = level < 5 ? UPGRADE_COSTS[stat][level] : null;
          const canAfford = cost !== null && colony.energy >= cost;

          return (
            <div key={stat} style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '6px',
              padding: '6px',
              background: `${theme.secondary}66`,
              borderRadius: '4px',
            }}>
              <span style={{
                flex: 1,
                color: theme.accent,
                fontSize: '11px',
              }}>
                {statLabels[stat]}
              </span>
              <div style={{ display: 'flex', gap: '2px', marginRight: '8px' }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: '8px',
                      height: '8px',
                      background: i <= level ? theme.primary : `${theme.primary}33`,
                      borderRadius: '2px',
                    }}
                  />
                ))}
              </div>
              {cost !== null && (
                <button
                  onClick={() => onUpgradeStat(stat)}
                  disabled={!canAfford}
                  style={{
                    background: canAfford ? theme.primary : `${theme.primary}44`,
                    color: canAfford ? theme.background : `${theme.accent}66`,
                    border: 'none',
                    borderRadius: '3px',
                    padding: '3px 6px',
                    fontSize: '10px',
                    cursor: canAfford ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold',
                  }}
                >
                  {cost}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <h4 style={{ color: theme.accent, margin: '0 0 10px 0', fontSize: '12px' }}>
          TRAITS
        </h4>
        {(Object.keys(colony.traits) as Array<keyof ColonyTraits>).map((trait) => {
          const owned = colony.traits[trait];
          const cost = TRAIT_COSTS[trait];
          const canAfford = !owned && colony.energy >= cost;

          return (
            <div key={trait} style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '6px',
              padding: '6px',
              background: owned ? `${theme.primary}22` : `${theme.secondary}66`,
              borderRadius: '4px',
              border: owned ? `1px solid ${theme.primary}44` : 'none',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{
                  color: owned ? theme.primary : theme.accent,
                  fontSize: '11px',
                  fontWeight: owned ? 'bold' : 'normal',
                }}>
                  {traitLabels[trait]}
                </div>
                <div style={{
                  color: `${theme.accent}88`,
                  fontSize: '9px',
                }}>
                  {traitDescriptions[trait]}
                </div>
              </div>
              {!owned && (
                <button
                  onClick={() => onEvolveTrait(trait)}
                  disabled={!canAfford}
                  style={{
                    background: canAfford ? theme.primary : `${theme.primary}44`,
                    color: canAfford ? theme.background : `${theme.accent}66`,
                    border: 'none',
                    borderRadius: '3px',
                    padding: '3px 6px',
                    fontSize: '10px',
                    cursor: canAfford ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold',
                  }}
                >
                  {cost}
                </button>
              )}
              {owned && (
                <span style={{
                  color: theme.primary,
                  fontSize: '10px',
                  fontWeight: 'bold',
                }}>
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
