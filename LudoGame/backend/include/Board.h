#pragma once
#include <vector>
#include <set>
#include <queue>
#include <map>

struct Cell {
    int  id;
    bool isSafe;
    bool isStar;
    int  occupiedBy;    // playerID or -1

    Cell(int id, bool safe = false, bool star = false)
        : id(id), isSafe(safe), isStar(star), occupiedBy(-1) {}
};

// =============================================
// PathGraph - Adjacency list graph
// DSA: BFS for shortest path / move validation
// =============================================
class PathGraph {
private:
    int                       nodeCount;
    std::vector<std::vector<int>> adj;  // Adjacency list

public:
    PathGraph(int n);

    void addEdge(int from, int to);

    // BFS: find shortest path length between two cells
    int  bfsDistance(int src, int dest) const;

    // BFS: get all reachable cells within k steps
    std::vector<int> reachableInSteps(int src, int steps) const;

    // Validate if a move of `steps` from `src` lands on `dest`
    bool canReach(int src, int dest, int steps) const;
};

// =============================================
// Board - main game board management
// =============================================
class Board {
private:
    std::vector<Cell>  cells;          // 52 main cells + 4x6 home columns = 76 total
    PathGraph          graph;
    std::set<int>      safeCellIDs;
    std::set<int>      starCellIDs;

    // Per-player home column ranges: player i -> cells [52 + i*6 .. 52 + i*6 + 5]
    std::vector<int>   playerEntryCell; // Main track entry point per player
    std::vector<int>   playerHomeColStart;

    void buildCells();
    void buildGraph();
    void markSpecialCells();

public:
    Board();

    Cell&       getCell(int id)               { return cells[id];            }
    const Cell& getCell(int id)         const  { return cells[id];            }
    bool        isSafe(int id)          const  { return safeCellIDs.count(id);}
    bool        isStar(int id)          const  { return starCellIDs.count(id);}
    int         getTotalCells()         const  { return (int)cells.size();    }
    int         getEntryCell(int pID)   const  { return playerEntryCell[pID]; }
    int         getHomeColStart(int pID)const  { return playerHomeColStart[pID]; }
    PathGraph&  getGraph()                     { return graph;                }

    void        occupy(int cellID, int playerID) { cells[cellID].occupiedBy = playerID; }
    void        vacate(int cellID)               { cells[cellID].occupiedBy = -1;        }
    int         getOccupant(int cellID)   const  { return cells[cellID].occupiedBy;      }

    // Returns new absolute position given player, current pos, and dice roll
    int  computeNewPosition(int playerID, int currentPos, int diceRoll) const;

    // Check if two pieces of different players are on same cell
    bool isOccupiedByOpponent(int cellID, int playerID) const;
};
