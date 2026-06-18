class HUD {
    constructor(scene) {
        this.scene = scene;
        this.hearts = [];
        this.comboText = null;
        this.scoreText = null;
        this.waveText = null;

        this.create();
    }

    create() {
        const heartsY = 40;

        for (let i = 0; i < GameConfig.WIZARD.MAX_HEALTH; i++) {
            const heart = this.scene.add.text(30 + i * 45, heartsY, '♥', {
                fontSize: '32px',
                color: '#ff4444',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0, 0.5).setDepth(100);
            this.hearts.push(heart);
        }

        this.scoreText = this.scene.add.text(
            GameConfig.GAME_WIDTH - 30, 30,
            'Score: 0',
            {
                fontSize: '24px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(1, 0).setDepth(100);

        this.waveText = this.scene.add.text(
            GameConfig.GAME_WIDTH / 2, 30,
            'Wave 1',
            {
                fontSize: '22px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#a78bfa',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(0.5, 0).setDepth(100);

        this.comboText = this.scene.add.text(
            GameConfig.GAME_WIDTH / 2, 65,
            '',
            {
                fontSize: '20px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 2
            }
        ).setOrigin(0.5, 0).setDepth(100);
    }

    updateHearts(currentHP) {
        for (let i = 0; i < this.hearts.length; i++) {
            if (i < currentHP) {
                this.hearts[i].setVisible(true);
                this.hearts[i].setColor('#ff4444');
            } else {
                this.hearts[i].setVisible(true);
                this.hearts[i].setColor('#333333');
            }
        }
    }

    shakeHearts() {
        this.hearts.forEach((heart, i) => {
            this.scene.tweens.add({
                targets: heart,
                y: heart.y + 5,
                duration: 50,
                yoyo: true,
                delay: i * 20
            });
        });
    }

    updateScore(score) {
        this.scoreText.setText('Score: ' + score.toLocaleString());
    }

    updateWave(wave) {
        this.waveText.setText('Wave ' + wave);
    }

    updateCombo(combo) {
        if (combo >= 2) {
            this.comboText.setText('x' + combo + ' COMBO!');
            this.comboText.setVisible(true);

            this.scene.tweens.add({
                targets: this.comboText,
                scaleX: 1.2,
                scaleY: 1.2,
                duration: 100,
                yoyo: true
            });
        } else {
            this.comboText.setVisible(false);
        }
    }

    hideCombo() {
        this.comboText.setVisible(false);
    }

    destroy() {
        this.hearts.forEach(h => h.destroy());
        if (this.scoreText) this.scoreText.destroy();
        if (this.waveText) this.waveText.destroy();
        if (this.comboText) this.comboText.destroy();
    }
}
