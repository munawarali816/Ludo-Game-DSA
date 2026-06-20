// =============================================
// ui.js — UI Manager
// Avatar cards, dice, game log, screens
// =============================================

const UI = (() => {
    const COLOR_HEX   = ['#e63946','#2dc653','#4a90d9','#f4b942'];
    const COLOR_NAMES = ['Red','Green','Blue','Yellow'];
    const DICE_FACES  = ['','⚀','⚁','⚂','⚃','⚄','⚅'];
    const AVATARS     = ['🧑','👩','🧔','👱'];

    // ── Screens ──────────────────────────────

    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });
        const t = document.getElementById(id);
        t.style.display = 'flex';
        requestAnimationFrame(() => t.classList.add('active'));
    }

    // ── Lobby ────────────────────────────────

    let playerSlots = [];

    function initLobby() {
        playerSlots = [];
        document.getElementById('player-slots').innerHTML = '';
        addPlayerSlot('Player 1', 0, false);
        addPlayerSlot('Player 2', 1, false);
        updateStartButton();
    }

    function addPlayerSlot(defaultName = '', colorIdx = null, isBot = false) {
        if (playerSlots.length >= 4) return;

        const idx   = playerSlots.length;
        const color = colorIdx !== null ? colorIdx : idx;
        playerSlots.push({ name: defaultName, colorIdx: color, isBot });

        const slot = document.createElement('div');
        slot.className   = 'player-slot';
        slot.dataset.idx = idx;
        slot.innerHTML   = `
            <span class="color-dot"
                  style="background:${COLOR_HEX[color]};width:14px;height:14px;border-radius:50%;flex-shrink:0"></span>
            <input type="text" placeholder="Player name"
                   value="${escHtml(defaultName)}" maxlength="12" />
            <button class="bot-toggle${isBot?' active':''}" title="Toggle CPU">
                ${isBot?'🤖 CPU':'👤 Human'}
            </button>
            <button class="btn-remove" title="Remove">✕</button>`;

        slot.querySelector('input').addEventListener('input', e => {
            playerSlots[idx].name = e.target.value.trim();
            updateStartButton();
        });

        slot.querySelector('.bot-toggle').addEventListener('click', e => {
            playerSlots[idx].isBot = !playerSlots[idx].isBot;
            e.target.classList.toggle('active', playerSlots[idx].isBot);
            e.target.textContent = playerSlots[idx].isBot ? '🤖 CPU' : '👤 Human';
        });

        slot.querySelector('.btn-remove').addEventListener('click', () => {
            playerSlots.splice(idx, 1);
            rerenderSlots();
        });

        document.getElementById('player-slots').appendChild(slot);
        document.getElementById('btn-add-player').style.display =
            playerSlots.length >= 4 ? 'none' : '';
        updateStartButton();
    }

    function rerenderSlots() {
        const saved    = [...playerSlots];
        playerSlots    = [];
        document.getElementById('player-slots').innerHTML = '';
        saved.forEach(s => addPlayerSlot(s.name, s.colorIdx, s.isBot));
    }

    function updateStartButton() {
        const ok = playerSlots.length >= 2 && playerSlots.every(s => s.name.length > 0);
        document.getElementById('btn-start-game').disabled = !ok;
    }

    function getPlayerSlots() { return [...playerSlots]; }

    // ── Turn Indicator ───────────────────────

    function setTurnIndicator(name, colorIdx) {
        document.getElementById('turn-name').textContent = `${name}'s Turn`;
        document.getElementById('turn-dot').style.background = COLOR_HEX[colorIdx];
    }

    // ── Dice ─────────────────────────────────

    function animateDice(finalValue, onComplete) {
        const face  = document.getElementById('dice-face');
        const dice  = document.getElementById('dice-display');
        let   ticks = 0;
        dice.classList.add('rolling');
        const iv = setInterval(() => {
            face.textContent = DICE_FACES[Math.ceil(Math.random()*6)];
            ticks++;
            if (ticks >= 9) {
                clearInterval(iv);
                face.textContent = DICE_FACES[finalValue];
                dice.classList.remove('rolling');
                if (onComplete) onComplete();
            }
        }, 55);
    }

    function setRollButtonEnabled(enabled) {
        document.getElementById('btn-roll').disabled = !enabled;
    }

    // ── Avatar Cards ─────────────────────────
    // Renders avatar-0..avatar-3 based on player data

    function renderAvatarCards(players, currentPID, movablePieces=[], lastRoll=0) {
        for (let i = 0; i < 4; i++) {
            const card = document.getElementById(`avatar-${i}`);
            if (!card) continue;

            const player = players[i];
            if (!player) { card.className='avatar-card empty'; return; }

            const isActive = player.id === currentPID;
            card.className = `avatar-card${isActive?' active-turn':''}${player.finished===4?' winner-card':''}`;

            const color  = COLOR_HEX[player.color];
            const avatar = AVATARS[player.color] || '👤';

            const piecesHTML = player.pieces.map((pc, pi) => {
                const isMovable = movablePieces.some(m=>m.playerID===player.id&&m.pieceID===pi);
                const cls = pc.state===3?'finished':pc.state===0?'home':'active';
                return `<div class="avatar-piece ${cls}${isMovable?' movable':''}"
                             style="background:${color}"
                             data-pid="${player.id}" data-piece="${pi}"
                             title="Piece ${pi+1}"></div>`;
            }).join('');

            // Show last dice roll badge on active player card
            const diceBadge = isActive && lastRoll > 0
                ? `<div class="active-dice-badge">${DICE_FACES[lastRoll]}</div>` : '';

            card.innerHTML = `
                ${diceBadge}
                <span class="avatar-emoji">${avatar}</span>
                <div class="avatar-name">${escHtml(player.name)}</div>
                ${player.isBot ? '<span class="bot-label">🤖 CPU</span>' : ''}
                <div class="avatar-color-bar" style="background:${color}"></div>
                <div class="avatar-pieces">${piecesHTML}</div>
                <div class="avatar-progress">${player.finished}/4 home</div>`;
        }
    }

    function clearAvatarCards() {
        for (let i=0;i<4;i++) {
            const c = document.getElementById(`avatar-${i}`);
            if (c) c.className='avatar-card empty';
        }
    }

    // ── Game Log ─────────────────────────────

    function log(message, type='event') {
        const logEl = document.getElementById('game-log');
        const p     = document.createElement('p');
        p.className = `log-${type}`;
        p.textContent = message;
        logEl.appendChild(p);
        // Keep max 50 entries
        while (logEl.children.length > 50) logEl.removeChild(logEl.firstChild);
        logEl.scrollTop = logEl.scrollHeight;
    }

    function clearLog() {
        document.getElementById('game-log').innerHTML = '';
    }

    // =============================================
    // setSelectionHint — shows/hides a short prompt
    // telling the player to click a highlighted piece.
    // Replaces the old popup as the player's cue for
    // "it's time to pick a piece."
    // =============================================
    function setSelectionHint(visible, count = 0) {
        let hint = document.getElementById('selection-hint');
        if (!hint) {
            hint = document.createElement('div');
            hint.id = 'selection-hint';
            hint.className = 'selection-hint';
            document.getElementById('dice-area').prepend(hint);
        }
        if (visible) {
            hint.textContent = count === 1
                ? 'Click the glowing piece to move it'
                : `Click a glowing piece to move it (${count} options)`;
            hint.style.display = 'block';
        } else {
            hint.style.display = 'none';
        }
    }

    // ── Win Screen ───────────────────────────

    function showWinScreen(playerName, colorIdx) {
        document.getElementById('win-title').textContent   = `${playerName} Wins! 🎉`;
        document.getElementById('win-title').style.color   = COLOR_HEX[colorIdx];
        document.getElementById('win-subtitle').textContent = 'All 4 pieces made it home!';
        showScreen('screen-win');
    }

    // ── Piece Modal ──────────────────────────

    // =============================================
    // DEPRECATED — piece selection popup
    //
    // The popup-based selection flow has been replaced by direct
    // click-to-move on highlighted pieces (see game.js: doMove,
    // onBoardClick, onAvatarClick). These functions are kept as
    // harmless no-ops so any leftover call sites (or external code
    // built against the old API) don't throw.
    //
    // If the <div id="piece-modal"> markup is still present in
    // index.html it is forced hidden here and never shown again.
    // =============================================
    function showPieceModal() {
        console.warn(
            '[UI] showPieceModal() is deprecated — piece selection now ' +
            'happens via highlighted pieces on the board/avatar cards.'
        );
        hidePieceModal();
    }

    function hidePieceModal() {
        const modal = document.getElementById('piece-modal');
        if (modal) modal.style.display = 'none';
    }

    // ── Server status ────────────────────────

    function setServerStatus(online) {
        document.getElementById('server-status').className =
            `status-dot ${online?'online':'offline'}`;
    }

    // ── Helpers ──────────────────────────────

    function escHtml(s) {
        return String(s)
            .replace(/&/g,'&amp;').replace(/</g,'&lt;')
            .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    return {
        showScreen, initLobby, addPlayerSlot, getPlayerSlots,
        setTurnIndicator, animateDice, setRollButtonEnabled,
        renderAvatarCards, clearAvatarCards,
        log, clearLog, showWinScreen, setSelectionHint,
        showPieceModal, hidePieceModal, setServerStatus,
        COLOR_HEX, COLOR_NAMES, AVATARS,
    };
})();
