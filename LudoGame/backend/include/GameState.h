#pragma once
#include "Player.h"
#include "Board.h"
#include "Dice.h"
#include "Observer.h"
#include <vector>
#include <queue>
#include <string>

// =============================================
// State Pattern for Game Phase Management
// =============================================
enum class GamePhase { LOBBY, ROLLING, MOVING, GAMEOVER };

class GameState : public Observable {
private:
    std::vector<Player>  players;
    Board                board;
    Dice                 dice;
    std::queue<int>      turnQueue;      // DSA: Queue for turn management
    int                  currentPlayer;
    GamePhase            phase;
    int                  winnerID;
    int                  totalMoves;
    int                  lastDiceRoll;
    bool                 bonusTurn;

    void buildTurnQueue();

public:
    GameState();

    // Setup
    void addPlayer(const std::string& name, PlayerColor color);
    void startGame();

    // Turn management (Queue DSA)
    void      nextTurn();
    void      grantBonusTurn();
    int       getCurrentPlayerID() const { return currentPlayer;   }
    Player&   getCurrentPlayer()         { return players[currentPlayer]; }
    Player&   getPlayer(int id)          { return players[id];     }

    // Accessors
    Board&     getBoard()                { return board;           }
    Dice&      getDice()                 { return dice;            }
    GamePhase  getPhase()          const { return phase;           }
    int        getWinnerID()       const { return winnerID;        }
    int        getTotalMoves()     const { return totalMoves;      }
    int        getLastDiceRoll()   const { return lastDiceRoll;    }
    int        getPlayerCount()    const { return (int)players.size(); }
    bool       hasBonusTurn()      const { return bonusTurn;       }

    void setPhase(GamePhase p)           { phase = p; notify("phase_change", ""); }
    void setLastDiceRoll(int r)          { lastDiceRoll = r;       }
    void setWinner(int id)               { winnerID = id; phase = GamePhase::GAMEOVER; notify("game_over", std::to_string(id)); }

    bool isGameOver() const;

    // Serialize full state to JSON for frontend
    std::string toJSON() const;
};
