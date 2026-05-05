const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const settingsPanel = document.getElementById('settings');

const appleCountEl = document.getElementById('appleCount');
const mapSizeEl = document.getElementById('mapSize');
const speedEl = document.getElementById('speed');

let gridSize = 20;
let tileCount = 20;

let snake, foods, velocity, nextVelocity, score, highScore, gameLoop, isRunning, gameSpeed, appleNum;

highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
highScoreEl.textContent = highScore;

function init() {
  tileCount = parseInt(mapSizeEl.value);
  gameSpeed = parseInt(speedEl.value);
  appleNum = parseInt(appleCountEl.value);

  canvas.width = gridSize * tileCount;
  canvas.height = gridSize * tileCount;

  snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];
  velocity = { x: 0, y: 0 };
  nextVelocity = null;
  score = 0;
  scoreEl.textContent = score;
  foods = [];
  for (let i = 0; i < appleNum; i++) {
    placeFood();
  }
  draw();
}

function placeFood() {
  let newFood;
  let attempts = 0;
  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
    attempts++;
  } while (
    (snake.some(s => s.x === newFood.x && s.y === newFood.y) ||
     foods.some(f => f.x === newFood.x && f.y === newFood.y)) &&
    attempts < 500
  );
  foods.push(newFood);
}

function update() {
  if (nextVelocity) {
    velocity = nextVelocity;
    nextVelocity = null;
  }

  const head = { x: snake[0].x + velocity.x, y: snake[0].y + velocity.y };

  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    gameOver();
    return;
  }

  for (const segment of snake) {
    if (head.x === segment.x && head.y === segment.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  let ate = false;
  for (let i = 0; i < foods.length; i++) {
    if (head.x === foods[i].x && head.y === foods[i].y) {
      foods.splice(i, 1);
      score++;
      scoreEl.textContent = score;
      placeFood();
      ate = true;
      break;
    }
  }

  if (!ate) {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = '#2e4a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#355735';
  for (let x = 0; x < tileCount; x++) {
    for (let y = 0; y < tileCount; y++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
      }
    }
  }

  foods.forEach(f => {
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(f.x * gridSize + 2, f.y * gridSize + 2, gridSize - 4, gridSize - 4);
  });

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#66bb6a' : '#4caf50';
    ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
  });

  if (velocity.x === 0 && velocity.y === 0) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText('Press Start or an Arrow Key', canvas.width / 2, canvas.height / 2);
  }
}

function gameOver() {
  clearInterval(gameLoop);
  isRunning = false;

  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('snakeHighScore', highScore);
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ff5252';
  ctx.font = 'bold 28px Segoe UI';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 10);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Segoe UI';
  ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
  startBtn.textContent = 'Restart';
  settingsPanel.style.display = 'flex';
}

function startGame() {
  if (isRunning) return;
  init();
  isRunning = true;
  velocity = { x: 1, y: 0 };
  nextVelocity = null;
  startBtn.textContent = 'Playing...';
  settingsPanel.style.display = 'none';
  gameLoop = setInterval(update, gameSpeed);
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const current = nextVelocity || velocity;

  if ((key === 'arrowup' || key === 'w') && current.y !== 1) {
    e.preventDefault();
    if (!isRunning) { if (velocity.x === 0 && velocity.y === 0) startGame(); }
    nextVelocity = { x: 0, y: -1 };
  } else if ((key === 'arrowdown' || key === 's') && current.y !== -1) {
    e.preventDefault();
    if (!isRunning) { if (velocity.x === 0 && velocity.y === 0) startGame(); }
    nextVelocity = { x: 0, y: 1 };
  } else if ((key === 'arrowleft' || key === 'a') && current.x !== 1) {
    e.preventDefault();
    if (!isRunning) { if (velocity.x === 0 && velocity.y === 0) startGame(); }
    nextVelocity = { x: -1, y: 0 };
  } else if ((key === 'arrowright' || key === 'd') && current.x !== -1) {
    e.preventDefault();
    if (!isRunning) { if (velocity.x === 0 && velocity.y === 0) startGame(); }
    nextVelocity = { x: 1, y: 0 };
  }
});

startBtn.addEventListener('click', startGame);

init();
