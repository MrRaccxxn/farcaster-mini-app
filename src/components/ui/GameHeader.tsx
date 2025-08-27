/**
 * FarGuesser Lite - Game Header Component
 */

import React from 'react';
import { useGame } from '../../contexts/GameContext';
import { GAME_STATES } from '../../lib/gameEngine';

export const GameHeader: React.FC = () => {
  const { gameState, score, currentRound, totalRounds } = useGame();
  
  const showStats = gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.FEEDBACK;
  
  return (
    <header className="game-header" role="banner">
      <div className="header-content">
        <div className="header-title">
          <h1 className="game-title">FarGuesser Lite</h1>
        </div>
        
        {showStats && (
          <div className="game-stats" aria-live="polite">
            <div className="stat-item">
              <span className="stat-label">Score:</span>
              <span className="stat-value" aria-label={`Current score: ${score}`}>
                {score}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Round:</span>
              <span className="stat-value" aria-label={`Round ${currentRound} of ${totalRounds}`}>
                {currentRound}/{totalRounds}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
