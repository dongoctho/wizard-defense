window.ParticleManager = {
    createExplosion(scene, x, y, color) {
        const count = GameConfig.PARTICLES.EXPLOSION_COUNT;
        const speed = GameConfig.PARTICLES.EXPLOSION_SPEED;
        const life = GameConfig.PARTICLES.EXPLOSION_LIFE;

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const particleSpeed = speed * (0.5 + Math.random() * 0.5);

            const particle = scene.add.graphics();
            particle.fillStyle(color, 1);
            particle.fillCircle(0, 0, 4);
            particle.setPosition(x, y);

            const targetX = x + Math.cos(angle) * particleSpeed * 0.5;
            const targetY = y + Math.sin(angle) * particleSpeed * 0.5;

            scene.tweens.add({
                targets: particle,
                x: targetX,
                y: targetY,
                alpha: 0,
                scaleX: 0,
                scaleY: 0,
                duration: life,
                ease: 'Power2',
                onComplete: () => particle.destroy()
            });
        }

        const flash = scene.add.graphics();
        flash.fillStyle(0xffffff, 0.8);
        flash.fillCircle(0, 0, 30);
        flash.setPosition(x, y);

        scene.tweens.add({
            targets: flash,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 200,
            onComplete: () => flash.destroy()
        });
    },

    createSparkle(scene, x, y, color) {
        const count = GameConfig.PARTICLES.TRAIL_COUNT;

        for (let i = 0; i < count; i++) {
            const particle = scene.add.graphics();
            particle.fillStyle(color, 0.8);
            particle.fillCircle(0, 0, 2);
            particle.setPosition(x + MathUtils.randomRange(-10, 10), y + MathUtils.randomRange(-10, 10));

            scene.tweens.add({
                targets: particle,
                alpha: 0,
                y: y - 30,
                duration: 300,
                ease: 'Power1',
                onComplete: () => particle.destroy()
            });
        }
    },

    createDamageFlash(scene) {
        const flash = scene.add.graphics();
        flash.fillStyle(0xff0000, 0.3);
        flash.fillRect(0, 0, GameConfig.GAME_WIDTH, GameConfig.GAME_HEIGHT);
        flash.setDepth(100);

        scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy()
        });
    },

    createScorePopup(scene, x, y, text, color) {
        const popup = scene.add.text(x, y, text, {
            fontSize: '28px',
            fontFamily: 'Arial',
            fontStyle: 'bold',
            color: '#' + color.toString(16).padStart(6, '0'),
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(50);

        scene.tweens.add({
            targets: popup,
            y: y - 50,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => popup.destroy()
        });
    },

    createWaveText(scene, wave) {
        const text = scene.add.text(
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2,
            'Wave ' + wave,
            {
                fontSize: '64px',
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#7c3aed',
                strokeThickness: 6
            }
        ).setOrigin(0.5).setDepth(100).setAlpha(0);

        scene.tweens.add({
            targets: text,
            alpha: 1,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            hold: 500,
            onComplete: () => text.destroy()
        });
    }
};
