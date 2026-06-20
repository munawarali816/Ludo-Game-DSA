#pragma once
#include "Piece.h"
#include "Observer.h"
#include <vector>
#include <string>

enum class PlayerColor { RED, GREEN, BLUE, YELLOW };

// Player is an Observable subject - Observer Pattern
class Player : public GameEntity, public Observable {
private:
    std::string        name;
    PlayerColor        color;
    std::vector<Piece> pieces;
    int                finishedCount;
    int                startCell;      // Entry cell on main track
    bool               isTurn;

public:
    Player(int id, const std::string& name, PlayerColor color, int startCell);

    std::string getType() const override { return "Player"; }

    // Getters
    const std::string& getName()         const { return name;          }
    PlayerColor        getColor()        const { return color;         }
    int                getStartCell()    const { return startCell;     }
    int                getFinishedCount()const { return finishedCount; }
    bool               hasTurn()        const { return isTurn;        }
    Piece&             getPiece(int i)         { return pieces[i];     }
    const std::vector<Piece>& getPieces()const { return pieces;        }

    // Setters
    void setTurn(bool t) { isTurn = t; notify(); }  // Notify observers on state change

    // Game logic
    bool hasWon()            const { return finishedCount == 4; }
    void incrementFinished()       { finishedCount++; notify(); }
    bool hasMovablePiece(int diceRoll) const;
    std::vector<int> getMovablePieceIndices(int diceRoll) const;
};
