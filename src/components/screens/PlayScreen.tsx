/**
 * FarGuesser Lite - Play Screen Component
 */

import React from "react";
import { useGame } from "../../contexts/GameContext";
import { Timer } from "../ui/Timer";
import { QuestionImage } from "../ui/QuestionImage";
import { AnswerButtons } from "../ui/AnswerButtons";

export const PlayScreen: React.FC = () => {
  const {
    currentQuestion,
    currentRound,
    totalRounds,
    shuffledAnswers,
    handleAnswer,
  } = useGame();

  if (!currentQuestion) {
    return (
      <section className="play-screen" aria-label="Game play screen">
        <div className="loading-message">
          <p>Loading question...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="play-screen" aria-label="Game play screen">
      <div className="question-progress">
        <span className="round-indicator">
          Question {currentRound} of {totalRounds}
        </span>
      </div>

      <Timer />

      <div className="question-container">
        <QuestionImage
          src={currentQuestion.imageUrl}
          alt={currentQuestion.imageAlt}
        />

        <div className="question-text">
          <h2 id="question-title">{currentQuestion.question}</h2>
        </div>
      </div>

      <AnswerButtons
        answers={shuffledAnswers}
        onAnswerSelect={handleAnswer}
        questionId={currentQuestion.id}
      />
    </section>
  );
};
