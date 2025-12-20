import { GameState, GameConfig } from '../types/index.js';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private isContextValid = true;

  constructor(canvas: HTMLCanvasElement, config: GameConfig) {
    if (!canvas) {
      throw new Error('Canvas element is required for Renderer');
    }

    if (!config || config.gridSize <= 0 || config.boardWidth <= 0 || config.boardHeight <= 0) {
      throw new Error('Valid GameConfig is required for Renderer');
    }

    this.canvas = canvas;
    this.config = config;
    
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not get 2D context from canvas - browser may not support Canvas API');
    }
    this.ctx = context;
    
    try {
      // Set up pixelated rendering
      this.ctx.imageSmoothingEnabled = false;
      
      // Test context functionality
      this.ctx.fillStyle = '#000000';
      this.ctx.fillRect(0, 0, 1, 1);
    } catch (error) {
      this.isContextValid = false;
      console.error('Canvas context validation failed:', error);
      throw new Error('Canvas context is not functional');
    }
  }

  public render(gameState: GameState): void {
    if (!this.isContextValid) {
      console.error('Cannot render: canvas context is invalid');
      return;
    }

    if (!gameState) {
      console.error('Cannot render: invalid game state');
      return;
    }

    try {
      this.clear();
      
      if (gameState.waitingForStart) {
        this.drawStartScreen();
      } else {
        if (gameState.food) {
          this.drawFood(gameState.food);
        }
        
        if (gameState.snake && gameState.snake.segments && gameState.snake.segments.length > 0) {
          this.drawSnake(gameState.snake);
        }
      }
    } catch (error) {
      console.error('Render operation failed:', error);
      // Try to recover by clearing the canvas
      try {
        this.clear();
      } catch (clearError) {
        console.error('Failed to clear canvas during error recovery:', clearError);
        this.isContextValid = false;
      }
    }
  }

  public clear(): void {
    if (!this.isContextValid) {
      return;
    }

    try {
      this.ctx.fillStyle = '#000000';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } catch (error) {
      console.error('Failed to clear canvas:', error);
      this.isContextValid = false;
      throw error;
    }
  }

  private drawStartScreen(): void {
    if (!this.isContextValid) {
      console.warn('Cannot draw start screen: invalid context');
      return;
    }

    try {
      // Set up text properties for retro styling
      this.ctx.fillStyle = '#00ff00';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      
      // Calculate font size based on canvas size
      const fontSize = Math.max(16, Math.min(this.canvas.width / 20, this.canvas.height / 20));
      this.ctx.font = `${fontSize}px 'Courier Prime', monospace`;
      
      // Calculate center position
      const centerX = this.canvas.width / 2;
      const centerY = this.canvas.height / 2;
      
      // Draw the start message
      const message = 'PRESS SPACE BAR TO START THE GAME';
      this.ctx.fillText(message, centerX, centerY);
      
      // Add a subtle glow effect
      this.ctx.shadowColor = '#00ff00';
      this.ctx.shadowBlur = 10;
      this.ctx.fillText(message, centerX, centerY);
      
      // Reset shadow
      this.ctx.shadowBlur = 0;
      
      // Draw a border around the message for extra retro effect
      const textMetrics = this.ctx.measureText(message);
      const textWidth = textMetrics.width;
      const textHeight = fontSize;
      
      this.ctx.strokeStyle = '#00ff00';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(
        centerX - textWidth / 2 - 20,
        centerY - textHeight / 2 - 10,
        textWidth + 40,
        textHeight + 20
      );
      
    } catch (error) {
      console.error('Failed to draw start screen:', error);
    }
  }

  private drawSnake(snake: any): void {
    if (!this.isContextValid || !snake || !snake.segments || !Array.isArray(snake.segments)) {
      console.warn('Cannot draw snake: invalid snake data or context');
      return;
    }

    try {
      snake.segments.forEach((segment: any, index: number) => {
        if (!segment || typeof segment.x !== 'number' || typeof segment.y !== 'number') {
          console.warn(`Invalid snake segment at index ${index}:`, segment);
          return;
        }

        // Validate segment position is within bounds
        if (segment.x < 0 || segment.y < 0 || 
            segment.x * this.config.gridSize >= this.canvas.width ||
            segment.y * this.config.gridSize >= this.canvas.height) {
          console.warn(`Snake segment out of bounds at index ${index}:`, segment);
          return;
        }

        try {
          // Head is brighter green
          this.ctx.fillStyle = index === 0 ? '#00ff00' : '#00cc00';
          
          const x = segment.x * this.config.gridSize;
          const y = segment.y * this.config.gridSize;
          
          // Draw pixelated square
          this.ctx.fillRect(x, y, this.config.gridSize, this.config.gridSize);
          
          // Add retro border effect
          this.ctx.strokeStyle = '#00ff00';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(x, y, this.config.gridSize, this.config.gridSize);
        } catch (error) {
          console.error(`Failed to draw snake segment ${index}:`, error);
        }
      });
    } catch (error) {
      console.error('Failed to draw snake:', error);
    }
  }

  private drawFood(food: any): void {
    if (!this.isContextValid || !food || typeof food.x !== 'number' || typeof food.y !== 'number') {
      console.warn('Cannot draw food: invalid food data or context');
      return;
    }

    // Validate food position is within bounds
    if (food.x < 0 || food.y < 0 || 
        food.x * this.config.gridSize >= this.canvas.width ||
        food.y * this.config.gridSize >= this.canvas.height) {
      console.warn('Food position out of bounds:', food);
      return;
    }

    try {
      this.ctx.fillStyle = '#ff0000';
      
      const x = food.x * this.config.gridSize;
      const y = food.y * this.config.gridSize;
      
      // Draw pixelated food
      this.ctx.fillRect(x, y, this.config.gridSize, this.config.gridSize);
      
      // Add pulsing effect with border
      this.ctx.strokeStyle = '#ff4444';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, y, this.config.gridSize, this.config.gridSize);
    } catch (error) {
      console.error('Failed to draw food:', error);
    }
  }

  public drawGameOver(score: number): void {
    try {
      const gameOverElement = document.getElementById('gameOver');
      const finalScoreElement = document.getElementById('finalScore');
      
      if (!gameOverElement) {
        console.error('Game over element not found in DOM');
        // Create fallback game over display
        this.createFallbackGameOver(score);
        return;
      }

      if (!finalScoreElement) {
        console.error('Final score element not found in DOM');
        // Still show game over without score
        gameOverElement.style.display = 'block';
        return;
      }

      // Validate score
      const validScore = typeof score === 'number' && !isNaN(score) ? score : 0;
      
      finalScoreElement.textContent = validScore.toString();
      gameOverElement.style.display = 'block';
    } catch (error) {
      console.error('Failed to display game over screen:', error);
      this.createFallbackGameOver(score);
    }
  }

  public hideGameOver(): void {
    try {
      const gameOverElement = document.getElementById('gameOver');
      if (gameOverElement) {
        gameOverElement.style.display = 'none';
      }
      
      // Also remove any fallback game over displays
      const fallbackElements = document.querySelectorAll('.fallback-game-over');
      fallbackElements.forEach(element => element.remove());
    } catch (error) {
      console.error('Failed to hide game over screen:', error);
    }
  }

  private createFallbackGameOver(score: number): void {
    try {
      // Remove any existing fallback
      const existing = document.querySelector('.fallback-game-over');
      if (existing) {
        existing.remove();
      }

      const fallbackDiv = document.createElement('div');
      fallbackDiv.className = 'fallback-game-over';
      fallbackDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.9);
        border: 3px solid #ff0000;
        padding: 30px;
        text-align: center;
        color: #ff0000;
        font-family: monospace;
        z-index: 9999;
      `;
      
      const validScore = typeof score === 'number' && !isNaN(score) ? score : 0;
      
      fallbackDiv.innerHTML = `
        <h2>GAME OVER</h2>
        <div>Final Score: ${validScore}</div>
        <button onclick="location.reload()" style="
          background: #ff0000;
          color: #000;
          border: none;
          padding: 10px 20px;
          font-family: monospace;
          cursor: pointer;
          margin-top: 15px;
        ">RESTART GAME</button>
      `;
      
      document.body.appendChild(fallbackDiv);
    } catch (error) {
      console.error('Failed to create fallback game over display:', error);
    }
  }
}