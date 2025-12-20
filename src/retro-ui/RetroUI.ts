import { RetroTheme } from '../types/index.js';

export class RetroUI {
  private theme: RetroTheme;
  private fontLoadAttempted = false;

  constructor() {
    this.theme = {
      primaryColor: '#00ff00',
      secondaryColor: '#00cc00',
      backgroundColor: '#000000',
      accentColor: '#ff0000',
      fontFamily: 'Courier Prime, monospace',
      pixelSize: 20
    };
    
    try {
      this.applyRetroTheme();
    } catch (error) {
      console.error('RetroUI initialization failed:', error);
      // Continue with fallback theme
    }
  }

  public applyRetroTheme(): void {
    try {
      // Check if document is available
      if (typeof document === 'undefined') {
        throw new Error('Document not available - cannot apply retro theme');
      }

      // Apply theme to document with error handling
      if (document.documentElement && document.documentElement.style) {
        try {
          document.documentElement.style.setProperty('--primary-color', this.theme.primaryColor);
          document.documentElement.style.setProperty('--secondary-color', this.theme.secondaryColor);
          document.documentElement.style.setProperty('--background-color', this.theme.backgroundColor);
          document.documentElement.style.setProperty('--accent-color', this.theme.accentColor);
        } catch (error) {
          console.warn('Failed to set CSS custom properties:', error);
        }
      }
      
      // Add retro styling effects with error handling
      try {
        this.addRetroEffects();
      } catch (error) {
        console.warn('Failed to add retro effects:', error);
      }

      // Attempt to load custom font
      this.loadRetroFont();
    } catch (error) {
      console.error('Failed to apply retro theme:', error);
      throw error;
    }
  }

  private loadRetroFont(): void {
    if (this.fontLoadAttempted) {
      return;
    }

    this.fontLoadAttempted = true;

    try {
      // Check if font is already loaded
      if (document.fonts && document.fonts.check) {
        if (document.fonts.check('16px "Courier Prime"')) {
          return; // Font already loaded
        }
      }

      // Create a test element to trigger font loading
      const testElement = document.createElement('div');
      testElement.style.cssText = `
        font-family: 'Courier Prime', monospace;
        position: absolute;
        visibility: hidden;
        font-size: 16px;
      `;
      testElement.textContent = 'Font loading test';
      document.body.appendChild(testElement);

      // Remove test element after a short delay
      setTimeout(() => {
        try {
          if (testElement.parentNode) {
            testElement.parentNode.removeChild(testElement);
          }
        } catch (error) {
          console.warn('Failed to remove font test element:', error);
        }
      }, 100);

      // Set up font load timeout fallback
      setTimeout(() => {
        if (!this.isFontLoaded()) {
          console.warn('Retro font failed to load, using fallback');
          this.theme.fontFamily = 'monospace';
        }
      }, 3000);
    } catch (error) {
      console.warn('Font loading failed:', error);
      this.theme.fontFamily = 'monospace';
    }
  }

  private isFontLoaded(): boolean {
    try {
      if (document.fonts && document.fonts.check) {
        return document.fonts.check('16px "Courier Prime"');
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  private addRetroEffects(): void {
    try {
      // Check if we can add styles
      if (!document.head) {
        throw new Error('Document head not available');
      }

      // Check if styles already exist
      if (document.querySelector('#retro-effects-style')) {
        return; // Already added
      }

      // Add scanline effect
      const style = document.createElement('style');
      style.id = 'retro-effects-style';
      style.textContent = `
        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            transparent 50%,
            rgba(0, 255, 0, 0.03) 50%
          );
          background-size: 100% 4px;
          pointer-events: none;
          z-index: 1000;
        }
        
        .game-container {
          animation: glow 2s ease-in-out infinite alternate;
        }
        
        @keyframes glow {
          from { box-shadow: 0 0 20px #00ff00; }
          to { box-shadow: 0 0 30px #00ff00, 0 0 40px #00ff00; }
        }
        
        #gameCanvas {
          filter: contrast(1.2) brightness(1.1);
        }
      `;
      document.head.appendChild(style);
    } catch (error) {
      console.error('Failed to add retro effects:', error);
      throw error;
    }
  }

  public getColorPalette(): RetroTheme {
    return { ...this.theme };
  }

  public renderPixelatedGraphics(context: CanvasRenderingContext2D, elements: any[]): void {
    if (!context) {
      console.error('Cannot render pixelated graphics: invalid context');
      return;
    }

    if (!elements || !Array.isArray(elements)) {
      console.warn('Cannot render pixelated graphics: invalid elements array');
      return;
    }

    try {
      // Ensure pixelated rendering
      context.imageSmoothingEnabled = false;
      
      elements.forEach((element, index) => {
        if (!element) {
          console.warn(`Skipping null element at index ${index}`);
          return;
        }

        if (element.type === 'rect') {
          try {
            // Validate element properties
            if (typeof element.x !== 'number' || typeof element.y !== 'number') {
              console.warn(`Invalid position for element ${index}:`, element);
              return;
            }

            context.fillStyle = element.color || this.theme.primaryColor;
            context.fillRect(
              element.x * this.theme.pixelSize,
              element.y * this.theme.pixelSize,
              this.theme.pixelSize,
              this.theme.pixelSize
            );
            
            // Add retro border
            context.strokeStyle = this.theme.primaryColor;
            context.lineWidth = 1;
            context.strokeRect(
              element.x * this.theme.pixelSize,
              element.y * this.theme.pixelSize,
              this.theme.pixelSize,
              this.theme.pixelSize
            );
          } catch (error) {
            console.error(`Failed to render element ${index}:`, error);
          }
        }
      });
    } catch (error) {
      console.error('Failed to render pixelated graphics:', error);
    }
  }

  public formatRetroText(text: string, style: 'normal' | 'glow' | 'blink' = 'normal'): string {
    if (typeof text !== 'string') {
      console.warn('Invalid text for formatting:', text);
      return String(text || '');
    }

    try {
      switch (style) {
        case 'glow':
          return `<span style="text-shadow: 0 0 10px ${this.theme.primaryColor};">${text}</span>`;
        case 'blink':
          return `<span style="animation: blink 1s infinite;">${text}</span>`;
        default:
          return text;
      }
    } catch (error) {
      console.error('Failed to format retro text:', error);
      return text;
    }
  }

  public updateScoreDisplay(score: number): void {
    try {
      const scoreElement = document.getElementById('score');
      if (!scoreElement) {
        console.warn('Score element not found in DOM');
        return;
      }

      // Validate score
      const validScore = typeof score === 'number' && !isNaN(score) ? score : 0;
      
      scoreElement.textContent = validScore.toString().padStart(6, '0');
      
      // Add brief glow effect on score change with error handling
      try {
        scoreElement.style.textShadow = '0 0 15px #00ff00';
        setTimeout(() => {
          if (scoreElement && scoreElement.style) {
            scoreElement.style.textShadow = '0 0 10px #00ff00';
          }
        }, 200);
      } catch (error) {
        console.warn('Failed to apply score glow effect:', error);
      }
    } catch (error) {
      console.error('Failed to update score display:', error);
    }
  }
}