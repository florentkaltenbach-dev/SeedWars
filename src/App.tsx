import React, { useState, useEffect } from 'react';
import { ScenarioConfig } from './engine/types';
import { SCENARIOS, SANDBOX_CONFIG } from './engine/Scenarios';
import { ScenarioSelector } from './components/ScenarioSelector';
import { GameLoop } from './components/GameLoop';

type GameScreen = 'menu' | 'game' | 'assets';

const App: React.FC = () => {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [currentScenario, setCurrentScenario] = useState<ScenarioConfig | null>(null);
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('seedwars_completed_scenarios');
    if (saved) {
      try {
        setCompletedScenarios(JSON.parse(saved));
      } catch {
        // Invalid data, start fresh
      }
    }
  }, []);

  // Save progress to localStorage
  const saveProgress = (scenarioId: string) => {
    const updated = [...new Set([...completedScenarios, scenarioId])];
    setCompletedScenarios(updated);
    localStorage.setItem('seedwars_completed_scenarios', JSON.stringify(updated));
  };

  const handleSelectScenario = (scenario: ScenarioConfig) => {
    setCurrentScenario(scenario);
    setScreen('game');
  };

  const handleSelectSandbox = () => {
    // Create sandbox scenario with dummy win/loss conditions
    const sandboxScenario: ScenarioConfig = {
      ...SANDBOX_CONFIG,
      checkWinCondition: () => false,
      checkLossCondition: () => false,
    };
    setCurrentScenario(sandboxScenario);
    setScreen('game');
  };

  const handleOpenAssetGallery = () => {
    setScreen('assets');
  };

  const handleExitGame = () => {
    setCurrentScenario(null);
    setScreen('menu');
  };

  const handleCompleteScenario = (scenarioId: string) => {
    saveProgress(scenarioId);
  };

  return (
    <div className="app">
      {screen === 'menu' && (
        <ScenarioSelector
          completedScenarios={completedScenarios}
          onSelectScenario={handleSelectScenario}
          onSelectSandbox={handleSelectSandbox}
          onOpenAssetGallery={handleOpenAssetGallery}
        />
      )}
      {screen === 'game' && currentScenario && (
        <GameLoop
          scenario={currentScenario}
          onExit={handleExitGame}
          onComplete={handleCompleteScenario}
        />
      )}
      {screen === 'assets' && (
        <div style={{
          minHeight: '100vh',
          background: '#0a0a0a',
          padding: '40px',
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{
              color: '#cc66ff',
              textAlign: 'center',
              margin: '0 0 10px 0',
              fontSize: '28px',
              letterSpacing: '2px',
            }}>
              ASSET GALLERY
            </h1>
            <p style={{
              color: '#666',
              textAlign: 'center',
              margin: '0 0 40px 0',
              fontSize: '12px',
            }}>
              Visual Design Prototypes
            </p>

            {/* Placeholder content - add your assets here */}
            <div style={{
              background: '#1a1a1a',
              border: '1px solid #333',
              borderRadius: '8px',
              padding: '40px',
              textAlign: 'center',
            }}>
              <p style={{ color: '#666', margin: 0 }}>
                Add visual assets here for prototyping
              </p>
            </div>

            <button
              onClick={() => setScreen('menu')}
              style={{
                marginTop: '40px',
                width: '100%',
                background: '#1a1a1a',
                border: '1px solid #444',
                borderRadius: '8px',
                padding: '15px',
                color: '#fff',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Back to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
