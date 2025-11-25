const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const scoreForm = document.getElementById('scoreForm');
const highScoresElement = document.getElementById('highScores');

const gridSize = 20;
const tileSize = canvas.width / gridSize;
let snake = [{ x: 10, y: 10 }];
let apple = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let lives = 3;
let gameOver = true;
let gameInterval;

function drawSnake() {
    ctx.fillStyle = 'green';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * tileSize, segment.y * tileSize, tileSize, tileSize);
    });
}

function drawApple() {
    ctx.fillStyle = 'red';
    ctx.fillRect(apple.x * tileSize, apple.y * tileSize, tileSize, tileSize);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Colisión con paredes o consigo mismo
    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize || checkCollision(head)) {
        loseLife();
        return;
    }

    snake.unshift(head);

    if (head.x === apple.x && head.y === apple.y) {
        score++;
        scoreElement.textContent = score;
        placeApple();
    } else {
        snake.pop();
    }
}

function checkCollision(head) {
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

function placeApple() {
    apple.x = Math.floor(Math.random() * gridSize);
    apple.y = Math.floor(Math.random() * gridSize);
    // Asegurarse de que la manzana no aparezca en el cuerpo de la serpiente
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === apple.x && snake[i].y === apple.y) {
            placeApple();
            return;
        }
    }
}

function loseLife() {
    lives--;
    livesElement.textContent = lives;
    if (lives === 0) {
        endGame();
    } else {
        // Regenerar la serpiente en el centro con tamaño inicial
        snake = [{ x: 10, y: 10 }];
        dx = 0;
        dy = 0;
        placeApple();
    }
}

function endGame() {
    clearInterval(gameInterval);
    gameOver = true;
    gameOverScreen.style.display = 'block';
    finalScoreElement.textContent = score;
    startButton.style.display = 'none';
}

function startGame() {
    gameOver = false;
    score = 0;
    lives = 3;
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameOverScreen.style.display = 'none';
    startButton.style.display = 'none';
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    placeApple();
    gameInterval = setInterval(updateGame, 100); // Velocidad del juego (milisegundos)
}

function updateGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawApple();
    moveSnake();
    drawSnake();
}

document.addEventListener('keydown', changeDirection);

function changeDirection(event) {
    if (gameOver) return;
    const keyPressed = event.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === 37 && !goingRight) { dx = -1; dy = 0; } // Izquierda
    if (keyPressed === 38 && !goingDown) { dx = 0; dy = -1; } // Arriba
    if (keyPressed === 39 && !goingLeft) { dx = 1; dy = 0; } // Derecha
    if (keyPressed === 40 && !goingUp) { dx = 0; dy = 1; } // Abajo
}

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

scoreForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const playerName = document.getElementById('playerName').value;
    const playerNumber = document.getElementById('playerNumber').value;
    saveScore(playerName, playerNumber, score);
});

function saveScore(name, number, scoreValue) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('number', number);
    formData.append('score', scoreValue);

    fetch('save_score.php', {
        method: 'POST',
        body: formData
    }).then(response => response.text())
      .then(data => {
          alert(data);
          scoreForm.reset();
          loadScores();
      }).catch(error => console.error('Error al guardar puntaje:', error));
}

function loadScores() {
    fetch('load_scores.php')
        .then(response => response.json())
        .then(scores => {
            highScoresElement.innerHTML = '';
            scores.forEach(scoreEntry => {
                const li = document.createElement('li');
                li.textContent = `${scoreEntry.name} (${scoreEntry.number}): ${scoreEntry.score}`;
                highScoresElement.appendChild(li);
            });
        }).catch(error => console.error('Error al cargar puntajes:', error));
}

// Cargar puntajes al cargar la página
loadScores();
