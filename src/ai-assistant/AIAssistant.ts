import { GameState, PlayerMetrics, AIAssistanceConfig } from '../types/index.js';

export class AIAssistant {
  private playerMetrics!: PlayerMetrics;
  private config!: AIAssistanceConfig;
  private gameHistory: GameState[] = [];
  private lastMoveTime = 0;
  private collisionCount = 0;
  private foodCollected = 0;
  private gameStartTime = 0;
  private hints = [
    "Try to plan your path ahead!",
    "Avoid trapping yourself in corners",
    "Use the walls to help guide your movement",
    "Focus on creating open spaces",
    "Don't rush - smooth movements win games",
    "Watch out for your tail!",
    "Try to move in larger loops",
    "Keep the center area open when possible"
  ];
  private currentHintIndex = 0;
  private isInitialized = false;
  private maxHistorySize = 1000; // Prevent memory issues

  constructor() {
    try {
      this.playerMetrics = {
        averageReactionTime: 0,
        collisionFrequency: 0,
        foodCollectionRate: 0,
        gameSessionLength: 0,
        skillLevel: 'beginner'
      };

      this.config = {
        hintsEnabled: true,
        difficultyAdjustment: true,
        adaptiveSpeed: true,
        assistanceLevel: 'moderate'
      };

      this.gameStartTime = Date.now();
      this.isInitialized = true;
    } catch (error) {
      console.error('AI Assistant initialization failed:', error);
      this.isInitialized = false;
    }
  }

  public initialize(gameState: GameState): void {
    if (!this.isInitialized) {
      console.warn('AI Assistant not properly initialized, skipping initialization');
      return;
    }

    try {
      if (!gameState) {
        console.error('Cannot initialize AI Assistant: invalid game state');
        return;
      }

      this.gameHistory = [gameState];
      this.gameStartTime = Date.now();
      
      try {
        this.updateAIDisplay('ANALYZING');
      } catch (error) {
        console.warn('Failed to update AI display:', error);
      }
      
      // Start providing hints after a short delay
      setTimeout(() => {
        try {
          this.provideInitialHint();
        } catch (error) {
          console.warn('Failed to provide initial hint:', error);
        }
      }, 3000);
    } catch (error) {
      console.error('AI Assistant initialization failed:', error);
    }
  }

  public analyzePlayerPerformance(gameState: GameState): void {
    if (!this.isInitialized) {
      return;
    }

    try {
      if (!gameState) {
        console.warn('Cannot analyze performance: invalid game state');
        return;
      }

      // Prevent memory issues by limiting history size
      if (this.gameHistory.length >= this.maxHistorySize) {
        this.gameHistory = this.gameHistory.slice(-Math.floor(this.maxHistorySize / 2));
      }

      this.gameHistory.push(gameState);
      
      // Track reaction time with error handling
      try {
        const currentTime = Date.now();
        if (this.lastMoveTime > 0 && currentTime > this.lastMoveTime) {
          const reactionTime = currentTime - this.lastMoveTime;
          if (reactionTime > 0 && reactionTime < 10000) { // Sanity check
            this.playerMetrics.averageReactionTime = 
              (this.playerMetrics.averageReactionTime + reactionTime) / 2;
          }
        }
        this.lastMoveTime = currentTime;
      } catch (error) {
        console.warn('Failed to track reaction time:', error);
      }

      // Track food collection with validation
      try {
        const expectedScore = this.foodCollected * 10;
        if (typeof gameState.score === 'number' && gameState.score > expectedScore) {
          this.foodCollected++;
          this.updateFoodCollectionRate();
        }
      } catch (error) {
        console.warn('Failed to track food collection:', error);
      }

      // Track collisions with validation
      try {
        if (gameState.isGameOver && !this.isCollisionCounted()) {
          this.collisionCount++;
          const historyLength = Math.max(this.gameHistory.length, 1);
          this.playerMetrics.collisionFrequency = 
            this.collisionCount / (historyLength / 100);
        }
      } catch (error) {
        console.warn('Failed to track collisions:', error);
      }

      // Update skill level
      try {
        this.updateSkillLevel();
      } catch (error) {
        console.warn('Failed to update skill level:', error);
      }
      
      // Provide contextual hints
      try {
        if (this.shouldProvideHint(gameState)) {
          this.provideContextualHints(gameState);
        }
      } catch (error) {
        console.warn('Failed to provide contextual hints:', error);
      }
    } catch (error) {
      console.error('Player performance analysis failed:', error);
    }
  }

  private isCollisionCounted(): boolean {
    // Simple check to avoid counting the same collision multiple times
    return this.gameHistory.length > 1 && 
           this.gameHistory[this.gameHistory.length - 2].isGameOver;
  }

  private updateFoodCollectionRate(): void {
    try {
      const currentTime = Date.now();
      if (currentTime <= this.gameStartTime) {
        console.warn('Invalid time calculation for food collection rate');
        return;
      }

      const gameTime = (currentTime - this.gameStartTime) / 1000;
      if (gameTime > 0) {
        this.playerMetrics.foodCollectionRate = this.foodCollected / gameTime;
      }
    } catch (error) {
      console.warn('Failed to update food collection rate:', error);
    }
  }

  private updateSkillLevel(): void {
    try {
      const latestState = this.gameHistory[this.gameHistory.length - 1];
      if (!latestState || typeof latestState.score !== 'number') {
        return;
      }

      const score = latestState.score;
      const collisionFreq = this.playerMetrics.collisionFrequency;
      
      if (score >= 100 && collisionFreq < 0.3) {
        this.playerMetrics.skillLevel = 'advanced';
      } else if (score >= 50 && collisionFreq < 0.5) {
        this.playerMetrics.skillLevel = 'intermediate';
      } else {
        this.playerMetrics.skillLevel = 'beginner';
      }
      
      try {
        this.updateAIDisplay(this.playerMetrics.skillLevel.toUpperCase());
      } catch (error) {
        console.warn('Failed to update AI display:', error);
      }
    } catch (error) {
      console.warn('Failed to update skill level:', error);
    }
  }

  private shouldProvideHint(gameState: GameState): boolean {
    try {
      if (!gameState || !gameState.snake || !gameState.snake.segments || gameState.snake.segments.length === 0) {
        return false;
      }

      const snake = gameState.snake;
      const head = snake.segments[0];
      
      if (!head || typeof head.x !== 'number' || typeof head.y !== 'number') {
        return false;
      }
      
      // Check if player is in a dangerous situation
      const nearWall = head.x <= 1 || head.x >= 19 || head.y <= 1 || head.y >= 19;
      const longSnake = snake.segments.length > 10;
      const lowScore = typeof gameState.score === 'number' && gameState.score < 30;
      
      return nearWall || (longSnake && Math.random() < 0.1) || (lowScore && Math.random() < 0.05);
    } catch (error) {
      console.warn('Failed to determine if hint should be provided:', error);
      return false;
    }
  }

  public provideContextualHints(gameState: GameState): void {
    if (!this.config.hintsEnabled || !this.isInitialized) return;

    try {
      if (!gameState || !gameState.snake || !gameState.snake.segments || gameState.snake.segments.length === 0) {
        return;
      }

      const snake = gameState.snake;
      const head = snake.segments[0];
      
      if (!head || typeof head.x !== 'number' || typeof head.y !== 'number') {
        return;
      }

      let hint = "";

      // Analyze current situation
      if (head.x <= 2 || head.x >= 18 || head.y <= 2 || head.y >= 18) {
        hint = "Careful near the walls! Plan your escape route.";
      } else if (snake.segments.length > 15) {
        hint = "Great job growing! Watch out for your own tail.";
      } else if (typeof gameState.score === 'number' && gameState.score === 0) {
        hint = "Welcome! Use arrow keys to collect the red food.";
      } else {
        if (this.currentHintIndex >= 0 && this.currentHintIndex < this.hints.length) {
          hint = this.hints[this.currentHintIndex];
          this.currentHintIndex = (this.currentHintIndex + 1) % this.hints.length;
        } else {
          hint = "Keep playing to improve your skills!";
          this.currentHintIndex = 0;
        }
      }

      this.displayHint(hint);
    } catch (error) {
      console.warn('Failed to provide contextual hints:', error);
    }
  }

  private provideInitialHint(): void {
    try {
      this.displayHint("AI Assistant active! I'll help you improve your game.");
    } catch (error) {
      console.warn('Failed to provide initial hint:', error);
    }
  }

  private displayHint(hint: string): void {
    try {
      if (typeof hint !== 'string' || hint.length === 0) {
        return;
      }

      const hintElement = document.getElementById('aiHint');
      if (!hintElement) {
        console.warn('AI hint element not found in DOM');
        return;
      }

      hintElement.textContent = hint;
      
      // Apply animation with error handling
      try {
        hintElement.style.animation = 'none';
        setTimeout(() => {
          if (hintElement && hintElement.style) {
            hintElement.style.animation = 'pulse 0.5s ease-in-out';
          }
        }, 10);
      } catch (error) {
        console.warn('Failed to apply hint animation:', error);
      }
    } catch (error) {
      console.warn('Failed to display hint:', error);
    }
  }

  private updateAIDisplay(level: string): void {
    try {
      if (typeof level !== 'string') {
        level = 'UNKNOWN';
      }

      const aiLevelElement = document.getElementById('aiLevel');
      if (aiLevelElement) {
        aiLevelElement.textContent = level;
      }
    } catch (error) {
      console.warn('Failed to update AI display:', error);
    }
  }

  public adjustDifficulty(currentParams: { frameRate: number, boardWidth: number, boardHeight: number, gridSize: number }): { frameRate: number, boardWidth: number, boardHeight: number, gridSize: number } {
    if (!this.config.difficultyAdjustment || !this.isInitialized) {
      return currentParams;
    }

    try {
      if (!currentParams || typeof currentParams.frameRate !== 'number') {
        console.warn('Invalid parameters for difficulty adjustment');
        return currentParams;
      }

      const adjustedParams = { ...currentParams };
      const skillLevel = this.playerMetrics.skillLevel;
      const collisionFreq = this.playerMetrics.collisionFrequency;
      const reactionTime = this.playerMetrics.averageReactionTime;
      const foodRate = this.playerMetrics.foodCollectionRate;

      // Validate metrics before using them
      const validCollisionFreq = typeof collisionFreq === 'number' && !isNaN(collisionFreq) ? collisionFreq : 0;
      const validReactionTime = typeof reactionTime === 'number' && !isNaN(reactionTime) ? reactionTime : 1000;
      const validFoodRate = typeof foodRate === 'number' && !isNaN(foodRate) ? foodRate : 0;

      // Adjust frame rate (speed) based on performance
      if (skillLevel === 'beginner' || validCollisionFreq > 0.6) {
        // Slow down for struggling players
        adjustedParams.frameRate = Math.max(4, currentParams.frameRate - 2);
        this.displayHint("Game speed reduced to help you learn!");
      } else if (skillLevel === 'advanced' && validCollisionFreq < 0.2 && validFoodRate > 0.15) {
        // Speed up for skilled players
        adjustedParams.frameRate = Math.min(12, currentParams.frameRate + 1);
        this.displayHint("Game speed increased for more challenge!");
      } else if (skillLevel === 'intermediate' && validReactionTime < 500 && validCollisionFreq < 0.4) {
        // Moderate increase for improving players
        adjustedParams.frameRate = Math.min(10, currentParams.frameRate + 0.5);
      }

      // Adjust board size for extreme cases
      if (skillLevel === 'beginner' && validCollisionFreq > 0.8) {
        // Larger board for very struggling players
        adjustedParams.boardWidth = Math.min(500, currentParams.boardWidth + 40);
        adjustedParams.boardHeight = Math.min(500, currentParams.boardHeight + 40);
        this.displayHint("Board size increased to give you more room!");
      } else if (skillLevel === 'advanced' && validCollisionFreq < 0.1) {
        // Smaller board for very skilled players
        adjustedParams.boardWidth = Math.max(300, currentParams.boardWidth - 20);
        adjustedParams.boardHeight = Math.max(300, currentParams.boardHeight - 20);
        this.displayHint("Board size reduced for extra challenge!");
      }

      return adjustedParams;
    } catch (error) {
      console.error('Difficulty adjustment failed:', error);
      return currentParams;
    }
  }

  public getAssistanceRecommendations(): string[] {
    if (!this.isInitialized) {
      return [];
    }

    try {
      const recommendations = [];
      
      const collisionFreq = this.playerMetrics.collisionFrequency;
      const foodRate = this.playerMetrics.foodCollectionRate;
      const reactionTime = this.playerMetrics.averageReactionTime;

      if (typeof collisionFreq === 'number' && collisionFreq > 0.5) {
        recommendations.push("Try moving more slowly and planning ahead");
      }
      
      if (typeof foodRate === 'number' && foodRate < 0.1) {
        recommendations.push("Focus on collecting food more efficiently");
      }
      
      if (typeof reactionTime === 'number' && reactionTime > 1000) {
        recommendations.push("Try to react more quickly to avoid obstacles");
      }
      
      return recommendations;
    } catch (error) {
      console.warn('Failed to get assistance recommendations:', error);
      return [];
    }
  }

  public reset(): void {
    try {
      this.gameHistory = [];
      this.collisionCount = 0;
      this.foodCollected = 0;
      this.gameStartTime = Date.now();
      this.currentHintIndex = 0;
      this.playerMetrics = {
        averageReactionTime: 0,
        collisionFrequency: 0,
        foodCollectionRate: 0,
        gameSessionLength: 0,
        skillLevel: 'beginner'
      };
      
      try {
        this.updateAIDisplay('ANALYZING');
        this.displayHint('New game started! Good luck!');
      } catch (error) {
        console.warn('Failed to update displays during reset:', error);
      }
    } catch (error) {
      console.error('AI Assistant reset failed:', error);
    }
  }

  public enableDifficultyAdjustment(enabled: boolean): void {
    this.config.difficultyAdjustment = enabled;
    this.config.adaptiveSpeed = enabled;
  }

  public getDifficultyAdjustmentStatus(): boolean {
    return this.config.difficultyAdjustment;
  }

  public getPlayerMetrics(): PlayerMetrics {
    return { ...this.playerMetrics };
  }
}