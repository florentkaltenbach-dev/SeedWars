import React from 'react';
import { Colony, ColonyStats, ColonyTraits, Proteins, ThemeColors, TRAIT_REQUIREMENTS } from '../engine/types';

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

  // Map stats to their protein source for display
  const statToProtein: Record<keyof ColonyStats, keyof Proteins> = {
    aggression: 'offensive',
    toxin: 'offensive',
    resistance: 'structural',
    metabolism: 'metabolic',
    spreadRate: 'signaling',
    regeneration: 'structural',
  };

  const proteinLabels: Record<keyof Proteins, string> = {
    structural: 'Structural',
    metabolic: 'Metabolic',
    offensive: 'Offensive',
    signaling: 'Signaling',
  };

  const proteinColors: Record<keyof Proteins, string> = {
    structural: '#4ade80',  // Green
    metabolic: '#facc15',   // Yellow
    offensive: '#f87171',   // Red
    signaling: '#a78bfa',   // Purple
  };

  const traitLabels: Record<keyof ColonyTraits, string> = {
    aquatic: 'Aquatic',
    photosynthesis: 'Photosynthesis',
    sporeCloud: 'Spore Cloud',
    armored: 'Armored',
    parasitic: 'Parasitic',
    chemotroph: 'Chemotroph',
    lithotroph: 'Lithotroph',
    quorumSensing: 'Quorum Sensing',
  };

  const traitDescriptions: Record<keyof ColonyTraits, string> = {
    aquatic: 'Spread through water',
    photosynthesis: '+50% carbon uptake',
    sporeCloud: 'Long-range spreading',
    armored: '-50% damage taken',
    parasitic: 'Steal enemy resources',
    chemotroph: '2x nitrogen in toxic',
    lithotroph: '2.5x phosphorus in barren',
    quorumSensing: 'Cluster bonuses',
  };

  // Get protein cost for trait
  const getTraitCost = (trait: keyof ColonyTraits): { protein: keyof Proteins; cost: number }[] => {
    const req = TRAIT_REQUIREMENTS.find(r => r.trait === trait);
    if (!req) return [];
    return Object.entries(req.proteinCosts).map(([protein, cost]) => ({
      protein: protein as keyof Proteins,
      cost: cost as number,
    }));
  };

  // Check if can afford trait
  const canAffordTrait = (trait: keyof ColonyTraits): boolean => {
    const costs = getTraitCost(trait);
    return costs.every(({ protein, cost }) => colony.proteins[protein] >= cost);
  };

  return (
    <div className="germline-editor" style={{
      background: `${theme.background}ee`,
      border: `1px solid ${theme.primary}44`,
      borderRadius: '8px',
      padding: '15px',
      minWidth: '300px',
    }}>
      <h3 style={{ color: theme.primary, margin: '0 0 15px 0', fontSize: '14px' }}>
        GERMLINE EDITOR
      </h3>

      {/* Resources Section */}
      <div style={{ marginBottom: '15px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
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
          marginBottom: '8px',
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

      {/* Proteins Section */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: theme.accent, margin: '0 0 8px 0', fontSize: '11px' }}>
          PROTEINS
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          {(Object.keys(colony.proteins) as Array<keyof Proteins>).map((protein) => (
            <div key={protein} style={{
              padding: '6px',
              background: `${proteinColors[protein]}15`,
              borderRadius: '4px',
              borderLeft: `3px solid ${proteinColors[protein]}`,
            }}>
              <div style={{
                color: proteinColors[protein],
                fontSize: '9px',
                fontWeight: 'bold',
              }}>
                {proteinLabels[protein]}
              </div>
              <div style={{
                color: theme.accent,
                fontSize: '12px',
                fontWeight: 'bold',
              }}>
                {Math.floor(colony.proteins[protein])}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nutrients Section */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: theme.accent, margin: '0 0 8px 0', fontSize: '11px' }}>
          STOCKPILE (C/N/P)
        </h4>
        <div style={{
          display: 'flex',
          gap: '8px',
          padding: '6px',
          background: `${theme.secondary}44`,
          borderRadius: '4px',
        }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#86efac', fontSize: '9px' }}>Carbon</div>
            <div style={{ color: theme.accent, fontSize: '11px', fontWeight: 'bold' }}>
              {Math.floor(colony.nutrientStockpile.carbon)}
            </div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#93c5fd', fontSize: '9px' }}>Nitrogen</div>
            <div style={{ color: theme.accent, fontSize: '11px', fontWeight: 'bold' }}>
              {Math.floor(colony.nutrientStockpile.nitrogen)}
            </div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#fde047', fontSize: '9px' }}>Phosph.</div>
            <div style={{ color: theme.accent, fontSize: '11px', fontWeight: 'bold' }}>
              {Math.floor(colony.nutrientStockpile.phosphorus)}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section - now showing protein source */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ color: theme.accent, margin: '0 0 10px 0', fontSize: '11px' }}>
          STATS (from proteins)
        </h4>
        {(Object.keys(colony.stats) as Array<keyof ColonyStats>).map((stat) => {
          const level = colony.stats[stat];
          const protein = statToProtein[stat];
          const canUpgrade = colony.energy >= 10; // Base energy cost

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
              <span style={{
                color: proteinColors[protein],
                fontSize: '9px',
                marginRight: '8px',
              }}>
                {protein.charAt(0).toUpperCase()}
              </span>
              <span style={{
                color: theme.primary,
                fontSize: '11px',
                fontWeight: 'bold',
                marginRight: '8px',
                minWidth: '24px',
                textAlign: 'right',
              }}>
                {level.toFixed(1)}
              </span>
              <button
                onClick={() => onUpgradeStat(stat)}
                disabled={!canUpgrade}
                style={{
                  background: canUpgrade ? proteinColors[protein] : `${theme.primary}44`,
                  color: canUpgrade ? theme.background : `${theme.accent}66`,
                  border: 'none',
                  borderRadius: '3px',
                  padding: '3px 6px',
                  fontSize: '9px',
                  cursor: canUpgrade ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold',
                }}
              >
                +5
              </button>
            </div>
          );
        })}
      </div>

      {/* Traits Section - now with protein costs */}
      <div>
        <h4 style={{ color: theme.accent, margin: '0 0 10px 0', fontSize: '11px' }}>
          TRAITS (protein cost)
        </h4>
        {(Object.keys(colony.traits) as Array<keyof ColonyTraits>).map((trait) => {
          const owned = colony.traits[trait];
          const costs = getTraitCost(trait);
          const canAfford = !owned && canAffordTrait(trait);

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
              {!owned && costs.length > 0 && (
                <button
                  onClick={() => onEvolveTrait(trait)}
                  disabled={!canAfford}
                  style={{
                    background: canAfford ? theme.primary : `${theme.primary}44`,
                    color: canAfford ? theme.background : `${theme.accent}66`,
                    border: 'none',
                    borderRadius: '3px',
                    padding: '3px 6px',
                    fontSize: '9px',
                    cursor: canAfford ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold',
                    display: 'flex',
                    gap: '4px',
                  }}
                >
                  {costs.map(({ protein, cost }) => (
                    <span key={protein} style={{ color: canAfford ? undefined : proteinColors[protein] }}>
                      {cost}{protein.charAt(0).toUpperCase()}
                    </span>
                  ))}
                </button>
              )}
              {owned && (
                <span style={{
                  color: theme.primary,
                  fontSize: '10px',
                  fontWeight: 'bold',
                }}>
                  ACTIVE
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Genome Info */}
      <div style={{
        marginTop: '15px',
        padding: '8px',
        background: `${theme.primary}11`,
        borderRadius: '4px',
        borderTop: `2px solid ${theme.primary}44`,
      }}>
        <div style={{
          color: theme.accent,
          fontSize: '9px',
          marginBottom: '4px',
        }}>
          GENOME
        </div>
        <div style={{
          color: theme.primary,
          fontSize: '12px',
          fontWeight: 'bold',
        }}>
          {colony.genome.name}
        </div>
        <div style={{
          color: `${theme.accent}88`,
          fontSize: '9px',
        }}>
          {colony.genome.playstyle.charAt(0).toUpperCase() + colony.genome.playstyle.slice(1)}
        </div>
      </div>
    </div>
  );
};
