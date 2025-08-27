/**
 * FarGuesser Lite - Game Context Provider
 */

import React, { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { GameEngine, GAME_STATES } from '../lib/gameEngine';
import type { Question, GameState, GameStats, AnswerOption } from '../types/game';

interface GameContextValue {
  // Game state
  gameState: GameState;
  currentQuestion: Question | null;
  currentRound: number;
  totalRounds: number;
  score: number;
  highScore: number;
  timeRemaining: number;
  shuffledAnswers: AnswerOption[];
  lastAnswerCorrect: boolean | null;
  isLoading: boolean;
  error: string | null;
  
  // Game actions
  startGame: () => Promise<void>;
  handleAnswer: (answerIndex: number) => void;
  continueGame: () => Promise<void>;
  restartGame: () => Promise<void>;
  
  // Game info
  getStats: () => GameStats;
}

const GameContext = createContext<GameContextValue | null>(null);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

interface GameProviderProps {
  children: ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const gameEngineRef = useRef<GameEngine | null>(null);
  
  // Game state
  const [gameState, setGameState] = useState<GameState>(GAME_STATES.IDLE);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [shuffledAnswers, setShuffledAnswers] = useState<AnswerOption[]>([]);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize game engine
  useEffect(() => {
    const gameEngine = new GameEngine();
    gameEngineRef.current = gameEngine;
    
    // Set up event listeners
    gameEngine.on('stateChange', ({ currentState }) => {
      setGameState(currentState);
    });
    
    gameEngine.on('questionReady', ({ question, round }) => {
      setCurrentQuestion(question);
      setCurrentRound(round);
      setShuffledAnswers(gameEngine.getShuffledAnswers(question));
    });
    
    gameEngine.on('answerSelected', ({ isCorrect, score: newScore }) => {
      setLastAnswerCorrect(isCorrect);
      setScore(newScore);
    });
    
    gameEngine.on('gameStarted', () => {
      setError(null);
      setIsLoading(false);
    });
    
    gameEngine.on('gameEnded', ({ score: finalScore, highScore: newHighScore }) => {
      setScore(finalScore);
      setHighScore(newHighScore);
    });
    
    gameEngine.on('highScoreUpdated', ({ score: newHighScore }) => {
      setHighScore(newHighScore);
    });
    
    gameEngine.on('loadingStart', () => {
      setIsLoading(true);
      setError(null);
    });
    
    gameEngine.on('loadingError', ({ error: errorMessage }) => {
      setIsLoading(false);
      setError(errorMessage);
    });
    
    gameEngine.on('questionsLoaded', () => {
      setIsLoading(false);
    });
    
    // Initialize with current stats
    const stats = gameEngine.getStats();
    setScore(stats.score);
    setHighScore(stats.highScore);
    setCurrentRound(stats.currentRound);
    setTimeRemaining(stats.timeRemaining);
    
    // Timer update effect
    const timerInterval = setInterval(() => {
      if (gameEngine.currentGameState === GAME_STATES.PLAYING) {
        setTimeRemaining(gameEngine.currentTimeRemaining);
      }
    }, 100); // Update every 100ms for smooth timer display
    
    return () => {
      clearInterval(timerInterval);
      gameEngine.destroy();
    };
  }, []);
  
  // Game actions
  const startGame = async () => {
    if (!gameEngineRef.current) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const success = await gameEngineRef.current.startGame();
      if (!success) {
        setError('Failed to start game');
        setIsLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game');
      setIsLoading(false);
    }
  };
  
  const handleAnswer = (answerIndex: number) => {
    if (!gameEngineRef.current) return;
    
    // Find the original index from the shuffled answers
    const originalIndex = shuffledAnswers[answerIndex]?.originalIndex ?? -1;
    gameEngineRef.current.handleAnswer(originalIndex);
  };
  
  const continueGame = async () => {
    if (!gameEngineRef.current) return;
    
    try {
      await gameEngineRef.current.continueGame();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to continue game');
    }
  };
  
  const restartGame = async () => {
    if (!gameEngineRef.current) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const success = await gameEngineRef.current.startGame();
      if (!success) {
        setError('Failed to restart game');
        setIsLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restart game');
      setIsLoading(false);
    }
  };
  
  const getStats = () => {
    return gameEngineRef.current?.getStats() || {
      currentRound: 0,
      totalRounds: 5,
      score: 0,
      highScore: 0,
      timeRemaining: 30,
      isGameActive: false,
      state: GAME_STATES.IDLE,
      questionsRemaining: 0,
      averageAnswerTime: 0
    };
  };
  
  const contextValue: GameContextValue = {
    // Game state
    gameState,
    currentQuestion,
    currentRound,
    totalRounds: 5,
    score,
    highScore,
    timeRemaining,
    shuffledAnswers,
    lastAnswerCorrect,
    isLoading,
    error,
    
    // Game actions
    startGame,
    handleAnswer,
    continueGame,
    restartGame,
    
    // Game info
    getStats
  };
  
  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
};
