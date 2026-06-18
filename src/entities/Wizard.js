class Wizard {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.bobTimer = 0;

        this.sprite = scene.add.container(x, y);

        this.body = scene.add.graphics();
        this.drawBody();
        this.sprite.add(this.body);

        this.orbGlow = scene.add.graphics();
        this.drawOrbGlow();
        this.sprite.add(this.orbGlow);
    }

    drawBody() {
        const g = this.body;
        g.clear();

        g.fillStyle(0x7c3aed, 1);
        g.fillRoundedRect(-30, -20, 60, 80, 8);

        g.fillStyle(0xfbbf24, 1);
        g.fillCircle(0, -35, 15);

        g.fillStyle(0x5b21b6, 1);
        g.fillTriangle(0, -70, -18, -45, 18, -45);

        g.fillStyle(0x92400e, 1);
        g.fillRect(35, -10, 4, 60);

        g.fillStyle(0x60a5fa, 1);
        g.fillCircle(37, -15, 8);

        g.fillStyle(0xffffff, 0.5);
        g.fillCircle(39, -17, 3);
    }

    drawOrbGlow() {
        this.orbGlow.clear();
        this.orbGlow.fillStyle(0x60a5fa, 0.3);
        this.orbGlow.fillCircle(37, -15, 14);
    }

    update(delta) {
        this.bobTimer += delta * GameConfig.ANIMATION.WIZARD_BOB_SPEED;
        this.sprite.y = this.y + Math.sin(this.bobTimer) * GameConfig.ANIMATION.WIZARD_BOB_AMOUNT;

        this.orbGlow.alpha = 0.3 + Math.sin(this.bobTimer * 2) * 0.2;
    }

    castSpell() {
        this.scene.tweens.add({
            targets: this.sprite,
            scaleX: 1.1,
            scaleY: 0.9,
            duration: 100,
            yoyo: true
        });

        this.scene.tweens.add({
            targets: this.orbGlow,
            alpha: 1,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 150,
            yoyo: true
        });
    }

    takeDamage() {
        this.scene.tweens.add({
            targets: this.sprite,
            x: this.x + 10,
            duration: 50,
            yoyo: true,
            repeat: 2
        });

        this.scene.cameras.main.shake(
            GameConfig.ANIMATION.SHAKE_DURATION,
            GameConfig.ANIMATION.SHAKE_INTENSITY / 1000
        );
    }

    getPosition() {
        return { x: this.sprite.x, y: this.sprite.y };
    }

    destroy() {
        this.sprite.destroy();
    }
}
