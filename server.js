const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let board = Array(9).fill(null);
let currentPlayer = 'X';
let players = {}; // id: symbol

function checkWin(b, player) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return wins.some(combo => combo.every(i => b[i] === player));
}

function resetGame() {
  board = Array(9).fill(null);
  currentPlayer = 'X';
  players = {}; // очищаем, чтобы новая игра начиналась заново
  io.emit('updateBoard', board);
  io.emit('currentPlayer', currentPlayer);
}

io.on('connection', (socket) => {
  console.log('Игрок подключился:', socket.id);

  if (Object.keys(players).length >= 2) {
    socket.emit('roomFull');
    socket.disconnect();
    return;
  }

  const symbol = Object.keys(players).length === 0 ? 'X' : 'O';
  players[socket.id] = symbol;

  socket.emit('assignSymbol', symbol);
  socket.emit('updateBoard', board);
  socket.emit('currentPlayer', currentPlayer);

  if (Object.keys(players).length === 2) {
    io.emit('gameStart');
  }

  socket.on('makeMove', (index) => {
    if (board[index] === null && currentPlayer === players[socket.id]) {
      board[index] = currentPlayer;
      io.emit('updateBoard', board);

      if (checkWin(board, currentPlayer)) {
        io.emit('gameOver', { winner: currentPlayer });
        resetGame();
        return;
      }

      if (board.every(cell => cell !== null)) {
        io.emit('gameOver', { winner: 'draw' });
        resetGame();
        return;
      }

      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      io.emit('currentPlayer', currentPlayer);
    }
  });

  socket.on('disconnect', () => {
    console.log('Игрок отключился:', socket.id);
    delete players[socket.id];

    if (Object.keys(players).length < 2) {
      io.emit('playerLeft');
      resetGame();
    }
  });
});

server.listen(3000, () => {
  console.log('Сервер запущен: http://localhost:3000');
});