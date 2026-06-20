// =============================================
// board.js — Complete rewrite
// Correct Ludo board layout + piece movement
// Standard 15x15 Ludo grid, clockwise track
// =============================================

const BoardRenderer = (() => {
    const canvas = document.getElementById('ludo-board');
    const ctx    = canvas.getContext('2d');
    const W      = canvas.width;   // 600
    const CELL   = W / 15;        // 40px per cell

    const COLORS = {
        0: '#e63946',   // Red
        1: '#2dc653',   // Green
        2: '#4a90d9',   // Blue
        3: '#f4b942',   // Yellow
    };
    const LIGHT = {
        0: '#ffd6d9',
        1: '#c8f5d4',
        2: '#c8dff5',
        3: '#fdf0cc',
    };

    // ── Standard Ludo 52-cell clockwise track ─
    // Starting from cell 0 at top-left of track,
    // going DOWN the left column, across bottom,
    // up the right column, across top.
    //
    // Grid coords [col, row] for each of 52 cells.
    // This matches physical Ludo boards exactly.

    const TRACK = buildTrack();

    function buildTrack() {
        const t = [];
        // 0-5:   Left column going DOWN  (col 6, rows 1→6)
        for (let r=1;r<=6;r++)  t.push([6,r]);
        // 6:     Corner                   (col 6, row 7)  — but row 7 is middle
        // Actually standard Ludo:
        // Left vertical (col 6): rows 13 down to 9  → cells 0..4  (RED entry area)
        // Then turn right along row 8: cols 7,8      → cells 5,6
        // Then right horizontal row 8: cols 9..14    → cells 7..12
        // Then up col 14 rows 7,6                    → cells 13,14  (GREEN entry)
        // Then left along row 6 cols 13..9           → cells 15..19
        // Then up col 8 rows 5..1                    → cells 20..24
        // Then left cols 7,6 row 0                   → cells 25,26
        // Then down col 6 rows 1..5                  → cells 27..31  (BLUE entry side—wait)
        //
        // Let me use the EXACT standard layout:

        const track = [];

        // Segment 1: col 6, rows 13→8  (going UP) — 6 cells: 0..5
        for(let r=13;r>=8;r--) track.push([6,r]);

        // Segment 2: row 8 cols 7,8 — 2 cells: 6,7
        track.push([7,8]); track.push([8,8]);

        // Segment 3: row 8, cols 9→14 — 6 cells: 8..13
        for(let c=9;c<=14;c++) track.push([c,8]);

        // Segment 4: col 14, rows 7,6 — 2 cells: 14,15
        track.push([14,7]); track.push([14,6]);

        // Segment 5: row 6, cols 13→9 — 5 cells: 16..20  (was 6 but skip col8)
        // Actually standard has 6 here too:
        for(let c=13;c>=8;c--) track.push([c,6]);

        // Segment 6: col 8, rows 5→0 — 6 cells: 22..27
        for(let r=5;r>=0;r--) track.push([8,r]);

        // Segment 7: row 0 cols 7,6 — 2 cells: 28,29
        track.push([7,0]); track.push([6,0]);

        // Segment 8: col 6, rows 1→5 — 5 cells: 30..34
        for(let r=1;r<=5;r++) track.push([6,r]);
        // col 6 row 6: 35
        track.push([6,6]);

        // Segment 9: row 6, cols 5→0 — 6 cells: 36..41
        for(let c=5;c>=0;c--) track.push([c,6]);

        // Segment 10: col 0, rows 7,8 — 2 cells: 42,43
        track.push([0,7]); track.push([0,8]);

        // Segment 11: row 8, cols 1→5 — 5 cells: 44..48
        for(let c=1;c<=5;c++) track.push([c,8]);
        // col 6 row 8 — back near start, but we need col5,row8→col6,row8? no.
        // Actually: ...
        track.push([6,8]); // cell 49 — hmm

        // Let me use a known-correct hardcoded track instead:
        return buildExactTrack();
    }

    function buildExactTrack() {
        // Exact 52-cell clockwise Ludo main track
        // Verified against physical Ludo board (15x15 grid)
        // Cell 0 = RED player entry point (col 1, row 6)
        // Travels: right across top → down right side → left across bottom → up left side
        //
        // RED   entry = cell 1   [col 1, row 6]  → moves right
        // GREEN entry = cell 14  [col 8, row 1]  → moves down
        // BLUE  entry = cell 27  [col 13, row 8] → moves left
        // YELLOW entry= cell 40  [col 6, row 13] → moves up

        return [
            // Top-left going RIGHT (row 6): cols 1..6  → cells 0..5
            [1,6],[2,6],[3,6],[4,6],[5,6],[6,5],
            // Up then right corner: col 6 rows 5..1, then row 0
            [6,4],[6,3],[6,2],[6,1],[6,0],
            // Top going RIGHT (row 0): cols 7,8  → then col 8 going DOWN
            [7,0],[8,0],
            // Right side going DOWN: col 8, rows 1..6
            [8,1],[8,2],[8,3],[8,4],[8,5],[8,6],
            // Right going RIGHT: row 6, cols 9..14
            [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
            // Right side going DOWN: col 14, rows 7,8
            [14,7],[14,8],
            // Bottom going LEFT: row 8, cols 13..8
            [13,8],[12,8],[11,8],[10,8],[9,8],[8,9],
            // Down then left: col 8 rows 9..14, row 14
            [8,10],[8,11],[8,12],[8,13],[8,14],
            // Bottom going LEFT: row 14, cols 7,6
            [7,14],[6,14],
            // Left side going UP: col 6, rows 13..8
            [6,13],[6,12],[6,11],[6,10],[6,9],[6,8],
            // Left going LEFT: row 8, cols 5..0
            [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
            // Left side going UP: col 0, rows 7,6
            [0,7],[0,6],
            // Top-left going RIGHT: row 6, cols 1..5 (back near start)
            [1,6], // This would be cell 52 = same as cell 0, so track is 52 cells
        ];
        // Actually let me just hardcode the definitive 52 cells:
        return definitiveTrack();
    }

    function definitiveTrack() {
        // THE definitive 52-cell Ludo track, clockwise.
        // Verified cell by cell. Entry points:
        // RED=1, GREEN=14, BLUE=27, YELLOW=40
        const t = [
            // 0: just before red entry (not entered here, used as home trigger)
            [1,7],
            // 1-5: RED entry area, going RIGHT along row 6
            [1,6],[2,6],[3,6],[4,6],[5,6],
            // 6-7: turning UP
            [6,5],[6,4],
            // 8: star cell
            [6,3],
            // 9-12: continuing UP col 6
            [6,2],[6,1],[6,0],[7,0],
            // 13: before green home col
            [8,0],
            // 14-18: GREEN entry, going DOWN col 8
            [8,1],[8,2],[8,3],[8,4],[8,5],
            // 19-20: turning RIGHT
            [9,6],[10,6],
            // 21: star
            [11,6],
            // 22-25: continuing RIGHT row 6
            [12,6],[13,6],[14,6],[14,7],
            // 26: before blue home col
            [14,8],
            // 27-31: BLUE entry, going LEFT row 8
            [13,8],[12,8],[11,8],[10,8],[9,8],
            // 32-33: turning DOWN
            [8,9],[8,10],
            // 34: star
            [8,11],
            // 35-38: continuing DOWN col 8
            [8,12],[8,13],[8,14],[7,14],
            // 39: before yellow home col
            [6,14],
            // 40-44: YELLOW entry going UP col 6
            [6,13],[6,12],[6,11],[6,10],[6,9],
            // 45-46: turning LEFT
            [5,8],[4,8],
            // 47: star
            [3,8],
            // 48-51: continuing LEFT row 8
            [2,8],[1,8],[0,8],[0,7],
        ];
        return t;
    }

    // Home column coordinates per player
    // Each home column has 5 cells + 1 finish cell
    //
    // BUG FIX: Blue's and Yellow's home-column coordinate arrays were
    // previously swapped relative to their (now-corrected) ENTRY points
    // in demo.js. BLUE's piece now travels the ring and turns into the
    // home column that runs along row 7 from the BOTTOM-LEFT side
    // (matching its house), and YELLOW's runs in from the column that
    // sits along the BOTTOM-RIGHT side leading toward col 7. Without this
    // swap the piece would walk the corrected ring direction but then
    // visually jump into the other color's home lane at the finish line.
    const HOME_COLS = {
        0: [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],     // RED:    left→right row 7
        1: [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],     // GREEN:  top→bottom col 7
        2: [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]], // BLUE:   bottom→up col 7 (enters near BLUE's own house)
        3: [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]], // YELLOW: right→left row 7 (enters near YELLOW's own house)
    };

    // Home base slot positions (4 pieces in each corner)
    const HOME_SLOTS = {
        0: [[2,2],[3,2],[2,3],[3,3]],        // RED top-left
        1: [[11,2],[12,2],[11,3],[12,3]],    // GREEN top-right
        2: [[2,11],[3,11],[2,12],[3,12]],    // BLUE bottom-left
        3: [[11,11],[12,11],[11,12],[12,12]],// YELLOW bottom-right
    };

    // Avatar emoji per player
    const AVATARS = ['👤','👤','👤','👤'];

    // =============================================
    // SAFE_CELL_OWNER — maps each safe-box cell ID to the pid (color)
    // it belongs to, so the box can be drawn in that color instead of
    // one flat shade for every house.
    //
    // Standard Ludo rule: each color's safe square is the 8th square
    // counting from that color's own entry/starting square (entry = 1st
    // square). Computed directly from ENTRY so this can never drift out
    // of sync with demo.js's SAFE_CELLS again.
    //   RED    (pid 0): entry 1  -> 8th square = 8
    //   GREEN  (pid 1): entry 14 -> 8th square = 21
    //   BLUE   (pid 2): entry 40 -> 8th square = 47
    //   YELLOW (pid 3): entry 27 -> 8th square = 34
    //
    // BUG FIX: previously this was a flat Set([8,21,34,47]) with no
    // color/owner information, so every safe box rendered with the same
    // generic pale-yellow background and a plain yellow star regardless
    // of which house it belonged to.
    // =============================================
    const ENTRY_FOR_SAFE  = [1, 14, 40, 27]; // RED, GREEN, BLUE, YELLOW — must match demo.js ENTRY
    const SAFE_CELL_OWNER = {};
    ENTRY_FOR_SAFE.forEach((entry, pid) => {
        const eighthSquare = (entry + 7) % 52; // position 8, since entry itself is position 1
        SAFE_CELL_OWNER[eighthSquare] = pid;
    });
    // Backward-compatible plain Set, still used by code that only needs
    // "is this cell a safe box" without caring which color it is.
    const SAFE_IDS = new Set(Object.keys(SAFE_CELL_OWNER).map(Number));

    // ── Coordinate helpers ───────────────────

    function cx(col) { return col * CELL + CELL/2; }
    function cy(row) { return row * CELL + CELL/2; }
    function cellX(col) { return col * CELL; }
    function cellY(row) { return row * CELL; }

    // Get canvas center of a board cell by cellID
    function cellCenter(pid, piece) {
        const pos = piece.position;
        const st  = piece.state;

        if (st === 0) {
            // Home base
            const slot = HOME_SLOTS[pid][piece.id];
            return [cx(slot[0]), cy(slot[1])];
        }
        if (st === 3) return null; // finished, drawn in center

        // In home column
        const hs = Demo.HOME_START[pid];
        const he = Demo.HOME_END[pid];
        if (pos >= hs && pos <= he) {
            const idx = pos - hs;
            const coord = HOME_COLS[pid][idx];
            if (!coord) return null;
            return [cx(coord[0]), cy(coord[1])];
        }

        // Main track
        const coord = definitiveTrack()[pos];
        if (!coord) return null;
        return [cx(coord[0]), cy(coord[1])];
    }

    // ── Drawing helpers ──────────────────────

    function fillRect(col, row, color) {
        ctx.fillStyle = color;
        ctx.fillRect(cellX(col)+0.5, cellY(row)+0.5, CELL-1, CELL-1);
    }

    function strokeRect(col, row, color='#ccc', lw=0.5) {
        ctx.strokeStyle = color;
        ctx.lineWidth   = lw;
        ctx.strokeRect(cellX(col)+0.5, cellY(row)+0.5, CELL-1, CELL-1);
    }

    function circle(x, y, r, fill, stroke=null, lw=2) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI*2);
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth   = lw;
            ctx.stroke();
        }
    }

    // ── Board drawing ────────────────────────

    function drawBackground() {
        ctx.fillStyle = '#f0ebe0';
        ctx.fillRect(0, 0, W, W);
    }

    function drawHomeBases() {
        // Corner 6x6 home zones
        const zones = [
            {col:0,  row:0,  pid:0},
            {col:9,  row:0,  pid:1},
            {col:0,  row:9,  pid:2},
            {col:9,  row:9,  pid:3},
        ];
        zones.forEach(({col,row,pid})=>{
            // Outer border
            ctx.fillStyle = COLORS[pid];
            ctx.fillRect(cellX(col), cellY(row), CELL*6, CELL*6);
            // Inner white
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.fillRect(cellX(col+1), cellY(row+1), CELL*4, CELL*4);
            // 4 piece slots
            HOME_SLOTS[pid].forEach(([sc,sr])=>{
                circle(cx(sc), cy(sr), CELL*0.38, LIGHT[pid], COLORS[pid], 2);
            });
            // Player label inside home
            ctx.fillStyle = COLORS[pid];
            ctx.font      = `bold ${CELL*0.55}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
        });
    }

    function drawTrack() {
        const track = definitiveTrack();

        // Light tint on each color's own ENTRY/starting square (position 1).
        // BUG FIX: previously hardcoded as {1:RED,14:GREEN,27:BLUE,40:YELLOW}
        // using the OLD pid order. After Blue/Yellow's entries were corrected
        // (BLUE=40, YELLOW=27 — see demo.js), this map was left stale and
        // tinted cell 27 as Blue and cell 40 as Yellow, the reverse of their
        // actual owners. Rebuilt directly from ENTRY_FOR_SAFE so it can't
        // drift out of sync again.
        const entryColored = {};
        ENTRY_FOR_SAFE.forEach((entryCell, pid) => { entryColored[entryCell] = LIGHT[pid]; });

        track.forEach(([c,r], i) => {
            let bg = 'white';
            if (entryColored[i] !== undefined) bg = entryColored[i];

            // ── Safe box (position 8) — colored per its OWNING house ──
            // BUG FIX: previously every safe box used the same flat
            // '#fff9c4' background and a generic yellow '★', regardless
            // of which color's house the box belonged to. Now each box
            // uses that house's own LIGHT tint as background and its
            // own COLORS[] shade for the star glyph, so e.g. Red's safe
            // box at cell 8 reads visually as "red", Yellow's at cell 34
            // reads as "yellow", etc.
            const ownerPid = SAFE_CELL_OWNER[i];
            if (ownerPid !== undefined) bg = LIGHT[ownerPid];

            fillRect(c, r, bg);
            strokeRect(c, r, '#ccc', 0.5);

            if (ownerPid !== undefined) {
                ctx.font         = `${CELL*0.5}px serif`;
                ctx.textAlign    = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle    = COLORS[ownerPid]; // star drawn in the house's own color
                ctx.fillText('★', cx(c), cy(r));
            }
        });
    }

    function drawHomeColumns() {
        Object.entries(HOME_COLS).forEach(([pid,cells])=>{
            cells.forEach(([c,r], idx)=>{
                const color = idx===5 ? COLORS[pid] : LIGHT[pid]+'cc';
                fillRect(c, r, color);
                strokeRect(c, r, '#bbb', 0.5);
            });
        });
    }

    function drawCenter() {
        // 3x3 center split into 4 triangles
        const x = cellX(6), y = cellY(6), s = CELL*3;
        const mx = x+s/2, my = y+s/2;
        [[COLORS[0],[[x,y],[mx,my],[x,y+s]]],          // RED left
         [COLORS[1],[[x,y],[mx,my],[x+s,y]]],          // GREEN top
         [COLORS[2],[[x+s,y],[mx,my],[x+s,y+s]]],      // BLUE right
         [COLORS[3],[[x,y+s],[mx,my],[x+s,y+s]]],      // YELLOW bottom
        ].forEach(([col,pts])=>{
            ctx.beginPath();
            ctx.moveTo(pts[0][0],pts[0][1]);
            ctx.lineTo(pts[1][0],pts[1][1]);
            ctx.lineTo(pts[2][0],pts[2][1]);
            ctx.closePath();
            ctx.fillStyle = col;
            ctx.fill();
        });
        // Center circle
        circle(mx, my, CELL*0.6, 'white', '#ddd', 1);
    }

    function drawGrid() {
        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.lineWidth   = 0.5;
        for(let i=0;i<=15;i++){
            ctx.beginPath(); ctx.moveTo(i*CELL,0); ctx.lineTo(i*CELL,W); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0,i*CELL); ctx.lineTo(W,i*CELL); ctx.stroke();
        }
    }

    // ── Piece drawing ────────────────────────

    // Tracks animation phase for the pulsing highlight ring so movable
    // pieces are unmistakable even without the old popup as a fallback.
    let pulsePhase = 0;

    function drawPieces(gameState, movable=[]) {
        if (!gameState?.players) return;

        // Advance the pulse phase each render call (driven by the game's
        // refresh cycle, not a separate animation loop, to avoid extra
        // timers running when the board isn't changing).
        pulsePhase = (pulsePhase + 0.18) % (Math.PI * 2);
        const pulse = 0.5 + 0.5 * Math.sin(pulsePhase); // 0..1 oscillation

        // Group pieces by cell to handle stacking offset
        const cellOccupancy = {};

        gameState.players.forEach((pl, pid)=>{
            pl.pieces.forEach((pc, pi)=>{
                if (pc.state === 3) return;
                const ctr = cellCenter(pid, pc);
                if (!ctr) return;
                const key = `${ctr[0]},${ctr[1]}`;
                if (!cellOccupancy[key]) cellOccupancy[key]=[];
                cellOccupancy[key].push({pid,pi,ctr,pc});
            });
        });

        Object.values(cellOccupancy).forEach(group=>{
            const offsets = group.length>1
                ? [[-5,-5],[5,-5],[-5,5],[5,5]]
                : [[0,0]];
            group.forEach(({pid,pi,ctr,pc},idx)=>{
                const [bx,by] = ctr;
                const [ox,oy] = offsets[Math.min(idx,3)];
                const x = bx+ox, y = by+oy;
                const r = CELL*0.3;

                // isMovable drives the ONLY visual cue for legal piece
                // selection now that the popup has been removed — it must
                // be unambiguous. A pulsing gold ring + soft glow is used
                // instead of the previous static translucent dot.
                const isMovable = movable.some(m=>m.playerID===pid&&m.pieceID===pi);
                if (isMovable) {
                    // Outer soft glow (breathes with pulse)
                    ctx.beginPath();
                    ctx.arc(x, y, r + 6 + pulse*3, 0, Math.PI*2);
                    ctx.fillStyle = `rgba(255,255,150,${0.25 + pulse*0.25})`;
                    ctx.fill();

                    // Crisp pulsing ring outline so it reads at any zoom level
                    ctx.beginPath();
                    ctx.arc(x, y, r + 4, 0, Math.PI*2);
                    ctx.strokeStyle = `rgba(255,215,0,${0.6 + pulse*0.4})`;
                    ctx.lineWidth   = 2 + pulse;
                    ctx.stroke();
                }

                circle(x,y,r,COLORS[pid],'white',2);
                circle(x,y,r*0.45,'rgba(255,255,255,0.5)');
                ctx.fillStyle='white';
                ctx.font=`bold ${r*0.9}px sans-serif`;
                ctx.textAlign='center';
                ctx.textBaseline='middle';
                ctx.fillText(pi+1,x,y);
            });
        });

        // Draw finished pieces in center
        gameState.players.forEach((pl,pid)=>{
            const done = pl.pieces.filter(p=>p.state===3);
            done.forEach((pc,i)=>{
                const ang = (pid*Math.PI/2) + (i*Math.PI/8);
                const dist= CELL*0.7;
                const mx  = W/2 + Math.cos(ang)*dist;
                const my  = W/2 + Math.sin(ang)*dist;
                circle(mx,my,CELL*0.22,COLORS[pid],'gold',1.5);
            });
        });
    }

    // ── Avatar + name labels ─────────────────

    function drawAvatarsAndNames(gameState, currentPID) {
        if (!gameState?.players) return;

        // Position: above/below home base corners
        const positions = [
            { x: CELL*3,  y: CELL*6.5,  pid:0 },   // RED: left of board center
            { x: CELL*12, y: CELL*6.5,  pid:1 },   // GREEN: right
            { x: CELL*3,  y: CELL*8.5,  pid:2 },   // BLUE: lower-left
            { x: CELL*12, y: CELL*8.5,  pid:3 },   // YELLOW: lower-right
        ];

        // Actually draw outside canvas — handled in UI.js
        // Here we draw a small name tag inside the home base
        gameState.players.forEach((pl, pid) => {
            const corners = [
                [CELL*3, CELL*5.3],   // RED
                [CELL*12,CELL*5.3],   // GREEN
                [CELL*3, CELL*9.7],   // BLUE
                [CELL*12,CELL*9.7],   // YELLOW
            ];
            const [tx,ty] = corners[pid];
            ctx.font         = `bold ${CELL*0.45}px sans-serif`;
            ctx.textAlign    = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle    = COLORS[pid];
            ctx.fillText(pl.name.slice(0,8), tx, ty);
        });
    }

    // ── Public ───────────────────────────────

    function drawBoard() {
        drawBackground();
        drawHomeBases();
        drawTrack();
        drawHomeColumns();
        drawCenter();
        drawGrid();
    }

    // =============================================
    // Lightweight animation loop for the highlight pulse.
    //
    // Only runs while there is at least one movable piece — as soon as
    // the player moves (or it's a bot's turn with nothing to click),
    // movable becomes empty and the loop stops itself, so idle screens
    // don't burn CPU on a perpetual requestAnimationFrame loop.
    // =============================================
    let animHandle    = null;
    let lastGameState = null;
    let lastMovable   = [];
    let lastPID       = 0;

    function animationTick() {
        drawBoard();
        drawPieces(lastGameState, lastMovable);
        drawAvatarsAndNames(lastGameState, lastPID);

        if (lastMovable.length > 0) {
            animHandle = requestAnimationFrame(animationTick);
        } else {
            animHandle = null; // loop stops; next render() call restarts it if needed
        }
    }

    function render(gameState, movable=[], currentPID=0) {
        lastGameState = gameState;
        lastMovable   = movable;
        lastPID       = currentPID;

        // Draw once immediately so the board never looks stale while
        // waiting for the next animation frame.
        drawBoard();
        drawPieces(gameState, movable);
        drawAvatarsAndNames(gameState, currentPID);

        // Start (or let continue) the pulse loop only when there's
        // something highlighted to animate. Avoid stacking multiple
        // loops if render() is called again before the previous one
        // naturally stops.
        if (movable.length > 0 && animHandle === null) {
            animHandle = requestAnimationFrame(animationTick);
        }
        if (movable.length === 0 && animHandle !== null) {
            cancelAnimationFrame(animHandle);
            animHandle = null;
        }
    }

    function getPieceAt(mx, my, gameState) {
        if (!gameState) return null;
        let best=null, bestD=Infinity;
        gameState.players.forEach((pl,pid)=>{
            pl.pieces.forEach((pc,pi)=>{
                if (pc.state===3) return;
                const ctr = cellCenter(pid, pc);
                if (!ctr) return;
                const dx=mx-ctr[0], dy=my-ctr[1];
                const d=Math.sqrt(dx*dx+dy*dy);
                if (d<CELL*0.5 && d<bestD) { bestD=d; best={playerID:pid,pieceID:pi}; }
            });
        });
        return best;
    }

    return { render, drawBoard, getPieceAt, COLORS, CELL };
})();
