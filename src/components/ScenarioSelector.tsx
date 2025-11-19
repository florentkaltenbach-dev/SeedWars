import React from 'react';
import { ScenarioConfig } from '../engine/types';
import { SCENARIOS, SANDBOX_CONFIG } from '../engine/Scenarios';

interface ScenarioSelectorProps {
  completedScenarios: string[];
  onSelectScenario: (scenario: ScenarioConfig) => void;
  onSelectSandbox: () => void;
  onOpenAssetGallery?: () => void;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  completedScenarios,
  onSelectScenario,
  onSelectSandbox,
  onOpenAssetGallery,
}) => {
  const eras = [
    { number: 1, name: 'Survival', color: '#00ff88' },
    { number: 2, name: 'Competition', color: '#00ccff' },
    { number: 3, name: 'Combat', color: '#ff3366' },
  ];

  const isUnlocked = (scenario: ScenarioConfig): boolean => {
    // First scenario is always unlocked
    const index = SCENARIOS.findIndex((s) => s.id === scenario.id);
    if (index === 0) return true;

    // Otherwise, previous scenario must be completed
    const prevScenario = SCENARIOS[index - 1];
    return completedScenarios.includes(prevScenario.id);
  };

  return (
    <div
      className="scenario-selector"
      style={{
        minHeight: '100vh',
        background: '#0a0a0a',
        padding: '40px',
      }}
    >
      <h1
        style={{
          color: '#fff',
          textAlign: 'center',
          margin: '0 0 10px 0',
          fontSize: '36px',
          letterSpacing: '4px',
        }}
      >
        SEED WARS
      </h1>
      <p
        style={{
          color: '#666',
          textAlign: 'center',
          margin: '0 0 40px 0',
          fontSize: '14px',
        }}
      >
        Cellular Automaton Strategy
      </p>

      {/* Timeline */}
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {eras.map((era) => {
          const eraScenarios = SCENARIOS.filter((s) => s.era === era.number);

          return (
            <div key={era.number} style={{ marginBottom: '40px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: `${era.color}22`,
                    border: `2px solid ${era.color}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '15px',
                  }}
                >
                  <span
                    style={{
                      color: era.color,
                      fontWeight: 'bold',
                      fontSize: '16px',
                    }}
                  >
                    {era.number}
                  </span>
                </div>
                <div>
                  <h2
                    style={{
                      color: era.color,
                      margin: 0,
                      fontSize: '20px',
                    }}
                  >
                    Era {era.number}: {era.name}
                  </h2>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                  gap: '15px',
                  paddingLeft: '55px',
                }}
              >
                {eraScenarios.map((scenario) => {
                  const unlocked = isUnlocked(scenario);
                  const completed = completedScenarios.includes(scenario.id);

                  return (
                    <button
                      key={scenario.id}
                      onClick={() => unlocked && onSelectScenario(scenario)}
                      disabled={!unlocked}
                      style={{
                        background: completed
                          ? `${era.color}22`
                          : unlocked
                          ? '#1a1a1a'
                          : '#0d0d0d',
                        border: `1px solid ${
                          completed
                            ? era.color
                            : unlocked
                            ? `${era.color}44`
                            : '#222'
                        }`,
                        borderRadius: '8px',
                        padding: '15px',
                        textAlign: 'left',
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                        opacity: unlocked ? 1 : 0.5,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '8px',
                        }}
                      >
                        <h3
                          style={{
                            color: unlocked ? era.color : '#444',
                            margin: 0,
                            fontSize: '14px',
                          }}
                        >
                          {scenario.name}
                        </h3>
                        {completed && (
                          <span
                            style={{
                              color: era.color,
                              fontSize: '12px',
                            }}
                          >
                            ✓
                          </span>
                        )}
                        {!unlocked && (
                          <span
                            style={{
                              color: '#444',
                              fontSize: '12px',
                            }}
                          >
                            🔒
                          </span>
                        )}
                      </div>
                      <p
                        style={{
                          color: unlocked ? '#888' : '#333',
                          margin: 0,
                          fontSize: '11px',
                          lineHeight: '1.4',
                        }}
                      >
                        {scenario.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Sandbox Mode */}
        <div style={{ marginTop: '40px', paddingTop: '40px', borderTop: '1px solid #222' }}>
          <button
            onClick={onSelectSandbox}
            style={{
              width: '100%',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '8px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <h3
              style={{
                color: '#fff',
                margin: '0 0 8px 0',
                fontSize: '16px',
              }}
            >
              {SANDBOX_CONFIG.name}
            </h3>
            <p
              style={{
                color: '#666',
                margin: 0,
                fontSize: '12px',
              }}
            >
              {SANDBOX_CONFIG.description}
            </p>
          </button>
        </div>

        {/* Asset Gallery - Visual Prototyping */}
        {onOpenAssetGallery && (
          <div style={{ marginTop: '20px' }}>
            <button
              onClick={onOpenAssetGallery}
              style={{
                width: '100%',
                background: '#1a1a1a',
                border: '1px solid #cc66ff44',
                borderRadius: '8px',
                padding: '15px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <h3
                style={{
                  color: '#cc66ff',
                  margin: '0 0 6px 0',
                  fontSize: '14px',
                }}
              >
                Asset Gallery
              </h3>
              <p
                style={{
                  color: '#666',
                  margin: 0,
                  fontSize: '11px',
                }}
              >
                Preview visual assets and design prototypes
              </p>
            </button>
          </div>
        )}
      </div>

      {/* Version */}
      <p
        style={{
          color: '#333',
          textAlign: 'center',
          margin: '40px 0 0 0',
          fontSize: '11px',
        }}
      >
        v0.5.0 - Campaign Update
      </p>
    </div>
  );
};
