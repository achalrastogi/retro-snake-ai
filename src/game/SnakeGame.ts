import { Direction, GameState, GameConfig, Position, Snake } from '../types/index.js';

export class SnakeGame {
  private config: GameConfig;
  private gameState: GameState;
  private onFoodEatenCallback: (() => void) | null = null;
  private onGameOverCallback: (() => void) | null = null;

  constructor(config: GameConfig) {
    if (!config) {
      throw new Error('GameConfig is required for SnakeGame');
    }

    if (config.gridSize <= 0 || config.boardWidth <= 0 || config.boardHeight <= 0) {
      throw new Error('Invalid GameConfig: dimensions must be positive');
    }

    this.config = config;
    
    try {
      this.gameState = this.initializeGameState();
    } catch (error) {
      console.error('Failed to initialize game state:', error);
      throw new Error('Failed to initialize SnakeGame');
    }
  }

  private initializeGameState(): GameState {
    try {
      const centerX = Math.floor(this.config.boardWidth / (2 * this.config.gridSize));
      const centerY = Math.floor(this.config.boardHeight / (2 * this.config.gridSize));

      // Validate calculated center position
      if (centerX < 0 || centerY < 0) {
        throw new Error('Invalid center position calculated');
      }

      const snake: Snake = {
        segments: [{ x: centerX, y: centerY }],
        direction: Direction.RIGHT,
        length: 1
      };

      const food = this.generateFood(snake);
      if (!food) {
        throw new Error('Failed to generate initial food');
      }

      return {
        snake,
        food,
        score: 0,
        isGameOver: false,
        isPaused: false,
        waitingForStart: true
      };
    } catch (error) {
      console.error('Error initializing game state:', error);
      throw error;
    }
  }

  private generateFood(snake: Snake): Position {
    if (!snake || !snake.segments || !Array.isArray(snake.segments)) {
      console.error('Invalid snake data for food generation');
      // Return a safe default position
      return { x: 5, y: 5 };
    }

    try {
      const maxX = Math.floor(this.config.boardWidth / this.config.gridSize);
      const maxY = Math.floor(this.config.boardHeight / this.config.gridSize);
      
      if (maxX <= 0 || maxY <= 0) {
        console.error('Invalid board dimensions for food generation');
        return { x: 1, y: 1 };
      }

      let food: Position;
      let attempts = 0;
      const maxAttempts = 100;

      do {
        food = {
          x: Math.floor(Math.random() * maxX),
          y: Math.floor(Math.random() * maxY)
        };
        attempts++;
        
        // Safety check to prevent infinite loop
        if (attempts >= maxAttempts) {
          console.warn('Max attempts reached for food generation, using fallback position');
          // Find first available position
          for (let x = 0; x < maxX; x++) {
            for (let y = 0; y < maxY; y++) {
              const position = { x, y };
              if (!snake.segments.some(segment => segment.x === position.x && segment.y === position.y)) {
                return position;
              }
            }
          }
          // If no position found, return a position outside snake (should not happen in normal gameplay)
          return { x: Math.max(0, maxX - 1), y: Math.max(0, maxY - 1) };
        }
      } while (
        snake.segments.some(segment => segment && segment.x === food.x && segment.y === food.y)
      );

      return food;
    } catch (error) {
      console.error('Error generating food:', error);
      return { x: 5, y: 5 }; // Safe fallback
    }
  }

  public update(): void {
    try {
      if (this.gameState.isGameOver || this.gameState.isPaused || this.gameState.waitingForStart) {
        return;
      }

      this.moveSnake();
      this.checkCollisions();
      this.checkFoodConsumption();
    } catch (error) {
      console.error('Error during game update:', error);
      // Set game over to prevent further updates
      this.gameState.isGameOver = true;
    }
  }

  private moveSnake(): void {
    try {
      if (!this.gameState.snake || !this.gameState.snake.segments || this.gameState.snake.segments.length === 0) {
        throw new Error('Invalid snake state during movement');
      }

      const head = { ...this.gameState.snake.segments[0] };

      if (typeof head.x !== 'number' || typeof head.y !== 'number') {
        throw new Error('Invalid snake head position');
      }

      switch (this.gameState.snake.direction) {
        case Direction.UP:
          head.y -= 1;
          break;
        case Direction.DOWN:
          head.y += 1;
          break;
        case Direction.LEFT:
          head.x -= 1;
          break;
        case Direction.RIGHT:
          head.x += 1;
          break;
        default:
          console.warn('Invalid snake direction:', this.gameState.snake.direction);
          return;
      }

      this.gameState.snake.segments.unshift(head);

      // Remove tail if snake hasn't grown
      if (this.gameState.snake.segments.length > this.gameState.snake.length) {
        this.gameState.snake.segments.pop();
      }
    } catch (error) {
      console.error('Error moving snake:', error);
      throw error;
    }
  }

  private checkCollisions(): void {
    try {
      if (!this.gameState.snake || !this.gameState.snake.segments || this.gameState.snake.segments.length === 0) {
        console.error('Invalid snake state during collision check');
        this.gameState.isGameOver = true;
        if (this.onGameOverCallback) {
          this.onGameOverCallback();
        }
        return;
      }

      const head = this.gameState.snake.segments[0];
      
      if (!head || typeof head.x !== 'number' || typeof head.y !== 'number') {
        console.error('Invalid snake head during collision check');
        this.gameState.isGameOver = true;
        if (this.onGameOverCallback) {
          this.onGameOverCallback();
        }
        return;
      }

      const maxX = Math.floor(this.config.boardWidth / this.config.gridSize);
      const maxY = Math.floor(this.config.boardHeight / this.config.gridSize);

      // Wall collision
      if (head.x < 0 || head.x >= maxX || head.y < 0 || head.y >= maxY) {
        this.gameState.isGameOver = true;
        if (this.onGameOverCallback) {
          this.onGameOverCallback();
        }
        return;
      }

      // Self collision
      for (let i = 1; i < this.gameState.snake.segments.length; i++) {
        const segment = this.gameState.snake.segments[i];
        if (segment && head.x === segment.x && head.y === segment.y) {
          this.gameState.isGameOver = true;
          if (this.onGameOverCallback) {
            this.onGameOverCallback();
          }
          return;
        }
      }
    } catch (error) {
      console.error('Error checking collisions:', error);
      this.gameState.isGameOver = true;
      if (this.onGameOverCallback) {
        this.onGameOverCallback();
      }
    }
  }

  private checkFoodConsumption(): void {
    try {
      if (!this.gameState.snake || !this.gameState.snake.segments || this.gameState.snake.segments.length === 0) {
        return;
      }

      const head = this.gameState.snake.segments[0];
      
      if (!head || !this.gameState.food || 
          typeof head.x !== 'number' || typeof head.y !== 'number' ||
          typeof this.gameState.food.x !== 'number' || typeof this.gameState.food.y !== 'number') {
        return;
      }
      
      if (head.x === this.gameState.food.x && head.y === this.gameState.food.y) {
        this.gameState.snake.length += 1;
        // Use score multiplier from config
        const scoreIncrease = Math.round(10 * this.config.scoreMultiplier);
        this.gameState.score += scoreIncrease;
        
        // Trigger food eaten sound
        if (this.onFoodEatenCallback) {
          this.onFoodEatenCallback();
        }
        
        try {
          this.gameState.food = this.generateFood(this.gameState.snake);
        } catch (error) {
          console.error('Error generating new food:', error);
          // Use fallback food position
          this.gameState.food = { x: 5, y: 5 };
        }
      }
    } catch (error) {
      console.error('Error checking food consumption:', error);
    }
  }

  public changeDirection(direction: Direction): void {
    try {
      if (!direction || !Object.values(Direction).includes(direction)) {
        console.warn('Invalid direction provided:', direction);
        return;
      }

      if (!this.gameState.snake) {
        console.error('Cannot change direction: invalid snake state');
        return;
      }

      // Don't allow direction changes when waiting for start
      if (this.gameState.waitingForStart) {
        return;
      }

      // Prevent immediate reversal
      const currentDirection = this.gameState.snake.direction;
      
      if (
        (currentDirection === Direction.UP && direction === Direction.DOWN) ||
        (currentDirection === Direction.DOWN && direction === Direction.UP) ||
        (currentDirection === Direction.LEFT && direction === Direction.RIGHT) ||
        (currentDirection === Direction.RIGHT && direction === Direction.LEFT)
      ) {
        return;
      }

      this.gameState.snake.direction = direction;
    } catch (error) {
      console.error('Error changing direction:', error);
    }
  }

  public startGame(): void {
    try {
      if (this.gameState.waitingForStart) {
        this.gameState.waitingForStart = false;
      }
    } catch (error) {
      console.error('Error starting game:', error);
    }
  }

  public reset(): void {
    try {
      this.gameState = this.initializeGameState();
    } catch (error) {
      console.error('Error resetting game:', error);
      // Create minimal valid state as fallback
      this.gameState = {
        snake: {
          segments: [{ x: 10, y: 10 }],
          direction: Direction.RIGHT,
          length: 1
        },
        food: { x: 5, y: 5 },
        score: 0,
        isGameOver: false,
        isPaused: false,
        waitingForStart: true
      };
    }
  }

  public getGameState(): GameState {
    try {
      // Return a deep copy to prevent external modification
      return {
        snake: {
          segments: [...this.gameState.snake.segments],
          direction: this.gameState.snake.direction,
          length: this.gameState.snake.length
        },
        food: { ...this.gameState.food },
        score: this.gameState.score,
        isGameOver: this.gameState.isGameOver,
        isPaused: this.gameState.isPaused,
        waitingForStart: this.gameState.waitingForStart
      };
    } catch (error) {
      console.error('Error getting game state:', error);
      // Return minimal valid state
      return {
        snake: {
          segments: [{ x: 0, y: 0 }],
          direction: Direction.RIGHT,
          length: 1
        },
        food: { x: 5, y: 5 },
        score: 0,
        isGameOver: true,
        isPaused: false,
        waitingForStart: true
      };
    }
  }

  public isGameOver(): boolean {
    try {
      return Boolean(this.gameState.isGameOver);
    } catch (error) {
      console.error('Error checking game over state:', error);
      return true; // Safe default
    }
  }

  public getScore(): number {
    try {
      return typeof this.gameState.score === 'number' ? this.gameState.score : 0;
    } catch (error) {
      console.error('Error getting score:', error);
      return 0;
    }
  }

  public isWaitingForStart(): boolean {
    try {
      return Boolean(this.gameState.waitingForStart);
    } catch (error) {
      console.error('Error checking waiting for start state:', error);
      return true; // Safe default
    }
  }

  // Sound callback setters
  public onFoodEaten(callback: () => void): void {
    this.onFoodEatenCallback = callback;
  }

  public onGameOver(callback: () => void): void {
    this.onGameOverCallback = callback;
  }
}