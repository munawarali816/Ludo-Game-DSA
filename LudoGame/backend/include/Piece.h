#pragma once
#include <string>

enum class PieceState { HOME, ACTIVE, SAFE, FINISHED };

// Base Entity class - demonstrates inheritance
class GameEntity {
protected:
    int  id;
    bool active;
public:
    GameEntity(int id) : id(id), active(true) {}
    virtual ~GameEntity() = default;
    virtual std::string getType() const = 0;  // Pure virtual - polymorphism
    int  getId()     const { return id;     }
    bool isActive()  const { return active; }
    void setActive(bool a) { active = a;    }
};

// Piece inherits from GameEntity
class Piece : public GameEntity {
private:
    int        playerID;
    int        position;   // -1 = home base, 0-51 = main track, 52-57 = home col
    PieceState state;

public:
    Piece(int pieceID, int playerID);

    std::string getType()       const override { return "Piece";    }
    int         getPlayerID()   const { return playerID;  }
    int         getPosition()   const { return position;  }
    PieceState  getState()      const { return state;     }

    void        setPosition(int pos)       { position = pos; }
    void        setState(PieceState s)     { state = s;      }

    bool canEnterBoard() const { return state == PieceState::HOME;     }
    bool isFinished()    const { return state == PieceState::FINISHED; }
    bool isOnBoard()     const { return state == PieceState::ACTIVE || state == PieceState::SAFE; }

    void reset() {
        position = -1;
        state    = PieceState::HOME;
    }
};
