# High-Level Architecture (HLD)

This document describes the **high-level architecture** of the Retro Snake AI project. It focuses on *structure, responsibilities, and interactions*, not low-level implementation details.

```mermaid
graph TB
    subgraph "User Interface Layer"
        UI[HTML/CSS Interface]
        Canvas[Game Canvas]
        Config[Configuration Panel]
        AI_Panel[AI Assistant Panel]
    end

    subgraph "Game Controller (Orchestration)"
        GC[GameController]
        GC --> |initializes| Components
        GC --> |manages lifecycle| Lifecycle
        GC --> |applies config| ConfigChanges
    end

    subgraph "Core Game Logic"
        SG[SnakeGame]
        GL[GameLoop]
        GS[GameState]
        
        SG --> |maintains| GS
        GL --> |triggers| SG
        GL --> |controls timing| FrameRate
    end

    subgraph "Rendering System"
        R[Renderer]
        RUI[RetroUI]
        SM[SoundManager]
        
        R --> |draws to| Canvas
        RUI --> |applies styling| R
        SM --> |plays audio| AudioEvents
    end

    subgraph "Input System"
        IH[InputHandler]
        KB[Keyboard Events]
        
        KB --> IH
        IH --> |validates| DirectionChanges
    end

    subgraph "AI Assistant System"
        AI[AIAssistant]
        Metrics[Player Metrics]
        Hints[Contextual Hints]
        
        AI --> |analyzes| Metrics
        AI --> |generates| Hints
        AI --> |suggests| DifficultyAdjustments
    end

    subgraph "Configuration System"
        CM[ConfigManager]
        CUI[ConfigUI]
        Storage[LocalStorage]
        
        CM --> |persists to| Storage
        CUI --> |updates| CM
        CM --> |notifies| GC
    end

    subgraph "Data Flow"
        Input[User Input] --> IH
        IH --> SG
        SG --> R
        R --> Canvas
        SG --> AI
        AI --> AI_Panel
        Config --> CM
        CM --> GC
        GC --> SG
        SG --> SM
    end

    %% Styling
    classDef controller fill:#ff9999
    classDef logic fill:#99ccff
    classDef render fill:#99ff99
    classDef input fill:#ffcc99
    classDef ai fill:#cc99ff
    classDef config fill:#ffff99
    classDef ui fill:#cccccc

    class GC controller
    class SG,GL,GS logic
    class R,RUI,SM render
    class IH,KB input
    class AI,Metrics,Hints ai
    class CM,CUI,Storage config
    class UI,Canvas,Config,AI_Panel ui
```

---

## System Overview

Retro Snake AI is a frontend-only web application built using a modular, component-based architecture. The design ensures:

- Clear separation of concerns
- Predictable data flow
- Easy extensibility (AI, UI, gameplay)
- Safe UI scalability (no layout coupling)

---

## Core Components

### 1. Game Controller (Orchestration Layer)
- Initializes and wires all components
- Owns application lifecycle (start, stop, restart)
- Applies configuration changes

---

### 2. Game Logic Layer

**SnakeGame**
- Maintains game state
- Handles movement, growth, collisions, scoring
- Pure logic (no DOM, no canvas)

**GameLoop**
- Controls frame timing
- Triggers update and render cycles

---

### 3. Rendering Layer

**Renderer**
- Draws game state on HTML Canvas
- Stateless and deterministic

**RetroUI**
- Applies retro styling
- Manages themes, colors, CRT effects

---

### 4. Input Layer

**InputHandler**
- Captures keyboard input
- Validates direction changes
- Emits intent, not state changes

---

### 5. AI Assistant Layer

**AIAssistant**
- Observes game state and player behavior
- Generates contextual hints
- Suggests difficulty adjustments
- Never directly controls the snake

This ensures AI remains **advisory, not intrusive**.

---

### 6. Configuration Layer

- Manages runtime game settings
- Applies changes live
- Persists configuration locally

---

## Architectural Principles

- **Separation of Concerns** – each component has one responsibility
- **Loose Coupling** – interaction via interfaces and callbacks
- **UI Safety** – canvas never controls viewport size
- **AI as Observer** – AI enhances, never overrides gameplay

---

## Extensibility

The architecture supports:
- Smarter AI logic (ML-based)
- Additional themes
- New game modes
- Backend integration (scores, profiles)

Without refactoring core systems.

---

## Summary

This HLD demonstrates how a classic game can be modernized using clean architecture and AI-assisted design tooling, while remaining simple, testable, and demo-friendly.

