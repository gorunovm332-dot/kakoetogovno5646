const socket = io();

let mySymbol = null;
let isMyTurn = false;
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const messageEl = document.getElementById('message');

let boardState = Array(9).fill(null);

// Создаём 9 ячеек
for (let i = 0; i < 9; i++) {
  const cell = document.createElement('div');
  cell.classList.add('cell');
  cell.dataset.index = i;
  cell.addEventListener('click', () => {
    if (isMyTurn && boardState[i] === null) {
      socket.emit('makeMove', i);
    }
  });
  boardEl.appendChild(cell);
}

// Обработка событий от сервера
socket.on('assignSymbol', (symbol) => {
  mySymbol = symbol;
  messageEl.textContent = `Ты играешь за ${symbol}`;
});

socket.on('updateBoard', (newBoard) => {
  boardState = newBoard;
  const cells = document.querySelectorAll('.cell');
  cells.forEach((cell, i) => {
    cell.textContent = boardState[i] || '';
    cell.classList.remove('x', 'o');
    if (boardState[i]) cell.classList.add(boardState[i].toLowerCase());
  });
});

socket.on('currentPlayer', (player) => {
  isMyTurn = (player === mySymbol);
  statusEl.textContent = isMyTurn ? '🎮 ТВОЙ ХОД!' : `Ожидаем ход ${player}`;
});

socket.on('gameOver', (data) => {
  if (data.winner === 'draw') {
    statusEl.textContent = '🤝 НИЧЬЯ!';
  } else {
    statusEl.textContent = data.winner === mySymbol ? '🎉 ТЫ ПОБЕДИЛ!' : `😢 Победил ${data.winner}`;
  }
});

socket.on('gameStart', () => {
  statusEl.textContent = 'Игра началась!';
});

socket.on('playerLeft', () => {
  statusEl.textContent = 'Игрок вышел. Обнови страницы для новой игры.';
});

socket.on('roomFull', () => {
  statusEl.textContent = 'Комната заполнена. Перезапусти сервер или попробуй позже.';
});