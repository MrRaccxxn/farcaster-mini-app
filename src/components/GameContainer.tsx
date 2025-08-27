/**
 * FarGuesser Lite - Game Container Component
 */

import React from "react";
import { useGame } from "../contexts/GameContext";
import { GAME_STATES } from "../lib/gameEngine";
import { StartScreen } from "./screens/StartScreen";
import { GameHeader } from "./ui/GameHeader";
import { LoadingScreen } from "./screens/LoadingScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { FeedbackScreen } from "./screens/FeedbackScreen";
import { GameOverScreen } from "./screens/GameOverScreen";

export const GameContainer: React.FC = () => {
  const { gameState, error } = useGame();

  const renderCurrentScreen = () => {
    if (error) {
      return (
        <div className="error-screen">
          <div className="error-container">
            <h2>Game Error</h2>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }

    switch (gameState) {
      case GAME_STATES.IDLE:
        return <StartScreen />;
      case GAME_STATES.LOADING:
        return <LoadingScreen />;
      case GAME_STATES.PLAYING:
        return <PlayScreen />;
      case GAME_STATES.FEEDBACK:
        return <FeedbackScreen />;
      case GAME_STATES.GAME_OVER:
        return <GameOverScreen />;
      default:
        return <StartScreen />;
    }
  };

  return (
    <div className="game-container">
      <GameHeader />
      <main className="game-main" role="main">
        {renderCurrentScreen()}
      </main>
    </div>
  );
};
