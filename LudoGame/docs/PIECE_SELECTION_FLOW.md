# Piece Selection Flow — Highlight & Click (replaces popup)

## Summary

The piece-selection popup that previously appeared after every dice roll
has been removed. Selecting a piece to move is now done by clicking
directly on a **highlighted piece** — either on the board canvas or on
the small piece-dot inside the active player's avatar card.

This applies identically to every dice value (1–6). There is no special
case for rolling a 6 — it is highlighted and clicked exactly the same way
as any other legal move.

---

## What Changed

| Area | Before | After |
|---|---|---|
| UI | Modal popup listing pieces as buttons | No popup. Pieces glow directly on the board/avatar card |
| Interaction | Click a button in the popup | Click the highlighted piece itself |
| Roll of 6 | Same popup as any other roll | Same highlighting as any other roll (no special UI) |
| Single legal move | Auto-moved after a short delay | Still requires an explicit click on the highlighted piece, for consistency |
| Bot turns | Picked automatically, no popup shown | Unchanged — picked automatically, no UI shown |

---

## Files Touched

```
frontend/
├── index.html        — removed unused modal markup, added explanatory comment
├── css/style.css      — stronger glow/pulse styling for .avatar-piece.movable,
│                         new .selection-hint banner styles
├── js/game.js         — core logic: doRoll, doMove, onBoardClick, onAvatarClick,
│                         botPickPiece, refresh — all updated
├── js/ui.js            — showPieceModal/hidePieceModal now deprecated no-ops;
│                         new setSelectionHint() helper added
└── js/board.js         — drawPieces() highlight visual strengthened with a
                          pulsing ring; new lightweight animation loop added
```

No changes were made to `js/demo.js` (game rules / board state) or to the
backend (`backend/`). The win/capture/turn logic is completely untouched —
only the *input method* for choosing a piece changed.

---

## How Selection Works Now

1. **Dice rolls** → `doRoll()` in `game.js` computes `movablePieces`, the
   list of `{ playerID, pieceID }` pairs that are legal to move with the
   current roll. This is the **single source of truth** for highlighting.
2. **`refresh()`** passes `movablePieces` into:
   - `BoardRenderer.render(state, movablePieces, pid)` → pieces on the
     canvas matching `movablePieces` get a pulsing gold ring + glow.
   - `UI.renderAvatarCards(state.players, pid, movablePieces, lastRoll)` →
     the corresponding piece-dot in the avatar card gets the `.movable`
     CSS class (glow + pointer cursor).
   - `UI.setSelectionHint(...)` → shows a small banner
     ("Click the glowing piece to move it") above the dice area.
3. **Player clicks** a highlighted piece via either:
   - `onBoardClick(e)` — hit-tests the canvas click against piece positions.
   - `onAvatarClick(e)` — event-delegated click on a `.avatar-piece` dot.
   Both paths funnel into the same `doMove(playerID, pieceID)`.
4. **`doMove()`** re-validates the click is still legal (defense in depth),
   executes the move, updates state, and clears `movablePieces` — which
   automatically removes all highlighting on the next `refresh()`.

No popup, no intermediate confirmation step — click directly, move directly.

---

## Edge Cases & Safeguards

| Scenario | Handling |
|---|---|
| Player double-clicks the same piece rapidly | `moveInFlight` flag blocks the second call until the first finishes |
| Player clicks two different highlighted pieces almost simultaneously | Same `moveInFlight` guard — first click wins, second is ignored |
| Network response for a roll/move arrives after the turn has already moved on (slow backend) | `moveEpoch` counter invalidates stale async results before they're applied |
| Player clicks a piece that exists but isn't legal for this roll | Silently ignored on avatar click; on board click, a log message explains why ("That piece can't move with this roll.") |
| Player clicks empty board space | No-op — `getPieceAt` returns `null`, handled before any state access |
| Bot's turn — human clicks a piece anyway | Blocked early in both `onBoardClick` and `onAvatarClick` (`isBot` check) |
| `doMove` throws an unexpected error (e.g. malformed state) | Caught by try/catch; `moveInFlight` is always reset so the UI never permanently locks up |
| Backend rejects a move (`success: false`) | Treated as a no-op; state is not corrupted, button re-enabled via `refresh()` |
| Only one piece is movable | Still requires a click — no silent auto-move, so the highlighting behavior is 100% consistent regardless of how many options exist |

---

## API Changes for Other Code Relying on the Old Flow

```js
// OLD — no longer does anything useful
UI.showPieceModal(movablePieces, players, onSelectCallback);

// NEW — selection happens automatically via highlighting once you call:
UI.renderAvatarCards(players, currentPID, movablePieces, lastRoll);
BoardRenderer.render(state, movablePieces, currentPID);
UI.setSelectionHint(true, movablePieces.length);

// Moves are now triggered by the click handlers already wired in
// game.js (onBoardClick / onAvatarClick) calling doMove(playerID, pieceID)
// directly — there is no callback-based selection API anymore.
```

`UI.showPieceModal()` and `UI.hidePieceModal()` still exist as **no-op
stubs** (they log a console warning and otherwise do nothing) purely so
that any old code calling them doesn't throw a runtime error. They should
not be relied on for new development.

---

## How To Test

### Manual test checklist

1. **Basic highlight-and-click**
   - Start a game with 2+ human players.
   - Roll the dice. Confirm: no popup appears, and at least one piece
     pulses with a gold glow (on the board) and the matching avatar dot
     glows too.
   - Click the highlighted piece on the **board** → it should move.
   - On the next turn, click the highlighted dot on the **avatar card**
     instead → it should also move the same way.

2. **Rolling a 6 behaves the same as any other roll**
   - Force several rolls (refresh until you get a 6, or temporarily set
     `Demo.rollDice` to return a fixed value while testing).
   - Confirm a 6 does **not** trigger any popup or special UI — only
     highlighting, exactly like rolling a 2, 3, 4, or 5.

3. **No legal moves**
   - Get a player into a state where all pieces are home and the roll is
     not a 6 (or all pieces are finished).
   - Confirm: log shows "has no valid moves — skipping," no pieces glow,
     and the turn auto-advances after ~1 second.

4. **Single legal move requires a click**
   - Engineer a turn where exactly one piece is movable.
   - Confirm the piece glows but does **not** move on its own — you must
     click it.

5. **Rapid click guard**
   - With a piece highlighted, double-click it as fast as possible.
   - Confirm only one move is applied (check the game log for a single
     "moved piece N" entry, not two).

6. **Stale click guard**
   - With a piece highlighted, open devtools and throttle network to
     "Slow 3G" (only relevant when `demoMode` is `false`, talking to the
     real backend). Click the piece, then immediately trigger another
     action (e.g. click Menu → confirm). Confirm no errors are thrown and
     the late-arriving response is discarded silently
     (check console for no uncaught exceptions).

7. **Bot turns**
   - Use "Play vs Computer." Confirm bot turns never show the hint banner
     or any popup, and pieces still visibly glow briefly before the bot's
     auto-selected move resolves (useful for spectating, not required for
     bot decision-making).

8. **Hint banner correctness**
   - Confirm the hint text says "Click the glowing piece to move it" when
     exactly one piece is highlighted, and "...({N} options)" when
     multiple pieces are highlighted.
   - Confirm the hint disappears immediately after a move is made.

### Automated/console checks

```js
// In browser devtools console during a live game:

// 1. Confirm movablePieces is being computed (should log an array)
console.log(Game); // Game module is closured; inspect via breakpoints
                    // in doRoll() / doMove() instead, or temporarily
                    // expose movablePieces for debugging.

// 2. Confirm no modal element is ever shown
document.getElementById('piece-modal'); // should be null (markup removed)

// 3. Confirm rapid-click guard
// Click a highlighted piece twice within the same tick — only one
// "[doMove]" code path should execute; the second call logs:
// "[doMove] Ignored — a move is already in progress."
```

---

## Known Limitations / Future Improvements

- The selection hint banner is injected via JS (`UI.setSelectionHint`)
  rather than being static markup, so it won't appear in a no-JS context
  (acceptable for a canvas-based game which already requires JS).
- The pulsing highlight animation runs via `requestAnimationFrame` and
  automatically stops when nothing is movable, but if a browser tab is
  backgrounded mid-animation the pulse will simply pause (standard rAF
  throttling behavior) — this is intentional and not a bug.
- Touch-device tap targets for board pieces are currently the same hit
  radius as before (`CELL * 0.5`); if pieces are too small to tap
  reliably on small screens, prefer the avatar-card dots, which have a
  larger effective tap area.
