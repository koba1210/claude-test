# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a breakout game (ブロック崩し) built with TypeScript and vanilla JavaScript, using HTML5 Canvas for rendering. The game is a single-page application with no framework dependencies.

## Architecture

The codebase uses an object-oriented architecture with four main classes in `game.ts`:

- **Ball**: Manages ball position, velocity, and rendering
- **Paddle**: Handles paddle position, movement, and collision boundaries
- **Brick**: Represents individual bricks with position, size, and destruction state
- **Game**: Main game controller that orchestrates game loop, collision detection, scoring, and state management

The Game class instantiates all other objects and manages:
- Game state (running, paused, lives, score)
- Animation loop using `requestAnimationFrame`
- Collision detection between ball and bricks/paddle/walls
- UI updates for score and lives

## Build Commands

- `npm run build` - Compile TypeScript to JavaScript (outputs `game.js` in root)
- `npm run watch` - Watch mode for TypeScript compilation
- `npm run serve` - Start http-server on port 8000 and open browser

## Development Workflow

1. Edit `game.ts` for game logic changes
2. Run `npm run watch` for continuous compilation
3. Run `npm run serve` in another terminal to test in browser
4. TypeScript compiles directly to root directory (same location as source)

## TypeScript Configuration

- Target: ES2020 with DOM libraries
- Strict mode enabled
- Output directory is the project root (no separate dist folder)
- Only `game.ts` is included in compilation
