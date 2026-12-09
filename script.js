// =====================================================
// CLASSIC SNAKE GAME - script.js
// =====================================================


// ---------- 1. SETTINGS (you can change these numbers!) ----------
const tileCount = 20;        // the board is 20 x 20 squares
const tileSize = 20;         // each square is 20 x 20 pixels (20 x 20 = 400 pixels)
const startSpeed = 150;      // milliseconds between moves at the start (smaller = faster)
const fastestSpeed = 60;     // the snake never goes faster than this
const speedStep = 5;         // how much faster the snake gets after each apple
const pointsPerApple = 10;   // points for eating one apple

// Colors
const greenSquareColor = "#a5d6a7";
const whiteSquareColor = "#ffffff";
const snakeBodyColor = "#2e7d32";
const snakeHeadColor = "#1b5e20";
const appleColor = "red";


// ---------- 2. GET ELEMENTS FROM THE HTML ----------
const canvas = document.getElementById("gameBoard");
const ctx = canvas.getContext("2d");     // "ctx" is our pen for drawing on the canvas

const scoreText = document.getElementById("score");
const highScoreText = document.getElementById("highScore");

const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const restartButton = document.getElementById("restartButton");
const playAgainButton = document.getElementById("playAgainButton");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");


// ---------- 3. GAME VARIABLES (these change while playing) ----------
let snake = [];              // list of squares the snake covers. snake[0] is the head.
let apple = { x: 0, y: 0 };  // position of the apple
let direction = { x: 1, y: 0 };      // the direction the snake last moved
let nextDirection = { x: 1, y: 0 };  // the direction the player wants next
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;  // load saved high score
let speed = startSpeed;
let gameLoop = null;         // will hold the timer that moves the snake
let isRunning = false;       // is a game in progress?
let isPaused = false;        // is the game paused?

// Direction names and their x / y movement.
// x: -1 = left, 1 = right.   y: -1 = up, 1 = down.
const directions = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y: 1 },
  left:  { x: -1, y: 0 },
  right: { x: 1,  y: 0 }
};


// ---------- 4. SETTING UP A NEW GAME ----------

// Puts everything back to the starting state
function resetGame() {
  // Snake starts with 3 squares in the middle, facing right
  snake = [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 }
  ];
  direction = directions.right;
  nextDirection = directions.right;
  score = 0;
  speed = startSpeed;
  isPaused = false;

  pauseButton.textContent = "Pause";
  updateScoreDisplay();
  hideOverlay();
  placeApple();
  draw();
}

// Puts a new apple on a random square that the snake is NOT covering
function placeApple() {
  // First, make a list of all the empty squares
  const emptySquares = [];
  for (let y = 0; y < tileCount; y++) {
    for (let x = 0; x < tileCount; x++) {
      if (!isSnakeAt(x, y)) {
        emptySquares.push({ x: x, y: y });
      }
    }
  }

  // If there are no empty squares, the snake fills the whole board!
  if (emptySquares.length === 0) {
    return false;
  }

  // Pick one empty square at random
  const randomIndex = Math.floor(Math.random() * emptySquares.length);
  apple = emptySquares[randomIndex];
  return true;
}

// Returns true if any part of the snake is on square (x, y)
function isSnakeAt(x, y) {
  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === x && snake[i].y === y) {
      return true;
    }
  }
  return false;
}


// ---------- 5. THE GAME LOOP ----------

// Starts (or restarts) the timer that calls update() again and again.
// We call this again whenever the speed changes.
function startLoop() {
  clearInterval(gameLoop);               // stop any old timer first
  gameLoop = setInterval(update, speed); // run update() every "speed" milliseconds
}

// This runs once for every move of the snake
function update() {
  // 1. Use the direction the player chose
  direction = nextDirection;

  // 2. Work out where the head will be after moving one square
  const newHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // 3. Check for game over (hit a wall or hit itself)
  if (hitWall(newHead) || isSnakeAt(newHead.x, newHead.y)) {
    endGame();
    return;
  }

  // 4. Move: add the new head at the front of the snake
  snake.unshift(newHead);

  // 5. Did the snake eat the apple?
  if (newHead.x === apple.x && newHead.y === apple.y) {
    // Yes! Add points. We do NOT remove the tail, so the snake grows by one.
    score += pointsPerApple;
    updateScoreDisplay();

    // Make the game a little faster (but not faster than the limit)
    speed = Math.max(fastestSpeed, speed - speedStep);

    // Put a new apple on the board
    const foundSpot = placeApple();
    if (!foundSpot) {
      draw();
      endGame();   // the board is completely full, so the game ends
      return;
    }

    startLoop();   // restart the timer using the new faster speed
  } else {
    // No apple eaten: remove the tail so the snake stays the same length
    snake.pop();
  }

  // 6. Draw everything in its new position
  draw();
}

// Returns true if the given square is outside the board
function hitWall(square) {
  return (
    square.x < 0 ||
    square.x >= tileCount ||
    square.y < 0 ||
    square.y >= tileCount
  );
}


// ---------- 6. DRAWING ----------

// Draws everything: board, apple, then snake
function draw() {
  drawBoard();
  drawApple();
  drawSnake();
}

// Draws the green and white chessboard squares
function drawBoard() {
  for (let row = 0; row < tileCount; row++) {
    for (let col = 0; col < tileCount; col++) {
      // Alternate the color: if row + col is even use green, otherwise white
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = greenSquareColor;
      } else {
        ctx.fillStyle = whiteSquareColor;
      }
      ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
    }
  }
}

// Draws the red apple as a circle with a small stem
function drawApple() {
  const centerX = apple.x * tileSize + tileSize / 2;
  const centerY = apple.y * tileSize + tileSize / 2;

  ctx.fillStyle = appleColor;
  ctx.beginPath();
  ctx.arc(centerX, centerY, tileSize / 2 - 2, 0, Math.PI * 2);
  ctx.fill();

  // Little brown stem on top
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(centerX - 1, apple.y * tileSize + 1, 2, 4);
}

// Draws every square of the snake
function drawSnake() {
  for (let i = 0; i < snake.length; i++) {
    // The head (first square) is a darker green than the body
    if (i === 0) {
      ctx.fillStyle = snakeHeadColor;
    } else {
      ctx.fillStyle = snakeBodyColor;
    }

    // The "+ 1" and "- 2" leave a thin gap so you can see each square
    ctx.fillRect(
      snake[i].x * tileSize + 1,
      snake[i].y * tileSize + 1,
      tileSize - 2,
      tileSize - 2
    );
  }

  // Draw two small white eyes on the head
  const head = snake[0];
  ctx.fillStyle = "white";
  ctx.fillRect(head.x * tileSize + 4,  head.y * tileSize + 5, 4, 4);
  ctx.fillRect(head.x * tileSize + 12, head.y * tileSize + 5, 4, 4);
}


// ---------- 7. SCORE ----------

// Shows the current score and high score on the page
function updateScoreDisplay() {
  scoreText.textContent = score;
  highScoreText.textContent = highScore;
}


// ---------- 8. START / PAUSE / RESTART / GAME OVER ----------

function startGame() {
  if (isRunning) {
    return;          // a game is already running, so do nothing
  }
  resetGame();
  isRunning = true;
  startLoop();
}

function pauseGame() {
  if (!isRunning) {
    return;          // nothing to pause
  }

  if (isPaused) {
    // Resume the game
    isPaused = false;
    pauseButton.textContent = "Pause";
    hideOverlay();
    startLoop();
  } else {
    // Pause the game
    isPaused = true;
    pauseButton.textContent = "Resume";
    clearInterval(gameLoop);   // stop the snake from moving
    showOverlay("Paused", "Press Space to resume", false);
  }
}

function restartGame() {
  clearInterval(gameLoop);
  resetGame();
  isRunning = true;
  startLoop();
}

function endGame() {
  clearInterval(gameLoop);
  isRunning = false;
  isPaused = false;
  pauseButton.textContent = "Pause";

  // Save a new high score
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
  }
  updateScoreDisplay();

  // Show the Game Over screen with the final score
  showOverlay("Game Over", "Final Score: " + score, true);
}


// ---------- 9. OVERLAY MESSAGE ----------

// Shows the message on top of the board.
// showButton decides if the "Play Again" button is visible.
function showOverlay(title, text, showButton) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  if (showButton) {
    playAgainButton.classList.remove("hidden");
  } else {
    playAgainButton.classList.add("hidden");
  }
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}


// ---------- 10. CONTROLS ----------

// Changes the snake's direction (used by both the keyboard and touch buttons)
function changeDirection(directionName) {
  // Ignore input if the game is not running or is paused
  if (!isRunning || isPaused) {
    return;
  }

  const newDirection = directions[directionName];

  // Don't allow the snake to reverse straight into itself.
  // Going left while moving right would add up to 0, so we block that.
  if (newDirection.x + direction.x === 0 && newDirection.y + direction.y === 0) {
    return;
  }

  nextDirection = newDirection;
}

// Keyboard controls
document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowUp") {
    event.preventDefault();     // stops the page from scrolling
    changeDirection("up");
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    changeDirection("down");
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    changeDirection("left");
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    changeDirection("right");
  } else if (event.code === "Space") {
    event.preventDefault();
    pauseGame();
  }
});

// Buttons. The "blur()" line removes focus from the button so that
// pressing Spacebar later doesn't "click" it again by accident.
startButton.addEventListener("click", function () {
  startGame();
  startButton.blur();
});

pauseButton.addEventListener("click", function () {
  pauseGame();
  pauseButton.blur();
});

restartButton.addEventListener("click", function () {
  restartGame();
  restartButton.blur();
});

playAgainButton.addEventListener("click", function () {
  restartGame();
  playAgainButton.blur();
});

// Touch buttons: each button has a data-direction attribute in the HTML
const touchButtons = document.querySelectorAll(".touch-controls button");
for (let i = 0; i < touchButtons.length; i++) {
  touchButtons[i].addEventListener("click", function () {
    changeDirection(touchButtons[i].dataset.direction);
  });
}


// ---------- 11. WHEN THE PAGE FIRST LOADS ----------
updateScoreDisplay();   // show the saved high score
resetGame();            // draw the starting board and snake
showOverlay("Ready?", "Press Start Game to begin", false);