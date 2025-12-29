// ===== State Management =====
const state = {
    currentScreen: 'lock',
    progress: 0,
    challenge1Clicks: 0,
    challenge2Attempts: 0,
    challenge3Attempts: 0,
    candlesBlown: 0,
    balloonsPopped: 0
};

// ===== DOM Elements =====
const elements = {
    progressBar: document.getElementById('progress-bar'),
    progressText: document.getElementById('progress-text'),
    statusMessage: document.getElementById('status-message'),
    vaultCard: document.getElementById('vault-card'),
    confettiCanvas: document.getElementById('confetti-canvas'),

    // Screens
    screenLock: document.getElementById('screen-lock'),
    screenChallenge1: document.getElementById('screen-challenge1'),
    screenChallenge2: document.getElementById('screen-challenge2'),
    screenChallenge3: document.getElementById('screen-challenge3'), // Candles
    screenChallenge4: document.getElementById('screen-challenge4'), // Balloons
    screenChallenge5: document.getElementById('screen-challenge5'), // Puzzle
    screenFinal: document.getElementById('screen-final'),

    // Challenge 1
    btnStart: document.getElementById('btn-start'),
    clickTarget: document.getElementById('click-target'),
    clickCounter: document.getElementById('click-counter'),
    hint1: document.getElementById('hint1'),

    // Challenge 2
    optionBtns: document.querySelectorAll('.option-btn'),
    hint2: document.getElementById('hint2'),

    // Challenge 3 (Candles)
    candleContainer: document.getElementById('candle-container'),
    hint3: document.getElementById('hint3'),

    // Challenge 4 (Find the Cake)
    cakeGrid: document.getElementById('cake-grid'),
    hint4: document.getElementById('hint4'),

    // Challenge 5 (Puzzle)
    puzzleInput: document.getElementById('puzzle-input'),
    btnSubmit: document.getElementById('btn-submit'),
    hint5: document.getElementById('hint5')
};

// ===== Helper Functions =====
function switchScreen(screenName) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    const targetScreen = document.getElementById(`screen-${screenName}`);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }

    state.currentScreen = screenName;
}

function updateProgress(value) {
    state.progress = value;
    elements.progressBar.style.width = `${value}%`;
    elements.progressText.textContent = `${value}%`;
}

function updateStatus(message) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.style.animation = 'none';
    elements.statusMessage.offsetHeight; // Trigger reflow
    elements.statusMessage.style.animation = 'fadeIn 0.3s ease';
}

// ===== Lock Screen =====
elements.btnStart.addEventListener('click', () => {
    switchScreen('challenge1');
    updateStatus('Break the lock! Keep clicking!');
});

// ===== Challenge 1: Break the Lock =====
if (elements.clickTarget) {
    const tapProgress = document.getElementById('tap-progress');

    elements.clickTarget.addEventListener('click', () => {
        state.challenge1Clicks++;

        // Update counter
        document.getElementById('click-counter').textContent = `${state.challenge1Clicks}/10`;

        // Update tap progress bar
        if (tapProgress) {
            tapProgress.style.width = `${state.challenge1Clicks * 10}%`;
        }

        // Add shake effect
        elements.clickTarget.classList.add('shake');
        setTimeout(() => {
            elements.clickTarget.classList.remove('shake');
        }, 300);

        // Complete challenge
        if (state.challenge1Clicks >= 10) {
            updateProgress(20);
            updateStatus('Lock broken! 🔓 Next challenge!');

            setTimeout(() => {
                switchScreen('challenge2');
                updateStatus('Answer wisely... or not! 😏');
            }, 800);
        }
    });
}

// ===== Challenge 2: Trivia =====
elements.optionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const answer = btn.dataset.answer;

        if (answer === 'correct') {
            btn.classList.add('correct');
            elements.hint2.textContent = 'That\'s the spirit! 🌟';
            elements.hint2.classList.add('success');
            updateProgress(40);
            updateStatus('Correct! Now make a wish...');

            setTimeout(() => {
                switchScreen('challenge3');
                updateStatus('Blow out the candles! (Click them)');
                setupCandles();
            }, 1000);
        } else {
            btn.classList.add('wrong');
            state.challenge2Attempts++;

            const wrongMessages = [
                'Nice try! Think again 😏',
                'Close, but not quite! 🤔',
                'Hmm, really? Try another! 😄',
                'All valid, but pick THE answer!'
            ];

            elements.hint2.textContent = wrongMessages[Math.min(state.challenge2Attempts - 1, wrongMessages.length - 1)];
            elements.hint2.classList.add('error');

            setTimeout(() => {
                btn.classList.remove('wrong');
                elements.hint2.classList.remove('error');
            }, 500);
        }
    });
});

// ===== Challenge 3: Candles =====
function setupCandles() {
    const candles = document.querySelectorAll('.candle');
    candles.forEach(candle => {
        candle.addEventListener('click', function () {
            if (!this.classList.contains('out')) {
                this.classList.add('out');
                state.candlesBlown++;

                if (state.candlesBlown === 3) {
                    elements.hint3.textContent = 'Wishes made! ✨';
                    elements.hint3.classList.add('success');
                    updateProgress(60);
                    updateStatus('Time for cake! Find them all!');

                    setTimeout(() => {
                        switchScreen('challenge4');
                        setupCakeChallenge(1); // Start at Level 1
                    }, 1000);
                }
            }
        });
    });
}

// ===== Challenge 4: Find the Cake =====
function setupCakeChallenge(level = 1) {
    elements.cakeGrid.innerHTML = '';
    elements.cakeGrid.className = 'cake-grid'; // Reset class

    // Level Config: Grid grows but always 1 cake per round
    const config = {
        1: { rows: 3, cols: 3, cakes: 1, class: 'grid-3x3' },
        2: { rows: 4, cols: 4, cakes: 1, class: 'grid-4x4' },
        3: { rows: 5, cols: 5, cakes: 1, class: 'grid-5x5' }
    };

    const currentConfig = config[level];
    state.cakeLevel = level;
    state.cakesFoundInLevel = 0;

    // Update UI
    elements.cakeGrid.classList.add(currentConfig.class);
    document.getElementById('cake-level').textContent = level;

    // Generate Items
    const totalCells = currentConfig.rows * currentConfig.cols;
    const items = [];

    // Distractor Emojis
    const distractors = ['🎈', '🎁', '🕯️', '🎉', '🍭', '🎵', '🍪', '🍩', '🍫', '🎀'];

    // Add Cakes
    for (let i = 0; i < currentConfig.cakes; i++) {
        items.push({ type: 'cake', emoji: '🎂' });
    }

    // Add Distractors
    for (let i = 0; i < totalCells - currentConfig.cakes; i++) {
        const randomDistractor = distractors[Math.floor(Math.random() * distractors.length)];
        items.push({ type: 'distractor', emoji: randomDistractor });
    }

    // Shuffle Array
    items.sort(() => Math.random() - 0.5);

    // Render Grid
    items.forEach(item => {
        const cell = document.createElement('div');
        cell.className = 'grid-item';
        cell.textContent = item.emoji;

        cell.addEventListener('click', function () {
            if (this.classList.contains('found') || this.classList.contains('shake')) return;

            if (item.type === 'cake') {
                // Correct! Round complete
                this.classList.add('found');
                handleLevelComplete(level);
            } else {
                // Wrong!
                this.classList.add('shake');
                elements.hint4.textContent = "Not that one! Find the cake 🎂";
                elements.hint4.classList.add('error');

                setTimeout(() => {
                    this.classList.remove('shake');
                    elements.hint4.classList.remove('error');
                }, 400);
            }
        });

        elements.cakeGrid.appendChild(cell);
    });
}

function handleLevelComplete(level) {
    if (level < 3) {
        // Next Level
        elements.hint4.textContent = "Level Complete! Getting harder... 😈";
        elements.hint4.classList.add('success');

        setTimeout(() => {
            setupCakeChallenge(level + 1);
            elements.hint4.textContent = "Tap the hidden cakes!";
            elements.hint4.classList.remove('success');

            // Subtle progress bump between levels
            updateProgress(60 + (level * 5));
        }, 1000);
    } else {
        // Challenge Complete
        elements.hint4.textContent = "All cakes found! 🎂🎂🎂";
        elements.hint4.classList.add('success');
        updateProgress(80);
        updateStatus('Final challenge! Decode the message.');

        setTimeout(() => {
            switchScreen('challenge5');
        }, 1200);
    }
}

// ===== Challenge 5: Emoji Puzzle =====
function checkPuzzleAnswer() {
    const answer = elements.puzzleInput.value.toLowerCase().trim();
    const validAnswers = ['party', 'birthday', 'birthday party', 'celebration', 'celebrate'];

    if (validAnswers.includes(answer)) {
        elements.hint5.textContent = 'You got it! 🎊';
        elements.hint5.classList.add('success');
        updateProgress(100);
        updateStatus('Access granted. 🔓');

        setTimeout(() => {
            switchScreen('final');
            launchConfetti();
        }, 800);
    } else {
        state.challenge3Attempts++;
        elements.puzzleInput.style.animation = 'shake 0.4s ease';

        const hints = [
            'Hmm, not quite. What do these emojis celebrate?',
            'Hint: Cake + Gift + Confetti = ...?',
            'Think festive! It\'s a celebration!',
            'It rhymes with "smarty" 😉'
        ];

        elements.hint5.textContent = hints[Math.min(state.challenge3Attempts - 1, hints.length - 1)];
        elements.hint5.classList.add('error');

        setTimeout(() => {
            elements.puzzleInput.style.animation = '';
            elements.hint5.classList.remove('error');
        }, 500);
    }
}

elements.btnSubmit.addEventListener('click', checkPuzzleAnswer);
elements.puzzleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        checkPuzzleAnswer();
    }
});

// ===== Confetti System =====
function launchConfetti() {
    const canvas = elements.confettiCanvas;
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#a855f7', '#fbbf24', '#22d3d3', '#ec4899', '#22c55e', '#ffffff'];

    // Create particles
    for (let i = 0; i < 150; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 10 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5
        });
    }

    let animationFrame;

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let activeParticles = 0;

        particles.forEach(p => {
            if (p.y < canvas.height + 50) {
                activeParticles++;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 2);
                ctx.restore();

                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;
            }
        });

        if (activeParticles > 0) {
            animationFrame = requestAnimationFrame(animate);
        } else {
            cancelAnimationFrame(animationFrame);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

// Handle window resize for confetti
window.addEventListener('resize', () => {
    elements.confettiCanvas.width = window.innerWidth;
    elements.confettiCanvas.height = window.innerHeight;
});

// ===== Play Again =====
document.getElementById('btn-play-again').addEventListener('click', () => {
    // Reset all state
    state.currentScreen = 'lock';
    state.progress = 0;
    state.challenge1Clicks = 0;
    state.challenge2Attempts = 0;
    state.challenge3Attempts = 0;
    state.candlesBlown = 0;
    state.cakeLevel = 1;
    state.cakesFoundInLevel = 0;

    // Reset UI
    updateProgress(0);
    updateStatus('Your birthday message is locked. Prove you want it.');
    document.getElementById('click-counter').textContent = '0/10';
    const tapProgress = document.getElementById('tap-progress');
    if (tapProgress) tapProgress.style.width = '0%';
    elements.hint2.textContent = '';
    elements.hint2.classList.remove('success', 'error');

    // Reset candle flames
    document.querySelectorAll('.candle').forEach(c => c.classList.remove('out'));

    // Reset option buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('correct', 'wrong');
    });

    // Go back to lock screen
    switchScreen('lock');
});
