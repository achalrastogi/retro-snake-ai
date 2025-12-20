export class SoundManager {
  private audioContext: AudioContext | null = null;
  private isEnabled: boolean = true;
  private masterVolume: number = 0.3;

  constructor() {
    try {
      // Initialize Web Audio API
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
      this.audioContext = null;
    }
  }

  private async ensureAudioContext(): Promise<AudioContext | null> {
    if (!this.audioContext) {
      return null;
    }

    // Resume audio context if suspended (required by browser policies)
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
        return null;
      }
    }

    return this.audioContext;
  }

  private async playTone(frequency: number, duration: number, volume: number = 1): Promise<void> {
    if (!this.isEnabled) return;

    const audioContext = await this.ensureAudioContext();
    if (!audioContext) return;

    try {
      // Create oscillator for tone generation
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      // Connect nodes
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Configure oscillator
      oscillator.type = 'square'; // Retro square wave sound
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

      // Configure volume envelope for smooth sound
      const adjustedVolume = this.masterVolume * volume;
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(adjustedVolume, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

      // Play the tone
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Failed to play tone:', error);
    }
  }

  private async playChord(frequencies: number[], duration: number, volume: number = 1): Promise<void> {
    if (!this.isEnabled) return;

    const audioContext = await this.ensureAudioContext();
    if (!audioContext) return;

    try {
      const adjustedVolume = (this.masterVolume * volume) / frequencies.length;

      frequencies.forEach(frequency => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(adjustedVolume, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
      });
    } catch (error) {
      console.warn('Failed to play chord:', error);
    }
  }

  // Classic Windows 95 style sounds
  public async playFoodEaten(): Promise<void> {
    // Happy ascending beep like collecting an item
    await this.playTone(800, 0.1, 0.8);
    setTimeout(() => this.playTone(1000, 0.1, 0.6), 50);
  }

  public async playGameStart(): Promise<void> {
    // Ascending startup sound
    const notes = [262, 330, 392, 523]; // C, E, G, C (major chord progression)
    for (let i = 0; i < notes.length; i++) {
      setTimeout(() => this.playTone(notes[i], 0.15, 0.7), i * 80);
    }
  }

  public async playGameOver(): Promise<void> {
    // Descending "sad" sound like Windows error
    const notes = [523, 392, 330, 262]; // C, G, E, C (descending)
    for (let i = 0; i < notes.length; i++) {
      setTimeout(() => this.playTone(notes[i], 0.2, 0.8), i * 100);
    }
  }

  public async playMove(): Promise<void> {
    // Very subtle tick sound for movement (optional, can be disabled)
    await this.playTone(1200, 0.02, 0.1);
  }

  public async playDirectionChange(): Promise<void> {
    // Quick chirp for direction changes
    await this.playTone(600, 0.05, 0.4);
  }

  public async playLevelUp(): Promise<void> {
    // Triumphant chord progression
    const chord1 = [262, 330, 392]; // C major
    const chord2 = [294, 370, 440]; // D major
    const chord3 = [330, 415, 494]; // E major
    
    await this.playChord(chord1, 0.3, 0.6);
    setTimeout(() => this.playChord(chord2, 0.3, 0.6), 200);
    setTimeout(() => this.playChord(chord3, 0.4, 0.8), 400);
  }

  public async playButtonClick(): Promise<void> {
    // Classic button click sound
    await this.playTone(1000, 0.05, 0.5);
  }

  public async playError(): Promise<void> {
    // Error beep (like trying to reverse direction)
    await this.playTone(200, 0.2, 0.7);
  }

  // Control methods
  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  public isAudioEnabled(): boolean {
    return this.isEnabled && this.audioContext !== null;
  }

  public setVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  // Initialize audio context on user interaction (required by browsers)
  public async initializeOnUserInteraction(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('Audio context initialized');
      } catch (error) {
        console.warn('Failed to initialize audio context:', error);
      }
    }
  }

  // Cleanup
  public destroy(): void {
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (error) {
        console.warn('Error closing audio context:', error);
      }
      this.audioContext = null;
    }
  }
}