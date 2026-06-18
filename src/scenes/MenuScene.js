class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor(GameConfig.COLORS.BACKGROUND);

        this.createStars();
        this.createWizard();
        this.createTitle();
        this.createButtons();
        this.createHighScore();

        GestureOverlay.disable();
    }

    createStars() {
        for (let i = 0; i < 50; i++) {
            const star = this.add.graphics();
            const x = MathUtils.randomRange(0, GameConfig.GAME_WIDTH);
            const y = MathUtils.randomRange(0, GameConfig.GAME_HEIGHT);
            const size = MathUtils.randomRange(1, 3);

            star.fillStyle(0xffffff, MathUtils.randomRange(0.3, 0.8));
            star.fillCircle(0, 0, size);
            star.setPosition(x, y);

            this.tweens.add({
                targets: star,
                alpha: MathUtils.randomRange(0.2, 0.5),
                duration: MathUtils.randomRange(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }
    }

    createWizard() {
        this.wizard = new Wizard(this, GameConfig.GAME_WIDTH / 2, GameConfig.GAME_HEIGHT * 0.45);

        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const radius = 80;
            const particle = this.add.graphics();
            particle.fillStyle(0x60a5fa, 0.6);
            particle.fillCircle(0, 0, 3);
            particle.setPosition(
                GameConfig.GAME_WIDTH / 2 + Math.cos(angle) * radius,
                GameConfig.GAME_HEIGHT * 0.45 + Math.sin(angle) * radius
            );

            this.tweens.add({
                targets: particle,
                x: particle.x + Math.cos(angle) * 20,
                y: particle.y + Math.sin(angle) * 20,
                alpha: 0.3,
                duration: 2000,
                yoyo: true,
                repeat: -1,
                delay: i * 250
            });
        }
    }

    createTitle() {
        this.titleText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.18,
            'WIZARD DEFENSE',
            {
                fontSize: '52px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#7c3aed',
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
            targets: this.titleText,
            y: this.titleText.y + 10,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.subtitleText = this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.25,
            'Defend against the Robot Invasion!',
            {
                fontSize: '20px',
                fontFamily: 'Arial',
                color: '#a78bfa'
            }
        ).setOrigin(0.5);
    }

    createButtons() {
        this.startButton = new Button(
            this,
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.65,
            'START GAME',
            () => this.startGame(),
            { width: 280, height: 65, fontSize: '32px' }
        );

        this.soundButton = new Button(
            this,
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.75,
            AudioSystem.enabled ? 'Sound: ON' : 'Sound: OFF',
            () => this.toggleSound(),
            { width: 200, height: 50, fontSize: '22px', color: 0x4b5563, hoverColor: 0x6b7280 }
        );
    }

    createHighScore() {
        const highScore = ScoreManager.getHighScore();
        if (highScore > 0) {
            this.add.text(
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT * 0.85,
                'High Score: ' + highScore.toLocaleString(),
                {
                    fontSize: '22px',
                    fontFamily: 'Arial',
                    color: '#ffd700',
                    stroke: '#000000',
                    strokeThickness: 2
                }
            ).setOrigin(0.5);
        }

        this.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT * 0.93,
            'Draw symbols to destroy robots!',
            {
                fontSize: '16px',
                fontFamily: 'Arial',
                color: '#6b7280'
            }
        ).setOrigin(0.5);
    }

    startGame() {
        AudioSystem.resume();
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('GameScene');
        });
    }

    toggleSound() {
        AudioSystem.setEnabled(!AudioSystem.enabled);
        this.soundButton.label.setText(AudioSystem.enabled ? 'Sound: ON' : 'Sound: OFF');
        Storage.saveSettings({ soundEnabled: AudioSystem.enabled });
    }

    update(time, delta) {
        if (this.wizard) {
            this.wizard.update(delta);
        }
    }
}
