# Retro Snake AI

A modern remake of the classic Snake game with **retro CRT-style visuals** and a **lightweight AI assistant**, built for the **Kiro Hero – Retro Revival** challenge.

🎮 **Live Demo**: https://achalrastogi.github.io/retro-snake-ai/

---

## Why This Project

Classic games are timeless, but modern players expect better UX and smarter systems. Retro Snake AI revives the original Snake gameplay while adding:
- A nostalgic arcade-style interface
- A visible AI assistant that helps players improve
- Clean, extensible architecture generated and refined using **Kiro**

---

## Key Features

- **Classic Snake Gameplay** – grid-based movement, food collection, collision detection
- **Retro Revival UI** – CRT-style colors, pixel grid, terminal-like panels
- **Authentic Sound Effects** – Windows 95-style beeps, chords, and retro audio feedback
- **AI Assistant (Non-Intrusive)** – contextual hints and adaptive difficulty cues
- **Always-Visible Configuration Panel** – no hidden modals
- **Three-Panel Layout** – AI commentary (left), game canvas (center), configuration (right)
- **Static Frontend Only** – no backend required

---

## Architecture at a Glance

The game is built with a clear separation of concerns:

- Game Logic (pure state & rules)
- Rendering (Canvas + Retro UI)
- Input Handling (keyboard controls)
- AI Assistant (observational, advisory)
- Configuration Management (live updates)

📐 **High-Level Design**: see `ARCHITECTURE.md`

---

## How to Run Locally

```bash
npm install
npm run dev
```

Open: http://localhost:5173

---

## Deployment

This project is deployed as a **static site** using GitHub Pages.

📦 **Deployment Guide**: see `DEPLOYMENT.md`

The same build can be hosted on AWS Amplify without changes.

---

## How Kiro Helped

Kiro was used to:
- Generate structured requirements and task breakdowns
- Design a clean, extensible architecture (HLD)
- Identify UX issues and refactor layout safely
- Accelerate documentation creation

This allowed faster iteration without sacrificing design quality.

---

## Tech Stack

- TypeScript
- HTML5 Canvas
- Vite
- CSS (Retro theming)
- GitHub Pages (Hosting)

---

## License

MIT

