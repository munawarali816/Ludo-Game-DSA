#pragma once
#include "GameState.h"
#include <string>
#include <functional>

// =============================================
// GameEngine - Orchestrates all game logic
// Clean separation: logic here, presentation in server
// =============================================
class GameEngine {
private:
    GameState state;

    // Core game logic (private - encapsulation)
    bool  validateMove(int playerID, int pieceID, int diceRoll);
    void  executePieceMove(int playerID, int pieceID, int diceRoll);
    void  handleCapture(int playerID, int landedCell);
    bool  checkWin(int playerID);
    void  autoSkipIfNoMove();

public:
    GameEngine();

    // Setup API
    void addPlayer(const std::string& name, PlayerColor color);
    void startGame();

    // Gameplay API
    int         rollDice();
    bool        movePiece(int playerID, int pieceID);
    void        skipTurn();

    // State access
    GameState&  getState()    { return state; }
    std::string getStateJSON(){ return state.toJSON(); }
    bool        isOver()      { return state.isGameOver(); }
};
