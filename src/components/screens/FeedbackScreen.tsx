/**
 * FarGuesser Lite - Feedback Screen Component
 */

import React, { useEffect } from 'react';
import { useGame } from '../../contexts/GameContext';
import { GAME_CONFIG } from '../../lib/gameEngine';

export const FeedbackScreen: React.FC = () => {
  const { 
    lastAnswerCorrect, 
    currentQuestion, 
    score,
    currentRound,
    totalRounds,
    continueGame 
  } = useGame();
  
  // Auto-continue to next question after feedback duration
  useEffect(() => {
    const timer = setTimeout(() => {
      continueGame();
    }, GAME_CONFIG.FEEDBACK_DISPLAY_DURATION);
    
    return () => clearTimeout(timer);
  }, [continueGame]);
  
  if (!currentQuestion) {
    return null;
  }
  
  const isCorrect = lastAnswerCorrect === true;
  const correctAnswer = currentQuestion.answers[currentQuestion.correctIndex];
  
  return (
    <section 
      className="feedback-screen" 
      aria-label="Answer feedback screen"
      aria-live="polite"
    >
      <div className="feedback-content">
        <div className={`feedback-result ${isCorrect ? 'correct' : 'incorrect'}`}>
          <div className="result-icon" aria-hidden="true">
            {isCorrect ? '✅' : '❌'}
          </div>
          <div className="result-text">
            <h2>{isCorrect ? 'Correct!' : 'Incorrect'}</h2>
            {!isCorrect && (
              <p className="correct-answer">
                The correct answer was: <strong>{correctAnswer}</strong>
              </p>
            )}
          </div>
        </div>
        
        <div className="question-explanation">
          <p>{currentQuestion.explanation}</p>
        </div>
        
        <div className="feedback-stats">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Score:</span>
              <span className="stat-value">{score}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Progress:</span>
              <span className="stat-value">{currentRound}/{totalRounds}</span>
            </div>
          </div>
        </div>
        
        <div className="feedback-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={continueGame}
            aria-label={currentRound >= totalRounds ? "View final results" : "Continue to next question"}
          >
            {currentRound >= totalRounds ? 'View Results' : 'Next Question'}
          </button>
        </div>
      </div>
    </section>
  );
};
