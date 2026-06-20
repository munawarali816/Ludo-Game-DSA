# Ludo Game — C++ OOP + DSA + Web Frontend

A fully playable Ludo game with a C++ backend (OOP + DSA) and an
HTML/CSS/JavaScript frontend communicating via a REST HTTP API.

---

## Project Structure

```
LudoGame/
├── backend/
│   ├── include/
│   │   ├── Observer.h        — Observer design pattern (interface)
│   │   ├── Piece.h           — GameEntity base class + Piece (inheritance)
│   │   ├── Player.h          — Player (inherits GameEntity + Observable)
│   │   ├── Dice.h            — Dice + Strategy pattern (FairDice/WeightedDice)
│   │   ├── Board.h           — Board + PathGraph (BFS graph DSA)
│   │   ├── GameState.h       — Full game state + JSON serializer
│   │   ├── GameEngine.h      — Core game rules + TurnQueue (DSA Queue)
│   │   └── HttpServer.h      — REST HTTP server (TCP sockets)
│   ├── src/
│   │   ├── Piece.cpp
│   │   ├── Player.cpp
│   │   ├── Dice.cpp
│   │   ├── Board.cpp
│   │   ├── GameState.cpp
│   │   ├── GameEngine.cpp
│   │   └── HttpServer.cpp
│   ├── main.cpp
│   └── CMakeLists.txt
└── frontend/
    ├── index.html
    ├── css/
    │   ├── style.css         — Global styles + lobby + game layout
    │   ├── board.css         — Canvas board styles
    │   └── ui.css            — Responsive breakpoints
    └── js/
        ├── api.js            — REST API communication layer
        ├── board.js          — Canvas board renderer + hit testing
        ├── ui.js             — DOM updates, player cards, dice, log
        ├── game.js           — Main game controller (wires everything)
        └── demo.js           — Full JS demo mode (no backend needed)
```

---

## OOP + DSA Concepts Implemented

| Concept             | Where Used                                      |
|---------------------|-------------------------------------------------|
| Inheritance         | Piece → GameEntity, Player → GameEntity         |
| Polymorphism        | GameEntity::getType() pure virtual              |
| Encapsulation       | All classes: private data, public API           |
| Observer Pattern    | Player/GameState → frontend notifications       |
| Strategy Pattern    | Dice: FairDice / WeightedDice / TestDice        |
| State Pattern       | GamePhase enum: LOBBY/ROLLING/MOVING/GAMEOVER   |
| Queue (DSA)         | TurnQueue: circular player rotation             |
| Graph + BFS (DSA)   | PathGraph: board pathfinding + move validation  |
| Adjacency List      | PathGraph internal representation               |
| Vector              | Player pieces, board cells                      |
| Set                 | Safe cell / star cell O(1) lookup               |

---

## REST API Endpoints

| Method | Endpoint      | Body                        | Description          |
|--------|---------------|-----------------------------|----------------------|
| GET    | /state        | —                           | Get full game state  |
| POST   | /add-player   | { name, color }             | Add a player (0–3)   |
| POST   | /start        | —                           | Start the game       |
| POST   | /roll         | { playerID }                | Roll the dice        |
| POST   | /move         | { playerID, pieceID }       | Move a piece         |
| POST   | /skip         | —                           | Skip current turn    |

All responses include updated game state as JSON.

---

## Build & Run — Backend (C++)

### Prerequisites
- CMake 3.16+
- GCC 9+ or Clang 10+ (C++17)
- Linux / macOS (uses POSIX sockets); on Windows use WSL

### Build
```bash
cd backend
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
```

### Run
```bash
./build/LudoServer 8080
# Output: Ludo backend running on http://localhost:8080
```

---

## Run — Frontend (Web)

The frontend is a static HTML/CSS/JS application.
No build step required — just open in a browser.

### With backend running
```bash
# Open directly in browser
open frontend/index.html
# or
xdg-open frontend/index.html
```

### Without backend (Demo Mode)
Click **"Play Demo (No Backend)"** on the lobby screen.
The JavaScript demo engine mirrors all C++ game logic and
runs entirely in the browser with no server needed.

---

## Game Rules Implemented

- 2–4 players on a standard 15×15 Ludo board
- Roll a 6 to bring a piece out of the home base
- Roll a 6 to earn a bonus turn
- Land on an opponent's piece to capture and send it home
- Safe cells (★) protect pieces from capture
- First player to get all 4 pieces to the center home wins
- Auto-skip if no valid move exists after rolling

---

## Architecture — Frontend ↔ Backend Communication

```
Browser                         C++ Backend (port 8080)
  │                                      │
  │  POST /add-player { name, color }    │
  │ ───────────────────────────────────► │ GameEngine::addPlayer()
  │ ◄─────────────────────────────────── │ → JSON game state
  │                                      │
  │  POST /roll { playerID }             │
  │ ───────────────────────────────────► │ GameEngine::rollDice()
  │ ◄─────────────────────────────────── │ → { roll, state }
  │                                      │
  │  POST /move { playerID, pieceID }    │
  │ ───────────────────────────────────► │ GameEngine::movePiece()
  │ ◄─────────────────────────────────── │ → { success, state }
  │                                      │
  │  GET  /state                         │
  │ ───────────────────────────────────► │ GameState::toJSON()
  │ ◄─────────────────────────────────── │ → full state JSON
```

---

## Implementation Roadmap

```
Week 1  — Piece, Player, Dice classes + unit tests
Week 2  — Board cell layout + PathGraph BFS
Week 3  — GameEngine: move/capture/win logic
Week 4  — TurnQueue + HttpServer REST endpoints
Week 5  — Frontend: board canvas renderer
Week 6  — Frontend: UI panels, dice, game log
Week 7  — Frontend: game.js controller + demo.js
Week 8  — Integration testing + polish
```
