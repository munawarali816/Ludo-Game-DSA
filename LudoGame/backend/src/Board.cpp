#include "../include/Board.h"
#include <algorithm>

// ======================== PathGraph ========================

PathGraph::PathGraph(int n) : nodeCount(n), adj(n) {}

void PathGraph::addEdge(int from, int to) {
    adj[from].push_back(to);
}

int PathGraph::bfsDistance(int src, int dest) const {
    std::vector<int> dist(nodeCount, -1);
    std::queue<int>  q;
    dist[src] = 0;
    q.push(src);

    while (!q.empty()) {
        int cur = q.front(); q.pop();
        if (cur == dest) return dist[cur];
        for (int nb : adj[cur]) {
            if (dist[nb] == -1) {
                dist[nb] = dist[cur] + 1;
                q.push(nb);
            }
        }
    }
    return -1;
}

std::vector<int> PathGraph::reachableInSteps(int src, int steps) const {
    std::vector<int> result;
    std::vector<int> dist(nodeCount, -1);
    std::queue<int>  q;
    dist[src] = 0;
    q.push(src);

    while (!q.empty()) {
        int cur = q.front(); q.pop();
        if (dist[cur] == steps) { result.push_back(cur); continue; }
        if (dist[cur]  > steps) break;
        for (int nb : adj[cur]) {
            if (dist[nb] == -1) {
                dist[nb] = dist[cur] + 1;
                q.push(nb);
            }
        }
    }
    return result;
}

bool PathGraph::canReach(int src, int dest, int steps) const {
    return bfsDistance(src, dest) == steps;
}

// ======================== Board ========================

Board::Board() : graph(76) {
    playerEntryCell    = {0, 13, 26, 39};
    playerHomeColStart = {52, 58, 64, 70};
    buildCells();
    markSpecialCells();
    buildGraph();
}

void Board::buildCells() {
    // 52 main track cells
    for (int i = 0; i < 52; i++) cells.emplace_back(i);

    // 4 players x 6 home column cells = 24 cells (ids 52-75)
    for (int i = 52; i < 76; i++) cells.emplace_back(i, true); // home col = safe
}

void Board::markSpecialCells() {
    // Safe cells (star + entry cells)
    safeCellIDs = {0, 8, 13, 21, 26, 34, 39, 47};
    starCellIDs = {8, 21, 34, 47};

    for (int id : safeCellIDs) cells[id].isSafe = true;
    for (int id : starCellIDs) cells[id].isStar = true;
}

void Board::buildGraph() {
    // Main circular track: 0 -> 1 -> ... -> 51 -> 0
    for (int i = 0; i < 51; i++) graph.addEdge(i, i + 1);
    graph.addEdge(51, 0);

    // Each player's home column branches off the main track
    // Red:    cell 51 -> 52,53,54,55,56,57
    // Green:  cell 12 -> 58,59,60,61,62,63
    // Blue:   cell 25 -> 64,65,66,67,68,69
    // Yellow: cell 38 -> 70,71,72,73,74,75
    std::vector<int> homeEntry = {51, 12, 25, 38};
    for (int p = 0; p < 4; p++) {
        int start = playerHomeColStart[p];
        graph.addEdge(homeEntry[p], start);
        for (int i = start; i < start + 5; i++) graph.addEdge(i, i + 1);
    }
}

int Board::computeNewPosition(int playerID, int currentPos, int diceRoll) const {
    // Piece entering board from home base
    if (currentPos == -1) return playerEntryCell[playerID];

    // Check if piece is on home column
    int hStart = playerHomeColStart[playerID];
    if (currentPos >= hStart) {
        int newPos = currentPos + diceRoll;
        if (newPos > hStart + 5) return -1; // Overshoots home — invalid
        return newPos;
    }

    // Piece on main track
    // Normalize position relative to player's start
    int entry      = playerEntryCell[playerID];
    int relPos     = (currentPos - entry + 52) % 52;
    int newRelPos  = relPos + diceRoll;

    if (newRelPos >= 50) {
        // Enter home column
        int overshoot = newRelPos - 50;
        int newPos    = hStart + overshoot;
        if (newPos > hStart + 5) return -1; // Overshoots
        return newPos;
    }

    return (entry + newRelPos) % 52;
}

bool Board::isOccupiedByOpponent(int cellID, int playerID) const {
    return cells[cellID].occupiedBy != -1 &&
           cells[cellID].occupiedBy != playerID;
}
