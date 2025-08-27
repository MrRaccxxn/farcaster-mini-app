/**
 * FarGuesser Lite - Game Over Screen Component
 */

import React from 'react';
import { useGame } from '../../contexts/GameContext';

export const GameOverScreen: React.FC = () => {
  const { score, highScore, totalRounds, restartGame, getStats } = useGame();
  
  const stats = getStats();
  const isNewHighScore = score > 0 && score === highScore && score > (highScore - score);
  const accuracy = totalRounds > 0 ? Math.round((score / totalRounds) * 100) : 0;
  
  const getScoreMessage = () => {
    if (isNewHighScore) {
      return "🎉 New High Score!";
    }
    
    if (score === totalRounds) {
      return "🏆 Perfect Score!";
    }
    
    if (score >= Math.ceil(totalRounds * 0.8)) {
      return "🌟 Excellent!";
    }
    
    if (score >= Math.ceil(totalRounds * 0.6)) {
      return "👍 Good Job!";
    }
    
    return "🤔 Try Again!";
  };
  
  return (
    <section className="game-over-screen" aria-label="Game over screen">
      <div className="game-over-content">
        <div className="final-score">
          <h1 className="score-message">{getScoreMessage()}</h1>
          <div className="score-display">
            <div className="score-main">
              <span className="score-label">Final Score</span>
              <span className="score-value">{score}</span>
              <span className="score-total">out of {totalRounds}</span>
            </div>
            {isNewHighScore && (
              <div className="high-score-badge" aria-label="New high score achieved">
                🏆 High Score!
              </div>
            )}
          </div>
        </div>
        
        <div className="game-stats">
          <h2>Game Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Accuracy:</span>
              <span className="stat-value">{accuracy}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">High Score:</span>
              <span className="stat-value">{highScore}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Avg. Response:</span>
              <span className="stat-value">
                {stats.averageAnswerTime > 0 
                  ? `${stats.averageAnswerTime.toFixed(1)}s`
                  : 'N/A'
                }
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Questions:</span>
              <span className="stat-value">{score} / {totalRounds}</span>
            </div>
          </div>
        </div>
        
        <div className="game-over-actions">
          <button
            type="button"
            className="btn btn-primary btn-large"
            onClick={restartGame}
            aria-label="Play again"
          >
            Play Again
          </button>
          
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              // Future: Implement mint proof of score
              alert('Mint Proof of Score - Coming Soon!');
            }}
            aria-label="Mint proof of score (coming soon)"
          >
            🪙 Mint Proof of Score
          </button>
        </div>
        
        <div className="share-section">
          <p className="share-prompt">Share your score!</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              const text = `I just scored ${score}/${totalRounds} on FarGuesser Lite! 🎯 Can you beat my score?`;
              if (navigator.share) {
                navigator.share({
                  title: 'FarGuesser Lite Score',
                  text,
                  url: window.location.href
                });
              } else {
                navigator.clipboard?.writeText(`${text} ${window.location.href}`);
                alert('Score copied to clipboard!');
              }
            }}
            aria-label="Share your score"
          >
            📤 Share Score
          </button>
        </div>
      </div>
    </section>
  );
};
