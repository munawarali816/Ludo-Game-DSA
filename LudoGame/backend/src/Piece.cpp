#include "../include/Piece.h"

Piece::Piece(int pieceID, int playerID)
    : GameEntity(pieceID),
      playerID(playerID),
      position(-1),
      state(PieceState::HOME) {}
