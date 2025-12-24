


const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highEl = document.getElementById('high');
const timeEl = document.getElementById('time');

const startBtn = document.getElementById('start');
const pauseBtn = document.getElementById('pause');
const resetBtn = document.getElementById('reset');

const difficultySel = document.getElementById('difficulty');
const gridSel = document.getElementById('grid');
const wallsChk = document.getElementById('walls');
const obstaclesChk = document.getElementById('obstacles');

let grid = 25;
let size = canvas.width / grid;
let snake, food, obstacles;
let dir, nextDir;
let score = 0;
let high = +localStorage.getItem('snakeHigh') || 0;
let interval = null;
let paused = true;
let time = 0;
let timerInterval = null;

highEl.textContent = high;

function resetGame() {
  grid = +gridSel.value;
  size = canvas.width / grid;
  snake = [{ x: 5, y: 5 }];
  dir = nextDir = { x: 1, y: 0 };
  score = 0;
  time = 0;
  obstacles = [];
  scoreEl.textContent = score;
  timeEl.textContent = '00:00';
  if (obstaclesChk.checked) spawnObstacles();
  spawnFood();
  stop();
  draw();
}

function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * grid),
      y: Math.floor(Math.random() * grid)
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function spawnObstacles() {
  obstacles = [];
  for (let i = 0; i < grid / 2; i++) {
    obstacles.push({
      x: Math.floor(Math.random() * grid),
      y: Math.floor(Math.random() * grid)
    });
  }
}

function start() {
  if (interval) return;
  paused = false;
  interval = setInterval(tick, +difficultySel.value);
  timerInterval = setInterval(() => {
    time++;
    const m = String(Math.floor(time / 60)).padStart(2, '0');
    const s = String(time % 60).padStart(2, '0');
    timeEl.textContent = `${m}:${s}`;
  }, 1000);
}

function stop() {
  clearInterval(interval);
  clearInterval(timerInterval);
  interval = timerInterval = null;
  paused = true;
}

function gameOver() {
  stop();
  if (score > high) {
    high = score;
    localStorage.setItem('snakeHigh', high);
    highEl.textContent = high;
  }
  alert(`Game Over\nScore: ${score}`);
}

function tick() {
  if (paused) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (wallsChk.checked) {
    if (head.x < 0 || head.y < 0 || head.x >= grid || head.y >= grid) return gameOver();
  } else {
    head.x = (head.x + grid) % grid;
    head.y = (head.y + grid) % grid;
  }

  if (snake.some(s => s.x === head.x && s.y === head.y)) return gameOver();
  if (obstacles.some(o => o.x === head.x && o.y === head.y)) return gameOver();

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#14183a';
  for (let i = 0; i <= grid; i++) {
    ctx.beginPath(); ctx.moveTo(i * size, 0); ctx.lineTo(i * size, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(canvas.width, i * size); ctx.stroke();
  }

  ctx.fillStyle = '#f87171';
  ctx.fillRect(food.x * size, food.y * size, size, size);

  ctx.fillStyle = '#6366f1';
  obstacles.forEach(o => ctx.fillRect(o.x * size, o.y * size, size, size));

  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? '#5eead4' : '#34d399';
    ctx.fillRect(s.x * size, s.y * size, size, size);
  });
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ((k === 'arrowup' || k === 'w') && dir.y !== 1) nextDir = { x: 0, y: -1 };
  if ((k === 'arrowdown' || k === 's') && dir.y !== -1) nextDir = { x: 0, y: 1 };
  if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) nextDir = { x: -1, y: 0 };
  if ((k === 'arrowright' || k === 'd') && dir.x !== -1) nextDir = { x: 1, y: 0 };
  if (k === ' ') paused = !paused;
});

startBtn.onclick = start;
pauseBtn.onclick = () => paused = true;
resetBtn.onclick = resetGame;

resetGame();