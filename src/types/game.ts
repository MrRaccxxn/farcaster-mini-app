/**
 * FarGuesser Lite - Type Definitions
 */

export interface Question {
  id: number;
  category: 'landmark' | 'city' | 'meme';
  difficulty: 'easy' | 'medium' | 'challenging';
  imageUrl: string;
  imageAlt: string;
  question: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuestionsData {
  version: string;
  metadata: {
    totalQuestions: number;
    categories: string[];
    difficultyDistribution: Record<string, number>;
    lastUpdated: string;
    imageSpecs: {
      format: string;
      maxDimensions: string;
      maxFileSize: string;
    };
  };
  questions: Question[];
}

export interface GameConfig {
  TIMER_DURATION: number;
  TOTAL_ROUNDS: number;
  POINTS_PER_CORRECT: number;
  QUESTION_DISPLAY_DELAY: number;
  FEEDBACK_DISPLAY_DURATION: number;
  ANIMATION_DURATION: number;
}

export type GameState = 'idle' | 'loading' | 'playing' | 'feedback' | 'game_over';

export interface GameStats {
  currentRound: number;
  totalRounds: number;
  score: number;
  highScore: number;
  timeRemaining: number;
  isGameActive: boolean;
  state: GameState;
  questionsRemaining: number;
  averageAnswerTime: number;
}

export interface GameProgress {
  currentRound: number;
  totalRounds: number;
  progressPercent: number;
  questionsRemaining: number;
  timeRemaining: number;
  isActive: boolean;
  state: GameState;
}

export interface GameAnalytics {
  score: number;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  averageAnswerTime: number;
  fastestAnswer: number;
  slowestAnswer: number;
  gameStartTime: number;
  questionStartTimes: number[];
  answerTimes: number[];
}

export interface AnswerOption {
  text: string;
  originalIndex: number;
  isCorrect: boolean;
}

export interface GameEvents {
  stateChange: {
    previousState: GameState;
    currentState: GameState;
    data?: any;
  };
  questionsLoaded: {
    count: number;
    metadata: any;
  };
  questionReady: {
    question: Question;
    round: number;
    totalRounds: number;
  };
  answerSelected: {
    answerIndex: number;
    isCorrect: boolean;
    isTimeout: boolean;
    answerTime: number;
    currentQuestion: Question;
    score: number;
  };
  gameStarted: {
    totalRounds: number;
    questionsAvailable: number;
  };
  gameEnded: {
    score: number;
    highScore: number;
    totalRounds: number;
    maxRounds: number;
    totalGameTime: number;
    averageAnswerTime: number;
    reason: string;
  };
  highScoreUpdated: {
    score: number;
  };
  gamePaused: {
    timeRemaining: number;
    currentRound: number;
  };
  gameResumed: {
    timeRemaining: number;
    currentRound: number;
  };
  questionSkipped: {
    question: Question;
    round: number;
  };
  loadingStart: void;
  loadingError: {
    error: string;
  };
}

export type GameEventCallback<T = any> = (data: T) => void;
