import { SnakeGame } from './game/SnakeGame.js';
import { GameLoop } from './game/GameLoop.js';
import { InputHandler } from './input/InputHandler.js';
import { Renderer } from './renderer/Renderer.js';
import { RetroUI } from './retro-ui/RetroUI.js';
import { AIAssistant } from './ai-assistant/AIAssistant.js';
import { ConfigManager } from './config/ConfigManager.js';
import { ConfigUI } from './config/ConfigUI.js';
import { SoundManager } from './audio/SoundManager.js';
import { GameConfig } from './types/index.js';

class GameController {
  private snakeGame!: SnakeGame;
  private gameLoop!: GameLoop;
  private inputHandler!: InputHandler;
  private renderer!: Renderer;
  private retroUI!: RetroUI;
  private aiAssistant!: AIAssistant;
  private configManager!: ConfigManager;
  // @ts-ignore - ConfigUI is used for side effects in constructor
  private configUI!: ConfigUI;
  private soundManager!: SoundManager;
  private config: GameConfig;
  private lastDifficultyCheck: number = 0;
  private errorElement: HTMLElement | null = null;

  constructor() {
    // Default configuration with new options
    this.config = {
      boardWidth: 400,
      boardHeight: 400,
      gridSize: 20,
      frameRate: 8,
      initialSpeed: 8,
      maxSpeed: 20,
      speedIncrement: 1,
      scoreMultiplier: 1,
      enableAI: true,
      enableRetroEffects: true,
      theme: 'classic',
      enableSound: true,
      soundVolume: 0.5
    };

    try {
      this.initializeConfigurationSystem();
      this.initializeComponents();
      this.setupEventListeners();
      this.startGame();
    } catch (error) {
      this.handleInitializationError(error);
    }
  }

  private initializeConfigurationSystem(): void {
    try {
      this.configManager = new ConfigManager(this.config);
      this.configManager.loadConfig(); // Load saved configuration
      this.config = this.configManager.getConfig(); // Update with loaded config
      
      this.configUI = new ConfigUI(this.configManager);
      
      // Listen for configuration changes
      this.configManager.onConfigChange((newConfig) => {
        this.handleConfigurationChange(newConfig);
      });
    } catch (error) {
      throw new Error(`Failed to initialize configuration system: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private handleConfigurationChange(newConfig: GameConfig): void {
    try {
      console.log('Configuration changed:', newConfig);
      
      // Update canvas size if board dimensions changed
      if (newConfig.boardWidth !== this.config.boardWidth || 
          newConfig.boardHeight !== this.config.boardHeight) {
        this.updateCanvasSize(newConfig.boardWidth, newConfig.boardHeight);
      }
      
      // Update sound settings if changed
      if (this.soundManager) {
        if (newConfig.enableSound !== this.config.enableSound) {
          this.soundManager.setEnabled(newConfig.enableSound);
        }
        if (newConfig.soundVolume !== this.config.soundVolume) {
          this.soundManager.setVolume(newConfig.soundVolume);
        }
      }
      
      // Update current config
      this.config = newConfig;
      
      // Reinitialize components that depend on configuration
      this.reinitializeComponents();
      
      // Apply theme changes
      this.applyTheme(newConfig.theme);
      
      // Restart game to apply all changes
      this.restart();
      
    } catch (error) {
      console.error('Error handling configuration change:', error);
      this.showConfigurationError('Failed to apply configuration changes');
    }
  }

  private updateCanvasSize(width: number, height: number): void {
    try {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (canvas) {
        // Set the actual canvas dimensions
        canvas.width = width;
        canvas.height = height;
        
        // Calculate the maximum display size that fits in the container
        const maxWidth = Math.min(width, window.innerWidth * 0.6); // 60% of viewport width for center panel
        const maxHeight = Math.min(height, window.innerHeight * 0.6); // 60% of viewport height
        
        // Maintain aspect ratio
        const aspectRatio = width / height;
        let displayWidth = maxWidth;
        let displayHeight = maxWidth / aspectRatio;
        
        if (displayHeight > maxHeight) {
          displayHeight = maxHeight;
          displayWidth = maxHeight * aspectRatio;
        }
        
        // Set the display size via CSS
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;
      }
    } catch (error) {
      console.error('Error updating canvas size:', error);
    }
  }

  private reinitializeComponents(): void {
    try {
      // Stop current game loop
      if (this.gameLoop) {
        this.gameLoop.stop();
      }
      
      // Get canvas element
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (!canvas) {
        throw new Error('Canvas element not found');
      }
      
      // Reinitialize components with new configuration
      this.snakeGame = new SnakeGame(this.config);
      this.gameLoop = new GameLoop(this.config);
      this.renderer = new Renderer(canvas, this.config);
      
      // Reinitialize AI if enabled
      if (this.config.enableAI) {
        try {
          this.aiAssistant = new AIAssistant();
        } catch (error) {
          console.warn('AI Assistant reinitialization failed:', error);
          this.aiAssistant = this.createFallbackAIAssistant();
        }
      } else {
        this.aiAssistant = this.createFallbackAIAssistant();
      }
      
      // Reinitialize RetroUI if enabled
      if (this.config.enableRetroEffects) {
        try {
          this.retroUI = new RetroUI();
        } catch (error) {
          console.warn('RetroUI reinitialization failed:', error);
          this.retroUI = this.createFallbackRetroUI();
        }
      } else {
        this.retroUI = this.createFallbackRetroUI();
      }
      
      // Re-setup component communication
      this.setupComponentCommunication();
      
    } catch (error) {
      console.error('Error reinitializing components:', error);
      throw error;
    }
  }

  private applyTheme(theme: 'classic' | 'neon' | 'matrix'): void {
    try {
      const root = document.documentElement;
      
      switch (theme) {
        case 'classic':
          root.style.setProperty('--primary-color', '#00ff00');
          root.style.setProperty('--secondary-color', '#00cc00');
          root.style.setProperty('--background-color', '#000000');
          root.style.setProperty('--accent-color', '#ff0000');
          break;
        case 'neon':
          root.style.setProperty('--primary-color', '#00ffff');
          root.style.setProperty('--secondary-color', '#0088ff');
          root.style.setProperty('--background-color', '#001122');
          root.style.setProperty('--accent-color', '#ff00ff');
          break;
        case 'matrix':
          root.style.setProperty('--primary-color', '#00ff41');
          root.style.setProperty('--secondary-color', '#008f11');
          root.style.setProperty('--background-color', '#0d0208');
          root.style.setProperty('--accent-color', '#ff0000');
          break;
      }
      
      // Update existing elements with new theme
      this.updateElementsWithTheme();
      
    } catch (error) {
      console.error('Error applying theme:', error);
    }
  }

  private updateElementsWithTheme(): void {
    try {
      const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color') || '#00ff00';
      const backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--background-color') || '#000000';
      
      // Update game container
      const gameContainer = document.querySelector('.game-container') as HTMLElement;
      if (gameContainer) {
        gameContainer.style.borderColor = primaryColor;
        gameContainer.style.boxShadow = `0 0 20px ${primaryColor}`;
      }
      
      // Update canvas
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (canvas) {
        canvas.style.borderColor = primaryColor;
        canvas.style.backgroundColor = backgroundColor;
      }
      
      // Update other UI elements
      const elements = document.querySelectorAll('h1, .game-info, .ai-hint');
      elements.forEach(element => {
        (element as HTMLElement).style.color = primaryColor;
      });
      
    } catch (error) {
      console.error('Error updating elements with theme:', error);
    }
  }

  private showConfigurationError(message: string): void {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      background: #ff0000;
      color: #000;
      font-family: 'Courier Prime', monospace;
      font-weight: bold;
      z-index: 10001;
      border-radius: 5px;
      box-shadow: 0 0 10px #ff0000;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 5000);
  }

  private initializeComponents(): void {
    try {
      // Get canvas element with validation
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (!canvas) {
        throw new Error('Canvas element with id "gameCanvas" not found in DOM');
      }

      // Validate canvas context availability
      const testContext = canvas.getContext('2d');
      if (!testContext) {
        throw new Error('Canvas 2D context not supported by browser');
      }

      // Initialize core game components with error handling
      try {
        this.snakeGame = new SnakeGame(this.config);
      } catch (error) {
        throw new Error(`Failed to initialize SnakeGame: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      try {
        this.gameLoop = new GameLoop(this.config);
      } catch (error) {
        throw new Error(`Failed to initialize GameLoop: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      try {
        this.inputHandler = new InputHandler();
      } catch (error) {
        throw new Error(`Failed to initialize InputHandler: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      try {
        this.renderer = new Renderer(canvas, this.config);
      } catch (error) {
        throw new Error(`Failed to initialize Renderer: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      try {
        this.retroUI = new RetroUI();
      } catch (error) {
        console.warn('RetroUI initialization failed, falling back to standard UI:', error);
        // Create a fallback RetroUI that won't crash the game
        this.retroUI = this.createFallbackRetroUI();
      }

      try {
        this.aiAssistant = new AIAssistant();
      } catch (error) {
        console.warn('AI Assistant initialization failed, disabling AI features:', error);
        // Create a fallback AI Assistant that won't crash the game
        this.aiAssistant = this.createFallbackAIAssistant();
      }

      try {
        this.soundManager = new SoundManager();
        this.soundManager.setEnabled(this.config.enableSound);
        this.soundManager.setVolume(this.config.soundVolume);
      } catch (error) {
        console.warn('Sound Manager initialization failed, disabling sound:', error);
        // Create a fallback sound manager that won't crash the game
        this.soundManager = this.createFallbackSoundManager();
      }

      // Set up component communication with error handling
      this.setupComponentCommunication();

    } catch (error) {
      throw new Error(`Component initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private setupComponentCommunication(): void {
    try {
      // Set up sound callbacks for SnakeGame
      if (this.snakeGame && this.soundManager) {
        this.snakeGame.onFoodEaten(() => {
          if (this.soundManager) {
            this.soundManager.playFoodEaten();
          }
        });

        this.snakeGame.onGameOver(() => {
          if (this.soundManager) {
            this.soundManager.playGameOver();
          }
        });
      }

      // Set up input handler callback with error handling
      this.inputHandler.onDirectionChange((direction) => {
        try {
          if (this.snakeGame && !this.snakeGame.isGameOver() && !this.snakeGame.isWaitingForStart()) {
            this.snakeGame.changeDirection(direction);
            // Play direction change sound
            if (this.soundManager) {
              this.soundManager.playDirectionChange();
            }
          }
        } catch (error) {
          console.error('Error processing direction change:', error);
        }
      });

      // Set up start game callback
      this.inputHandler.onStartGame(() => {
        try {
          if (this.snakeGame && this.snakeGame.isWaitingForStart()) {
            // Initialize audio context on first user interaction
            if (this.soundManager) {
              this.soundManager.initializeOnUserInteraction();
              this.soundManager.playGameStart();
            }
            this.snakeGame.startGame();
          }
        } catch (error) {
          console.error('Error starting game:', error);
        }
      });

      // Set up restart game callback - only works when game is over
      this.inputHandler.onRestartGame(() => {
        try {
          // Only allow restart when game is actually over
          if (this.snakeGame && this.snakeGame.isGameOver()) {
            // Play button click sound for restart
            if (this.soundManager) {
              this.soundManager.playButtonClick();
            }
            this.restartAndPlay();
          }
        } catch (error) {
          console.error('Error restarting game:', error);
        }
      });

      // Set up game loop callbacks with error handling
      this.gameLoop.onUpdate(() => {
        try {
          this.update();
        } catch (error) {
          console.error('Error during game update:', error);
          this.handleGameError(error);
        }
      });

      this.gameLoop.onRender(() => {
        try {
          this.render();
        } catch (error) {
          console.error('Error during game render:', error);
          // Continue running even if render fails
        }
      });
    } catch (error) {
      throw new Error(`Failed to setup component communication: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private createFallbackRetroUI(): any {
    return {
      applyRetroTheme: () => {},
      getColorPalette: () => ({
        primaryColor: '#00ff00',
        secondaryColor: '#00cc00',
        backgroundColor: '#000000',
        accentColor: '#ff0000',
        fontFamily: 'monospace',
        pixelSize: 20
      }),
      renderPixelatedGraphics: () => {},
      formatRetroText: (text: string) => text,
      updateScoreDisplay: (score: number) => {
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
          scoreElement.textContent = score.toString();
        }
      }
    };
  }

  private createFallbackAIAssistant(): any {
    return {
      initialize: () => {},
      analyzePlayerPerformance: () => {},
      provideContextualHints: () => {},
      adjustDifficulty: (params: any) => params,
      getAssistanceRecommendations: () => [],
      reset: () => {},
      enableDifficultyAdjustment: () => {},
      getDifficultyAdjustmentStatus: () => false,
      getPlayerMetrics: () => ({
        averageReactionTime: 0,
        collisionFrequency: 0,
        foodCollectionRate: 0,
        gameSessionLength: 0,
        skillLevel: 'beginner' as const
      })
    };
  }

  private createFallbackSoundManager(): any {
    return {
      playFoodEaten: async () => {},
      playGameStart: async () => {},
      playGameOver: async () => {},
      playMove: async () => {},
      playDirectionChange: async () => {},
      playLevelUp: async () => {},
      playButtonClick: async () => {},
      playError: async () => {},
      setEnabled: () => {},
      isAudioEnabled: () => false,
      setVolume: () => {},
      getVolume: () => 0,
      initializeOnUserInteraction: async () => {},
      destroy: () => {}
    };
  }

  private handleInitializationError(error: unknown): void {
    console.error('Game initialization failed:', error);
    
    // Create error display
    this.createErrorDisplay(
      'Game Initialization Failed',
      error instanceof Error ? error.message : 'Unknown initialization error',
      'Please refresh the page to try again.'
    );
  }

  private handleGameError(error: unknown): void {
    console.error('Game runtime error:', error);
    
    // Stop the game loop to prevent further errors
    if (this.gameLoop) {
      this.gameLoop.stop();
    }
    
    // Don't disable input handler - keep it enabled for restart functionality
    
    // Show error to user
    this.createErrorDisplay(
      'Game Error',
      'A runtime error occurred during gameplay.',
      'Please restart the game to continue.'
    );
  }

  private createErrorDisplay(title: string, message: string, suggestion: string): void {
    // Remove existing error display
    if (this.errorElement) {
      this.errorElement.remove();
    }

    // Create error element
    this.errorElement = document.createElement('div');
    this.errorElement.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.95);
      border: 3px solid #ff0000;
      padding: 30px;
      text-align: center;
      color: #ff0000;
      font-family: 'Courier Prime', monospace;
      z-index: 10000;
      max-width: 500px;
    `;

    this.errorElement.innerHTML = `
      <h2 style="color: #ff0000; text-shadow: 0 0 10px #ff0000; margin-bottom: 20px;">${title}</h2>
      <p style="margin-bottom: 15px;">${message}</p>
      <p style="font-size: 0.9em; opacity: 0.8;">${suggestion}</p>
      <button onclick="location.reload()" style="
        background: #ff0000;
        color: #000;
        border: none;
        padding: 10px 20px;
        font-family: 'Courier Prime', monospace;
        font-weight: bold;
        cursor: pointer;
        margin-top: 15px;
      ">RELOAD GAME</button>
    `;

    document.body.appendChild(this.errorElement);
  }

  private setupEventListeners(): void {
    // Make restart function globally available
    (window as any).restartGame = () => {
      this.restart();
    };
    
    // Remove the modal toggle functionality since config panel is always visible
    // The configuration panel is now embedded in the right sidebar
  }

  private startGame(): void {
    try {
      // Validate that all required components are initialized
      if (!this.snakeGame || !this.gameLoop || !this.inputHandler || !this.renderer || !this.retroUI || !this.aiAssistant) {
        throw new Error('Cannot start game: one or more components not initialized');
      }

      const gameState = this.snakeGame.getGameState();
      if (!gameState) {
        throw new Error('Cannot start game: invalid game state');
      }

      this.aiAssistant.initialize(gameState);
      this.gameLoop.start();
    } catch (error) {
      console.error('Failed to start game:', error);
      this.handleGameError(error);
    }
  }

  private update(): void {
    try {
      if (this.snakeGame.isGameOver()) {
        this.handleGameOver();
        return;
      }

      this.snakeGame.update();
      const gameState = this.snakeGame.getGameState();
      
      if (!gameState) {
        throw new Error('Invalid game state during update');
      }
      
      // Update AI analysis with error handling (only if AI is enabled)
      if (this.config.enableAI) {
        try {
          this.aiAssistant.analyzePlayerPerformance(gameState);
        } catch (error) {
          console.warn('AI analysis failed:', error);
        }
        
        // Check for difficulty adjustments every 5 seconds
        const currentTime = Date.now();
        if (currentTime - this.lastDifficultyCheck > 5000) {
          try {
            this.checkAndApplyDifficultyAdjustments();
          } catch (error) {
            console.warn('Difficulty adjustment failed:', error);
          }
          this.lastDifficultyCheck = currentTime;
        }
      }
      
      // Update UI with error handling (only if retro effects are enabled)
      if (this.config.enableRetroEffects) {
        try {
          this.retroUI.updateScoreDisplay(gameState.score);
        } catch (error) {
          console.warn('Score display update failed:', error);
          // Fallback to direct DOM update
          const scoreElement = document.getElementById('score');
          if (scoreElement) {
            scoreElement.textContent = gameState.score.toString();
          }
        }
      } else {
        // Direct DOM update when retro effects are disabled
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
          scoreElement.textContent = gameState.score.toString();
        }
      }
      
      // Update AI metrics display
      if (this.config.enableAI) {
        this.updateAIMetricsDisplay();
      }
    } catch (error) {
      console.error('Update cycle failed:', error);
      this.handleGameError(error);
    }
  }

  private render(): void {
    try {
      const gameState = this.snakeGame.getGameState();
      if (!gameState) {
        console.warn('Cannot render: invalid game state');
        return;
      }

      this.renderer.render(gameState);
    } catch (error) {
      console.error('Render failed:', error);
      // Don't stop the game for render errors, just log them
    }
  }

  private handleGameOver(): void {
    try {
      this.gameLoop.stop();
      // Don't disable input handler - keep it enabled for restart functionality
      
      const finalScore = this.snakeGame.getScore();
      this.renderer.drawGameOver(finalScore);
    } catch (error) {
      console.error('Error handling game over:', error);
      // Ensure game is stopped even if display fails
      try {
        this.gameLoop.stop();
      } catch (e) {
        console.error('Failed to stop game loop:', e);
      }
    }
  }

  private checkAndApplyDifficultyAdjustments(): void {
    try {
      if (!this.config.enableAI || !this.aiAssistant.getDifficultyAdjustmentStatus()) {
        return;
      }

      const currentParams = {
        frameRate: this.config.frameRate,
        boardWidth: this.config.boardWidth,
        boardHeight: this.config.boardHeight,
        gridSize: this.config.gridSize,
        initialSpeed: this.config.initialSpeed,
        maxSpeed: this.config.maxSpeed,
        speedIncrement: this.config.speedIncrement
      };

      const adjustedParams = this.aiAssistant.adjustDifficulty(currentParams);

      if (!adjustedParams) {
        console.warn('AI returned invalid difficulty parameters');
        return;
      }

      // Validate adjusted parameters against configuration limits
      let frameRate = adjustedParams.frameRate;
      if (frameRate < this.config.initialSpeed) {
        frameRate = this.config.initialSpeed;
      } else if (frameRate > this.config.maxSpeed) {
        frameRate = this.config.maxSpeed;
      }

      // Apply frame rate changes
      if (frameRate !== this.config.frameRate) {
        this.config.frameRate = frameRate;
        this.gameLoop.setFrameRate(frameRate);
      }

      // Apply board size changes (requires game restart)
      if (adjustedParams.boardWidth !== this.config.boardWidth || 
          adjustedParams.boardHeight !== this.config.boardHeight) {
        
        // Validate board dimensions
        if (adjustedParams.boardWidth < 200 || adjustedParams.boardWidth > 800 ||
            adjustedParams.boardHeight < 200 || adjustedParams.boardHeight > 800) {
          console.warn('Invalid board size adjustment, ignoring');
          return;
        }

        this.config.boardWidth = adjustedParams.boardWidth;
        this.config.boardHeight = adjustedParams.boardHeight;
        
        // Update canvas size
        const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        if (canvas) {
          canvas.width = adjustedParams.boardWidth;
          canvas.height = adjustedParams.boardHeight;
          
          // Reinitialize renderer with new dimensions
          try {
            this.renderer = new Renderer(canvas, this.config);
          } catch (error) {
            console.error('Failed to reinitialize renderer:', error);
            return;
          }
          
          // Restart game to apply new board size
          this.restartWithNewConfig();
        }
      }
    } catch (error) {
      console.error('Error applying difficulty adjustments:', error);
    }
  }

  private restartWithNewConfig(): void {
    try {
      // Stop current game
      this.gameLoop.stop();
      
      // Reinitialize game with new config
      this.snakeGame = new SnakeGame(this.config);
      this.gameLoop = new GameLoop(this.config);
      
      // Restart the game
      this.startGame();
    } catch (error) {
      console.error('Failed to restart with new config:', error);
      this.handleGameError(error);
    }
  }

  public restart(): void {
    try {
      // Validate that all required components are initialized
      if (!this.snakeGame || !this.gameLoop || !this.inputHandler || !this.renderer) {
        console.error('Cannot restart: components not properly initialized');
        return;
      }

      // Reset all components
      this.snakeGame.reset();
      if (this.config.enableAI && this.aiAssistant) {
        this.aiAssistant.reset();
      }
      this.renderer.hideGameOver();
      this.inputHandler.enable();
      
      // Reset difficulty check timer
      this.lastDifficultyCheck = 0;
      
      // Apply current configuration
      this.gameLoop.setFrameRate(this.config.frameRate);
      
      // Restart the game
      this.startGame();
    } catch (error) {
      console.error('Failed to restart game:', error);
      this.handleGameError(error);
    }
  }

  public restartAndPlay(): void {
    try {
      // Validate that all required components are initialized
      if (!this.snakeGame || !this.gameLoop || !this.inputHandler || !this.renderer) {
        console.error('Cannot restart: components not properly initialized');
        return;
      }

      // Reset all components
      this.snakeGame.reset();
      
      if (this.config.enableAI && this.aiAssistant) {
        this.aiAssistant.reset();
      }
      this.renderer.hideGameOver();
      this.inputHandler.enable();
      
      // Reset difficulty check timer
      this.lastDifficultyCheck = 0;
      
      // Apply current configuration
      this.gameLoop.setFrameRate(this.config.frameRate);
      
      // IMPORTANT: Set the game to active state BEFORE starting the game loop
      // This ensures that when the first render cycle happens, the game is already active
      this.snakeGame.startGame();
      
      // Now start the game loop - it will render the active game immediately
      this.startGame();
    } catch (error) {
      console.error('Failed to restart and play game:', error);
      this.handleGameError(error);
    }
  }

  public getConfiguration(): GameConfig {
    return this.configManager.getConfig();
  }

  public showConfigurationPanel(): void {
    // Configuration panel is always visible in new layout
    console.log('Configuration panel is always visible in the right sidebar');
  }

  private updateAIMetricsDisplay(): void {
    try {
      if (!this.aiAssistant) return;
      
      const metrics = this.aiAssistant.getPlayerMetrics();
      
      // Update reaction time
      const reactionTimeElement = document.getElementById('reactionTime');
      if (reactionTimeElement && metrics.averageReactionTime > 0) {
        reactionTimeElement.textContent = `${Math.round(metrics.averageReactionTime)}ms`;
      }
      
      // Update accuracy (based on collision frequency)
      const accuracyElement = document.getElementById('accuracy');
      if (accuracyElement) {
        const accuracy = Math.max(0, 100 - (metrics.collisionFrequency * 10));
        accuracyElement.textContent = `${Math.round(accuracy)}%`;
      }
      
      // Update session length
      const sessionLengthElement = document.getElementById('sessionLength');
      if (sessionLengthElement && metrics.gameSessionLength > 0) {
        const minutes = Math.floor(metrics.gameSessionLength / 60);
        const seconds = Math.round(metrics.gameSessionLength % 60);
        sessionLengthElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }
      
      // Update AI level display
      const aiLevelElement = document.getElementById('aiLevel');
      if (aiLevelElement) {
        aiLevelElement.textContent = metrics.skillLevel.toUpperCase();
      }
      
    } catch (error) {
      console.warn('Failed to update AI metrics display:', error);
    }
  }
}

// Add CSS animation for AI hint pulse effect
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  }
`;
document.head.appendChild(style);

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  try {
    new GameController();
  } catch (error) {
    console.error('Failed to initialize game:', error);
    
    // Create fallback error display if GameController fails completely
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.95);
      border: 3px solid #ff0000;
      padding: 30px;
      text-align: center;
      color: #ff0000;
      font-family: monospace;
      z-index: 10000;
    `;
    errorDiv.innerHTML = `
      <h2>Critical Error</h2>
      <p>Failed to initialize the game.</p>
      <p>Please refresh the page to try again.</p>
      <button onclick="location.reload()" style="
        background: #ff0000;
        color: #000;
        border: none;
        padding: 10px 20px;
        font-family: monospace;
        cursor: pointer;
        margin-top: 15px;
      ">RELOAD</button>
    `;
    document.body.appendChild(errorDiv);
  }
});