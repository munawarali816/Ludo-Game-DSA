// =============================================
// demo.js — Complete rewrite with correct
// Ludo movement logic for all 4 players
// =============================================

const Demo = (() => {

    // Standard Ludo: 52 main track cells (0-51)
    // Each player has an entry point and travels clockwise
    // After completing the main track they enter their home column (6 cells)
    //
    // Player entry cells on main track (VERIFIED against board.js's
    // definitiveTrack() coordinates — see fix notes below):
    //   RED    enters at cell 1  (next to RED's own house,    top-left)
    //   GREEN  enters at cell 14 (next to GREEN's own house,   top-right)
    //   BLUE   enters at cell 40 (next to BLUE's own house,    bottom-left)
    //   YELLOW enters at cell 27 (next to YELLOW's own house,  bottom-right)
    //
    // BUG FIX: Blue and Yellow's entry/home-column constants were
    // previously swapped (Blue used cell 27, which sits next to Yellow's
    // house, and vice versa). That made each piece walk almost a full
    // lap in what looked like the "wrong"/backward direction before
    // ever approaching its own home column. Swapping the two fixes the
    // direction without touching the shared 52-cell track itself.
    //
    // Main track is ONE circular path 0..51 clockwise for ALL players
    // but each player starts at their own entry point.
    //
    // Home column: after the cell just before entry they turn into home col
    //   RED    home col trigger: after cell 0  -> home cells 52..57
    //   GREEN  home col trigger: after cell 13 -> home cells 58..63
    //   BLUE   home col trigger: after cell 39 -> home cells 64..69
    //   YELLOW home col trigger: after cell 26 -> home cells 70..75

    const ENTRY       = [1, 14, 40, 27];       // main track entry per player (BLUE/YELLOW swapped vs. original)
    const HOME_TRIGGER= [0, 13, 39, 26];        // cell just before home column (swapped to match ENTRY)
    const HOME_START  = [52, 58, 64, 70];       // first home column cell per player (unchanged ids)
    const HOME_END    = [57, 63, 69, 75];       // last  home column cell (finish)    (unchanged ids)
    // =============================================
    // SAFE_CELLS — standard Ludo rule: each color's safe square sits
    // at the 8th square counting from that color's own starting/entry
    // square (the entry square itself is square #1).
    //
    //   8th square = entry + 7   (since entry is offset 0 in 0-indexed
    //                              terms, "+7" lands on the 8th square)
    //
    // BUG FIX: this set previously contained each color's ENTRY square
    // (offset 1) and the square one past the 8th (offset 9) — e.g. it
    // had RED's entry cell 1 and cell 9, instead of the correct 8th
    // square at cell 8. Recomputed directly from ENTRY so it can never
    // drift out of sync again if entry points change.
    //   RED    entry=1  -> 8th square = 1+7  = 8
    //   GREEN  entry=14 -> 8th square = 14+7 = 21
    //   BLUE   entry=40 -> 8th square = 40+7 = 47
    //   YELLOW entry=27 -> 8th square = 27+7 = 34
    const SAFE_CELLS  = new Set(ENTRY.map(e => (e + 7) % 52));

    // PieceState: 0=HOME 1=ACTIVE 2=SAFE 3=FINISHED
    // GamePhase:  0=LOBBY 1=ROLLING 2=MOVING 3=GAMEOVER

    let gs = null;  // game state

    // ── Factories ────────────────────────────

    function makePiece(id, pid) {
        return { id, playerID: pid, position: -1, state: 0 };
    }

    function makePlayer(id, name, color, isBot=false) {
        return {
            id, name, color, isBot,
            finished: 0,
            hasTurn:  false,
            pieces:   [0,1,2,3].map(i => makePiece(i, id)),
        };
    }

    // ── Init ─────────────────────────────────

    function initState() {
        gs = {
            phase:         1,
            currentPlayer: 0,
            lastDiceRoll:  1,
            bonusTurn:     false,
            winnerID:      -1,
            players: [
                makePlayer(0,'Player 1',0),
                makePlayer(1,'Player 2',1),
                makePlayer(2,'Player 3',2),
                makePlayer(3,'Player 4',3),
            ],
        };
        gs.players[0].hasTurn = true;
    }

    function initStateWithPlayers(slots) {
        gs = {
            phase:         1,
            currentPlayer: 0,
            lastDiceRoll:  1,
            bonusTurn:     false,
            winnerID:      -1,
            players: slots.map((s,i) =>
                makePlayer(i, s.name||`Player ${i+1}`, i, s.isBot||false)
            ),
        };
        gs.players[0].hasTurn = true;
    }

    function getState() { return JSON.parse(JSON.stringify(gs)); }

    // ── Dice ─────────────────────────────────

    function rollDice() {
        const r         = Math.ceil(Math.random()*6);
        gs.lastDiceRoll = r;
        gs.phase        = 2;
        return r;
    }

    // ── Movement logic ───────────────────────
    // 
    // Each player travels the 52-cell ring starting from ENTRY[pid].
    // Relative position 0 = entry cell, 50 = last cell before home column.
    // At relative pos 50 + k they are in home column cell HOME_START[pid]+k.
    // Finish is HOME_START[pid]+5.

    function computeNewPosition(pid, currentPos, roll) {
        // Coming out of home base — need a 6, land on ENTRY cell
        if (currentPos === -1) return ENTRY[pid];

        // Already in home column
        const hs = HOME_START[pid];
        const he = HOME_END[pid];
        if (currentPos >= hs) {
            const next = currentPos + roll;
            if (next > he) return -2;   // overshoot — invalid
            return next;
        }

        // On main track — compute relative position from entry
        const entry  = ENTRY[pid];
        const relPos = (currentPos - entry + 52) % 52;
        const newRel = relPos + roll;

        if (newRel >= 51) {
            // Entering home column
            const over = newRel - 51;       // 0 = first home cell
            const dest = hs + over;
            if (dest > he) return -2;       // overshoot
            return dest;
        }

        // Still on main track
        return (entry + newRel) % 52;
    }

    function isValidMove(pid, pieceIdx, roll) {
        const p = gs.players[pid].pieces[pieceIdx];
        if (p.state === 3) return false;                    // finished
        if (p.state === 0 && roll !== 6) return false;     // home, need 6
        if (p.state === 0 && roll === 6) return true;      // home + 6 = enter
        const dest = computeNewPosition(pid, p.position, roll);
        return dest !== -2;
    }

    function movePiece(pid, pieceIdx) {
        const roll   = gs.lastDiceRoll;
        if (!isValidMove(pid, pieceIdx, roll)) return false;

        const player = gs.players[pid];
        const piece  = player.pieces[pieceIdx];
        const dest   = computeNewPosition(pid, piece.position, roll);

        piece.position = dest;

        const hs = HOME_START[pid];
        const he = HOME_END[pid];

        if (dest === he) {
            // Reached final home cell
            piece.state = 3;
            player.finished++;
            if (player.finished === 4) {
                gs.winnerID = pid;
                gs.phase    = 3;
                return true;
            }
        } else if (dest >= hs) {
            piece.state = 2; // safe (in home col)
        } else if (SAFE_CELLS.has(dest)) {
            piece.state = 2;
        } else {
            piece.state = 1;
            checkCaptures(pid, dest);
        }

        if (roll === 6) {
            gs.bonusTurn = true;
            gs.phase     = 1;
        } else {
            nextTurn();
        }
        return true;
    }

    function checkCaptures(attacker, cell) {
        gs.players.forEach((pl, pi) => {
            if (pi === attacker) return;
            pl.pieces.forEach(pc => {
                if ((pc.state===1||pc.state===2) && pc.position===cell && !SAFE_CELLS.has(cell)) {
                    pc.position = -1;
                    pc.state    = 0;
                }
            });
        });
    }

    function nextTurn() {
        const n = gs.players.length;
        gs.players[gs.currentPlayer].hasTurn = false;
        gs.currentPlayer = (gs.currentPlayer + 1) % n;
        gs.players[gs.currentPlayer].hasTurn = true;
        gs.bonusTurn = false;
        gs.phase     = 1;
    }

    function getMovablePieces(pid, roll) {
        return gs.players[pid].pieces
            .map((_,i)=>i)
            .filter(i => isValidMove(pid, i, roll))
            .map(i => ({ playerID: pid, pieceID: i }));
    }

    return {
        initState, initStateWithPlayers, getState,
        rollDice, movePiece, nextTurn, getMovablePieces,
        ENTRY, HOME_START, HOME_END, SAFE_CELLS,
    };
})();

// Expose computeNewPosition for bot AI in game.js
// NOTE: ENTRY_C must stay in sync with the ENTRY constant above —
// it was previously duplicated with the old (buggy) Blue/Yellow
// values. Fixed to match the swap: BLUE=40, YELLOW=27.
Demo.computeNewPositionPublic = function(pid, pos, roll) {
    const ENTRY_C    = [1, 14, 40, 27];
    const HOME_S     = [52, 58, 64, 70];
    const HOME_E     = [57, 63, 69, 75];
    if (pos === -1) return ENTRY_C[pid];
    const hs = HOME_S[pid], he = HOME_E[pid];
    if (pos >= hs) { const n=pos+roll; return n>he?-2:n; }
    const entry=ENTRY_C[pid], rel=(pos-entry+52)%52, nr=rel+roll;
    if (nr>=51) { const ov=nr-51, dest=hs+ov; return dest>he?-2:dest; }
    return (entry+nr)%52;
};
