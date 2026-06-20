#include "../include/GameEngine.h"
#include <stdexcept>

GameEngine::GameEngine() {}

void GameEngine::addPlayer(const std::string& name, PlayerColor color) {
    if (state.getPlayerCount() >= 4)
        throw std::runtime_error("Maximum 4 players allowed");
    state.addPlayer(name, color);
}

void GameEngine::startGame() {
    if (state.getPlayerCount() < 2)
        throw std::runtime_error("Need at least 2 players");
    state.startGame();
}

int GameEngine::rollDice() {
    if (state.getPhase() != GamePhase::ROLLING)
        throw std::runtime_error("Not time to roll");

    int roll = state.getDice().roll();
    state.setLastDiceRoll(roll);
    state.setPhase(GamePhase::MOVING);

    // If no piece can move, auto-advance turn
    autoSkipIfNoMove();

    state.notify("dice_rolled", std::to_string(roll));
    return roll;
}

bool GameEngine::validateMove(int playerID, int pieceID, int diceRoll) {
    if (playerID != state.getCurrentPlayerID()) return false;
    if (pieceID  < 0 || pieceID >= 4)           return false;

    Player& player = state.getPlayer(playerID);
    Piece&  piece  = player.getPiece(pieceID);

    if (piece.isFinished())               return false;
    if (piece.canEnterBoard() && diceRoll != 6) return false;

    // Compute destination and check it doesn't overshoot home
    Board& board   = state.getBoard();
    int    currPos = piece.getPosition();
    int    newPos  = board.computeNewPosition(playerID, currPos, diceRoll);
    if (newPos == -1) return false; // Invalid overshoot

    return true;
}

void GameEngine::executePieceMove(int playerID, int pieceID, int diceRoll) {
    Player& player = state.getPlayer(playerID);
    Piece&  piece  = player.getPiece(pieceID);
    Board&  board  = state.getBoard();

    // Clear old cell
    if (piece.getPosition() >= 0) {
        board.vacate(piece.getPosition());
    }

    // Calculate new position
    int newPos = board.computeNewPosition(playerID, piece.getPosition(), diceRoll);
    piece.setPosition(newPos);

    // Update piece state
    if (newPos >= board.getHomeColStart(playerID)) {
        // Inside home column
        if (newPos == board.getHomeColStart(playerID) + 5) {
            piece.setState(PieceState::FINISHED);
            player.incrementFinished();
            board.vacate(newPos);
            state.notify("piece_finished", std::to_string(pieceID));
            return;
        }
        piece.setState(PieceState::SAFE);
    } else if (board.isSafe(newPos)) {
        piece.setState(PieceState::SAFE);
    } else {
        piece.setState(PieceState::ACTIVE);
    }

    // Occupy new cell
    board.occupy(newPos, playerID);

    // Handle capture
    handleCapture(playerID, newPos);
}

void GameEngine::handleCapture(int playerID, int landedCell) {
    Board& board = state.getBoard();

    // No captures on safe cells
    if (board.isSafe(landedCell)) return;

    for (int i = 0; i < state.getPlayerCount(); i++) {
        if (i == playerID) continue;
        Player& opponent = state.getPlayer(i);
        for (int j = 0; j < 4; j++) {
            Piece& p = opponent.getPiece(j);
            if (p.isOnBoard() && p.getPosition() == landedCell) {
                // Capture: send back to home
                board.vacate(landedCell);
                p.reset();
                state.notify("piece_captured",
                    std::to_string(i) + "," + std::to_string(j));
            }
        }
    }
}

bool GameEngine::checkWin(int playerID) {
    if (state.getPlayer(playerID).hasWon()) {
        state.setWinner(playerID);
        return true;
    }
    return false;
}

void GameEngine::autoSkipIfNoMove() {
    int    pid    = state.getCurrentPlayerID();
    Player& p     = state.getPlayer(pid);
    int    roll   = state.getLastDiceRoll();

    if (!p.hasMovablePiece(roll)) {
        // No valid move — auto skip
        if (state.getDice().isBonus()) {
            state.grantBonusTurn();
        } else {
            state.nextTurn();
        }
        state.notify("auto_skip", std::to_string(pid));
    }
}

bool GameEngine::movePiece(int playerID, int pieceID) {
    if (state.getPhase() != GamePhase::MOVING) return false;

    int diceRoll = state.getLastDiceRoll();
    if (!validateMove(playerID, pieceID, diceRoll)) return false;

    executePieceMove(playerID, pieceID, diceRoll);
    state.notify("piece_moved",
        std::to_string(playerID) + "," + std::to_string(pieceID));

    if (checkWin(playerID)) return true;

    // Bonus turn on 6, else next player
    if (state.getDice().isBonus()) {
        state.grantBonusTurn();
    } else {
        state.nextTurn();
    }
    return true;
}

void GameEngine::skipTurn() {
    state.nextTurn();
}
