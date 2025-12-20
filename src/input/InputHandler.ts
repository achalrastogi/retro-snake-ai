import { Direction } from '../types/index.js';

export class InputHandler {
  private directionChangeCallback: ((direction: Direction) => void) | null = null;
  private startGameCallback: (() => void) | null = null;
  private restartGameCallback: (() => void) | null = null;
  private isEnabled = true;
  private pendingDirection: Direction | null = null;
  private processingScheduled = false;
  private inputBuffer: Direction[] = [];
  private isInitialized = false;
  private keydownListener: ((event: KeyboardEvent) => void) | null = null;

  constructor() {
    try {
      this.initialize();
      this.isInitialized = true;
    } catch (error) {
      console.error('InputHandler initialization failed:', error);
      this.isInitialized = false;
    }
  }

  public initialize(): void {
    try {
      if (typeof document === 'undefined') {
        throw new Error('Document not available - cannot initialize input handler');
      }

      // Remove existing listener if it exists
      if (this.keydownListener) {
        document.removeEventListener('keydown', this.keydownListener);
      }

      // Create and store the listener
      this.keydownListener = this.handleKeyPress.bind(this);
      document.addEventListener('keydown', this.keydownListener);
    } catch (error) {
      console.error('Failed to initialize input handler:', error);
      throw error;
    }
  }

  private handleKeyPress(event: KeyboardEvent): void {
    if (!this.isInitialized || !this.isEnabled) {
      return;
    }

    try {
      if (!event || typeof event.key !== 'string') {
        return;
      }

      // Handle spacebar for starting the game
      if (event.key === ' ' || event.key === 'Space') {
        if (this.startGameCallback) {
          try {
            event.preventDefault();
            this.startGameCallback();
          } catch (error) {
            console.error('Error in start game callback:', error);
          }
        }
        return;
      }

      // Handle Enter key for restarting the game
      if (event.key === 'Enter') {
        if (this.restartGameCallback) {
          try {
            event.preventDefault();
            this.restartGameCallback();
          } catch (error) {
            console.error('Error in restart game callback:', error);
          }
        }
        return;
      }

      // Handle arrow keys for direction changes
      if (!this.directionChangeCallback) {
        return;
      }

      let direction: Direction | null = null;

      switch (event.key) {
        case 'ArrowUp':
          direction = Direction.UP;
          break;
        case 'ArrowDown':
          direction = Direction.DOWN;
          break;
        case 'ArrowLeft':
          direction = Direction.LEFT;
          break;
        case 'ArrowRight':
          direction = Direction.RIGHT;
          break;
        default:
          return; // Ignore invalid keys
      }

      if (direction) {
        try {
          event.preventDefault();
        } catch (error) {
          console.warn('Failed to prevent default event behavior:', error);
        }
        
        // Store the most recent direction change, overwriting any previous pending direction
        // This ensures only the latest input within a frame is processed
        this.pendingDirection = direction;
        
        // Add to input buffer for rapid input handling with size limit
        this.inputBuffer.push(direction);
        
        // Keep only the most recent inputs (limit buffer size to prevent memory issues)
        if (this.inputBuffer.length > 10) {
          this.inputBuffer = this.inputBuffer.slice(-5);
        }
        
        // Schedule processing for the next frame if not already scheduled
        if (!this.processingScheduled) {
          this.processingScheduled = true;
          try {
            requestAnimationFrame(() => {
              this.processPendingInput();
            });
          } catch (error) {
            console.error('Failed to schedule input processing:', error);
            // Fallback to immediate processing
            this.processPendingInput();
          }
        }
      }
    } catch (error) {
      console.error('Error handling key press:', error);
    }
  }

  public onDirectionChange(callback: (direction: Direction) => void): void {
    if (typeof callback !== 'function') {
      console.error('Invalid callback provided to onDirectionChange');
      return;
    }
    this.directionChangeCallback = callback;
  }

  public onStartGame(callback: () => void): void {
    if (typeof callback !== 'function') {
      console.error('Invalid callback provided to onStartGame');
      return;
    }
    this.startGameCallback = callback;
  }

  public onRestartGame(callback: () => void): void {
    if (typeof callback !== 'function') {
      console.error('Invalid callback provided to onRestartGame');
      return;
    }
    this.restartGameCallback = callback;
  }

  private processPendingInput(): void {
    try {
      // Process only if we have a pending direction
      if (this.pendingDirection && this.directionChangeCallback) {
        // Only process the most recent direction change
        const directionToProcess = this.pendingDirection;
        
        // Clear the pending direction and buffer after processing
        this.pendingDirection = null;
        this.inputBuffer = [];
        
        // Call the callback with the most recent direction
        try {
          this.directionChangeCallback(directionToProcess);
        } catch (error) {
          console.error('Error in direction change callback:', error);
        }
      }
      
      this.processingScheduled = false;
    } catch (error) {
      console.error('Error processing pending input:', error);
      this.processingScheduled = false;
    }
  }

  /**
   * Gets the most recent direction from rapid input sequence
   * This method can be called by the game loop to get the latest input
   */
  public getLatestDirection(): Direction | null {
    return this.pendingDirection;
  }

  /**
   * Clears any pending input - useful when game state changes
   */
  public clearPendingInput(): void {
    try {
      this.pendingDirection = null;
      this.inputBuffer = [];
      this.processingScheduled = false;
    } catch (error) {
      console.error('Error clearing pending input:', error);
    }
  }

  public enable(): void {
    try {
      this.isEnabled = true;
    } catch (error) {
      console.error('Error enabling input handler:', error);
    }
  }

  public disable(): void {
    try {
      this.isEnabled = false;
      this.clearPendingInput();
    } catch (error) {
      console.error('Error disabling input handler:', error);
    }
  }

  /**
   * Clean up event listeners
   */
  public destroy(): void {
    try {
      if (this.keydownListener && typeof document !== 'undefined') {
        document.removeEventListener('keydown', this.keydownListener);
        this.keydownListener = null;
      }
      this.clearPendingInput();
      this.directionChangeCallback = null;
      this.startGameCallback = null;
      this.restartGameCallback = null;
      this.isInitialized = false;
    } catch (error) {
      console.error('Error destroying input handler:', error);
    }
  }
}