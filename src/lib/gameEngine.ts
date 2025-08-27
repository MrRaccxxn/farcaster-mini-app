/**
 * FarGuesser Lite - Core Game Engine (TypeScript)
 * A fast-paced guessing game for Farcaster
 */

import type {
  Question,
  QuestionsData,
  GameConfig,
  GameState,
  GameStats,
  GameProgress,
  GameAnalytics,
  AnswerOption,
  GameEvents,
  GameEventCallback
} from '../types/game';

// Game Constants
export const GAME_CONFIG: GameConfig = {
  TIMER_DURATION: 30, // seconds
  TOTAL_ROUNDS: 5,
  POINTS_PER_CORRECT: 1,
  QUESTION_DISPLAY_DELAY: 500, // ms
  FEEDBACK_DISPLAY_DURATION: 1500, // ms
  ANIMATION_DURATION: 250 // ms
};

// Game States
export const GAME_STATES = {
  IDLE: 'idle' as const,
  LOADING: 'loading' as const,
  PLAYING: 'playing' as const,
  FEEDBACK: 'feedback' as const,
  GAME_OVER: 'game_over' as const
};

/**
 * Core GameEngine class managing all game logic and state transitions
 */
export class GameEngine {
  private state: GameState = GAME_STATES.IDLE;
  private currentRound = 0;
  private score = 0;
  private currentQuestion: Question | null = null;
  private timeRemaining = GAME_CONFIG.TIMER_DURATION;
  private isGameActive = false;
  // Removed lastAnswerCorrect as it's tracked in the React context
  
  private questions: Question[] = [];
  private usedQuestionIds = new Set<number>();
  private highScore: number;
  
  // Timer variables
  private timerStartTime = 0;
  private timerInterval: number | null = null;
  private timerAnimationFrame: number | null = null;
  
  // Event listeners storage for cleanup
  private eventListeners = new Map<keyof GameEvents, GameEventCallback[]>();
  
  // Performance tracking
  private performanceMetrics = {
    gameStartTime: 0,
    questionStartTimes: [] as number[],
    answerTimes: [] as number[]
  };

  constructor() {
    this.highScore = this.loadHighScore();
  }

  /**
   * Reset game state to initial values
   */
  reset(): void {
    this.state = GAME_STATES.IDLE;
    this.currentRound = 0;
    this.score = 0;
    this.currentQuestion = null;
    this.timeRemaining = GAME_CONFIG.TIMER_DURATION;
    this.isGameActive = false;
    
    // Clear timers
    this.clearTimer();
    
    // Reset used questions for new game
    this.usedQuestionIds.clear();
    
    // Reset performance metrics
    this.performanceMetrics = {
      gameStartTime: 0,
      questionStartTimes: [],
      answerTimes: []
    };
  }

  /**
   * Validate state transition
   */
  private canTransitionTo(newState: GameState): boolean {
    const validTransitions: Record<GameState, GameState[]> = {
      [GAME_STATES.IDLE]: [GAME_STATES.LOADING],
      [GAME_STATES.LOADING]: [GAME_STATES.PLAYING, GAME_STATES.IDLE],
      [GAME_STATES.PLAYING]: [GAME_STATES.FEEDBACK, GAME_STATES.GAME_OVER, GAME_STATES.IDLE],
      [GAME_STATES.FEEDBACK]: [GAME_STATES.PLAYING, GAME_STATES.GAME_OVER],
      [GAME_STATES.GAME_OVER]: [GAME_STATES.IDLE]
    };
    
    return validTransitions[this.state]?.includes(newState) || false;
  }

  /**
   * Transition to new game state with validation
   */
  private transitionTo(newState: GameState, data: any = {}): boolean {
    if (!this.canTransitionTo(newState)) {
      console.warn(`Invalid state transition from ${this.state} to ${newState}`);
      return false;
    }
    
    const previousState = this.state;
    this.state = newState;
    
    // Emit state change event
    this.emit('stateChange', {
      previousState,
      currentState: newState,
      data
    });
    
    // Handle state-specific logic
    this.handleStateEnter(newState, data);
    
    return true;
  }

  /**
   * Handle entering a new state
   */
  private handleStateEnter(state: GameState, _data: any): void {
    switch (state) {
      case GAME_STATES.IDLE:
        this.isGameActive = false;
        this.clearTimer();
        break;
        
      case GAME_STATES.LOADING:
        this.isGameActive = false;
        break;
        
      case GAME_STATES.PLAYING:
        this.isGameActive = true;
        this.startTimer();
        break;
        
      case GAME_STATES.FEEDBACK:
        this.isGameActive = false;
        this.clearTimer();
        break;
        
      case GAME_STATES.GAME_OVER:
        this.isGameActive = false;
        this.clearTimer();
        this.updateHighScore();
        break;
    }
  }

  /**
   * Start the countdown timer
   */
  private startTimer(): void {
    this.clearTimer();
    this.timerStartTime = performance.now();
    this.timeRemaining = GAME_CONFIG.TIMER_DURATION;
    
    // Record performance metric
    this.performanceMetrics.questionStartTimes[this.currentRound - 1] = this.timerStartTime;
    
    // Use requestAnimationFrame for smooth timer updates
    const updateTimer = () => {
      if (this.state !== GAME_STATES.PLAYING) {
        return;
      }
      
      const elapsed = performance.now() - this.timerStartTime;
      this.timeRemaining = Math.max(0, GAME_CONFIG.TIMER_DURATION - (elapsed / 1000));
      
      if (this.timeRemaining <= 0) {
        this.handleTimeUp();
      } else {
        this.timerAnimationFrame = requestAnimationFrame(updateTimer);
      }
    };
    
    this.timerAnimationFrame = requestAnimationFrame(updateTimer);
  }

  /**
   * Clear all timer-related intervals and frames
   */
  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    if (this.timerAnimationFrame) {
      cancelAnimationFrame(this.timerAnimationFrame);
      this.timerAnimationFrame = null;
    }
  }

  /**
   * Handle timer expiration
   */
  private handleTimeUp(): void {
    this.clearTimer();
    this.timeRemaining = 0;
    
    // Record performance metric
    this.performanceMetrics.answerTimes[this.currentRound - 1] = GAME_CONFIG.TIMER_DURATION;
    
    // Auto-submit with no answer (incorrect)
    this.handleAnswer(-1); // -1 indicates timeout
  }

  /**
   * Load questions from JSON file
   */
  async loadQuestions(): Promise<boolean> {
    try {
      this.emit('loadingStart', undefined);
      
      const response = await fetch('/questions.json');
      
      if (!response.ok) {
        throw new Error(`Failed to load questions: ${response.status} ${response.statusText}`);
      }
      
      const data: QuestionsData = await response.json();
      
      // Validate questions data
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error('Invalid questions data format');
      }
      
      if (data.questions.length < GAME_CONFIG.TOTAL_ROUNDS) {
        throw new Error(`Insufficient questions: need at least ${GAME_CONFIG.TOTAL_ROUNDS}, got ${data.questions.length}`);
      }
      
      // Validate each question object
      const requiredFields: (keyof Question)[] = ['id', 'category', 'imageUrl', 'imageAlt', 'question', 'answers', 'correctIndex'];
      for (const question of data.questions) {
        for (const field of requiredFields) {
          if (!(field in question)) {
            throw new Error(`Question ${question.id || 'unknown'} missing required field: ${field}`);
          }
        }
        
        // Validate answers array
        if (!Array.isArray(question.answers) || question.answers.length !== 4) {
          throw new Error(`Question ${question.id} must have exactly 4 answers`);
        }
        
        // Validate correctIndex
        if (typeof question.correctIndex !== 'number' || 
            question.correctIndex < 0 || 
            question.correctIndex > 3) {
          throw new Error(`Question ${question.id} has invalid correctIndex: ${question.correctIndex}`);
        }
      }
      
      this.questions = data.questions;
      this.usedQuestionIds.clear(); // Reset used questions for new data
      
      this.emit('questionsLoaded', { 
        count: this.questions.length,
        metadata: data.metadata 
      });
      
      return true;
      
    } catch (error) {
      console.error('Error loading questions:', error);
      this.emit('loadingError', { error: (error as Error).message });
      return false;
    }
  }

  /**
   * Select a random question that hasn't been used recently
   */
  private selectRandomQuestion(): Question | null {
    if (!this.questions.length) {
      console.error('No questions available');
      return null;
    }
    
    // Get available questions (not recently used)
    const availableQuestions = this.questions.filter(q => !this.usedQuestionIds.has(q.id));
    
    // If we've used all questions, reset the used set (but keep current question)
    if (availableQuestions.length === 0) {
      this.usedQuestionIds.clear();
      if (this.currentQuestion) {
        this.usedQuestionIds.add(this.currentQuestion.id);
      }
      
      // Get available questions again
      const resetAvailableQuestions = this.questions.filter(q => !this.usedQuestionIds.has(q.id));
      
      if (resetAvailableQuestions.length === 0) {
        console.error('No questions available after reset');
        return null;
      }
      
      return this.selectFromArray(resetAvailableQuestions);
    }
    
    return this.selectFromArray(availableQuestions);
  }

  /**
   * Select random question from array using Fisher-Yates algorithm
   */
  private selectFromArray(questions: Question[]): Question {
    // Use crypto.getRandomValues for better randomness if available
    let randomIndex: number;
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      randomIndex = array[0] % questions.length;
    } else {
      // Fallback to Math.random
      randomIndex = Math.floor(Math.random() * questions.length);
    }
    
    const selectedQuestion = questions[randomIndex];
    
    // Mark question as used
    this.usedQuestionIds.add(selectedQuestion.id);
    
    return selectedQuestion;
  }

  /**
   * Preload question image for smooth display
   */
  private async preloadQuestionImage(question: Question): Promise<boolean> {
    return new Promise((resolve) => {
      const img = new Image();
      
      // Set up timeout for image loading
      const timeout = setTimeout(() => {
        console.warn(`Image preload timeout for question ${question.id}`);
        resolve(false);
      }, 5000); // 5 second timeout
      
      img.onload = () => {
        clearTimeout(timeout);
        resolve(true);
      };
      
      img.onerror = () => {
        clearTimeout(timeout);
        console.warn(`Failed to preload image for question ${question.id}:`, question.imageUrl);
        resolve(false); // Continue even if image fails to load
      };
      
      img.src = question.imageUrl;
    });
  }

  /**
   * Get next question for the game
   */
  private async getNextQuestion(): Promise<Question | null> {
    // Check if we've completed all rounds
    if (this.currentRound >= GAME_CONFIG.TOTAL_ROUNDS) {
      return null;
    }
    
    // Ensure questions are loaded
    if (!this.questions.length) {
      const loaded = await this.loadQuestions();
      if (!loaded) {
        return null;
      }
    }
    
    // Select next question
    const question = this.selectRandomQuestion();
    
    if (!question) {
      console.error('Could not select a question');
      return null;
    }
    
    // Preload the question image
    await this.preloadQuestionImage(question);
    
    return question;
  }

  /**
   * Start a new question round
   */
  async startNextQuestion(): Promise<boolean> {
    if (this.state !== GAME_STATES.LOADING && this.state !== GAME_STATES.FEEDBACK) {
      console.warn('Cannot start question from current state:', this.state);
      return false;
    }
    
    // Get next question
    const question = await this.getNextQuestion();
    
    if (!question) {
      // No more questions, end game
      this.transitionTo(GAME_STATES.GAME_OVER);
      return false;
    }
    
    // Increment round counter
    this.currentRound++;
    this.currentQuestion = question;
    
    // Emit question ready event
    this.emit('questionReady', {
      question,
      round: this.currentRound,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS
    });
    
    // Transition to playing state (this will start the timer)
    this.transitionTo(GAME_STATES.PLAYING);
    
    return true;
  }

  /**
   * Handle answer selection
   */
  handleAnswer(answerIndex: number): void {
    if (this.state !== GAME_STATES.PLAYING || !this.currentQuestion) {
      return;
    }
    
    const answerTime = (performance.now() - this.timerStartTime) / 1000;
    this.performanceMetrics.answerTimes[this.currentRound - 1] = answerTime;
    
    const isCorrect = answerIndex === this.currentQuestion.correctIndex;
    const isTimeout = answerIndex === -1;
    
    // Update score
    if (isCorrect) {
      this.score += GAME_CONFIG.POINTS_PER_CORRECT;
    }
    
    // Answer result is handled by React context
    
    // Emit answer event
    this.emit('answerSelected', {
      answerIndex,
      isCorrect,
      isTimeout,
      answerTime,
      currentQuestion: this.currentQuestion,
      score: this.score
    });
    
    // Transition to feedback state
    this.transitionTo(GAME_STATES.FEEDBACK, {
      answerIndex,
      isCorrect,
      isTimeout,
      answerTime
    });
  }

  /**
   * Start a new game
   */
  async startGame(): Promise<boolean> {
    // Reset game state
    this.reset();
    
    // Record game start time
    this.performanceMetrics.gameStartTime = performance.now();
    
    // Transition to loading state
    if (!this.transitionTo(GAME_STATES.LOADING)) {
      return false;
    }
    
    // Load questions if not already loaded
    if (!this.questions.length) {
      const loaded = await this.loadQuestions();
      if (!loaded) {
        this.transitionTo(GAME_STATES.IDLE);
        return false;
      }
    }
    
    // Start first question
    const started = await this.startNextQuestion();
    if (!started) {
      this.transitionTo(GAME_STATES.IDLE);
      return false;
    }
    
    // Emit game started event
    this.emit('gameStarted', {
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      questionsAvailable: this.questions.length
    });
    
    return true;
  }

  /**
   * Continue to next question after feedback
   */
  async continueGame(): Promise<boolean> {
    if (this.state !== GAME_STATES.FEEDBACK) {
      console.warn('Cannot continue from current state:', this.state);
      return false;
    }
    
    // Check if game should end
    if (this.currentRound >= GAME_CONFIG.TOTAL_ROUNDS) {
      this.transitionTo(GAME_STATES.GAME_OVER);
      return true;
    }
    
    // Brief transition to loading state
    this.transitionTo(GAME_STATES.LOADING);
    
    // Add small delay for better UX (allows feedback to be seen)
    await new Promise(resolve => setTimeout(resolve, GAME_CONFIG.QUESTION_DISPLAY_DELAY));
    
    // Start next question
    const started = await this.startNextQuestion();
    if (!started) {
      this.transitionTo(GAME_STATES.GAME_OVER);
    }
    
    return started;
  }

  /**
   * End the current game
   */
  endGame(reason = 'completed'): void {
    this.clearTimer();
    
    // Calculate final statistics
    const gameEndTime = performance.now();
    const totalGameTime = gameEndTime - this.performanceMetrics.gameStartTime;
    
    const finalStats = {
      score: this.score,
      highScore: Math.max(this.score, this.highScore),
      totalRounds: this.currentRound,
      maxRounds: GAME_CONFIG.TOTAL_ROUNDS,
      totalGameTime: totalGameTime / 1000, // Convert to seconds
      averageAnswerTime: this.performanceMetrics.answerTimes.length > 0
        ? this.performanceMetrics.answerTimes.reduce((a, b) => a + b, 0) / this.performanceMetrics.answerTimes.length
        : 0,
      reason
    };
    
    // Emit game ended event
    this.emit('gameEnded', finalStats);
    
    // Transition to game over state
    this.transitionTo(GAME_STATES.GAME_OVER, finalStats);
  }

  /**
   * Load high score from localStorage
   */
  private loadHighScore(): number {
    try {
      const saved = localStorage.getItem('farguesser-high-score');
      return saved ? parseInt(saved, 10) : 0;
    } catch (error) {
      console.warn('Could not load high score from localStorage:', error);
      return 0;
    }
  }

  /**
   * Save high score to localStorage
   */
  private saveHighScore(score: number): void {
    try {
      localStorage.setItem('farguesser-high-score', score.toString());
      this.highScore = score;
      
      // Emit high score event
      this.emit('highScoreUpdated', { score });
    } catch (error) {
      console.warn('Could not save high score to localStorage:', error);
    }
  }

  /**
   * Update high score if current score is higher
   */
  private updateHighScore(): void {
    if (this.score > this.highScore) {
      this.saveHighScore(this.score);
    }
  }

  /**
   * Get shuffled answers for display
   */
  getShuffledAnswers(question: Question): AnswerOption[] {
    if (!question || !question.answers) {
      return [];
    }
    
    // Create array of answer objects with original indices
    const answersWithIndices: AnswerOption[] = question.answers.map((answer, index) => ({
      text: answer,
      originalIndex: index,
      isCorrect: index === question.correctIndex
    }));
    
    // Fisher-Yates shuffle algorithm
    const shuffled = [...answersWithIndices];
    for (let i = shuffled.length - 1; i > 0; i--) {
      let j: number;
      if (window.crypto && window.crypto.getRandomValues) {
        const array = new Uint32Array(1);
        window.crypto.getRandomValues(array);
        j = array[0] % (i + 1);
      } else {
        j = Math.floor(Math.random() * (i + 1));
      }
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled;
  }

  /**
   * Get current game statistics
   */
  getStats(): GameStats {
    return {
      currentRound: this.currentRound,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      score: this.score,
      highScore: this.highScore,
      timeRemaining: this.timeRemaining,
      isGameActive: this.isGameActive,
      state: this.state,
      questionsRemaining: this.questions.length - this.usedQuestionIds.size,
      averageAnswerTime: this.performanceMetrics.answerTimes.length > 0 
        ? this.performanceMetrics.answerTimes.reduce((a, b) => a + b, 0) / this.performanceMetrics.answerTimes.length 
        : 0
    };
  }

  /**
   * Get current game progress
   */
  getProgress(): GameProgress {
    return {
      currentRound: this.currentRound,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      progressPercent: (this.currentRound / GAME_CONFIG.TOTAL_ROUNDS) * 100,
      questionsRemaining: GAME_CONFIG.TOTAL_ROUNDS - this.currentRound,
      timeRemaining: this.timeRemaining,
      isActive: this.isGameActive,
      state: this.state
    };
  }

  /**
   * Get detailed game analytics
   */
  getAnalytics(): GameAnalytics {
    const correctAnswers = this.performanceMetrics.answerTimes.length;
    const totalQuestions = this.currentRound;
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    
    return {
      score: this.score,
      accuracy: accuracy,
      totalQuestions: totalQuestions,
      correctAnswers: correctAnswers,
      averageAnswerTime: this.performanceMetrics.answerTimes.length > 0
        ? this.performanceMetrics.answerTimes.reduce((a, b) => a + b, 0) / this.performanceMetrics.answerTimes.length
        : 0,
      fastestAnswer: this.performanceMetrics.answerTimes.length > 0
        ? Math.min(...this.performanceMetrics.answerTimes)
        : 0,
      slowestAnswer: this.performanceMetrics.answerTimes.length > 0
        ? Math.max(...this.performanceMetrics.answerTimes)
        : 0,
      gameStartTime: this.performanceMetrics.gameStartTime,
      questionStartTimes: [...this.performanceMetrics.questionStartTimes],
      answerTimes: [...this.performanceMetrics.answerTimes]
    };
  }

  /**
   * Simple event emitter implementation
   */
  private emit<K extends keyof GameEvents>(event: K, data: GameEvents[K]): void {
    const listeners = this.eventListeners.get(event) || [];
    listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    });
  }

  /**
   * Add event listener
   */
  on<K extends keyof GameEvents>(event: K, callback: GameEventCallback<GameEvents[K]>): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  /**
   * Remove event listener
   */
  off<K extends keyof GameEvents>(event: K, callback: GameEventCallback<GameEvents[K]>): void {
    const listeners = this.eventListeners.get(event) || [];
    const index = listeners.indexOf(callback);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  /**
   * Cleanup method for destroying the game instance
   */
  destroy(): void {
    this.clearTimer();
    this.eventListeners.clear();
    this.questions = [];
    this.usedQuestionIds.clear();
    
    // Clear performance metrics
    this.performanceMetrics = {
      gameStartTime: 0,
      questionStartTimes: [],
      answerTimes: []
    };
  }

  // Getters for component access
  get currentGameQuestion(): Question | null {
    return this.currentQuestion;
  }

  get currentGameState(): GameState {
    return this.state;
  }

  get currentScore(): number {
    return this.score;
  }

  get currentHighScore(): number {
    return this.highScore;
  }

  get currentTimeRemaining(): number {
    return this.timeRemaining;
  }

  get currentRoundNumber(): number {
    return this.currentRound;
  }
}
