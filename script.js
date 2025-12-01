const puzzleContainer = document.getElementById('puzzle-container');
const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const difficultySelect = document.getElementById('difficulty-select');
const refImg = document.getElementById('ref-img');
const startOverlay = document.getElementById('start-overlay');
const gameOverModal = document.getElementById('game-over-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const imageUpload = document.getElementById('image-upload');

// Game State
let isPlaying = false;
let timerInterval;
let timeRemaining = 0;
let gridSize = 4; // Default 4x4
let pieces = [];
let draggedPiece = null;

// Image Source
let currentImageUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop'; // Abstract Fluid Art

// Initialize
function init() {
    refImg.src = currentImageUrl;

    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', resetGame);
    imageUpload.addEventListener('change', handleImageUpload);
    difficultySelect.addEventListener('change', updateTimerPreview);

    updateTimerPreview();
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (event) {
            currentImageUrl = event.target.result;
            refImg.src = currentImageUrl;
            resetGame();
        };
        reader.readAsDataURL(file);
    }
}

function getDifficultyTime(difficulty) {
    switch (difficulty) {
        case 'easy': return 60;
        case 'medium': return 120;
        case 'hard': return 180;
        default: return 120;
    }
}

function updateTimerPreview() {
    if (!isPlaying) {
        const time = getDifficultyTime(difficultySelect.value);
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        timerDisplay.style.color = 'inherit';
    }
}

function startGame() {
    const difficulty = difficultySelect.value;
    gridSize = difficulty === 'easy' ? 3 : (difficulty === 'hard' ? 5 : 4);
    timeRemaining = getDifficultyTime(difficulty);

    isPlaying = true;
    startOverlay.classList.add('hidden');
    startOverlay.style.display = 'none';

    setupBoard();
    startTimer();
}

function setupBoard() {
    puzzleContainer.innerHTML = '';
    puzzleContainer.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    puzzleContainer.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;

    pieces = [];
    const totalPieces = gridSize * gridSize;

    // Create pieces
    for (let i = 0; i < totalPieces; i++) {
        const piece = document.createElement('div');
        piece.classList.add('puzzle-piece');
        piece.setAttribute('draggable', 'true');
        piece.dataset.index = i; // Correct position

        // Calculate background position
        const row = Math.floor(i / gridSize);
        const col = i % gridSize;
        const percentage = 100 / (gridSize - 1);

        piece.style.backgroundImage = `url(${currentImageUrl})`;
        piece.style.backgroundPosition = `${col * percentage}% ${row * percentage}%`;

        pieces.push(piece);
    }

    // Shuffle pieces
    const shuffledPieces = [...pieces].sort(() => Math.random() - 0.5);

    shuffledPieces.forEach(piece => {
        puzzleContainer.appendChild(piece);
        addDragListeners(piece);
    });
}

function addDragListeners(piece) {
    piece.addEventListener('dragstart', dragStart);
    piece.addEventListener('dragover', dragOver);
    piece.addEventListener('drop', dragDrop);
    piece.addEventListener('dragenter', dragEnter);
    piece.addEventListener('dragleave', dragLeave);

    // Touch support
    piece.addEventListener('touchstart', handleTouchStart, { passive: false });
    piece.addEventListener('touchmove', handleTouchMove, { passive: false });
    piece.addEventListener('touchend', handleTouchEnd);
}

// Drag & Drop Functions
function dragStart(e) {
    draggedPiece = this;
    this.classList.add('dragging');
}

function dragOver(e) {
    e.preventDefault();
}

function dragEnter(e) {
    e.preventDefault();
    this.classList.add('hovered');
}

function dragLeave() {
    this.classList.remove('hovered');
}

function dragDrop() {
    this.classList.remove('hovered');

    if (this !== draggedPiece) {
        swapPieces(draggedPiece, this);
        checkWin();
    }

    draggedPiece.classList.remove('dragging');
    draggedPiece = null;
}

function swapPieces(piece1, piece2) {
    const parent = piece1.parentNode;
    const temp = document.createElement('div');
    parent.insertBefore(temp, piece1);
    parent.insertBefore(piece1, piece2);
    parent.insertBefore(piece2, temp);
    parent.removeChild(temp);
}

function checkWin() {
    const currentPieces = Array.from(puzzleContainer.children);
    const isWin = currentPieces.every((piece, index) => {
        return parseInt(piece.dataset.index) === index;
    });

    if (isWin) {
        endGame(true);
    }
}

function startTimer() {
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            endGame(false);
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    if (timeRemaining < 10) {
        timerDisplay.style.color = '#ef4444';
    } else {
        timerDisplay.style.color = 'inherit';
    }
}

function endGame(win) {
    isPlaying = false;
    clearInterval(timerInterval);

    gameOverModal.classList.remove('hidden');

    if (win) {
        modalTitle.textContent = "Puzzle Solved!";
        modalMessage.textContent = `Great job! You finished with ${timeRemaining} seconds left.`;
    } else {
        modalTitle.textContent = "Time's Up!";
        modalMessage.textContent = "Better luck next time!";
    }
}

function resetGame() {
    isPlaying = false;
    clearInterval(timerInterval);

    gameOverModal.classList.add('hidden');

    puzzleContainer.innerHTML = '';
    puzzleContainer.appendChild(startOverlay);
    startOverlay.classList.remove('hidden');
    startOverlay.style.display = 'flex';

    updateTimerPreview();
}

// Touch handling
let touchStartPiece = null;

function handleTouchStart(e) {
    e.preventDefault();
    touchStartPiece = this;
    this.classList.add('dragging');
}

function handleTouchMove(e) {
    e.preventDefault();
}

function handleTouchEnd(e) {
    this.classList.remove('dragging');
    const touch = e.changedTouches[0];
    const endTarget = document.elementFromPoint(touch.clientX, touch.clientY);

    if (endTarget && endTarget.classList.contains('puzzle-piece') && endTarget !== touchStartPiece) {
        swapPieces(touchStartPiece, endTarget);
        checkWin();
    }

    touchStartPiece = null;
}

init();
