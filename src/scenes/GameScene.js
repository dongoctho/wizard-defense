class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor(GameConfig.COLORS.BACKGROUND);
        this.cameras.main.fadeIn(500);

        this.playerHP = GameConfig.WIZARD.MAX_HEALTH;
        this.robots = [];
        this.isPaused = false;
        this.isGameOver = false;
        this.spawnTimer = 0;
        this.robotsSpawned = 0;

        ScoreManager.reset();
        DifficultyManager.reset();

        this.createBackground();
        this.createWizard();
        this.createHUD();
        this.createPauseButton();

        GestureOverlay.enable();
        GestureOverlay.onComplete = (result) => this.onGestureRecognized(result);

        this.gestureCallback = (result) => this.onGestureRecognized(result);
    }

    createBackground() {
        for (let i = 0; i < 30; i++) {
            const star = this.add.graphics();
            const x = MathUtils.randomRange(0, GameConfig.GAME_WIDTH);
            const y = MathUtils.randomRange(0, GameConfig.GAME_HEIGHT * 0.7);
            const size = MathUtils.randomRange(1, 2);

            star.fillStyle(0xffffff, MathUtils.randomRange(0.2, 0.6));
            star.fillCircle(0, 0, size);
            star.setPosition(x, y);

            this.tweens.add({
                targets: star,
                alpha: MathUtils.randomRange(0.1, 0.4),
                duration: MathUtils.randomRange(2000, 4000),
                yoyo: true,
                repeat: -1
            });
        }
    }

    createWizard() {
        this.wizard = new Wizard(this, GameConfig.WIZARD.X, GameConfig.WIZARD.Y);
    }

    createHUD() {
        this.hud = new HUD(this);
        this.hud.updateHearts(this.playerHP);
        this.hud.updateScore(0);
        this.hud.updateWave(1);

        ParticleManager.createWaveText(this, 1);
    }

    createPauseButton() {
        this.pauseButton = this.add.text(
            GameConfig.GAME_WIDTH - 20,
            GameConfig.GAME_HEIGHT - 30,
            '⏸',
            {
                fontSize: '36px',
                color: '#ffffff'
            }
        ).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(100);

        this.pauseButton.on('pointerdown', () => this.togglePause());
    }

    togglePause() {
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.physics.pause();
            GestureOverlay.disable();

            this.pauseOverlay = this.add.graphics();
            this.pauseOverlay.fillStyle(0x000000, 0.7);
            this.pauseOverlay.fillRect(0, 0, GameConfig.GAME_WIDTH, GameConfig.GAME_HEIGHT);
            this.pauseOverlay.setDepth(200);

            this.pauseText = this.add.text(
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT / 2,
                'PAUSED',
                {
                    fontSize: '64px',
                    fontFamily: 'Arial',
                    fontStyle: 'bold',
                    color: '#ffffff',
                    stroke: '#7c3aed',
                    strokeThickness: 6
                }
            ).setOrigin(0.5).setDepth(201);

            this.resumeButton = new Button(
                this,
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT / 2 + 100,
                'RESUME',
                () => this.togglePause(),
                { width: 220, height: 55 }
            );
            this.resumeButton.setDepth(201);

            this.menuButton = new Button(
                this,
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT / 2 + 180,
                'MENU',
                () => this.goToMenu(),
                { width: 220, height: 55, color: 0x4b5563, hoverColor: 0x6b7280 }
            );
            this.menuButton.setDepth(201);
        } else {
            this.physics.resume();
            GestureOverlay.enable();

            if (this.pauseOverlay) this.pauseOverlay.destroy();
            if (this.pauseText) this.pauseText.destroy();
            if (this.resumeButton) this.resumeButton.destroy();
            if (this.menuButton) this.menuButton.destroy();
        }
    }

    goToMenu() {
        GestureOverlay.disable();
        this.hud.destroy();
        this.wizard.destroy();
        this.robots.forEach(r => r.destroy());
        this.robots = [];
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('MenuScene');
        });
    }

    onGestureRecognized(result) {
        if (this.isPaused || this.isGameOver || !result) return;

        AudioSystem.playSpellCast();
        this.wizard.castSpell();

        const matchingRobots = this.robots.filter(r => r.isAlive() && r.getSymbol() === result.gesture);

        if (matchingRobots.length > 0) {
            let totalPoints = 0;
            let lastX = 0, lastY = 0;

            for (const robot of matchingRobots) {
                const destroyed = robot.takeDamage(1);

                if (destroyed) {
                    totalPoints += robot.type.points;
                    lastX = robot.sprite.x;
                    lastY = robot.sprite.y;
                    DifficultyManager.robotDestroyed();
                }
            }

            if (totalPoints > 0) {
                AudioSystem.playHit();
                const killResult = ScoreManager.addKill(totalPoints, matchingRobots[0].type.name);

                ParticleManager.createScorePopup(
                    this,
                    lastX,
                    lastY - 30,
                    '+' + killResult.points,
                    GameConfig.COLORS.COMBO
                );

                this.hud.updateScore(ScoreManager.getScore());
                this.hud.updateCombo(killResult.combo);

                if (killResult.combo >= 3) {
                    AudioSystem.playComboUp();
                }

                this.robots = this.robots.filter(r => r.isAlive());

                if (DifficultyManager.robotsRemaining <= 0) {
                    this.onWaveComplete();
                }
            }
        } else {
            ScoreManager.miss();
            this.hud.hideCombo();
        }
    }

    onWaveComplete() {
        AudioSystem.playWaveClear();

        const bonus = ScoreManager.addWaveBonus();
        this.hud.updateScore(ScoreManager.getScore());

        if (bonus.waveBonus > 0) {
            ParticleManager.createScorePopup(
                this,
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT / 2 - 50,
                '+' + bonus.waveBonus + ' Wave Bonus',
                GameConfig.COLORS.COMBO
            );
        }

        if (bonus.perfectBonus > 0) {
            ParticleManager.createScorePopup(
                this,
                GameConfig.GAME_WIDTH / 2,
                GameConfig.GAME_HEIGHT / 2,
                'PERFECT! +' + bonus.perfectBonus,
                0x22c55e
            );
        }

        DifficultyManager.nextWave();
        this.hud.updateWave(DifficultyManager.getWave());

        this.time.delayedCall(1500, () => {
            ParticleManager.createWaveText(this, DifficultyManager.getWave());
        });
    }

    spawnRobot() {
        const count = DifficultyManager.getRobotsPerWave();
        for (let i = 0; i < count; i++) {
            if (this.robots.length >= GameConfig.ROBOTS.MAX_ACTIVE) return;

            const typeName = DifficultyManager.selectRobotType();
            const x = MathUtils.randomRange(GameConfig.ROBOTS.MIN_X, GameConfig.ROBOTS.MAX_X);
            const y = GameConfig.ROBOTS.SPAWN_Y - i * 80;

            const robot = new Robot(this, x, y, typeName);
            this.robots.push(robot);
            this.robotsSpawned++;
        }
    }

    takeDamage() {
        this.playerHP--;
        this.hud.updateHearts(this.playerHP);
        this.hud.shakeHearts();
        this.hud.hideCombo();

        ScoreManager.miss();

        AudioSystem.playDamage();
        this.wizard.takeDamage();
        ParticleManager.createDamageFlash(this);

        if (this.playerHP <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.isGameOver = true;
        GestureOverlay.disable();

        AudioSystem.playGameOver();

        const isNewHighScore = ScoreManager.saveHighScore();

        this.time.delayedCall(1000, () => {
            this.hud.destroy();
            this.wizard.destroy();

            this.scene.start('GameOverScene', {
                score: ScoreManager.getScore(),
                wave: ScoreManager.getWave(),
                highScore: ScoreManager.getHighScore(),
                isNewHighScore: isNewHighScore,
                stats: ScoreManager.getStats()
            });
        });
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver) return;

        this.wizard.update(delta);

        this.spawnTimer += delta;
        if (this.spawnTimer >= DifficultyManager.getSpawnInterval()) {
            this.spawnRobot();
            this.spawnTimer = 0;
        }

        for (let i = this.robots.length - 1; i >= 0; i--) {
            const robot = this.robots[i];

            robot.update(delta, DifficultyManager.getSpeedMultiplier());

            if (robot.isAlive() && robot.hasReachedBottom()) {
                this.takeDamage();
                robot.destroy();
                this.robots.splice(i, 1);
            } else if (!robot.isAlive()) {
                this.robots.splice(i, 1);
            }
        }
    }
}
