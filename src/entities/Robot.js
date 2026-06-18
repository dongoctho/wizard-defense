class Robot {
    constructor(scene, x, y, typeName) {
        this.scene = scene;
        this.type = RobotTypes.getType(typeName);
        this.hp = this.type.hp;
        this.maxHp = this.type.hp;
        this.alive = true;
        this.zigzagTimer = 0;
        this.hoverTimer = 0;
        this.hovering = false;
        this.symbolChangeTimer = 0;

        this.sprite = scene.add.container(x, y);

        this.body = scene.add.graphics();
        this.drawBody();
        this.sprite.add(this.body);

        this.symbolContainer = scene.add.container(0, 0);
        this.sprite.add(this.symbolContainer);
        this.drawSymbol();

        this.healthBarBg = scene.add.graphics();
        this.healthBarBg.fillStyle(0x000000, 0.6);
        this.healthBarBg.fillRoundedRect(-30, -this.type.height / 2 - 18, 60, 8, 3);
        this.sprite.add(this.healthBarBg);

        this.healthBarFill = scene.add.graphics();
        this.sprite.add(this.healthBarFill);
        this.updateHealthBar();

        scene.physics.add.existing(this.sprite);
        this.sprite.body.setSize(this.type.width, this.type.height);
        this.sprite.body.setOffset(-this.type.width / 2, -this.type.height / 2);
    }

    drawBody() {
        const w = this.type.width;
        const h = this.type.height;

        this.body.clear();

        this.body.fillStyle(0x111827, 1);
        this.body.fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 10);

        this.body.fillStyle(this.type.color, 1);
        this.body.fillRoundedRect(-w / 2, -h / 2, w, h, 8);

        const darker = Phaser.Display.Color.ValueToColor(this.type.color).darken(20).color;
        this.body.fillStyle(darker, 1);
        this.body.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 6);

        this.body.fillStyle(this.type.color, 1);
        this.body.fillCircle(0, -h / 2 - 12, w / 3.5);

        this.body.fillStyle(0x111827, 1);
        this.body.fillCircle(-7, -h / 2 - 14, 5);
        this.body.fillCircle(7, -h / 2 - 14, 5);

        this.body.fillStyle(0xff0000, 1);
        this.body.fillCircle(-7, -h / 2 - 14, 2);
        this.body.fillCircle(7, -h / 2 - 14, 2);

        if (this.type.isBoss) {
            this.body.lineStyle(3, 0xfbbf24, 0.8);
            this.body.strokeRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 12);
        }
    }

    drawSymbol() {
        this.symbolContainer.removeAll(true);

        const symbolName = RobotTypes.getSymbol(this.type);
        const symbol = GestureTemplates.getSymbol(symbolName);
        const isBoss = this.type.isBoss;

        const symbolSize = isBoss ? '30px' : '22px';
        const textColor = isBoss ? '#fbbf24' : '#ffffff';
        const strokeColor = isBoss ? '#000000' : '#111827';

        if (isBoss) {
            const symbols = this.type.symbols;
            const spacing = this.type.width / (symbols.length + 1);

            symbols.forEach((sym, i) => {
                const offsetX = -this.type.width / 2 + spacing * (i + 1);
                const symText = GestureTemplates.getSymbol(sym);

                const bg = this.scene.add.graphics();
                const isActive = i === this.type.currentSymbolIndex;
                bg.fillStyle(isActive ? 0xfbbf24 : 0x333333, isActive ? 0.9 : 0.5);
                bg.fillCircle(offsetX, 5, 18);
                this.symbolContainer.add(bg);

                const text = this.scene.add.text(offsetX, 5, symText, {
                    fontSize: '20px',
                    fontFamily: 'Arial',
                    fontStyle: 'bold',
                    color: isActive ? '#000000' : '#888888',
                    stroke: '#000000',
                    strokeThickness: 1
                }).setOrigin(0.5);
                this.symbolContainer.add(text);
            });
        } else {
            const bg = this.scene.add.graphics();
            bg.fillStyle(0x000000, 0.5);
            bg.fillCircle(0, 8, 22);
            this.symbolContainer.add(bg);

            const ring = this.scene.add.graphics();
            ring.lineStyle(2, this.type.color, 0.8);
            ring.strokeCircle(0, 8, 22);
            this.symbolContainer.add(ring);

            const text = this.scene.add.text(0, 8, symbol, {
                fontSize: symbolSize,
                fontFamily: 'Arial',
                fontStyle: 'bold',
                color: textColor,
                stroke: strokeColor,
                strokeThickness: 3
            }).setOrigin(0.5);
            this.symbolContainer.add(text);
        }
    }

    updateHealthBar() {
        this.healthBarFill.clear();
        const ratio = this.hp / this.maxHp;
        const width = 58 * ratio;
        const color = ratio > 0.5 ? 0x22c55e : ratio > 0.25 ? 0xf97316 : 0xef4444;
        this.healthBarFill.fillStyle(color, 1);
        this.healthBarFill.fillRoundedRect(-29, -this.type.height / 2 - 17, width, 6, 2);
    }

    update(delta, speedMultiplier) {
        if (!this.alive) return;

        const speed = this.type.speed * speedMultiplier;

        switch (this.type.movement) {
            case 'straight':
                this.sprite.y += speed * delta;
                break;
            case 'dive':
                this.sprite.y += speed * delta * 1.15;
                break;
            case 'zigzag':
                this.sprite.y += speed * delta;
                this.zigzagTimer += delta * 0.002;
                this.sprite.x += Math.sin(this.zigzagTimer) * 1.2;
                break;
            case 'hover':
                this.hoverTimer += delta;
                if (!this.hovering && this.hoverTimer > 3000) {
                    this.hovering = true;
                    this.hoverTimer = 0;
                }
                if (this.hovering) {
                    if (this.hoverTimer > 800) {
                        this.hovering = false;
                        this.hoverTimer = 0;
                    }
                } else {
                    this.sprite.y += speed * delta;
                }
                break;
        }

        if (this.type.isBoss) {
            this.symbolChangeTimer += delta;
            if (this.symbolChangeTimer > 4000) {
                this.symbolChangeTimer = 0;
                this.type.currentSymbolIndex = (this.type.currentSymbolIndex + 1) % this.type.symbols.length;
                this.drawSymbol();

                this.scene.tweens.add({
                    targets: this.sprite,
                    scaleX: 1.15,
                    scaleY: 1.15,
                    duration: 150,
                    yoyo: true
                });
            }
        }

        this.sprite.x = MathUtils.clamp(this.sprite.x, GameConfig.ROBOTS.MIN_X, GameConfig.ROBOTS.MAX_X);
    }

    takeDamage(amount) {
        if (!this.alive) return false;

        this.hp -= amount;
        this.updateHealthBar();

        this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0.4,
            duration: 60,
            yoyo: true
        });

        if (this.hp <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }

    destroy() {
        this.alive = false;

        ParticleManager.createExplosion(
            this.scene,
            this.sprite.x,
            this.sprite.y,
            this.type.color
        );

        AudioSystem.playExplosion();
        this.sprite.destroy();
    }

    getPosition() {
        return { x: this.sprite.x, y: this.sprite.y };
    }

    getSymbol() {
        return RobotTypes.getSymbol(this.type);
    }

    isAlive() {
        return this.alive;
    }

    hasReachedBottom() {
        return this.sprite.y >= GameConfig.ROBOTS.REACH_Y;
    }
}
