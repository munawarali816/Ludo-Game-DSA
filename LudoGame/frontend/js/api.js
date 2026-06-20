// =============================================
// api.js — REST API Communication Layer
// Maps frontend actions to C++ backend calls
// All fetch calls go to http://localhost:8080
// =============================================

const API = (() => {
    const BASE = 'http://localhost:8080';

    // Generic POST helper
    async function post(endpoint, body = {}) {
        const res = await fetch(BASE + endpoint, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    // Generic GET helper
    async function get(endpoint) {
        const res = await fetch(BASE + endpoint);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    return {
        // Check if backend is reachable
        async ping() {
            try {
                await get('/state');
                return true;
            } catch {
                return false;
            }
        },

        // POST /add-player  { name, color }
        async addPlayer(name, color) {
            return post('/add-player', { name, color: String(color) });
        },

        // POST /start
        async startGame() {
            return post('/start');
        },

        // POST /roll  { playerID }
        async rollDice(playerID) {
            return post('/roll', { playerID: String(playerID) });
        },

        // POST /move  { playerID, pieceID }
        async movePiece(playerID, pieceID) {
            return post('/move', {
                playerID: String(playerID),
                pieceID:  String(pieceID),
            });
        },

        // POST /skip
        async skipTurn() {
            return post('/skip');
        },

        // GET /state
        async getState() {
            return get('/state');
        },
    };
})();
