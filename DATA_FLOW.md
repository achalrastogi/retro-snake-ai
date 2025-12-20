# Data Flow (Reference)

This document provides an optional, deeper look into how data moves through the Retro Snake AI system.

```mermaid
flowchart TD
    %% User Input Flow
    User[👤 User] --> |keyboard input| KB[Keyboard Events]
    KB --> IH[InputHandler]
    IH --> |validates direction| SG[SnakeGame]
    
    %% Game Loop Flow
    GL[GameLoop] --> |triggers update| SG
    SG --> |updates| GS[GameState]
    GL --> |triggers render| R[Renderer]
    
    %% Rendering Flow
    GS --> |provides state| R
    R --> |draws to| Canvas[🎮 Game Canvas]
    RUI[RetroUI] --> |applies effects| R
    
    %% Sound Flow
    SG --> |triggers events| SM[SoundManager]
    SM --> |plays audio| Audio[🔊 Audio Output]
    
    %% AI Observation Flow
    GS --> |observes state| AI[AIAssistant]
    AI --> |analyzes| Metrics[Player Metrics]
    AI --> |generates| Hints[Contextual Hints]
    Hints --> |displays in| AIPanel[🤖 AI Panel]
    
    %% Configuration Flow
    ConfigUI[⚙️ Config Panel] --> |user changes| CM[ConfigManager]
    CM --> |validates & persists| LS[LocalStorage]
    CM --> |notifies changes| GC[GameController]
    GC --> |applies config| SG
    GC --> |updates components| Components[All Components]
    
    %% Error Handling Flow
    SG --> |on collision| GameOver[Game Over State]
    GameOver --> |triggers| SM
    GameOver --> |displays| GameOverUI[💀 Game Over Screen]
    
    %% Restart Flow
    User --> |Enter key| IH
    IH --> |restart command| GC
    GC --> |resets| SG
    GC --> |reinitializes| Components
    
    %% Data Persistence Flow
    CM --> |saves config| LS
    LS --> |loads on startup| CM
    
    %% Component Communication
    subgraph "Core Game Loop"
        GL
        SG
        GS
    end
    
    subgraph "Rendering Pipeline"
        R
        RUI
        Canvas
        SM
        Audio
    end
    
    subgraph "AI System"
        AI
        Metrics
        Hints
        AIPanel
    end
    
    subgraph "Configuration System"
        ConfigUI
        CM
        LS
    end
    
    subgraph "User Interface"
        User
        KB
        Canvas
        AIPanel
        ConfigUI
        GameOverUI
        Audio
    end
    
    %% Styling
    classDef userInput fill:#ffcccc
    classDef gameLogic fill:#ccffcc
    classDef rendering fill:#ccccff
    classDef ai fill:#ffccff
    classDef config fill:#ffffcc
    classDef ui fill:#f0f0f0
    
    class User,KB,IH userInput
    class GL,SG,GS gameLogic
    class R,RUI,Canvas,SM,Audio rendering
    class AI,Metrics,Hints,AIPanel ai
    class ConfigUI,CM,LS config
    class GameOverUI ui
```

---

## Primary Game Loop Flow

1. User presses a key
2. InputHandler validates direction
3. SnakeGame updates game state
4. AIAssistant observes state changes
5. Renderer draws updated state
6. RetroUI applies visual effects

---

## AI Observation Flow

- Game state snapshots are passed to AIAssistant
- Player metrics are derived (reaction time, mistakes)
- Contextual hints are generated
- Hints are displayed in the left panel

---

## Configuration Flow

- User updates config in right panel
- ConfigManager validates and persists settings
- GameController reapplies configuration
- Game restarts safely with new parameters

---

## Why This Matters

This data flow ensures:
- No circular dependencies
- Predictable updates
- Safe runtime configuration
- Non-intrusive AI behavior

---

## Note

This level of detail is included to demonstrate architectural rigor and was generated with the help of Kiro. It is intentionally kept separate from the main README and HLD.

