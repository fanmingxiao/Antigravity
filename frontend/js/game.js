/**
 * 贪吃蛇游戏核心逻辑
 */

// 游戏配置
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREASE = 5;
const MIN_SPEED = 50;

// 游戏状态
let canvas, ctx;
let snake = [];
let food = null;
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let highScore = 0;
let level = 1;
let gameLoop = null;
let isPlaying = false;
let speed = INITIAL_SPEED;

// 颜色配置
const COLORS = {
    background: '#0a0a15',
    grid: 'rgba(255, 255, 255, 0.03)',
    snakeHead: '#00d4aa',
    snakeBody: '#00a080',
    snakeTail: '#7c3aed',  // 渐变结束色
    snakeGlow: 'rgba(0, 212, 170, 0.5)',
    food: '#f59e0b',
    foodGlow: 'rgba(245, 158, 11, 0.5)'
};

/**
 * 初始化游戏
 */
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    // 设置canvas尺寸
    canvas.width = GRID_SIZE * CELL_SIZE;
    canvas.height = GRID_SIZE * CELL_SIZE;

    // 绑定键盘事件
    document.addEventListener('keydown', handleKeyDown);

    // 显示开始界面
    showOverlay('准备开始', '按 空格键 或点击开始');

    // 加载排行榜
    loadLeaderboard();

    // 初始绘制
    drawGame();
}

/**
 * 开始游戏
 */
function startGame() {
    if (isPlaying) return;

    // 重置游戏状态
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    level = 1;
    speed = INITIAL_SPEED;

    // 生成食物
    spawnFood();

    // 更新UI
    updateScoreDisplay();
    hideOverlay();

    // 开始游戏循环
    isPlaying = true;
    gameLoop = setInterval(gameStep, speed);
}

/**
 * 游戏主循环
 */
function gameStep() {
    direction = nextDirection;

    // 计算新头部位置
    const head = { ...snake[0] };
    switch (direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }

    // 检查碰撞
    if (checkCollision(head)) {
        gameOver();
        return;
    }

    // 移动蛇
    snake.unshift(head);

    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        eatFood();
    } else {
        snake.pop();
    }

    // 绘制
    drawGame();
}

/**
 * 检查碰撞
 */
function checkCollision(head) {
    // 墙壁碰撞
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return true;
    }
    // 自身碰撞
    return snake.some(segment => segment.x === head.x && segment.y === head.y);
}

/**
 * 吃到食物
 */
function eatFood() {
    score += 10 * level;

    // 升级检测
    if (score >= level * 100) {
        level++;
        speed = Math.max(MIN_SPEED, speed - SPEED_INCREASE);
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, speed);
    }

    updateScoreDisplay();
    spawnFood();
}

/**
 * 生成食物
 */
function spawnFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    food = newFood;
}

/**
 * 游戏结束
 */
function gameOver() {
    isPlaying = false;
    clearInterval(gameLoop);

    // 触发震动效果
    shakeScreen();

    // 更新最高分
    if (score > highScore) {
        highScore = score;
        document.getElementById('highScore').textContent = highScore;
    }

    // 保存分数（如果已登录）
    saveGameScore(score);

    // 延迟显示游戏结束弹窗
    setTimeout(showGameOverModal, 500);
}

/**
 * 屏幕震动效果
 */
function shakeScreen() {
    const container = document.querySelector('.game-canvas-container');
    container.classList.add('shake');
    setTimeout(() => container.classList.remove('shake'), 500);
}

/**
 * 绘制游戏
 */
function drawGame() {
    // 清空画布
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }

    // 绘制食物
    if (food) {
        ctx.shadowColor = COLORS.foodGlow;
        ctx.shadowBlur = 15;
        ctx.fillStyle = COLORS.food;
        ctx.beginPath();
        ctx.arc(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            CELL_SIZE / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // 绘制蛇（渐变色）
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        const progress = snake.length > 1 ? index / (snake.length - 1) : 0;

        // 从头部颜色渐变到尾部颜色
        const color = isHead ? COLORS.snakeHead : interpolateColor(
            COLORS.snakeBody,
            COLORS.snakeTail,
            progress
        );

        ctx.shadowColor = COLORS.snakeGlow;
        ctx.shadowBlur = isHead ? 20 : Math.max(5, 10 - progress * 5);
        ctx.fillStyle = color;

        const padding = 2;
        const radius = 4;
        const x = segment.x * CELL_SIZE + padding;
        const y = segment.y * CELL_SIZE + padding;
        const size = CELL_SIZE - padding * 2;

        ctx.beginPath();
        ctx.roundRect(x, y, size, size, radius);
        ctx.fill();
    });

    ctx.shadowBlur = 0;
}

/**
 * 颜色插值函数
 */
function interpolateColor(color1, color2, factor) {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    const r = Math.round(c1.r + (c2.r - c1.r) * factor);
    const g = Math.round(c1.g + (c2.g - c1.g) * factor);
    const b = Math.round(c1.b + (c2.b - c1.b) * factor);
    return `rgb(${r}, ${g}, ${b})`;
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

/**
 * 键盘控制
 */
function handleKeyDown(e) {
    const keyMap = {
        'ArrowUp': 'up', 'KeyW': 'up',
        'ArrowDown': 'down', 'KeyS': 'down',
        'ArrowLeft': 'left', 'KeyA': 'left',
        'ArrowRight': 'right', 'KeyD': 'right'
    };

    if (e.code === 'Space') {
        e.preventDefault();
        if (!isPlaying) startGame();
        return;
    }

    const newDir = keyMap[e.code];
    if (newDir) {
        e.preventDefault();
        changeDirection(newDir);
    }
}

/**
 * 改变方向
 */
function changeDirection(newDir) {
    const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (opposites[newDir] !== direction) {
        nextDirection = newDir;
    }
}

/**
 * 更新分数显示
 */
function updateScoreDisplay() {
    document.getElementById('currentScore').textContent = score;
    document.getElementById('gameLevel').textContent = level;
}

/**
 * 更新最高分
 */
function updateHighScore(newHighScore) {
    highScore = newHighScore;
    document.getElementById('highScore').textContent = highScore;
}

/**
 * 显示/隐藏覆盖层
 */
function showOverlay(title, message) {
    const overlay = document.getElementById('gameOverlay');
    document.getElementById('overlayTitle').textContent = title;
    document.getElementById('overlayMessage').textContent = message;
    overlay.classList.remove('hidden');
}

function hideOverlay() {
    document.getElementById('gameOverlay').classList.add('hidden');
}

/**
 * 游戏结束弹窗
 */
function showGameOverModal() {
    const modal = document.getElementById('gameOverModal');
    document.getElementById('finalScore').textContent = score;

    let message = '';
    if (score >= highScore && score > 0) message = '🎉 新纪录！';
    else if (score >= 100) message = '👍 表现不错！';
    else message = '💪 继续加油！';

    if (!isGuestUser()) {
        message += ' 分数已保存';
    } else {
        message += ' 登录后可保存分数';
    }

    document.getElementById('gameOverMessage').textContent = message;
    modal.classList.remove('hidden');
}

function hideGameOverModal() {
    document.getElementById('gameOverModal').classList.add('hidden');
}

function restartGame() {
    hideGameOverModal();
    startGame();
}

function resetGame() {
    isPlaying = false;
    if (gameLoop) clearInterval(gameLoop);
    score = 0;
    level = 1;
    updateScoreDisplay();
    showOverlay('准备开始', '按 空格键 或点击开始');
}

/**
 * 加载排行榜
 */
async function loadLeaderboard() {
    const list = document.getElementById('leaderboardList');

    try {
        const result = await apiGetLeaderboard(10);
        if (result.success && result.leaderboard.length > 0) {
            list.innerHTML = result.leaderboard.map((item, index) => {
                const rankClass = index < 3 ? `top-${index + 1}` : '';
                const rankIcon = ['🥇', '🥈', '🥉'][index] || `${index + 1}`;
                return `
                    <div class="leaderboard-item ${rankClass}">
                        <span class="rank rank-${index + 1}">${rankIcon}</span>
                        <span class="player-name">${item.username}</span>
                        <span class="player-score">${item.score}</span>
                    </div>
                `;
            }).join('');
        } else {
            list.innerHTML = '<div class="empty-message">暂无记录</div>';
        }
    } catch (error) {
        list.innerHTML = '<div class="empty-message">暂无记录</div>';
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initGame);
