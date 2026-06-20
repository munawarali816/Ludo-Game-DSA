# 🎲 Ludo Game - DSA Project

## 📚 Overview
A complete Ludo Board Game implementation in **C++** demonstrating the application of **Data Structures and Algorithms (DSA)**. Developed as a semester project for the DSA course at Namal University Mianwali.

---

## ✨ Features

- ✅ **2-4 Players Support**
- ✅ **Interactive Console & Web Interface**
- ✅ **Dice Rolling Mechanism**
- ✅ **Token Movement with Collision Logic**
- ✅ **Safe & Star Positions**
- ✅ **Player Elimination Logic**
- ✅ **Win Condition Detection**
- ✅ **Turn Management System**
- ✅ **REST API Communication**
- ✅ **Web Frontend Interface**
- ✅ **Bot AI Support**
- ✅ **Demo Mode (No Backend Required)**

---

## 🛠️ Technologies Used

### Backend
| Technology | Purpose | Version |
|------------|---------|---------|
| **C++** | Core game logic | C++17 |
| **CMake** | Build system | 3.16+ |
| **POSIX Sockets** | HTTP Server | - |
| **STL** | Standard Library | - |

### Frontend
| Technology | Purpose |
|------------|---------|
| **HTML5** | Page structure |
| **CSS3** | Styling & animations |
| **JavaScript (ES6)** | User interaction |
| **Canvas API** | Board rendering |

### Communication
| Technology | Purpose |
|------------|---------|
| **REST API** | Frontend-Backend communication |
| **JSON** | Data exchange format |
| **HTTP/1.1** | Application protocol |

---

## 🛠️ Data Structures Used

| Data Structure | Purpose | Complexity |
|----------------|---------|------------|
| **Graph** | Board path representation | O(V+E) traversal |
| **Adjacency List** | Efficient board traversal | O(V+E) |
| **Queue** | Player turn management | O(1) push/pop |
| **Vector** | Dynamic token/player storage | O(1) access |
| **Set** | Safe/star cell lookup | O(log n) |

---

## 🔢 Algorithms Implemented

| Algorithm | Application | Complexity |
|-----------|-------------|------------|
| **BFS (Breadth-First Search)** | Pathfinding and move validation | O(V+E) |
| **Circular Queue** | Turn rotation | O(1) operations |
| **Collision Detection** | Token interactions | O(n) |
| **Random Generation** | Dice rolls (1-6) | O(1) |

---

## 🎯 OOP Concepts Applied

| Concept | Implementation |
|---------|----------------|
| **Encapsulation** | Private data with public interfaces |
| **Inheritance** | GameEntity → Piece, Player |
| **Polymorphism** | Virtual functions for runtime behavior |
| **Abstraction** | Clean interfaces hiding complex logic |

---

## 🎨 Design Patterns Used

| Pattern | Implementation | Benefit |
|---------|---------------|---------|
| **Observer** | GameState → UI notifications | Loose coupling |
| **Strategy** | Dice rolling strategies | Runtime algorithm swap |
| **State** | Game phase management | Clear transitions |

---

## 📁 Project Structure
LudoGame/
├── backend/ # C++ Backend
│ ├── include/ # Header files
│ │ ├── Board.h
│ │ ├── Dice.h
│ │ ├── GameEngine.h
│ │ ├── GameState.h
│ │ ├── HttpServer.h
│ │ ├── Observer.h
│ │ ├── Piece.h
│ │ └── Player.h
│ ├── src/ # Source files
│ │ ├── Board.cpp
│ │ ├── Dice.cpp
│ │ ├── GameEngine.cpp
│ │ ├── GameState.cpp
│ │ ├── HttpServer.cpp
│ │ ├── Piece.cpp
│ │ └── Player.cpp
│ ├── main.cpp
│ └── CMakeLists.txt
├── frontend/ # Web Frontend
│ ├── index.html
│ ├── css/
│ │ ├── style.css
│ │ ├── board.css
│ │ └── ui.css
│ └── js/
│ ├── api.js
│ ├── board.js
│ ├── demo.js
│ ├── game.js
│ └── ui.js
├── docs/ # Documentation
│ └── PIECE_SELECTION_FLOW.md
├── DSA_Ludo_Game.pdf # Complete Project Report
└── README.md # This File

text

---

## 🚀 How to Build and Run

### Prerequisites
- CMake 3.16+
- GCC 9+ or Clang 10+
- C++17 Support
- Modern Web Browser

### Build Backend

```bash
# Clone the repository
git clone https://github.com/munawarali816/Ludo-Game-DSA.git
cd Ludo-Game-DSA/LudoGame/backend

# Configure CMake
cmake -B build -DCMAKE_BUILD_TYPE=Release

# Build
cmake --build build --parallel

# Run the server
./build/LudoServer 8080
Run Frontend
bash
# Navigate to frontend
cd ../frontend

# Open in browser
open index.html
# or
xdg-open index.html
Demo Mode
No backend required

Click "Quick Demo" in the lobby

Full JavaScript implementation

🎮 How to Play
Setup: Select 2-4 players from the lobby

Roll Dice: Click the dice button or press 'r'

Move Tokens: Roll a '6' to bring a token out of home

Capture: Land on opponent's token to send it home

Safe Cells: Star positions protect tokens from capture

Bonus: Rolling a 6 gives an extra turn

Win: First to get all 4 tokens to the center wins!

🔄 Game Flow
text
Start Game
    ↓
Player 1 Rolls Dice (Strategy Pattern)
    ↓
Calculate Movable Pieces (BFS Validation)
    ↓
Highlight Movable Pieces
    ↓
Player Selects Piece (Click)
    ↓
Execute Move (Update Position)
    ↓
Check Capture (Scan Opponents)
    ↓
Check Win Condition
    ↓
Handle Bonus (Roll 6 → Bonus Turn)
    ↓
Next Player (Queue Rotation)
    ↓
... Until Winner!
📊 Complexity Analysis
Operation	Data Structure	Time Complexity
Turn Rotation	Queue	O(1)
Path Traversal	Graph (BFS)	O(V+E)
Safe Cell Lookup	Set	O(log n)
Token Storage	Vector	O(1)
Move Validation	BFS	O(V+E)
📡 API Endpoints
Method	Endpoint	Request Body	Purpose
GET	/state	-	Get full game state
POST	/add-player	{name, color}	Add player
POST	/start	-	Start game
POST	/roll	{playerID}	Roll dice
POST	/move	{playerID, pieceID}	Move piece
POST	/skip	-	Skip turn
Example API Call
bash
# Roll dice
curl -X POST http://localhost:8080/roll \
  -H "Content-Type: application/json" \
  -d '{"playerID": "0"}'

# Response
{
  "roll": 6,
  "state": { ... }
}

---

## 📝 How to Add This README

### Method 1: On GitHub (Easiest)
1. Go to: https://github.com/munawarali816/Ludo-Game-DSA
2. Click **"Add README"** button
3. Copy and paste the entire content above
4. Click **"Commit changes"**

### Method 2: Through Git (If already cloned)

```bash
# Navigate to project
cd "C:\Users\namal\Documents\DS_COURCE\LudoGame_v6 (2)\LudoGame_v6"

# Create README file
notepad README.md

# Copy and paste the content above, save and close

# Add, commit, push
git add README.md
git commit -m "Add comprehensive README for Ludo Game project"
git push origin main
