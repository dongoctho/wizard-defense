window.GestureOverlay = {
    canvas: null,
    ctx: null,
    isDrawing: false,
    currentPath: [],
    enabled: false,
    onComplete: null,
    phaserCanvas: null,
    offsetX: 0,
    offsetY: 0,
    scaleX: 1,
    scaleY: 1,

    init(onComplete) {
        this.canvas = document.getElementById('gestureOverlay');
        this.ctx = this.canvas.getContext('2d');
        this.onComplete = onComplete;

        this.setupCanvas();
        this.setupEvents();
    },

    setupCanvas() {
        this.phaserCanvas = document.querySelector('#gameContainer canvas');
        this.resize();

        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        if (!this.phaserCanvas) return;

        const rect = this.phaserCanvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.canvas.style.left = rect.left + 'px';
        this.canvas.style.top = rect.top + 'px';

        this.offsetX = rect.left;
        this.offsetY = rect.top;
        this.scaleX = GameConfig.GAME_WIDTH / rect.width;
        this.scaleY = GameConfig.GAME_HEIGHT / rect.height;
    },

    setupEvents() {
        this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
        this.canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
        this.canvas.addEventListener('pointerleave', (e) => this.onPointerUp(e));

        this.canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    },

    onPointerDown(e) {
        if (!this.enabled) return;

        this.isDrawing = true;
        this.currentPath = [];

        const point = this.getCanvasPoint(e);
        this.currentPath.push(point);

        this.clear();
        this.drawPoint(point);
    },

    onPointerMove(e) {
        if (!this.enabled || !this.isDrawing) return;

        const point = this.getCanvasPoint(e);
        this.currentPath.push(point);

        this.drawPath();
    },

    onPointerUp(e) {
        if (!this.enabled || !this.isDrawing) return;

        this.isDrawing = false;

        if (this.currentPath.length > 2 && this.onComplete) {
            const result = GestureRecognizer.recognize(this.currentPath);

            if (result) {
                this.showFeedback(result);
                this.onComplete(result);
            }
        }

        setTimeout(() => this.clear(), GameConfig.GESTURE.FEEDBACK_DURATION);
    },

    getCanvasPoint(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    },

    screenToWorld(screenX, screenY) {
        return {
            x: screenX * this.scaleX,
            y: screenY * this.scaleY
        };
    },

    drawPath() {
        if (this.currentPath.length < 2) return;

        this.ctx.strokeStyle = ColorUtils.hexString.GESTURE_LINE;
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.shadowBlur = 5;
        this.ctx.shadowColor = ColorUtils.hexString.WIZARD_ORB;

        this.ctx.beginPath();
        this.ctx.moveTo(this.currentPath[0].x, this.currentPath[0].y);

        for (let i = 1; i < this.currentPath.length; i++) {
            this.ctx.lineTo(this.currentPath[i].x, this.currentPath[i].y);
        }

        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    },

    drawPoint(point) {
        this.ctx.fillStyle = ColorUtils.hexString.GESTURE_LINE;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        this.ctx.fill();
    },

    clear() {
        if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    },

    showFeedback(result) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        const isHighConfidence = result.confidence >= GameConfig.GESTURE.CONFIDENCE_THRESHOLD;
        this.ctx.fillStyle = isHighConfidence ? ColorUtils.hexString.CORRECT : '#fbbf24';
        this.ctx.font = 'bold 72px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = this.ctx.fillStyle;

        this.ctx.fillText(result.symbol, centerX, centerY);
        this.ctx.shadowBlur = 0;
    },

    enable() {
        if (!this.canvas) return;
        this.enabled = true;
        this.canvas.classList.add('active');
    },

    disable() {
        this.enabled = false;
        this.isDrawing = false;
        if (this.canvas) this.canvas.classList.remove('active');
        this.clear();
    }
};
