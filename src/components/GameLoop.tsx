import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Simulation } from '../engine/Simulation';
import { GameState, ScenarioConfig, ColonyStats, ColonyTraits } from '../engine/types';
import { WorldMap } from './WorldMap';
import { GermLineEditor } from './GermLineEditor';
import { GameSummary } from './GameSummary';

interface GameLoopProps {
  scenario: ScenarioConfig;
  onExit: () => void;
  onComplete: (scenarioId: string) => void;
}

export const GameLoop: React.FC<GameLoopProps> = ({ scenario, onExit, onComplete }) => {
  const simulationRef = useRef<Simulation | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [gameResult, setGameResult] = useState<'victory' | 'defeat' | null>(null);
  const frameRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);

  // Initialize simulation
  useEffect(() => {
    const sim = new Simulation(scenario.gridSize.width, scenario.gridSize.height);
    scenario.setup(sim as any);
    simulationRef.current = sim;
    setGameState(sim.getState());

    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, [scenario]);

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (!simulationRef.current) return;

    const state = simulationRef.current.getState();

    if (!state.paused && !state.winner) {
      const tickInterval = 50 / state.speed;

      if (timestamp - lastTickRef.current >= tickInterval) {
        simulationRef.current.tick();
        lastTickRef.current = timestamp;

        // Check win/loss conditions
        if (scenario.checkWinCondition(state)) {
          simulationRef.current.setWinner('player');
          setGameResult('victory');
          setShowSummary(true);
          onComplete(scenario.id);
        } else if (scenario.checkLossCondition(state)) {
          simulationRef.current.setWinner('enemy');
          setGameResult('defeat');
          setShowSummary(true);
        }
      }

      setGameState({ ...simulationRef.current.getState() });
    }

    frameRef.current = requestAnimationFrame(gameLoop);
  }, [scenario, onComplete]);

  useEffect(() => {
    frameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [gameLoop]);

  const handleStart = () => {
    setShowIntro(false);
    simulationRef.current?.setPaused(false);
  };

  const handlePause = () => {
    simulationRef.current?.setPaused(!gameState?.paused);
    setGameState({ ...simulationRef.current!.getState() });
  };

  const handleSpeedChange = (speed: number) => {
    simulationRef.current?.setSpeed(speed);
    setGameState({ ...simulationRef.current!.getState() });
  };

  const handleUpgradeStat = (stat: keyof ColonyStats) => {
    simulationRef.current?.upgradeColonyStat('player', stat);
    setGameState({ ...simulationRef.current!.getState() });
  };

  const handleEvolveTrait = (trait: keyof ColonyTraits) => {
    simulationRef.current?.evolveTrait('player', trait);
    setGameState({ ...simulationRef.current!.getState() });
  };

  if (!gameState) return null;

  const playerColony = gameState.colonies.get('player');

  return (
    <div className="game-loop" style={{
      minHeight: '100vh',
      background: scenario.theme.background,
      padding: '20px',
    }}>
      {/* Intro Modal */}
      {showIntro && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <div style={{
            background: scenario.theme.background,
            border: `2px solid ${scenario.theme.primary}`,
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '500px',
            textAlign: 'center',
          }}>
            <h2 style={{ color: scenario.theme.primary, margin: '0 0 10px 0' }}>
              {scenario.name}
            </h2>
            <p style={{ color: scenario.theme.accent, marginBottom: '20px' }}>
              Era {scenario.era}
            </p>
            <p style={{ color: '#ccc', marginBottom: '20px', lineHeight: '1.6' }}>
              {scenario.description}
            </p>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: scenario.theme.accent, marginBottom: '10px' }}>Objectives:</h4>
              <ul style={{ textAlign: 'left', color: '#aaa', paddingLeft: '20px' }}>
                {scenario.objectives.map((obj, i) => (
                  <li key={i} style={{ marginBottom: '5px' }}>{obj}</li>
                ))}
              </ul>
            </div>
            <button
              onClick={handleStart}
              style={{
                background: scenario.theme.primary,
                color: scenario.theme.background,
                border: 'none',
                borderRadius: '6px',
                padding: '12px 30px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              BEGIN
            </button>
          </div>
        </div>
      )}

      {/* Game Summary Modal */}
      {showSummary && (
        <GameSummary
          result={gameResult!}
          history={gameState.history}
          colonies={gameState.colonies}
          theme={scenario.theme}
          onClose={onExit}
        />
      )}

      {/* Game Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <div>
          <h1 style={{ color: scenario.theme.primary, margin: 0, fontSize: '24px' }}>
            {scenario.name}
          </h1>
          <span style={{ color: scenario.theme.accent, fontSize: '12px' }}>
            Era {scenario.era} - Tick {gameState.tick}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handlePause}
            style={{
              background: gameState.paused ? scenario.theme.primary : `${scenario.theme.primary}44`,
              color: gameState.paused ? scenario.theme.background : scenario.theme.primary,
              border: `1px solid ${scenario.theme.primary}`,
              borderRadius: '4px',
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {gameState.paused ? 'RESUME' : 'PAUSE'}
          </button>
          <select
            value={gameState.speed}
            onChange={(e) => handleSpeedChange(Number(e.target.value))}
            style={{
              background: scenario.theme.background,
              color: scenario.theme.primary,
              border: `1px solid ${scenario.theme.primary}`,
              borderRadius: '4px',
              padding: '8px',
              cursor: 'pointer',
            }}
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={3}>3x</option>
            <option value={5}>5x</option>
          </select>
          <button
            onClick={onExit}
            style={{
              background: 'transparent',
              color: scenario.theme.accent,
              border: `1px solid ${scenario.theme.accent}44`,
              borderRadius: '4px',
              padding: '8px 16px',
              cursor: 'pointer',
            }}
          >
            EXIT
          </button>
        </div>
      </div>

      {/* Main Game Area */}
      <div style={{
        display: 'flex',
        gap: '20px',
        alignItems: 'flex-start',
      }}>
        <WorldMap
          grid={gameState.grid}
          colonies={gameState.colonies}
          theme={scenario.theme}
        />
        {playerColony && (
          <GermLineEditor
            colony={playerColony}
            onUpgradeStat={handleUpgradeStat}
            onEvolveTrait={handleEvolveTrait}
            theme={scenario.theme}
          />
        )}
      </div>

      {/* Colony Status Bar */}
      <div style={{
        marginTop: '20px',
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap',
      }}>
        {Array.from(gameState.colonies.values()).map((colony) => (
          <div
            key={colony.id}
            style={{
              background: `${colony.color}22`,
              border: `1px solid ${colony.color}44`,
              borderRadius: '6px',
              padding: '10px 15px',
              minWidth: '150px',
            }}
          >
            <div style={{
              color: colony.color,
              fontWeight: 'bold',
              fontSize: '12px',
              marginBottom: '5px',
            }}>
              {colony.name}
              {colony.isPlayer && ' (You)'}
            </div>
            <div style={{ color: '#aaa', fontSize: '11px' }}>
              Biomass: {Math.floor(colony.biomass)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
