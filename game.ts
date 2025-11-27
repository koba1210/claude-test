interface Position {
    x: number;
    y: number;
}

interface Size {
    width: number;
    height: number;
}

interface Velocity {
    x: number;
    y: number;
}

class Ball {
    position: Position;
    velocity: Velocity;
    radius: number;

    constructor(x: number, y: number, radius: number) {
        this.position = { x, y };
        this.velocity = { x: 0, y: 0 };
        this.radius = radius;
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.closePath();
    }

    update(): void {
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
    }
}

class Paddle {
    position: Position;
    size: Size;
    speed: number;

    constructor(x: number, y: number, width: number, height: number) {
        this.position = { x, y };
        this.size = { width, height };
        this.speed = 7;
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = '#0095DD';
        ctx.fillRect(this.position.x, this.position.y, this.size.width, this.size.height);
    }

    moveTo(x: number, canvasWidth: number): void {
        this.position.x = Math.max(0, Math.min(x - this.size.width / 2, canvasWidth - this.size.width));
    }
}

class Brick {
    position: Position;
    size: Size;
    isDestroyed: boolean;
    color: string;

    constructor(x: number, y: number, width: number, height: number, color: string) {
        this.position = { x, y };
        this.size = { width, height };
        this.isDestroyed = false;
        this.color = color;
    }

    draw(ctx: CanvasRenderingContext2D): void {
        if (!this.isDestroyed) {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.position.x, this.position.y, this.size.width, this.size.height);
            ctx.strokeStyle = '#fff';
            ctx.strokeRect(this.position.x, this.position.y, this.size.width, this.size.height);
        }
    }
}

class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private ball: Ball;
    private paddle: Paddle;
    private bricks: Brick[][] = [];
    private score: number = 0;
    private lives: number = this.INITIAL_LIVES;
    private isRunning: boolean = false;
    private isPaused: boolean = false;
    private animationId: number | null = null;

    private readonly BRICK_ROWS = 5;
    private readonly BRICK_COLS = 9;
    private readonly BRICK_WIDTH = 75;
    private readonly BRICK_HEIGHT = 20;
    private readonly BRICK_PADDING = 10;
    private readonly BRICK_OFFSET_TOP = 30;
    private readonly BRICK_OFFSET_LEFT = 30;

    private readonly INITIAL_LIVES = 5;

    private readonly COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

    constructor(canvasId: string) {
        this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        this.ctx = this.canvas.getContext('2d')!;

        this.ball = new Ball(this.canvas.width / 2, this.canvas.height - 30, 10);
        this.paddle = new Paddle(
            (this.canvas.width - 100) / 2,
            this.canvas.height - 20,
            100,
            10
        );

        this.initBricks();
        this.setupEventListeners();
        this.updateUI();
    }

    private initBricks(): void {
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

    private setupEventListeners(): void {
        this.canvas.addEventListener('mousemove', (e: MouseEvent) => {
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

    private launchBall(): void {
        this.ball.velocity.x = 4 * (Math.random() > 0.5 ? 1 : -1);
        this.ball.velocity.y = -4;
    }

    start(): void {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            this.gameLoop();
        } else {
            this.reset();
        }
    }

    togglePause(): void {
        if (this.isRunning) {
            this.isPaused = !this.isPaused;
            if (!this.isPaused) {
                this.gameLoop();
            }
        }
    }

    private reset(): void {
        this.score = 0;
        this.lives = this.INITIAL_LIVES;
        this.ball = new Ball(this.canvas.width / 2, this.canvas.height - 30, 10);
        this.paddle = new Paddle(
            (this.canvas.width - 100) / 2,
            this.canvas.height - 20,
            100,
            10
        );
        this.bricks = [];
        this.initBricks();
        this.updateUI();
    }

    private collisionDetection(): void {
        for (let row = 0; row < this.BRICK_ROWS; row++) {
            for (let col = 0; col < this.BRICK_COLS; col++) {
                const brick = this.bricks[row][col];
                if (!brick.isDestroyed) {
                    if (
                        this.ball.position.x > brick.position.x &&
                        this.ball.position.x < brick.position.x + brick.size.width &&
                        this.ball.position.y > brick.position.y &&
                        this.ball.position.y < brick.position.y + brick.size.height
                    ) {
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

    private checkWin(): boolean {
        return this.bricks.every(row => row.every(brick => brick.isDestroyed));
    }

    private win(): void {
        alert('おめでとうございます！全てのブロックを破壊しました！');
        this.isRunning = false;
        this.reset();
    }

    private gameOver(): void {
        alert('ゲームオーバー！');
        this.isRunning = false;
        this.reset();
    }

    private updateUI(): void {
        const scoreElement = document.getElementById('score');
        const livesElement = document.getElementById('lives');
        if (scoreElement) scoreElement.textContent = this.score.toString();
        if (livesElement) livesElement.textContent = this.lives.toString();
    }

    private draw(): void {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ball.draw(this.ctx);
        this.paddle.draw(this.ctx);

        for (let row = 0; row < this.BRICK_ROWS; row++) {
            for (let col = 0; col < this.BRICK_COLS; col++) {
                this.bricks[row][col].draw(this.ctx);
            }
        }
    }

    private update(): void {
        this.ball.update();

        if (
            this.ball.position.x + this.ball.velocity.x > this.canvas.width - this.ball.radius ||
            this.ball.position.x + this.ball.velocity.x < this.ball.radius
        ) {
            this.ball.velocity.x = -this.ball.velocity.x;
        }

        if (this.ball.position.y + this.ball.velocity.y < this.ball.radius) {
            this.ball.velocity.y = -this.ball.velocity.y;
        } else if (this.ball.position.y + this.ball.velocity.y > this.canvas.height - this.ball.radius) {
            if (
                this.ball.position.x > this.paddle.position.x &&
                this.ball.position.x < this.paddle.position.x + this.paddle.size.width
            ) {
                const hitPosition = (this.ball.position.x - this.paddle.position.x) / this.paddle.size.width;
                const angle = (hitPosition - 0.5) * Math.PI * 0.6;
                const speed = Math.sqrt(this.ball.velocity.x ** 2 + this.ball.velocity.y ** 2);
                this.ball.velocity.x = speed * Math.sin(angle);
                this.ball.velocity.y = -speed * Math.cos(angle);
            } else {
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

    private gameLoop = (): void => {
        if (!this.isRunning || this.isPaused) {
            return;
        }

        this.update();
        this.draw();

        this.animationId = requestAnimationFrame(this.gameLoop);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game('gameCanvas');
});
