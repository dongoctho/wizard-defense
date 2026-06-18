class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        const loadingBar = document.querySelector('.loading-progress');
        if (loadingBar) {
            loadingBar.style.width = '30%';
        }
    }

    create() {
        AudioSystem.init();
        GestureRecognizer.init();
        GestureOverlay.init(() => {});

        this.hideLoadingScreen();
        this.scene.start('MenuScene');
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }
}
