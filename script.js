const board = document.querySelector('.board');
const blockHeight = 50;
const blockWidth = 50;
const modal = document.querySelector('.modal');
const startModal = document.querySelector('.start-game');
const restartModal = document.querySelector('.restart-game');
const startBtn = document.querySelector('.start-btn');
const restartBtn = document.querySelector('.restart-btn');

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

let highScore = Number(localStorage.getItem('highScore')) || 0;
let score = 0;
let time = '00:00';

highScoreElement.innerText = highScore;
scoreElement.innerText = score;
timeElement.innerText = time;

let cols = Math.floor(board.clientWidth / blockWidth);
let rows = Math.floor(board.clientHeight / blockHeight);

board.style.width = `${cols * blockWidth}px`;
board.style.height = `${rows * blockHeight}px`;

const blocks = {};
let intervalId = null;
let timeIntervalId = null;
let snake = [{ row: 0, col: 0 }];
let direction = 'right';
let food = {
  row: Math.floor(Math.random() * rows),
  col: Math.floor(Math.random() * cols)
};

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement('div');
    block.classList.add('block');
    block.style.gridRowStart = row + 1;
    block.style.gridColumnStart = col + 1;
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

if (blocks['0-0']) {
  blocks['0-0'].classList.add('fill');
}

if (blocks[`${food.row}-${food.col}`]) {
  blocks[`${food.row}-${food.col}`].classList.add('food');
}

function timerTick() {
  let [min, sec] = time.split(':').map(Number);
  if (sec === 59) {
    min++;
    sec = 0;
  } else {
    sec++;
  }
  time = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  timeElement.innerText = time;
}

function render() {
  let head = { ...snake[0] };

  if (direction === 'right') head.col++;
  else if (direction === 'left') head.col--;
  else if (direction === 'up') head.row--;
  else if (direction === 'down') head.row++;

  if (
    head.row < 0 ||
    head.row >= rows ||
    head.col < 0 ||
    head.col >= cols ||
    snake.some(segment => segment.row === head.row && segment.col === head.col)
  ) {
    clearInterval(intervalId);
    clearInterval(timeIntervalId);
    modal.style.display = 'flex';
    startModal.style.display = 'none';
    restartModal.style.display = 'flex';
    return;
  }

  snake.unshift(head);

  if (head.row === food.row && head.col === food.col) {
    const foodBlock = blocks[`${food.row}-${food.col}`];
    if (foodBlock) {
      foodBlock.classList.remove('food');
    }

    playEatSound();

    score += 10;
    scoreElement.innerText = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem('highScore', String(highScore));
      highScoreElement.innerText = highScore;
    }

    let newFood;
    do {
      newFood = {
        row: Math.floor(Math.random() * rows),
        col: Math.floor(Math.random() * cols)
      };
    } while (snake.some(segment => segment.row === newFood.row && segment.col === newFood.col));

    food = newFood;

    const newFoodBlock = blocks[`${food.row}-${food.col}`];
    if (newFoodBlock) {
      newFoodBlock.classList.add('food');
    }
  } else {
    const tail = snake.pop();
    const tailBlock = blocks[`${tail.row}-${tail.col}`];
    if (tailBlock) {
      tailBlock.classList.remove('fill');
    }
  }

  const headBlock = blocks[`${head.row}-${head.col}`];
  if (headBlock) {
    headBlock.classList.add('fill');
  }
}

function startGame() {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);

  time = '00:00';
  timeElement.innerText = time;

  intervalId = setInterval(render, 300);
  timeIntervalId = setInterval(timerTick, 1000);
}

startBtn.addEventListener('click', () => {
  modal.style.display = 'none';
  startModal.style.display = 'none';
  restartModal.style.display = 'none';
  startGame();
});

restartBtn.addEventListener('click', restartGame);

function restartGame() {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);

  const oldFoodBlock = blocks[`${food.row}-${food.col}`];
  if (oldFoodBlock) {
    oldFoodBlock.classList.remove('food');
  }

  snake.forEach(segment => {
    const segBlock = blocks[`${segment.row}-${segment.col}`];
    if (segBlock) {
      segBlock.classList.remove('fill');
    }
  });

  snake = [{ row: 0, col: 0 }];
  direction = 'right';

  if (blocks['0-0']) {
    blocks['0-0'].classList.add('fill');
  }

  food = {
    row: Math.floor(Math.random() * rows),
    col: Math.floor(Math.random() * cols)
  };
  const foodBlock = blocks[`${food.row}-${food.col}`];
  if (foodBlock) {
    foodBlock.classList.add('food');
  }

  score = 0;
  scoreElement.innerText = score;

  time = '00:00';
  timeElement.innerText = time;

  highScoreElement.innerText = highScore;

  modal.style.display = 'none';
  startModal.style.display = 'none';
  restartModal.style.display = 'none';

  startGame();
}

function changeDirection(newDir) {
  if (newDir === 'right' && direction !== 'left') direction = 'right';
  else if (newDir === 'left' && direction !== 'right') direction = 'left';
  else if (newDir === 'up' && direction !== 'down') direction = 'up';
  else if (newDir === 'down' && direction !== 'up') direction = 'down';
}

addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') changeDirection('right');
  else if (e.key === 'ArrowLeft') changeDirection('left');
  else if (e.key === 'ArrowUp') changeDirection('up');
  else if (e.key === 'ArrowDown') changeDirection('down');
});

const controlButtons = document.querySelectorAll('.ctrl-btn');
controlButtons.forEach(btn => {
  const dir = btn.dataset.dir;
  btn.addEventListener('click', () => changeDirection(dir));
  btn.addEventListener('touchstart', e => {
    e.preventDefault();
    changeDirection(dir);
  });
});

let isMuted = true;
const muteBtn = document.getElementById('mute-btn');
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playEatSound() {
  if (isMuted) return;

  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);

  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.1);
}

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  muteBtn.innerText = isMuted ? '🔇' : '🔊';
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
});
