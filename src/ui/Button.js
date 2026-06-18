class Button {
    constructor(scene, x, y, text, callback, options = {}) {
        this.scene = scene;
        this.callback = callback;

        this.width = options.width || 250;
        this.height = options.height || 60;
        this.color = options.color || 0x7c3aed;
        this.hoverColor = options.hoverColor || 0x9333ea;
        this.textColor = options.textColor || '#ffffff';
        this.fontSize = options.fontSize || '28px';

        this.container = scene.add.container(x, y);

        this.bg = scene.add.graphics();
        this.drawBg(this.color);
        this.container.add(this.bg);

        this.label = scene.add.text(0, 0, text, {
            fontSize: this.fontSize,
            fontFamily: 'Arial',
            fontStyle: 'bold',
            color: this.textColor
        }).setOrigin(0.5);
        this.container.add(this.label);

        this.container.setSize(this.width, this.height);
        this.container.setInteractive({ useHandCursor: true });

        this.container.on('pointerover', () => this.onHover());
        this.container.on('pointerout', () => this.onOut());
        this.container.on('pointerdown', () => this.onPress());
        this.container.on('pointerup', () => this.onRelease());
    }

    drawBg(color) {
        this.bg.clear();
        this.bg.fillStyle(color, 1);
        this.bg.fillRoundedRect(-this.width / 2, -this.height / 2, this.width, this.height, 12);
        this.bg.lineStyle(3, 0xffffff, 0.3);
        this.bg.strokeRoundedRect(-this.width / 2, -this.height / 2, this.width, this.height, 12);
    }

    onHover() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 100
        });
        this.drawBg(this.hoverColor);
    }

    onOut() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1,
            scaleY: 1,
            duration: 100
        });
        this.drawBg(this.color);
    }

    onPress() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 0.95,
            scaleY: 0.95,
            duration: 50
        });
    }

    onRelease() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 50
        });
        AudioSystem.playUIClick();
        if (this.callback) this.callback();
    }

    setVisible(visible) {
        this.container.setVisible(visible);
    }

    setDepth(depth) {
        this.container.setDepth(depth);
    }

    destroy() {
        this.container.destroy();
    }
}
