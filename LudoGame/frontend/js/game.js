// =============================================
// game.js — Main Game Controller
// Wires: API ↔ Demo ↔ UI ↔ BoardRenderer
// Handles player turns, bot AI, dice, movement
// =============================================

const Game = (() => {
    let state         = null;
    let demoMode      = true;    // default true — backend optional
    let movablePieces = [];
    let rollDone      = false;
    let lastRoll      = 0;
    let botThinking   = false;

    // ── Selection-flow guards ────────────────
    // moveInFlight prevents a second move request from firing
    // while a previous one is still being processed (e.g. a player
    // double-clicking a piece, or clicking two highlighted pieces
    // before the first move's state update has come back).
    let moveInFlight  = false;

    // moveEpoch increments every time a new roll happens. Any pending
    // async move that resolves after the epoch has changed (because the
    // turn already moved on) is discarded instead of applied — this
    // guards against race conditions from slow network responses.
    let moveEpoch     = 0;

    // ── Init ─────────────────────────────────

    async function init() {
        bindLobbyEvents();
        bindGameEvents();
        UI.initLobby();
        UI.showScreen('screen-lobby');
        BoardRenderer.drawBoard();

        const online = await API.ping().catch(()=>false);
        UI.setServerStatus(online);
        if (online) demoMode = false;
    }

    // ── Lobby events ─────────────────────────

    function bindLobbyEvents() {

        document.getElementById('btn-add-player').addEventListener('click', () => {
            UI.addPlayerSlot(`Player ${UI.getPlayerSlots().length+1}`);
        });

        document.getElementById('btn-start-game').addEventListener('click', startGame);

        // Quick demo: 2 humans vs 2 bots
        document.getElementById('btn-vs-computer').addEventListener('click', () => {
            const slots = [
                { name:'You',      colorIdx:0, isBot:false },
                { name:'CPU Red',  colorIdx:1, isBot:true  },
                { name:'CPU Blue', colorIdx:2, isBot:true  },
                { name:'CPU Gold', colorIdx:3, isBot:true  },
            ];
            demoMode = true;
            Demo.initStateWithPlayers(slots);
            state = Demo.getState();
            UI.clearLog();
            enterGameScreen();
        });

        document.getElementById('btn-demo').addEventListener('click', () => {
            demoMode = true;
            const slots = [
                { name:'Player 1', colorIdx:0, isBot:false },
                { name:'Player 2', colorIdx:1, isBot:false },
                { name:'Player 3', colorIdx:2, isBot:false },
                { name:'Player 4', colorIdx:3, isBot:false },
            ];
            Demo.initStateWithPlayers(slots);
            state = Demo.getState();
            UI.clearLog();
            enterGameScreen();
        });

        document.getElementById('btn-play-again').addEventListener('click', () => {
            state         = null;
            movablePieces = [];
            rollDone      = false;
            lastRoll      = 0;
            botThinking   = false;
            moveInFlight  = false;
            moveEpoch++;
            UI.showScreen('screen-lobby');
            UI.initLobby();
            UI.clearLog();
            BoardRenderer.drawBoard();
        });

        document.getElementById('btn-menu').addEventListener('click', () => {
            if (confirm('Return to menu? Current game will be lost.')) {
                state = null; rollDone = false; botThinking = false;
                moveInFlight = false;
                moveEpoch++;
                UI.showScreen('screen-lobby');
                UI.initLobby();
            }
        });
    }

    // ── Game events ──────────────────────────

    function bindGameEvents() {
        document.getElementById('btn-roll').addEventListener('click', onRoll);

        const canvas = document.getElementById('ludo-board');
        canvas.addEventListener('click', onBoardClick);
        canvas.addEventListener('mousemove', onBoardHover);

        // Event delegation: one listener on the game screen catches clicks
        // on any avatar-piece dot, including ones re-rendered after every
        // refresh() call (innerHTML re-creates the elements each time).
        document.getElementById('screen-game').addEventListener('click', onAvatarClick);
    }

    // =============================================
    // onBoardHover — switches the cursor to a pointer
    // only when hovering a piece that's actually a
    // legal move, giving immediate affordance feedback
    // before the player even clicks.
    // =============================================
    function onBoardHover(e) {
        const canvas = document.getElementById('ludo-board');
        if (!state || !rollDone || botThinking || moveInFlight) {
            canvas.style.cursor = 'default';
            return;
        }
        const pid = state.currentPlayer;
        if (state.players[pid]?.isBot) { canvas.style.cursor = 'default'; return; }

        const rect   = canvas.getBoundingClientRect();
        const scaleX = canvas.width  / rect.width;
        const scaleY = canvas.height / rect.height;
        const x      = (e.clientX - rect.left) * scaleX;
        const y      = (e.clientY - rect.top)  * scaleY;

        const hit = BoardRenderer.getPieceAt(x, y, state);
        const isMovableHover = hit && movablePieces.some(
            m => m.playerID === hit.playerID && m.pieceID === hit.pieceID
        );
        canvas.style.cursor = isMovableHover ? 'pointer' : 'default';
    }

    // ── Start Game ───────────────────────────

    async function startGame() {
        const slots = UI.getPlayerSlots();
        UI.clearLog();
        demoMode = true;

        if (!demoMode) {
            try {
                for (const s of slots) await API.addPlayer(s.name, s.colorIdx);
                const res = await API.startGame();
                state     = res.state;
                // inject isBot flags into state players
                state.players.forEach((p,i) => { p.isBot = slots[i]?.isBot||false; });
                enterGameScreen();
                return;
            } catch(err) {
                console.warn('Backend unavailable, using demo mode');
                UI.setServerStatus(false);
            }
        }

        Demo.initStateWithPlayers(slots);
        state = Demo.getState();
        enterGameScreen();
    }

    function enterGameScreen() {
        UI.showScreen('screen-game');
        rollDone    = false;
        lastRoll    = 0;
        botThinking = false;
        refresh();
        UI.log('Game started! Good luck!', 'event');
        // Kick off bot turn if first player is a bot
        scheduleBot();
    }

    // ── Roll Dice ────────────────────────────

    async function onRoll() {
        if (rollDone || botThinking || moveInFlight) return;
        await doRoll();
    }

    async function doRoll() {
        UI.setRollButtonEnabled(false);
        const pid = state.currentPlayer;

        // Bump epoch — any move resolved against an older epoch is stale.
        moveEpoch++;
        const myEpoch = moveEpoch;

        let roll, newState;
        if (demoMode) {
            roll     = Demo.rollDice();
            newState = Demo.getState();
        } else {
            const res = await API.rollDice(pid).catch(()=>null);
            if (!res) { UI.setRollButtonEnabled(true); return; }
            roll     = res.roll;
            newState = res.state;
        }

        // If the turn has moved on while we were waiting on the network,
        // discard this result — it no longer applies to the current player.
        if (myEpoch !== moveEpoch) return;

        UI.animateDice(roll, () => {
            // Re-check epoch again after the animation delay for the same reason.
            if (myEpoch !== moveEpoch) return;

            state    = newState;
            lastRoll = roll;
            rollDone = true;

            const player = state.players[pid];
            UI.log(
                `${player.name} rolled a ${roll}${roll===6?' 🎉 Bonus!':''}`,
                roll===6 ? 'bonus' : 'event'
            );

            // ── Compute movable pieces for THIS dice value ──
            // This is the single source of truth for which pieces get
            // highlighted. Works identically for every dice value 1-6,
            // including 6 — there is no special-cased popup for it.
            movablePieces = demoMode
                ? Demo.getMovablePieces(pid, roll)
                : getMovablePiecesFromState(state, pid, roll);

            if (movablePieces.length === 0) {
                UI.log(`${player.name} has no valid moves — skipping.`, 'event');
                refresh(); // still draw the board so the dice value is visible briefly
                setTimeout(advanceTurn, 1000);
                return;
            }

            // Render board + avatar panel with highlight state applied.
            // No modal is shown — the player (or bot) selects directly
            // by clicking a highlighted piece on the board or avatar card.
            refresh();

            if (player.isBot) {
                setTimeout(() => botPickPiece(pid, movablePieces), 700);
            } else if (movablePieces.length === 1) {
                // Single legal move — still require the explicit click rather
                // than auto-moving, so highlighting behavior stays consistent
                // and predictable for the player across all situations.
                // (If you want strict auto-move for the single-option case,
                //  see AUTO_MOVE_SINGLE_OPTION in the docs below.)
            }
        });
    }

    // ── Bot AI ───────────────────────────────
    // Simple strategy: prefer capture > enter board > advance furthest piece

    function botPickPiece(pid, pieces) {
        // Defensive guard: if state changed (e.g. human intervened, or a
        // duplicate timer fired) since this was scheduled, bail out.
        if (moveInFlight || !state || state.currentPlayer !== pid) return;

        const roll   = lastRoll;
        let   chosen = pieces[0];

        // Priority 1: any piece that can capture an opponent
        for (const m of pieces) {
            const piece = state.players[pid].pieces[m.pieceID];
            const dest  = Demo.computeNewPositionPublic(pid, piece.position, roll);
            if (dest >= 0 && canCapture(pid, dest)) { chosen = m; break; }
        }

        // Priority 2: enter board (state===0 and roll===6)
        if (chosen === pieces[0]) {
            for (const m of pieces) {
                if (state.players[pid].pieces[m.pieceID].state === 0) {
                    chosen = m; break;
                }
            }
        }

        doMove(chosen.playerID, chosen.pieceID);
    }

    function canCapture(attackerPID, destCell) {
        for (let pi=0; pi<state.players.length; pi++) {
            if (pi===attackerPID) continue;
            for (const pc of state.players[pi].pieces) {
                if (pc.position===destCell && pc.state!==0 && pc.state!==3) return true;
            }
        }
        return false;
    }

    function scheduleBot() {
        if (!state) return;
        const pid    = state.currentPlayer;
        const player = state.players[pid];
        if (player?.isBot && !rollDone) {
            botThinking = true;
            setTimeout(async () => {
                botThinking = false;
                await doRoll();
            }, 900);
        }
    }

    // ── Move Piece ───────────────────────────

    // =============================================
    // doMove — executes a move for a clicked/selected piece
    //
    // Called from:
    //   - onBoardClick()  (clicking a piece directly on the canvas)
    //   - onAvatarClick() (clicking a piece dot on the avatar card)
    //   - botPickPiece()  (bot AI auto-selection)
    //
    // Guards implemented:
    //   1. moveInFlight   — blocks a second move while one is processing
    //   2. rollDone check — can't move before a dice roll exists
    //   3. movablePieces  — only pieces in the current highlight set are
    //                       accepted; clicking a non-highlighted piece is
    //                       silently ignored (defensive even though the
    //                       click handlers already filter for this)
    //   4. epoch check    — discards results from a stale async call
    // =============================================
    async function doMove(playerID, pieceID) {

        // Guard 1: block re-entrant calls (e.g. double-click, fast bot timer
        // overlapping a human click, or two click handlers firing for the
        // same event in older browsers).
        if (moveInFlight) {
            console.warn('[doMove] Ignored — a move is already in progress.');
            return;
        }

        // Guard 2: there must be an active roll to move against.
        if (!state || !rollDone) {
            console.warn('[doMove] Ignored — no active dice roll for this turn.');
            return;
        }

        // Guard 3: the requested piece must currently be in the highlighted
        // (legal) set for this roll. This is re-validated here even though
        // callers filter for it, because UI state and game state can drift
        // by a frame during animations.
        const isLegal = movablePieces.some(
            m => m.playerID === playerID && m.pieceID === pieceID
        );
        if (!isLegal) {
            console.warn(
                `[doMove] Ignored — piece P${playerID}-${pieceID} is not a legal move for roll ${lastRoll}.`
            );
            return;
        }

        // Guard 4: only the current player's own pieces may be moved.
        if (playerID !== state.currentPlayer) {
            console.warn('[doMove] Ignored — not this player\'s turn.');
            return;
        }

        moveInFlight = true;
        UI.hidePieceModal(); // safe no-op if modal markup is still present but unused
        UI.setRollButtonEnabled(false);

        const myEpoch = moveEpoch;

        let newState;
        try {
            if (demoMode) {
                const ok = Demo.movePiece(playerID, pieceID);
                if (!ok) {
                    console.warn('[doMove] Demo engine rejected the move.');
                    moveInFlight = false;
                    return;
                }
                newState = Demo.getState();
            } else {
                const res = await API.movePiece(playerID, pieceID).catch(err => {
                    console.error('[doMove] API error:', err);
                    return null;
                });
                if (!res || res.success === false) {
                    console.warn('[doMove] Backend rejected the move.');
                    moveInFlight = false;
                    refresh();
                    return;
                }
                newState = res.state;
            }
        } catch (err) {
            // Catch-all so a thrown error never leaves moveInFlight stuck "true",
            // which would otherwise permanently freeze the UI for this player.
            console.error('[doMove] Unexpected error during move:', err);
            moveInFlight = false;
            refresh();
            return;
        }

        // If the turn advanced or the game reset while this move was in
        // flight, discard the result rather than applying it on top of a
        // newer state.
        if (myEpoch !== moveEpoch) {
            moveInFlight = false;
            return;
        }

        detectAndLogCaptures(state, newState);
        state = newState;

        const player = state.players[playerID];
        UI.log(`${player.name} moved piece ${pieceID+1}`, 'event');

        if (state.winnerID >= 0) {
            moveInFlight = false;
            refresh();
            setTimeout(() => {
                const w = state.players[state.winnerID];
                UI.log(`🏆 ${w.name} wins!`, 'win');
                UI.showWinScreen(w.name, w.color);
            }, 500);
            return;
        }

        // Move completed successfully — clear roll/selection state and
        // unlock interaction for the next roll.
        rollDone      = false;
        lastRoll      = 0;
        movablePieces = [];
        moveInFlight  = false;
        moveEpoch++; // invalidate any straggling async work tied to this turn

        refresh();
        scheduleBot();
    }

    // =============================================
    // onBoardClick — handles clicks directly on the
    // canvas board. Only pieces inside the current
    // movablePieces set respond to clicks.
    // =============================================
    async function onBoardClick(e) {
        // Block clicks entirely while a move is processing, a bot is
        // "thinking", no roll has happened yet, or it's a bot's turn.
        if (!state || !rollDone || botThinking || moveInFlight) return;

        const pid = state.currentPlayer;
        if (state.players[pid]?.isBot) return;

        const canvas = document.getElementById('ludo-board');
        const rect   = canvas.getBoundingClientRect();
        const scaleX = canvas.width  / rect.width;
        const scaleY = canvas.height / rect.height;
        const x      = (e.clientX - rect.left) * scaleX;
        const y      = (e.clientY - rect.top)  * scaleY;

        const hit = BoardRenderer.getPieceAt(x, y, state);
        if (!hit) return; // clicked empty board space — no-op

        const ok = movablePieces.some(
            m => m.playerID === hit.playerID && m.pieceID === hit.pieceID
        );
        if (!ok) {
            // Clicked a piece that exists but isn't a legal move this turn
            // (e.g. an opponent's piece, or one's own piece that's already
            // finished). Give a lightweight log hint instead of failing silently,
            // so the player understands why nothing happened.
            if (hit.playerID === pid) {
                UI.log('That piece can\'t move with this roll.', 'event');
            }
            return;
        }
        doMove(hit.playerID, hit.pieceID);
    }

    // =============================================
    // onAvatarClick — handles clicks on the small
    // piece dots inside each player's avatar card.
    // Same legality checks as the board click path,
    // giving players a second way to select a piece
    // (useful on touch devices where board pieces can
    // be small/crowded).
    // =============================================
    function onAvatarClick(e) {
        if (!state || !rollDone || botThinking || moveInFlight) return;

        const dot = e.target.closest('.avatar-piece');
        if (!dot) return;

        const playerID = Number(dot.dataset.pid);
        const pieceID  = Number(dot.dataset.piece);
        if (Number.isNaN(playerID) || Number.isNaN(pieceID)) return;

        const pid = state.currentPlayer;
        if (playerID !== pid || state.players[pid]?.isBot) return;

        const ok = movablePieces.some(
            m => m.playerID === playerID && m.pieceID === pieceID
        );
        if (!ok) return;

        doMove(playerID, pieceID);
    }

    // ── Turn advance ─────────────────────────

    async function advanceTurn() {
        if (demoMode) {
            Demo.nextTurn();
            state = Demo.getState();
        } else {
            const res = await API.skipTurn().catch(()=>null);
            if (res) state = res.state;
        }
        rollDone      = false;
        lastRoll      = 0;
        movablePieces = [];
        refresh();
        scheduleBot();
    }

    // ── Helpers ──────────────────────────────

    function getMovablePiecesFromState(gameState, pid, roll) {
        return gameState.players[pid].pieces
            .map((_,i)=>i)
            .filter(i => {
                const pc = gameState.players[pid].pieces[i];
                if (pc.state===3) return false;
                if (pc.state===0 && roll!==6) return false;
                return true;
            })
            .map(i => ({ playerID:pid, pieceID:i }));
    }

    function detectAndLogCaptures(prev, next) {
        if (!prev||!next) return;
        next.players.forEach((pl,pi)=>{
            pl.pieces.forEach((pc,ci)=>{
                const p = prev.players[pi]?.pieces[ci];
                if (p && p.state!==0 && pc.state===0) {
                    UI.log(`💀 ${pl.name}'s piece ${ci+1} sent home!`, 'capture');
                }
            });
        });
    }

    function refresh() {
        if (!state) return;
        const pid    = state.currentPlayer;
        const player = state.players[pid];

        UI.setTurnIndicator(player.name, player.color);
        UI.renderAvatarCards(state.players, pid, movablePieces, lastRoll);

        // Only enable roll button for human players in ROLLING phase,
        // and never while a move is still being processed.
        const canRoll = !rollDone && state.phase===1 && !player.isBot
                         && !botThinking && !moveInFlight;
        UI.setRollButtonEnabled(canRoll);

        // Show the "click a glowing piece" hint only when it's a human's
        // turn, a roll has happened, and there's something to click.
        const showHint = rollDone && !player.isBot && !moveInFlight
                          && movablePieces.length > 0;
        UI.setSelectionHint(showHint, movablePieces.length);

        BoardRenderer.render(state, movablePieces, pid);
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Game.init());
