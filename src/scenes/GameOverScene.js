class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.finalWave = data.wave || 1;
        this.highScore = data.highScore || 0;
        this.isNewHighScore = data.isNewHighScore || false;
        this.stats = data.stats || {};
    }

    create() {
        this.cameras.main.setBackgroundColor(GameConfig.COLORS.BACKGROUND);
        this.cameras.main.fadeIn(500);

        GestureOverlay.disable();

        this.createBackground();
        this.createGameOverText();
        this.createScoreDisplay();
        this.createStats();
        this.createButtons();
    }

    createBackground() {
        for (let i = 0; i < 20; i++) {
            const star = this.add.graphics();
            const x = MathUtils.randomRange(0, GameConfig.GAME_WIDTH);
            const y = MathUtils.randomRange(0, GameConfig.GAME_HEIGHT);
            const size = MathUtils.randomRange(1, 3);

            star.fillStyle(0xffffff, MathUtils.randomRange(0.2, 0.5));
            star.fillCircle(0, 0, size);
            star.setPosition(x, y);
        }
    }

    createGameOverText() {
        this.gameOverText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.15,
            'GAME OVER',
            {
                fontSize: '64px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ef4444',
                stroke: '#000000',
                strokeThickness: 6,
                shadow: {
                    offsetX: 3,
                    offsetY: 3,
                    color: '#000000',
                    blur: 10,
                    fill: true
                }
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: this.gameOverText,
            y: this.gameOverText.y + 10,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        if (this.isNewHighScore) {
            this.newHighScoreText = this.add.text(
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT * 0.25,
                '★ NEW HIGH SCORE! ★',
                {
                    fontSize: '32px',
                    fontFamily: 'Arial',
                    fontStyle: 'bold',
                    color: '#ffd700',
                    stroke: '#000000',
                    strokeThickness: 3
                }
            ).setOrigin(0.5);

            this.tweens.add({
                targets: this.newHighScoreText,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 500,
                yoyo: true,
                repeat: -1
            });
        }
    }

    createScoreDisplay() {
        const scoreY = GameConfig.GAME_HEIGHT * 0.38;

        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            scoreY,
            'SCORE',
            {
                fontSize: '24px',
                fontFamily: 'Arial',
                color: '#a78bfa'
            }
        ).setOrigin(0.5);

        this.scoreText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            scoreY + 50,
            this.finalScore.toLocaleString(),
            {
                fontSize: '56px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#7c3aed',
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            scoreY + 100,
            'Wave: ' + this.finalWave + ' | High Score: ' + this.highScore.toLocaleString(),
            {
                fontSize: '18px',
                fontFamily: 'Arial',
                color: '#6b7280'
            }
        ).setOrigin(0.5);
    }

    createStats() {
        const statsY = GameConfig.GAME_HEIGHT * 0.58;

        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            statsY,
            'STATISTICS',
            {
                fontSize: '24px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#a78bfa'
            }
        ).setOrigin(0.5);

        const stats = [
            'Robots Destroyed: ' + (this.stats.robotsKilled || 0),
            'Max Combo: x' + (this.stats.maxCombo || 0),
            'Misses: ' + (this.stats.misses || 0)
        ];

        stats.forEach((stat, i) => {
            this.add.text(
                GameConfig.GAME_WIDTH / 2,
                statsY + 40 + i * 30,
                stat,
                {
                    fontSize: '20px',
                    fontFamily: 'Arial',
                    color: '#9ca3af'
                }
            ).setOrigin(0.5);
        });
    }

    createButtons() {
        this.restartButton = new Button(
            this,
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.78,
            'PLAY AGAIN',
            () => this.restartGame(),
            { width: 280, height: 65, fontSize: '32px' }
        );

        this.menuButton = new Button(
            this,
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.88,
            'MAIN MENU',
            () => this.goToMenu(),
            { width: 240, height: 55, color: 0x4b5563, hoverColor: 0x6b7280 }
        );
    }

    restartGame() {
        AudioSystem.resume();
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('GameScene');
        });
    }

    goToMenu() {
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('MenuScene');
        });
    }
}
