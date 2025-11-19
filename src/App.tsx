import React, { useState, useEffect } from 'react';
import { ScenarioConfig } from './engine/types';
import { SCENARIOS, SANDBOX_CONFIG } from './engine/Scenarios';
import { ScenarioSelector } from './components/ScenarioSelector';
import { GameLoop } from './components/GameLoop';

type GameScreen = 'menu' | 'game';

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
        />
      )}
      {screen === 'game' && currentScenario && (
        <GameLoop
          scenario={currentScenario}
          onExit={handleExitGame}
          onComplete={handleCompleteScenario}
        />
      )}
    </div>
  );
};

export default App;
