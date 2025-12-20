# Retro Snake Game

A modern implementation of the classic Snake game featuring retro aesthetics, AI assistance, and configurable gameplay. Built for the Kiro Hero "Retro Revival" challenge.

## 🎮 Features

- **Classic Snake Gameplay**: Navigate the snake to collect food and grow while avoiding collisions
- **Retro Visual Design**: Authentic 80s arcade aesthetics with pixelated graphics and neon colors
- **AI Assistant**: Intelligent gameplay assistance with adaptive difficulty and contextual hints
- **Live Configuration**: Real-time game customization without interrupting gameplay
- **Three-Column Layout**: AI commentary, game canvas, and configuration panels
- **Multiple Themes**: Classic Green, Neon Blue, and Matrix styles
- **Responsive Design**: Optimized for desktop with mobile fallback

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd retro-snake-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173` (or the port shown in terminal)
   - The game will load automatically

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to GitHub Pages
npm run deploy
```

## 🌐 Live Demo

🎮 **[Play the game live on GitHub Pages](https://achalrastogi.github.io/retro-snake-ai/)**

## 📦 Deployment

### GitHub Pages Deployment

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

#### Automatic Deployment (Recommended)

1. **Push to main branch** - The game will automatically build and deploy
2. **GitHub Actions** will handle the build process
3. **Live site** will be available at `https://achalrastogi.github.io/retro-snake-ai/`

#### Manual Deployment

```bash
# Install gh-pages if not already installed
npm install

# Build and deploy manually
npm run deploy
```

#### Setup Instructions

1. **Fork or clone** this repository to your GitHub account
2. **Update package.json** - Change the homepage URL to match your GitHub username:
   ```json
   "homepage": "https://achalrastogi.github.io/retro-snake-ai"
   ```
3. **Enable GitHub Pages** in repository settings:
   - Go to Settings → Pages
   - Source: Deploy from a branch
   - Branch: gh-pages
4. **Push changes** to main branch to trigger automatic deployment

The deployment process will:
- Install dependencies
- Run TypeScript compilation
- Build optimized production bundle
- Deploy to GitHub Pages
- Make the game available at your GitHub Pages URL

## 🎯 How to Play

### Basic Controls
- **Arrow Keys**: Control snake direction (↑ ↓ ← →)
- **Objective**: Collect red food items to grow the snake and increase score
- **Avoid**: Hitting walls or the snake's own body

### Game Interface

#### Left Panel - AI Assistant
- **Performance Metrics**: Real-time tracking of reaction time, accuracy, and session length
- **Contextual Hints**: AI-generated suggestions based on gameplay patterns
- **Skill Assessment**: Dynamic evaluation of player skill level

#### Center Panel - Game Canvas
- **Main Game Area**: Where the snake moves and food appears
- **Score Display**: Current score prominently shown above the canvas
- **Game Over Screen**: Final score and restart option when game ends

#### Right Panel - Configuration
- **Board Size**: Choose from Small (300x300) to Wide (600x400) layouts
- **Grid Size**: Adjust snake segment size (15px to 30px)
- **Game Speed**: Select from Slow to Extreme difficulty levels
- **Visual Theme**: Switch between Classic, Neon, and Matrix color schemes
- **Score Multiplier**: Increase scoring rate (1x to 5x)
- **Feature Toggles**: Enable/disable AI Assistant and Retro Effects
- **Import/Export**: Save and share configuration settings

### Advanced Features

#### AI Assistant Capabilities
- **Adaptive Difficulty**: Automatically adjusts game speed based on performance
- **Pattern Recognition**: Identifies player struggles and provides targeted assistance
- **Non-Intrusive Design**: Enhances gameplay without interfering with core mechanics

#### Configuration System
- **Live Updates**: Changes apply immediately without game restart
- **Persistent Settings**: Configuration saved to browser localStorage
- **JSON Import/Export**: Share configurations with other players

## 🏗️ Architecture Overview

### High-Level Design

The Retro Snake game follows a modular, component-based architecture that separates concerns while maintaining clean interfaces between systems.

```
┌─────────────────────────────────────────────────────────────┐
│                     GAME CONTROLLER                         │
│                   (Orchestration Layer)                     │
├─────────────┬─────────────┬─────────────┬─────────────────┤
│ GAME LOGIC  │ RENDERING   │ INPUT       │ CONFIGURATION   │
│             │             │             │                 │
│ SnakeGame   │ Renderer    │ InputHandler│ ConfigManager   │
│ GameLoop    │ RetroUI     │             │ ConfigUI        │
│             │             │             │                 │
├─────────────┴─────────────┴─────────────┴─────────────────┤
│                    AI ASSISTANT                             │
│              (Cross-cutting Intelligence)                   │
└─────────────────────────────────────────────────────────────┘
```

### Core Components

#### 1. Game Logic Layer
- **SnakeGame**: Core game state management, collision detection, food generation
- **GameLoop**: Frame rate control, update/render cycle coordination

#### 2. Rendering Layer  
- **Renderer**: Canvas drawing operations, visual state representation
- **RetroUI**: Aesthetic styling, theme management, visual effects

#### 3. Input Layer
- **InputHandler**: Keyboard event processing, direction change validation

#### 4. Configuration Layer
- **ConfigManager**: Settings persistence, validation, change notifications
- **ConfigUI**: User interface for configuration, live updates

#### 5. AI Assistant Layer
- **AIAssistant**: Performance analysis, adaptive difficulty, contextual hints

### Data Flow Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ User Input  │───▶│InputHandler │───▶│ SnakeGame   │
└─────────────┘    └─────────────┘    └─────────────┘
                                             │
┌─────────────┐    ┌─────────────┐           ▼
│   Display   │◀───│  Renderer   │◀───┌─────────────┐
└─────────────┘    └─────────────┘    │ GameState   │
                                      └─────────────┘
                                             │
┌─────────────┐    ┌─────────────┐           ▼
│ AI Hints    │◀───│AIAssistant  │◀───┌─────────────┐
└─────────────┘    └─────────────┘    │Performance  │
                                      │  Metrics    │
                                      └─────────────┘
```

### Component Interactions

#### Game Update Cycle
1. **GameLoop** triggers update at configured frame rate
2. **SnakeGame** processes movement, collisions, and food consumption
3. **AIAssistant** analyzes game state and player performance
4. **Renderer** draws updated game state to canvas
5. **RetroUI** applies visual effects and theme styling

#### Configuration Flow
1. **ConfigUI** captures user input from right panel
2. **ConfigManager** validates and persists changes
3. **GameController** receives configuration updates
4. Components reinitialize with new settings
5. **Game** restarts with updated parameters

#### AI Integration
1. **AIAssistant** observes game state changes
2. Performance metrics calculated from player actions
3. Contextual hints generated based on struggle patterns
4. Difficulty adjustments applied through **GameLoop**
5. Visual feedback displayed in left panel

### Separation of Concerns

#### Game Logic (Pure)
- No direct DOM manipulation
- No rendering responsibilities  
- No input handling
- Focused on game rules and state management

#### Rendering (Stateless)
- Receives game state as input
- No game logic decisions
- Pure visual representation
- Theme-agnostic drawing operations

#### Input (Isolated)
- Event handling only
- No game state modification
- Validation and filtering
- Clean callback interface

#### AI (Non-Intrusive)
- Observes without interfering
- Provides suggestions, not commands
- Maintains game autonomy
- Optional and disableable

### Extensibility Points

#### Future AI Enhancements
- **Machine Learning Integration**: Replace rule-based hints with trained models
- **Multiplayer AI**: Extend to multi-player scenarios with AI opponents
- **Advanced Analytics**: Deeper performance analysis and prediction
- **Personalization**: User-specific AI behavior adaptation

#### Visual Extensions
- **Additional Themes**: Easy theme system allows new color schemes
- **Animation System**: Framework ready for enhanced visual effects
- **Particle Effects**: Retro-style visual feedback system
- **Sound Integration**: Audio system can be added without architectural changes

#### Gameplay Extensions
- **Power-ups**: Food system extensible for special items
- **Obstacles**: Board system supports static obstacles
- **Game Modes**: Multiple game variants through configuration
- **Leaderboards**: Score system ready for persistence layer

## 🛠️ Development

### Project Structure

```
retro-snake-game/
├── src/
│   ├── ai-assistant/     # AI intelligence and assistance
│   │   └── AIAssistant.ts
│   ├── config/          # Configuration management
│   │   ├── ConfigManager.ts
│   │   └── ConfigUI.ts
│   ├── game/            # Core game logic
│   │   ├── GameLoop.ts
│   │   └── SnakeGame.ts
│   ├── input/           # Input handling
│   │   └── InputHandler.ts
│   ├── renderer/        # Visual rendering
│   │   └── Renderer.ts
│   ├── retro-ui/        # Retro styling and effects
│   │   └── RetroUI.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   └── main.ts          # Application entry point
├── index.html           # HTML template
├── package.json         # Project configuration
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

### Key Design Principles

1. **Modularity**: Each component has a single, well-defined responsibility
2. **Loose Coupling**: Components interact through clean interfaces
3. **High Cohesion**: Related functionality grouped together
4. **Extensibility**: Architecture supports future enhancements
5. **Testability**: Pure functions and dependency injection ready
6. **Performance**: Efficient rendering and minimal DOM manipulation

### Technology Stack

- **TypeScript**: Type-safe JavaScript with modern language features
- **HTML5 Canvas**: High-performance 2D graphics rendering
- **Vite**: Fast development server and build tool
- **CSS Custom Properties**: Dynamic theming system
- **ES Modules**: Modern module system for clean imports

### Code Quality

- **Type Safety**: Full TypeScript coverage with strict mode
- **Error Handling**: Comprehensive error recovery and logging
- **Performance**: Optimized game loop and rendering pipeline
- **Accessibility**: Keyboard navigation and visual feedback
- **Browser Compatibility**: Modern browser support with graceful degradation

## 🎨 Customization

### Adding New Themes

1. **Define Color Palette** in `ConfigManager.ts`:
   ```typescript
   themes: [
     { label: 'Custom Theme', value: 'custom' }
   ]
   ```

2. **Add Theme Logic** in `GameController.applyTheme()`:
   ```typescript
   case 'custom':
     root.style.setProperty('--primary-color', '#your-color');
     break;
   ```

### Extending AI Capabilities

1. **Add New Metrics** in `AIAssistant.ts`
2. **Update Performance Analysis** logic
3. **Extend Hint Generation** system
4. **Add UI Display** in left panel

### Configuration Options

1. **Add New Setting** to `GameConfig` interface
2. **Update ConfigManager** validation
3. **Add UI Controls** in `ConfigUI.generateConfigContentHTML()`
4. **Handle Changes** in component initialization

## 🐛 Troubleshooting

### Common Issues

**Game doesn't start**
- Check browser console for errors
- Ensure all dependencies are installed (`npm install`)
- Verify development server is running (`npm run dev`)

**Configuration not saving**
- Check browser localStorage permissions
- Clear browser cache and reload
- Verify no browser extensions blocking localStorage

**Performance issues**
- Reduce board size in configuration
- Lower game speed setting
- Disable retro effects if needed
- Check for browser hardware acceleration

**AI Assistant not working**
- Ensure AI is enabled in configuration
- Check browser console for AI-related errors
- Try resetting configuration to defaults

### Browser Compatibility

- **Recommended**: Chrome 90+, Firefox 88+, Safari 14+
- **Required Features**: ES2020, Canvas 2D, localStorage
- **Fallbacks**: Mobile layout for smaller screens

## 📝 License

This project is part of the Kiro Hero "Retro Revival" challenge. See project guidelines for usage terms.

## 🤝 Contributing

This is a prototype project for the Kiro Hero challenge. For improvements or suggestions, please follow the challenge submission guidelines.

---

**Built with ❤️ for the Kiro Hero "Retro Revival" Challenge**