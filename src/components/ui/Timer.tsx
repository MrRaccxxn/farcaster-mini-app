/**
 * FarGuesser Lite - Timer Component
 */

import React from 'react';
import { useGame } from '../../contexts/GameContext';

export const Timer: React.FC = () => {
  const { timeRemaining } = useGame();
  
  const progressPercent = (timeRemaining / 30) * 100;
  const isWarning = timeRemaining <= 10;
  const isCritical = timeRemaining <= 5;
  
  const getTimerClass = () => {
    if (isCritical) return 'timer-critical';
    if (isWarning) return 'timer-warning';
    return '';
  };
  
  return (
    <div className="timer-container" role="timer" aria-live="assertive">
      <div className="timer-display">
        <div className={`timer-value ${getTimerClass()}`}>
          <span aria-label={`${Math.ceil(timeRemaining)} seconds remaining`}>
            {Math.ceil(timeRemaining)}
          </span>
        </div>
        <div className="timer-label">seconds</div>
      </div>
      
      <div className="timer-progress" aria-hidden="true">
        <div 
          className={`timer-progress-bar ${getTimerClass()}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};
