// Core game types
export interface Position {
  x: number;
  y: number;
}

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

export interface Snake {
  segments: Position[];
  direction: Direction;
  length: number;
}

export interface GameState {
  snake: Snake;
  food: Position;
  score: number;
  isGameOver: boolean;
  isPaused: boolean;
  waitingForStart: boolean;
}

export interface GameConfig {
  boardWidth: number;
  boardHeight: number;
  gridSize: number;
  frameRate: number;
  // Additional configurable options
  initialSpeed: number;
  maxSpeed: number;
  speedIncrement: number;
  scoreMultiplier: number;
  enableAI: boolean;
  enableRetroEffects: boolean;
  theme: 'classic' | 'neon' | 'matrix';
  // Sound options
  enableSound: boolean;
  soundVolume: number;
}

export interface ConfigurationOptions {
  boardSizes: { label: string; width: number; height: number }[];
  gridSizes: { label: string; size: number }[];
  speedOptions: { label: string; initial: number; max: number; increment: number }[];
  themes: { label: string; value: 'classic' | 'neon' | 'matrix' }[];
}

// Retro UI types
export interface RetroTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  accentColor: string;
  fontFamily: string;
  pixelSize: number;
}

// AI Assistant types
export interface PlayerMetrics {
  averageReactionTime: number;
  collisionFrequency: number;
  foodCollectionRate: number;
  gameSessionLength: number;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
}

export interface AIAssistanceConfig {
  hintsEnabled: boolean;
  difficultyAdjustment: boolean;
  adaptiveSpeed: boolean;
  assistanceLevel: 'minimal' | 'moderate' | 'comprehensive';
}