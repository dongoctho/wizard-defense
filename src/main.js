window.addEventListener('load', () => {
    if (typeof Phaser === 'undefined') {
        const el = document.getElementById('loadingScreen');
        if (el) el.innerHTML = '<div class="loading-content"><div class="loading-text" style="color:#ef4444">Failed to load game engine.<br>Check internet connection.</div></div>';
        return;
    }

    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) loadingScreen.style.display = 'none';

    const config = {
        type: Phaser.AUTO,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: GameConfig.GAME_WIDTH,
            height: GameConfig.GAME_HEIGHT,
            parent: 'gameContainer'
        },
        backgroundColor: '#1a1a2e',
        scene: [BootScene, MenuScene, GameScene, GameOverScene],
        physics: {
            default: 'arcade',
            arcade: {
                debug: false
            }
        },
        render: {
            antialias: true,
            pixelArt: false,
            roundPixels: true
        },
        input: {
            activePointers: 3
        },
        fps: {
            target: 60,
            forceSetTimeOut: false
        }
    };

    const game = new Phaser.Game(config);

    window.addEventListener('resize', () => {
        game.scale.refresh();
    });
});
