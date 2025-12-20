import { GameConfig, ConfigurationOptions } from '../types/index.js';

export class ConfigManager {
  private config: GameConfig;
  private defaultConfig: GameConfig;
  private configurationOptions: ConfigurationOptions;
  private onConfigChangeCallback: ((config: GameConfig) => void) | null = null;

  constructor(initialConfig: GameConfig) {
    this.defaultConfig = { ...initialConfig };
    this.config = { ...initialConfig };
    
    this.configurationOptions = {
      boardSizes: [
        { label: 'Small (300x300)', width: 300, height: 300 },
        { label: 'Medium (400x400)', width: 400, height: 400 },
        { label: 'Large (500x500)', width: 500, height: 500 },
        { label: 'Wide (600x400)', width: 600, height: 400 },
        { label: 'Tall (400x600)', width: 400, height: 600 }
      ],
      gridSizes: [
        { label: 'Small (15px)', size: 15 },
        { label: 'Medium (20px)', size: 20 },
        { label: 'Large (25px)', size: 25 },
        { label: 'Extra Large (30px)', size: 30 }
      ],
      speedOptions: [
        { label: 'Slow', initial: 5, max: 15, increment: 1 },
        { label: 'Normal', initial: 8, max: 20, increment: 1 },
        { label: 'Fast', initial: 12, max: 25, increment: 2 },
        { label: 'Extreme', initial: 15, max: 30, increment: 2 }
      ],
      themes: [
        { label: 'Classic Green', value: 'classic' },
        { label: 'Neon Blue', value: 'neon' },
        { label: 'Matrix Style', value: 'matrix' }
      ]
    };
  }

  public getConfig(): GameConfig {
    return { ...this.config };
  }

  public getConfigurationOptions(): ConfigurationOptions {
    return this.configurationOptions;
  }

  public updateConfig(newConfig: Partial<GameConfig>): void {
    const updatedConfig = { ...this.config, ...newConfig };
    
    // Validate configuration
    if (this.validateConfig(updatedConfig)) {
      this.config = updatedConfig;
      
      // Notify listeners of config change
      if (this.onConfigChangeCallback) {
        this.onConfigChangeCallback(this.config);
      }
      
      // Save to localStorage
      this.saveConfig();
    } else {
      console.error('Invalid configuration provided:', newConfig);
    }
  }

  public resetToDefaults(): void {
    this.config = { ...this.defaultConfig };
    
    if (this.onConfigChangeCallback) {
      this.onConfigChangeCallback(this.config);
    }
    
    this.saveConfig();
  }

  public onConfigChange(callback: (config: GameConfig) => void): void {
    this.onConfigChangeCallback = callback;
  }

  private validateConfig(config: GameConfig): boolean {
    try {
      // Validate board dimensions
      if (config.boardWidth < 200 || config.boardWidth > 800 ||
          config.boardHeight < 200 || config.boardHeight > 800) {
        return false;
      }

      // Validate grid size
      if (config.gridSize < 10 || config.gridSize > 50) {
        return false;
      }

      // Validate frame rate
      if (config.frameRate < 1 || config.frameRate > 60) {
        return false;
      }

      // Validate speed settings
      if (config.initialSpeed < 1 || config.initialSpeed > 30 ||
          config.maxSpeed < config.initialSpeed || config.maxSpeed > 50 ||
          config.speedIncrement < 0 || config.speedIncrement > 5) {
        return false;
      }

      // Validate score multiplier
      if (config.scoreMultiplier < 1 || config.scoreMultiplier > 10) {
        return false;
      }

      // Validate theme
      if (!['classic', 'neon', 'matrix'].includes(config.theme)) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating config:', error);
      return false;
    }
  }

  private saveConfig(): void {
    try {
      localStorage.setItem('snakeGameConfig', JSON.stringify(this.config));
    } catch (error) {
      console.warn('Failed to save configuration to localStorage:', error);
    }
  }

  public loadConfig(): void {
    try {
      const savedConfig = localStorage.getItem('snakeGameConfig');
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        if (this.validateConfig(parsedConfig)) {
          this.config = parsedConfig;
        } else {
          console.warn('Invalid saved configuration, using defaults');
        }
      }
    } catch (error) {
      console.warn('Failed to load configuration from localStorage:', error);
    }
  }

  public exportConfig(): string {
    return JSON.stringify(this.config, null, 2);
  }

  public importConfig(configJson: string): boolean {
    try {
      const importedConfig = JSON.parse(configJson);
      if (this.validateConfig(importedConfig)) {
        this.config = importedConfig;
        
        if (this.onConfigChangeCallback) {
          this.onConfigChangeCallback(this.config);
        }
        
        this.saveConfig();
        return true;
      } else {
        console.error('Invalid configuration format');
        return false;
      }
    } catch (error) {
      console.error('Failed to import configuration:', error);
      return false;
    }
  }
}