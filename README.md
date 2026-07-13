# 🎲 Ludo Game

> A modern **Graphical User Interface (GUI)** implementation of the classic Ludo board game developed in **C++** as a **Data Structures & Algorithms (DSA)** semester project at **Namal University Mianwali**.

<p align="center">
  <img src="docs/screenshots/game-board.png" alt="Ludo Game Screenshot" width="800"/>
</p>

<p align="center">

![C++](https://img.shields.io/badge/C++-17-blue)
![CMake](https://img.shields.io/badge/CMake-3.16+-green)
![DSA Project](https://img.shields.io/badge/Project-Data%20Structures%20%26%20Algorithms-orange)
![GUI](https://img.shields.io/badge/Interface-GUI-success)

</p>

---

# 📖 Overview

This project is a modern implementation of the classic **Ludo Board Game**, developed to demonstrate practical applications of **Data Structures**, **Algorithms**, **Object-Oriented Programming**, and **Software Design Principles**.

The application features an interactive graphical interface, supports **2–4 players**, includes **Bot AI**, implements **REST API communication**, and follows a modular software architecture.

---

# ✨ Features

- 🎮 Interactive Graphical User Interface
- 👥 Supports 2–4 Players
- 🤖 Bot AI Support
- 🎲 Random Dice Rolling
- 🚶 Token Movement
- ⚔️ Collision & Capture Logic
- ⭐ Safe and Star Positions
- 🔄 Automatic Turn Management
- 🏆 Win Condition Detection
- 🌐 REST API Communication
- 💻 Demo Mode (No Backend Required)

---

# 🛠 Technologies Used

| Category | Technologies |
|----------|--------------|
| Language | C++17 |
| Build System | CMake |
| Backend | POSIX Sockets |
| Frontend | HTML5, CSS3, JavaScript |
| Graphics | Canvas API |
| Communication | REST API, JSON, HTTP |

---

# 📚 Data Structures & Algorithms

### Data Structures

- Graph
- Adjacency List
- Queue
- Vector
- Set

### Algorithms

- Breadth First Search (BFS)
- Circular Queue
- Collision Detection
- Random Number Generation

---

# 🏗 Object-Oriented Programming Concepts

- Encapsulation
- Inheritance
- Polymorphism
- Abstraction

---

# 🎨 Design Patterns

- Observer Pattern
- Strategy Pattern
- State Pattern

---

# 📂 Project Structure

```text
LudoGame/
│
├── backend/
│   ├── include/
│   ├── src/
│   ├── main.cpp
│   └── CMakeLists.txt
│
├── frontend/
│   ├── css/
│   ├── js/
│   └── index.html
│
├── docs/
│   ├── screenshots/
│   └── documentation/
│
├── DSA_Ludo_Game.pdf
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

- CMake 3.16+
- GCC 9+ or Clang 10+
- C++17 Compiler
- Modern Web Browser

---

## Clone Repository

```bash
git clone https://github.com/munawarali816/Ludo-Game-DSA.git
```

---

## Build Backend

```bash
cd LudoGame/backend

cmake -B build

cmake --build build
```

---

## Run Server

```bash
./build/LudoServer 8080
```

---

## Launch Frontend

Open

```text
frontend/index.html
```

in your preferred web browser.

---

# 🎮 Gameplay

1. Select **2–4 players**.
2. Start the game.
3. Roll the dice.
4. Move one of the highlighted pieces.
5. Capture opponents by landing on their token.
6. Use safe cells strategically.
7. Get all four pieces to the center to win.

---

# 🔄 Game Workflow

```mermaid
flowchart TD

A[Start Game]

A --> B[Player Rolls Dice]

B --> C[Calculate Valid Moves]

C --> D[Player Selects Piece]

D --> E[Move Piece]

E --> F{Capture Opponent?}

F -->|Yes| G[Send Token Home]

F -->|No| H[Continue]

G --> I[Check Winner]

H --> I

I --> J{Rolled 6?}

J -->|Yes| B

J -->|No| K[Next Player]

K --> B
```

---

# 📡 REST API

| Method | Endpoint | Purpose |
|---------|----------|----------|
| GET | `/state` | Retrieve current game state |
| POST | `/add-player` | Add a new player |
| POST | `/start` | Start the game |
| POST | `/roll` | Roll the dice |
| POST | `/move` | Move a selected piece |
| POST | `/skip` | Skip current turn |

---

# 📸 Screenshots

## Main Menu

> Add screenshot here

---

## Game Board

> Add screenshot here

---

## Gameplay

> Add screenshot here

---

## Winner Screen

> Add screenshot here

---

# 📈 Future Improvements

- 🌍 Online Multiplayer
- 📱 Mobile Version
- 🎵 Sound Effects
- 💾 Save & Load Games
- 🤖 Multiple AI Difficulty Levels
- 📊 Player Statistics
- 🌐 Cross-platform Support

---

# 🎓 Learning Outcomes

This project strengthened practical knowledge of:

- Data Structures & Algorithms
- Graph Traversal
- Object-Oriented Programming
- REST API Development
- Frontend–Backend Integration
- Software Design Patterns
- Team-based Software Development

---

# 👨‍💻 Developer

**Munawar Ali**

BS Computer Science Student

Namal University Mianwali

### Interests

- Artificial Intelligence
- Software Engineering
- Data Structures & Algorithms
- Open Source Development

GitHub:

https://github.com/munawarali816

---

# 📄 License

This project was developed for educational purposes as a semester project at **Namal University Mianwali**.

---

# ⭐ Support

If you found this project helpful or interesting, consider giving it a ⭐ on GitHub.
