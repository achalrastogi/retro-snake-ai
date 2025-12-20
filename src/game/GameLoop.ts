import { GameConfig } from '../types/index.js';

export class GameLoop {
  private config: GameConfig;
  private isRunning = false;
  private lastTime = 0;
  private updateCallback: (() => void) | null = null;
  private renderCallback: (() => void) | null = null;
  private animationId: number | null = null;
  private errorCount = 0;
  private maxErrors = 10;

  constructor(config: GameConfig) {
    if (!config) {
      throw new Error('GameConfig is required for GameLoop');
    }

    if (typeof config.frameRate !== 'number' || config.frameRate <= 0) {
      throw new Error('Invalid frame rate in GameConfig');
    }

    this.config = config;
  }

  public start(): void {
    try {
      if (this.isRunning) {
        return;
      }
      
      if (typeof requestAnimationFrame === 'undefined') {
        throw new Error('requestAnimationFrame not supported');
      }
      
      this.isRunning = true;
      this.lastTime = performance.now();
      this.errorCount = 0; // Reset error count on start
      this.gameLoop();
    } catch (error) {
      console.error('Failed to start game loop:', error);
      this.isRunning = false;
    }
  }

  public stop(): void {
    try {
      this.isRunning = false;
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
    } catch (error) {
      console.error('Error stopping game loop:', error);
    }
  }

  private gameLoop = (): void => {
    if (!this.isRunning) {
      return;
    }

    try {
      const currentTime = performance.now();
      const deltaTime = currentTime - this.lastTime;
      const targetFrameTime = 1000 / this.config.frameRate;

      if (deltaTime >= targetFrameTime) {
        // Update game logic with error handling
        if (this.updateCallback) {
          try {
            this.updateCallback();
          } catch (error) {
            console.error('Error in update callback:', error);
            this.errorCount++;
            if (this.errorCount >= this.maxErrors) {
              console.error('Too many errors in game loop, stopping');
              this.stop();
              return;
            }
          }
        }

        // Render frame with error handling
        if (this.renderCallback) {
          try {
            this.renderCallback();
          } catch (error) {
            console.error('Error in render callback:', error);
            // Don't count render errors toward stopping the loop
          }
        }

        this.lastTime = currentTime - (deltaTime % targetFrameTime);
      }

      // Schedule next frame
      try {
        this.animationId = requestAnimationFrame(this.gameLoop);
      } catch (error) {
        console.error('Error scheduling next frame:', error);
        this.stop();
      }
    } catch (error) {
      console.error('Critical error in game loop:', error);
      this.stop();
    }
  };

  public onUpdate(callback: () => void): void {
    if (typeof callback !== 'function') {
      console.error('Invalid callback provided to onUpdate');
      return;
    }
    this.updateCallback = callback;
  }

  public onRender(callback: () => void): void {
    if (typeof callback !== 'function') {
      console.error('Invalid callback provided to onRender');
      return;
    }
    this.renderCallback = callback;
  }

  public setFrameRate(fps: number): void {
    try {
      if (typeof fps !== 'number' || fps <= 0 || fps > 120) {
        console.warn('Invalid frame rate provided:', fps);
        return;
      }
      this.config.frameRate = fps;
    } catch (error) {
      console.error('Error setting frame rate:', error);
    }
  }

  public getCurrentFrameRate(): number {
    return this.config.frameRate;
  }

  public adjustSpeed(newSpeed: number): void {
    try {
      if (typeof newSpeed !== 'number' || newSpeed <= 0 || newSpeed > 60) {
        console.warn('Invalid speed provided:', newSpeed);
        return;
      }
      this.config.frameRate = newSpeed;
    } catch (error) {
      console.error('Error adjusting speed:', error);
    }
  }
}