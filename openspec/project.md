# Project Context

## Purpose
A browser-based shooting game built with pure frontend technologies. The game aims to provide an engaging, performant shooting experience that runs entirely in the browser without backend dependencies.

## Tech Stack
- **Language**: TypeScript
- **Rendering**: HTML5 Canvas / WebGL
- **Build Tool**: Vite (recommended for fast HMR and modern bundling)
- **Package Manager**: npm/pnpm
- **No Backend**: Pure client-side application

## Project Conventions

### Code Style
- Use TypeScript strict mode
- ESLint + Prettier for formatting
- Functional programming patterns where appropriate
- Class-based architecture for game entities (Player, Enemy, Bullet, etc.)
- Naming: camelCase for variables/functions, PascalCase for classes/types

### Architecture Patterns
- **Game Loop**: RequestAnimationFrame-based main loop
- **Entity-Component Pattern**: Separate game logic from rendering
- **Event-Driven**: Keyboard/mouse input via event listeners
- **State Machine**: For game states (menu, playing, paused, game-over)

### Testing Strategy
- Unit tests for game logic (collision detection, scoring, etc.)
- Visual regression tests for rendering (optional)
- Playtest manually for game feel

### Git Workflow
- Feature branches from `main`
- Conventional commits (feat:, fix:, refactor:, etc.)
- PR-based merges

## Domain Context
- **Game Genre**: Top-down or side-scrolling shooter
- **Core Mechanics**: Player movement, shooting projectiles, enemy spawning, collision detection, scoring
- **Performance Critical**: Must maintain 60 FPS on modern browsers
- **Input**: Keyboard (WASD/arrows for movement) + Mouse (aim/shoot)

## Important Constraints
- **No Backend**: All game logic runs client-side
- **Browser Compatibility**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Mobile**: Optional touch controls (stretch goal)
- **Performance**: Smooth 60 FPS gameplay
- **Bundle Size**: Keep initial load under 500KB

## External Dependencies
- None required (pure frontend)
- Optional: Howler.js for audio, or Web Audio API directly
- Optional: Game physics library if needed (e.g., matter.js)
