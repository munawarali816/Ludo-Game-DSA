#include "../include/Player.h"
#include <algorithm>

Player::Player(int id, const std::string& name, PlayerColor color, int startCell)
    : GameEntity(id),
      name(name),
      color(color),
      startCell(startCell),
      finishedCount(0),
      isTurn(false) {
    for (int i = 0; i < 4; i++) {
        pieces.emplace_back(i, id);
    }
}

bool Player::hasMovablePiece(int diceRoll) const {
    for (const auto& p : pieces) {
        if (p.isFinished()) continue;
        if (p.canEnterBoard() && diceRoll == 6) return true;
        if (p.isOnBoard()) return true;
    }
    return false;
}

std::vector<int> Player::getMovablePieceIndices(int diceRoll) const {
    std::vector<int> result;
    for (int i = 0; i < 4; i++) {
        const Piece& p = pieces[i];
        if (p.isFinished()) continue;
        if (p.canEnterBoard() && diceRoll == 6) { result.push_back(i); continue; }
        if (p.isOnBoard()) result.push_back(i);
    }
    return result;
}
