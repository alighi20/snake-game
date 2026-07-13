/**
 * Pro Snake Game Engine
 * Author: Ali Ghi
 * Architecture: Modular OOP with RequestAnimationFrame
 */

// --- کلاس مدیریت سیستم ذرات (انفجارهای نوری) ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 4 + 2;
        // ایجاد سرعت تصادفی در جهات مختلف
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8;
        this.gravity = 0.05; // جاذبه خفیف برای سقوط ذرات
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.015; // سرعت محو شدن تصادفی
        this.color = color;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity; // اعمال جاذبه
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, color, count = 15) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        this.particles = this.particles.filter(p => p.alpha > 0);
        this.particles.forEach(p => p.update());
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
}

// --- کلاس اصلی موتور بازی ---
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreEl = document.getElementById("score");
        this.highScoreEl = document.getElementById("highScore");
        this.overlay = document.getElementById("overlay");
        this.overlayTitle = document.getElementById("overlayTitle");
        this.restartBtn = document.getElementById("restartBtn");

        // تنظیمات فیزیک و ابعاد گرید
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;

        // متغیرهای وضعیت بازی
        this.snake = [];
        this.food = { x: 0, y: 0 };
        this.dx = this.gridSize;
        this.dy = 0;
        this.nextDx = this.gridSize; // برای جلوگیری از باگ چرخش سریع روی خود
        this.nextDy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem("snakeHighScore") || 0;
        this.isGameOver = false;

        // سیستم فریم‌ریت و زمان‌بندی نرم (Delta Time)
        this.lastRenderTime = 0;
        this.baseSpeed = 8; // سرعت اولیه بازی (تعداد رندرهای مار در ثانیه)

        // افکت لرزش صفحه (Screen Shake)
        this.shakeIntensity = 0;

        // راه‌اندازی سیستم‌ها
        this.particles = new ParticleSystem();
        this.highScoreEl.textContent = this.highScore;

        // بایند کردن رویدادها
        this.initEvents();
        this.reset();

        // اجرای لوپ موتور بازی
        window.requestAnimationFrame(this.gameLoop);
    }

    initEvents() {
        document.addEventListener("keydown", this.handleKeyDown.bind(this));
        this.restartBtn.addEventListener("click", () => this.reset());
    }

    reset() {
        // موقعیت اولیه مار (سر در وسط صفحه)
        this.snake = [
            { x: 10 * this.gridSize, y: 10 * this.gridSize },
            { x: 9 * this.gridSize, y: 10 * this.gridSize },
            { x: 8 * this.gridSize, y: 10 * this.gridSize }
        ];

        this.dx = this.gridSize;
        this.dy = 0;
        this.nextDx = this.gridSize;
        this.nextDy = 0;
        this.score = 0;
        this.scoreEl.textContent = this.score;
        this.isGameOver = false;
        this.shakeIntensity = 0;
        this.overlay.classList.add("hidden");

        this.spawnFood();
    }

    spawnFood() {
        this.food = {
            x: Math.floor(Math.random() * this.tileCount) * this.gridSize,
            y: Math.floor(Math.random() * this.tileCount) * this.gridSize
        };

        // بررسی تداخل نداشتن موقعیت میوه با بدن مار
        const isOnSnake = this.snake.some(part => part.x === this.food.x && part.y === this.food.y);
        if (isOnSnake) {
            this.spawnFood();
        }
    }

    handleKeyDown(e) {
        const LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40;
        const keyPressed = e.keyCode;

        // ممانعت از چرخش ناگهانی به عقب (برخورد مار با خودش)
        if (keyPressed === LEFT && this.dx === 0) {
            this.nextDx = -this.gridSize;
            this.nextDy = 0;
        }
        if (keyPressed === UP && this.dy === 0) {
            this.nextDx = 0;
            this.nextDy = -this.gridSize;
        }
        if (keyPressed === RIGHT && this.dx === 0) {
            this.nextDx = this.gridSize;
            this.nextDy = 0;
        }
        if (keyPressed === DOWN && this.dy === 0) {
            this.nextDx = 0;
            this.nextDy = this.gridSize;
        }
    }

    triggerShake(amount) {
        this.shakeIntensity = amount;
    }

    applyScreenShake() {
        if (this.shakeIntensity > 0) {
            const dx = (Math.random() - 0.5) * this.shakeIntensity;
            const dy = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(dx, dy);
            this.shakeIntensity *= 0.85; // تضعیف تدریجی لرزش
            if (this.shakeIntensity < 0.5) this.shakeIntensity = 0;
        }
    }

    update() {
        if (this.isGameOver) return;

        // اعمال قطعی جهت حرکت انتخاب شده
        this.dx = this.nextDx;
        this.dy = this.nextDy;

        // محاسبه مختصات سر جدید مار
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };

        // بررسی برخورد با دیوارهای اطراف
        const hitWall = head.x < 0 || head.x >= this.canvas.width || head.y < 0 || head.y >= this.canvas.height;
        
        // بررسی برخورد سر با بدنه خود مار
        const hitSelf = this.snake.some((part, idx) => idx !== 0 && part.x === head.x && part.y === head.y);

        if (hitWall || hitSelf) {
            this.triggerGameOver();
            return;
        }

        // اضافه کردن سر جدید به ابتدای مار
        this.snake.unshift(head);

        // بررسی خوردن غذا
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 1;
            this.scoreEl.textContent = this.score;

            // ایجاد افکت لرزش و ذرات نئونی طلایی در نقطه خوردن
            this.triggerShake(8);
            this.particles.emit(
                this.food.x + this.gridSize / 2, 
                this.food.y + this.gridSize / 2, 
                "#FFD700", 
                18
            );

            this.spawnFood();
        } else {
            // حذف انتهای مار برای حفظ طول عادی در صورت نخوردن غذا
            this.snake.pop();
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.triggerShake(20); // لرزش شدید صفحه در زمان برخورد و باخت

        // ثبت رکورد جدید در LocalStorage
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem("snakeHighScore", this.highScore);
            this.highScoreEl.textContent = this.highScore;
            this.overlayTitle.textContent = "رکورد جدید! 🎉";
        } else {
            this.overlayTitle.textContent = "بازی تمام شد!";
        }

        this.overlay.classList.remove("hidden");
    }

    // رندر گرید نئونی بسیار شیک در پس‌زمینه
    drawGrid() {
        this.ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.canvas.width; i += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
    }

    // طراحی مار با استایل منعطف، ارگانیک و حرفه‌ای
    drawSnake() {
        this.snake.forEach((part, index) => {
            const isHead = index === 0;
            
            this.ctx.save();
            
            // افکت درخشش نئونی برای مار
            this.ctx.shadowBlur = 12;
            this.ctx.shadowColor = "#EF4056";

            // تولید گرادیانت دایره‌ای روی هر بند مار برای عمق دادن و سه بعدی سازی
            const centerX = part.x + this.gridSize / 2;
            const centerY = part.y + this.gridSize / 2;
            const gradient = this.ctx.createRadialGradient(
                centerX - 2, centerY - 2, 1,
                centerX, centerY, this.gridSize / 2
            );

            if (isHead) {
                gradient.addColorStop(0, "#ff6b7d");
                gradient.addColorStop(1, "#EF4056"); // قرمز شاخص دیجی‌کالایی
            } else {
                // بدنه مار به سمت انتهای دم، تدریجا باریک‌تر و شفاف‌تر می‌شود
                const opacity = 1 - (index / this.snake.length) * 0.5;
                gradient.addColorStop(0, `rgba(239, 64, 86, ${opacity})`);
                gradient.addColorStop(1, `rgba(180, 30, 45, ${opacity})`);
            }

            this.ctx.fillStyle = gradient;

            // رسم بدنه به صورت دایره‌های منعطف
            this.ctx.beginPath();
            let radius = isHead ? (this.gridSize / 2) : (this.gridSize / 2) - 1.5;
            
            // افکت مخروطی دم (دم مار باریک‌تر می‌شود)
            if (index > this.snake.length - 6) {
                const tailFactor = (this.snake.length - index) / 6;
                radius = (this.gridSize / 2) * Math.max(tailFactor, 0.4);
            }

            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();

            // رسم چشم‌ها و جزئیات سر مار
            if (isHead) {
                this.drawSnakeEyes(centerX, centerY);
            }

            this.ctx.restore();
        });
    }

    // ترسیم هوشمند چشم‌ها بر اساس جهت حرکت سر مار
    drawSnakeEyes(x, y) {
        this.ctx.fillStyle = "#ffffff";
        this.ctx.shadowBlur = 0; // لغو درخشش نئون برای وضوح چشم‌ها

        let eyeOffsetX1 = 0, eyeOffsetY1 = 0;
        let eyeOffsetX2 = 0, eyeOffsetY2 = 0;
        let pupilDx = 0, pupilDy = 0;

        // مشخص کردن محل چشم‌ها و مردمک بر اساس جهت حرکت فعلی مار
        if (this.dx > 0) { // به سمت راست
            eyeOffsetX1 = 3; eyeOffsetY1 = -4;
            eyeOffsetX2 = 3; eyeOffsetY2 = 4;
            pupilDx = 1;
        } else if (this.dx < 0) { // به سمت چپ
            eyeOffsetX1 = -3; eyeOffsetY1 = -4;
            eyeOffsetX2 = -3; eyeOffsetY2 = 4;
            pupilDx = -1;
        } else if (this.dy > 0) { // به سمت پایین
            eyeOffsetX1 = -4; eyeOffsetY1 = 3;
            eyeOffsetX2 = 4; eyeOffsetY2 = 3;
            pupilDy = 1;
        } else if (this.dy < 0) { // به سمت بالا
            eyeOffsetX1 = -4; eyeOffsetY1 = -3;
            eyeOffsetX2 = 4; eyeOffsetY2 = -3;
            pupilDy = -1;
        }

        // رسم صلبیه چشم (بخش سفید)
        this.ctx.beginPath();
        this.ctx.arc(x + eyeOffsetX1, y + eyeOffsetY1, 3, 0, Math.PI * 2);
        this.ctx.arc(x + eyeOffsetX2, y + eyeOffsetY2, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // رسم مردمک چشم (بخش مشکی متحرک)
        this.ctx.fillStyle = "#000000";
        this.ctx.beginPath();
        this.ctx.arc(x + eyeOffsetX1 + pupilDx, y + eyeOffsetY1 + pupilDy, 1.3, 0, Math.PI * 2);
        this.ctx.arc(x + eyeOffsetX2 + pupilDx, y + eyeOffsetY2 + pupilDy, 1.3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // طراحی غذا به صورت دایره‌ی نورانی درخشان
    drawFood() {
        this.ctx.save();
        const centerX = this.food.x + this.gridSize / 2;
        const centerY = this.food.y + this.gridSize / 2;
        const radius = (this.gridSize / 2) - 1.5;

        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);

        // اعمال طیف رنگی زرد نئونی طلایی
        const gradient = this.ctx.createRadialGradient(
            centerX - 2, centerY - 2, 1,
            centerX, centerY, radius
        );
        gradient.addColorStop(0, "#FFF700");
        gradient.addColorStop(1, "#FFA500");

        this.ctx.fillStyle = gradient;
        this.ctx.shadowBlur = 18;
        this.ctx.shadowColor = "#FFA500";
        this.ctx.fill();
        this.ctx.restore();
    }

    gameLoop = (currentTime) => {
        window.requestAnimationFrame(this.gameLoop);

        const secondsSinceLastRender = (currentTime - this.lastRenderTime) / 1000;
        
        // محاسبه سرعت پویا: با افزایش هر ۵ امتیاز، بازی سریع‌تر می‌شود
        const currentSpeed = this.baseSpeed + Math.floor(this.score / 5);
        if (secondsSinceLastRender < 1 / currentSpeed) return;
        
        this.lastRenderTime = currentTime;

        // پاک کردن کامل صفحه قبل از رسم مجدد فریم جدید
        this.ctx.fillStyle = "#0f0f1b"; // رنگ عمیق تیره پس‌زمینه
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        
        // اعمال افکت جادویی لرزش صفحه (Screen Shake)
        this.applyScreenShake();

        // آپدیت و رسم تمام بخش‌ها
        this.update();
        this.drawGrid();
        this.drawFood();
        this.drawSnake();

        // آپدیت و رسم سیستم افکت ذرات
        this.particles.update();
        this.particles.draw(this.ctx);

        this.ctx.restore();
    }
}

// مقداردهی اولیه به بازی پس از لود شدن کامل صفحه
window.addEventListener("DOMContentLoaded", () => {
    new SnakeGame();
});
