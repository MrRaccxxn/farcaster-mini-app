/**
 * FarGuesser Lite - Main Game Component
 */

import React from "react";
import { GameProvider } from "../contexts/GameContext";
import "./FarGuesser.css";
import { GameContainer } from "./GameContainer";

export const FarGuesser: React.FC = () => {
  return (
    <GameProvider>
      <div className="farguesser-app">
        <GameContainer />
      </div>
    </GameProvider>
  );
};
