"use strict";
class Ball {
    constructor(x, y, radius) {
        this.position = { x, y };
        this.velocity = { x: 0, y: 0 };
        this.radius = radius;
    }
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.closePath();
    }
    update() {
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
    }
}
class Paddle {
    constructor(x, y, width, height) {
        this.position = { x, y };
        this.size = { width, height };
        this.speed = 7;
    }
    draw(ctx) {
        ctx.fillStyle = '#0095DD';
        ctx.fillRect(this.position.x, this.position.y, this.size.width, this.size.height);
    }
    moveTo(x, canvasWidth) {
        this.position.x = Math.max(0, Math.min(x - this.size.width / 2, canvasWidth - this.size.width));
    }
}
class Brick {
    constructor(x, y, width, height, color) {
        this.position = { x, y };
        this.size = { width, height };
        this.isDestroyed = false;
        this.color = color;
    }
    draw(ctx) {
        if (!this.isDestroyed) {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.position.x, this.position.y, this.size.width, this.size.height);
            ctx.strokeStyle = '#fff';
            ctx.strokeRect(this.position.x, this.position.y, this.size.width, this.size.height);
        }
    }
}
class Game {
    constructor(canvasId) {
        this.bricks = [];
        this.score = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.animationId = null;
        this.INITIAL_LIVES = 5;
        this.lives = this.INITIAL_LIVES;
        this.BRICK_ROWS = 5;
        this.BRICK_COLS = 9;
        this.BRICK_WIDTH = 75;
        this.BRICK_HEIGHT = 20;
        this.BRICK_PADDING = 10;
        this.BRICK_OFFSET_TOP = 30;
        this.BRICK_OFFSET_LEFT = 30;
        this.COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
        this.gameLoop = () => {
            if (!this.isRunning || this.isPaused) {
                return;
            }
            this.update();
            this.draw();
            this.animationId = requestAnimationFrame(this.gameLoop);
        };
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.ball = new Ball(this.canvas.width / 2, this.canvas.height - 30, 10);
        this.paddle = new Paddle((this.canvas.width - 100) / 2, this.canvas.height - 20, 100, 10);
        this.initBricks();
        this.setupEventListeners();
        this.updateUI();
    }
    initBricks() {
        for (let row = 0; row < this.BRICK_ROWS; row++) {
            this.bricks[row] = [];
            for (let col = 0; col < this.BRICK_COLS; col++) {
                const x = col * (this.BRICK_WIDTH + this.BRICK_PADDING) + this.BRICK_OFFSET_LEFT;
                const y = row * (this.BRICK_HEIGHT + this.BRICK_PADDING) + this.BRICK_OFFSET_TOP;
                const color = this.COLORS[row % this.COLORS.length];
                this.bricks[row][col] = new Brick(x, y, this.BRICK_WIDTH, this.BRICK_HEIGHT, color);
            }
        }
    }
    setupEventListeners() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            this.paddle.moveTo(mouseX, this.canvas.width);
        });
        this.canvas.addEventListener('click', () => {
            if (this.isRunning && this.ball.velocity.x === 0 && this.ball.velocity.y === 0) {
                this.launchBall();
            }
        });
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        startBtn?.addEventListener('click', () => this.start());
        pauseBtn?.addEventListener('click', () => this.togglePause());
    }
    launchBall() {
        this.ball.velocity.x = 4 * (Math.random() > 0.5 ? 1 : -1);
        this.ball.velocity.y = -4;
    }
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            this.gameLoop();
        }
        else {
            this.reset();
        }
    }
    togglePause() {
        if (this.isRunning) {
            this.isPaused = !this.isPaused;
            if (!this.isPaused) {
                this.gameLoop();
            }
        }
    }
    reset() {
        this.score = 0;
        this.lives = this.INITIAL_LIVES;
        this.ball = new Ball(this.canvas.width / 2, this.canvas.height - 30, 10);
        this.paddle = new Paddle((this.canvas.width - 100) / 2, this.canvas.height - 20, 100, 10);
        this.bricks = [];
        this.initBricks();
        this.updateUI();
    }
    collisionDetection() {
        for (let row = 0; row < this.BRICK_ROWS; row++) {
            for (let col = 0; col < this.BRICK_COLS; col++) {
                const brick = this.bricks[row][col];
                if (!brick.isDestroyed) {
                    if (this.ball.position.x > brick.position.x &&
                        this.ball.position.x < brick.position.x + brick.size.width &&
                        this.ball.position.y > brick.position.y &&
                        this.ball.position.y < brick.position.y + brick.size.height) {
                        this.ball.velocity.y = -this.ball.velocity.y;
                        brick.isDestroyed = true;
                        this.score += 10;
                        this.updateUI();
                        if (this.checkWin()) {
                            this.win();
                        }
                    }
                }
            }
        }
    }
    checkWin() {
        return this.bricks.every(row => row.every(brick => brick.isDestroyed));
    }
    win() {
        alert('おめでとうございます！全てのブロックを破壊しました！');
        this.isRunning = false;
        this.reset();
    }
    gameOver() {
        alert('ゲームオーバー！');
        this.isRunning = false;
        this.reset();
    }
    updateUI() {
        const scoreElement = document.getElementById('score');
        const livesElement = document.getElementById('lives');
        if (scoreElement)
            scoreElement.textContent = this.score.toString();
        if (livesElement)
            livesElement.textContent = this.lives.toString();
    }
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ball.draw(this.ctx);
        this.paddle.draw(this.ctx);
        for (let row = 0; row < this.BRICK_ROWS; row++) {
            for (let col = 0; col < this.BRICK_COLS; col++) {
                this.bricks[row][col].draw(this.ctx);
            }
        }
    }
    update() {
        this.ball.update();
        if (this.ball.position.x + this.ball.velocity.x > this.canvas.width - this.ball.radius ||
            this.ball.position.x + this.ball.velocity.x < this.ball.radius) {
            this.ball.velocity.x = -this.ball.velocity.x;
        }
        if (this.ball.position.y + this.ball.velocity.y < this.ball.radius) {
            this.ball.velocity.y = -this.ball.velocity.y;
        }
        else if (this.ball.position.y + this.ball.velocity.y > this.canvas.height - this.ball.radius) {
            if (this.ball.position.x > this.paddle.position.x &&
                this.ball.position.x < this.paddle.position.x + this.paddle.size.width) {
                const hitPosition = (this.ball.position.x - this.paddle.position.x) / this.paddle.size.width;
                const angle = (hitPosition - 0.5) * Math.PI * 0.6;
                const speed = Math.sqrt(this.ball.velocity.x ** 2 + this.ball.velocity.y ** 2);
                this.ball.velocity.x = speed * Math.sin(angle);
                this.ball.velocity.y = -speed * Math.cos(angle);
            }
            else {
                this.lives--;
                this.updateUI();
                if (this.lives <= 0) {
                    this.gameOver();
                    return;
                }
                this.ball.position.x = this.canvas.width / 2;
                this.ball.position.y = this.canvas.height - 30;
                this.ball.velocity.x = 0;
                this.ball.velocity.y = 0;
            }
        }
        this.collisionDetection();
    }
}
window.addEventListener('DOMContentLoaded', () => {
    new Game('gameCanvas');
});
