#include "../include/GameState.h"
#include <sstream>
#include <algorithm>

GameState::GameState()
    : currentPlayer(0),
      phase(GamePhase::LOBBY),
      winnerID(-1),
      totalMoves(0),
      lastDiceRoll(1),
      bonusTurn(false) {}

void GameState::addPlayer(const std::string& name, PlayerColor color) {
    int startCells[] = {0, 13, 26, 39};
    int id           = (int)players.size();
    players.emplace_back(id, name, color, startCells[id]);
}

void GameState::buildTurnQueue() {
    while (!turnQueue.empty()) turnQueue.pop();
    for (int i = 0; i < (int)players.size(); i++) turnQueue.push(i);
    currentPlayer = turnQueue.front();
}

void GameState::startGame() {
    buildTurnQueue();
    phase = GamePhase::ROLLING;
    players[currentPlayer].setTurn(true);
    notify("game_start", "");
}

// DSA: Queue rotation for turn management
void GameState::nextTurn() {
    bonusTurn = false;
    players[currentPlayer].setTurn(false);
    turnQueue.pop();
    turnQueue.push(currentPlayer);   // Re-enqueue at back (circular rotation)
    currentPlayer = turnQueue.front();
    players[currentPlayer].setTurn(true);
    phase = GamePhase::ROLLING;
    totalMoves++;
    notify("turn_change", std::to_string(currentPlayer));
}

void GameState::grantBonusTurn() {
    bonusTurn = true;
    phase     = GamePhase::ROLLING;
    notify("bonus_turn", std::to_string(currentPlayer));
}

bool GameState::isGameOver() const {
    for (const auto& p : players) if (p.hasWon()) return true;
    return false;
}

// Serialize full game state to JSON for WebSocket push to frontend
std::string GameState::toJSON() const {
    std::ostringstream ss;
    ss << "{"
       << "\"phase\":" << (int)phase << ","
       << "\"currentPlayer\":" << currentPlayer << ","
       << "\"lastDiceRoll\":" << lastDiceRoll << ","
       << "\"bonusTurn\":" << (bonusTurn ? "true" : "false") << ","
       << "\"winnerID\":" << winnerID << ","
       << "\"players\":[";

    for (int i = 0; i < (int)players.size(); i++) {
        const Player& p = players[i];
        if (i) ss << ",";
        ss << "{"
           << "\"id\":" << p.getId() << ","
           << "\"name\":\"" << p.getName() << "\","
           << "\"color\":" << (int)p.getColor() << ","
           << "\"finished\":" << p.getFinishedCount() << ","
           << "\"hasTurn\":" << (p.hasTurn() ? "true" : "false") << ","
           << "\"pieces\":[";

        for (int j = 0; j < 4; j++) {
            const Piece& pc = p.getPieces()[j];
            if (j) ss << ",";
            ss << "{"
               << "\"id\":" << pc.getId() << ","
               << "\"position\":" << pc.getPosition() << ","
               << "\"state\":" << (int)pc.getState()
               << "}";
        }
        ss << "]}";
    }
    ss << "]}";
    return ss.str();
}
