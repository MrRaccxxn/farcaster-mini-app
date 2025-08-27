/**
 * FarGuesser Lite - Answer Buttons Component
 */

import React, { useState } from 'react';
import type { AnswerOption } from '../../types/game';

interface AnswerButtonsProps {
  answers: AnswerOption[];
  onAnswerSelect: (index: number) => void;
  questionId: number;
}

export const AnswerButtons: React.FC<AnswerButtonsProps> = ({ 
  answers, 
  onAnswerSelect, 
  questionId 
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  
  const handleAnswerClick = (index: number) => {
    if (selectedIndex !== null) return; // Prevent multiple selections
    
    setSelectedIndex(index);
    onAnswerSelect(index);
  };
  
  // Reset selection when question changes
  React.useEffect(() => {
    setSelectedIndex(null);
  }, [questionId]);
  
  if (!answers.length) {
    return (
      <div className="answers-container">
        <p>Loading answers...</p>
      </div>
    );
  }
  
  const answerLetters = ['A', 'B', 'C', 'D'];
  
  return (
    <div 
      className="answers-container" 
      role="group" 
      aria-labelledby="question-title"
      aria-label="Answer options"
    >
      <div className="answers-grid">
        {answers.map((answer, index) => (
          <button
            key={`${questionId}-${index}`}
            type="button"
            className={`answer-btn ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => handleAnswerClick(index)}
            disabled={selectedIndex !== null}
            aria-label={`Option ${answerLetters[index]}: ${answer.text}`}
          >
            <span className="answer-letter" aria-hidden="true">
              {answerLetters[index]}
            </span>
            <span className="answer-text">
              {answer.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
