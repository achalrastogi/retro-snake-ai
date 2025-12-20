import { ConfigManager } from './ConfigManager.js';
import { GameConfig } from '../types/index.js';

export class ConfigUI {
  private configManager: ConfigManager;
  private configContent: HTMLElement | null = null;
  private configActions: HTMLElement | null = null;

  constructor(configManager: ConfigManager) {
    this.configManager = configManager;
    this.initializeConfigPanel();
    this.setupEventListeners();
  }

  private initializeConfigPanel(): void {
    // Get the existing config panel elements from the HTML
    this.configContent = document.getElementById('configContent');
    this.configActions = document.getElementById('configActions');
    
    if (this.configContent && this.configActions) {
      this.populateConfigPanel();
    } else {
      console.error('Config panel elements not found in DOM');
    }
  }

  private populateConfigPanel(): void {
    if (!this.configContent || !this.configActions) return;
    
    this.configContent.innerHTML = this.generateConfigContentHTML();
    this.configActions.innerHTML = this.generateConfigActionsHTML();
  }

  private generateConfigContentHTML(): string {
    const config = this.configManager.getConfig();
    const options = this.configManager.getConfigurationOptions();

    return `
      <div class="config-section">
        <h4>Board Size</h4>
        <select id="boardSize">
          ${options.boardSizes.map(size => `
            <option value="${size.width}x${size.height}" 
              ${config.boardWidth === size.width && config.boardHeight === size.height ? 'selected' : ''}>
              ${size.label}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="config-section">
        <h4>Grid Size</h4>
        <select id="gridSize">
          ${options.gridSizes.map(size => `
            <option value="${size.size}" ${config.gridSize === size.size ? 'selected' : ''}>
              ${size.label}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="config-section">
        <h4>Game Speed</h4>
        <select id="speedOption">
          ${options.speedOptions.map(speed => `
            <option value="${speed.initial}-${speed.max}-${speed.increment}" 
              ${config.initialSpeed === speed.initial ? 'selected' : ''}>
              ${speed.label}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="config-section">
        <h4>Visual Theme</h4>
        <select id="theme">
          ${options.themes.map(theme => `
            <option value="${theme.value}" ${config.theme === theme.value ? 'selected' : ''}>
              ${theme.label}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="config-section">
        <h4>Score Multiplier</h4>
        <input type="range" id="scoreMultiplier" min="1" max="5" step="0.5" value="${config.scoreMultiplier}">
        <div class="range-value">
          <span id="scoreMultiplierValue">${config.scoreMultiplier}x</span>
        </div>
      </div>

      <div class="config-section">
        <h4>Features</h4>
        <div class="checkbox-container">
          <input type="checkbox" id="enableAI" ${config.enableAI ? 'checked' : ''}>
          <label for="enableAI">Enable AI Assistant</label>
        </div>
        <div class="checkbox-container">
          <input type="checkbox" id="enableRetroEffects" ${config.enableRetroEffects ? 'checked' : ''}>
          <label for="enableRetroEffects">Enable Retro Effects</label>
        </div>
        <div class="checkbox-container">
          <input type="checkbox" id="enableSound" ${config.enableSound ? 'checked' : ''}>
          <label for="enableSound">Enable Sound Effects</label>
        </div>
      </div>

      <div class="config-section">
        <h4>Sound Volume</h4>
        <input type="range" id="soundVolume" min="0" max="1" step="0.1" value="${config.soundVolume}">
        <div class="range-value">
          <span id="soundVolumeValue">${Math.round(config.soundVolume * 100)}%</span>
        </div>
      </div>

      <div class="import-export-section">
        <h4>Import/Export</h4>
        <textarea id="configJson" placeholder="Paste configuration JSON here..."></textarea>
      </div>
    `;
  }

  private generateConfigActionsHTML(): string {
    return `
      <button id="applyConfig" class="config-btn">APPLY CHANGES</button>
      <button id="resetConfig" class="config-btn secondary">RESET TO DEFAULTS</button>
      <button id="exportConfig" class="config-btn secondary">EXPORT CONFIG</button>
      <button id="importConfig" class="config-btn secondary">IMPORT CONFIG</button>
    `;
  }

  private setupEventListeners(): void {
    if (!this.configContent || !this.configActions) return;

    // Score multiplier slider
    const scoreMultiplier = this.configContent.querySelector('#scoreMultiplier') as HTMLInputElement;
    const scoreMultiplierValue = this.configContent.querySelector('#scoreMultiplierValue');
    scoreMultiplier?.addEventListener('input', () => {
      if (scoreMultiplierValue) {
        scoreMultiplierValue.textContent = `${scoreMultiplier.value}x`;
      }
    });

    // Sound volume slider
    const soundVolume = this.configContent.querySelector('#soundVolume') as HTMLInputElement;
    const soundVolumeValue = this.configContent.querySelector('#soundVolumeValue');
    soundVolume?.addEventListener('input', () => {
      if (soundVolumeValue) {
        soundVolumeValue.textContent = `${Math.round(parseFloat(soundVolume.value) * 100)}%`;
      }
    });

    // Apply button
    const applyBtn = this.configActions.querySelector('#applyConfig');
    applyBtn?.addEventListener('click', () => this.applyConfiguration());

    // Reset button
    const resetBtn = this.configActions.querySelector('#resetConfig');
    resetBtn?.addEventListener('click', () => this.resetConfiguration());

    // Export button
    const exportBtn = this.configActions.querySelector('#exportConfig');
    exportBtn?.addEventListener('click', () => this.exportConfiguration());

    // Import button
    const importBtn = this.configActions.querySelector('#importConfig');
    importBtn?.addEventListener('click', () => this.importConfiguration());

    // Auto-apply on select changes for immediate feedback
    const selects = this.configContent.querySelectorAll('select');
    selects.forEach(select => {
      select.addEventListener('change', () => {
        // Small delay to allow for rapid changes
        setTimeout(() => this.applyConfiguration(), 100);
      });
    });

    // Auto-apply on checkbox changes
    const checkboxes = this.configContent.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
      checkbox.addEventListener('change', () => this.applyConfiguration());
    });

    // Auto-apply on range input changes (with debouncing)
    let rangeTimeout: number;
    scoreMultiplier?.addEventListener('input', () => {
      clearTimeout(rangeTimeout);
      rangeTimeout = window.setTimeout(() => this.applyConfiguration(), 300);
    });
    
    soundVolume?.addEventListener('input', () => {
      clearTimeout(rangeTimeout);
      rangeTimeout = window.setTimeout(() => this.applyConfiguration(), 300);
    });
  }

  private applyConfiguration(): void {
    if (!this.configContent) return;

    try {
      const boardSizeSelect = this.configContent.querySelector('#boardSize') as HTMLSelectElement;
      const gridSizeSelect = this.configContent.querySelector('#gridSize') as HTMLSelectElement;
      const speedOptionSelect = this.configContent.querySelector('#speedOption') as HTMLSelectElement;
      const themeSelect = this.configContent.querySelector('#theme') as HTMLSelectElement;
      const scoreMultiplierInput = this.configContent.querySelector('#scoreMultiplier') as HTMLInputElement;
      const enableAIInput = this.configContent.querySelector('#enableAI') as HTMLInputElement;
      const enableRetroEffectsInput = this.configContent.querySelector('#enableRetroEffects') as HTMLInputElement;
      const enableSoundInput = this.configContent.querySelector('#enableSound') as HTMLInputElement;
      const soundVolumeInput = this.configContent.querySelector('#soundVolume') as HTMLInputElement;

      // Parse board size
      const [boardWidth, boardHeight] = boardSizeSelect.value.split('x').map(Number);

      // Parse speed option
      const [initialSpeed, maxSpeed, speedIncrement] = speedOptionSelect.value.split('-').map(Number);

      const newConfig: Partial<GameConfig> = {
        boardWidth,
        boardHeight,
        gridSize: parseInt(gridSizeSelect.value),
        initialSpeed,
        maxSpeed,
        speedIncrement,
        frameRate: initialSpeed, // Set frame rate to initial speed
        theme: themeSelect.value as 'classic' | 'neon' | 'matrix',
        scoreMultiplier: parseFloat(scoreMultiplierInput.value),
        enableAI: enableAIInput.checked,
        enableRetroEffects: enableRetroEffectsInput.checked,
        enableSound: enableSoundInput.checked,
        soundVolume: parseFloat(soundVolumeInput.value)
      };

      this.configManager.updateConfig(newConfig);
      
      // Show brief confirmation
      this.showNotification('Configuration applied', 'success');
    } catch (error) {
      console.error('Error applying configuration:', error);
      this.showNotification('Error applying configuration', 'error');
    }
  }

  private resetConfiguration(): void {
    this.configManager.resetToDefaults();
    this.refreshConfigPanel();
    this.showNotification('Configuration reset to defaults', 'success');
  }

  private exportConfiguration(): void {
    if (!this.configContent) return;

    const configJson = this.configManager.exportConfig();
    const textarea = this.configContent.querySelector('#configJson') as HTMLTextAreaElement;
    textarea.value = configJson;
    
    // Copy to clipboard
    navigator.clipboard.writeText(configJson).then(() => {
      this.showNotification('Configuration copied to clipboard!', 'success');
    }).catch(() => {
      this.showNotification('Configuration exported to text area', 'info');
    });
  }

  private importConfiguration(): void {
    if (!this.configContent) return;

    const textarea = this.configContent.querySelector('#configJson') as HTMLTextAreaElement;
    const configJson = textarea.value.trim();
    
    if (!configJson) {
      this.showNotification('Please paste configuration JSON first', 'error');
      return;
    }

    if (this.configManager.importConfig(configJson)) {
      this.refreshConfigPanel();
      this.showNotification('Configuration imported successfully!', 'success');
    } else {
      this.showNotification('Invalid configuration format', 'error');
    }
  }

  private refreshConfigPanel(): void {
    this.populateConfigPanel();
    this.setupEventListeners();
  }

  private showNotification(message: string, type: 'success' | 'error' | 'info'): void {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 16px;
      background: ${type === 'success' ? 'var(--primary-color)' : type === 'error' ? 'var(--accent-color)' : '#0088ff'};
      color: var(--background-color);
      font-family: 'Courier Prime', monospace;
      font-weight: bold;
      font-size: 0.8em;
      z-index: 10001;
      border-radius: 3px;
      box-shadow: 0 0 10px ${type === 'success' ? 'var(--primary-color)' : type === 'error' ? 'var(--accent-color)' : '#0088ff'};
      max-width: 250px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 2000);
  }

  // Legacy methods for compatibility (now no-ops since panel is always visible)
  public show(): void {
    // Panel is always visible in new layout
  }

  public hide(): void {
    // Panel is always visible in new layout
  }

  public toggle(): void {
    // Panel is always visible in new layout
  }
}