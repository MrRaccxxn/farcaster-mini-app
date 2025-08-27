/**
 * FarGuesser Lite - Start Screen Component
 */

import React from 'react';
import { useGame } from '../../contexts/GameContext';

export const StartScreen: React.FC = () => {
  const { startGame, highScore, isLoading } = useGame();
  
  return (
    <section className="start-screen" aria-label="Game start screen">
      <div className="start-content">
        <div className="game-logo">
          <h1 className="game-title">FarGuesser Lite</h1>
          <p className="game-subtitle">Test your knowledge in 30 seconds!</p>
        </div>
        
        <div className="game-info">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Rounds:</span>
              <span className="info-value">5</span>
            </div>
            <div className="info-item">
              <span className="info-label">Time per question:</span>
              <span className="info-value">30s</span>
            </div>
            <div className="info-item">
              <span className="info-label">High Score:</span>
              <span className="info-value">{highScore}</span>
            </div>
          </div>
        </div>
        
        <div className="game-instructions">
          <h2>How to Play</h2>
          <ul>
            <li>🖼️ Look at the image</li>
            <li>📝 Read the question</li>
            <li>⏱️ Choose your answer within 30 seconds</li>
            <li>🎯 Get points for correct answers</li>
            <li>🏆 Beat your high score!</li>
          </ul>
        </div>
        
        <div className="start-actions">
          <button
            type="button"
            className="btn btn-primary btn-large"
            onClick={startGame}
            disabled={isLoading}
            aria-label="Start new game"
          >
            {isLoading ? (
              <>
                <span className="loading-spinner" aria-hidden="true" />
                Loading...
              </>
            ) : (
              'Start Game'
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
