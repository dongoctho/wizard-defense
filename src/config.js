window.GameConfig = {
    GAME_WIDTH: 720,
    GAME_HEIGHT: 1280,

    COLORS: {
        BACKGROUND: 0x1a1a2e,
        WIZARD: 0x7c3aed,
        UI_TEXT: 0xffffff,
        HEALTH_BAR: 0xff4444,
        COMBO: 0xffd700,
        CORRECT: 0x22c55e,
        WRONG: 0xef4444
    },

    WIZARD: {
        X: 360,
        Y: 1150,
        WIDTH: 80,
        HEIGHT: 120,
        MAX_HEALTH: 5
    },

    ROBOTS: {
        SPAWN_Y: -60,
        MIN_X: 80,
        MAX_X: 640,
        REACH_Y: 1100,
        MAX_ACTIVE: 20
    },

    GESTURE: {
        SAMPLE_POINTS: 64,
        CONFIDENCE_THRESHOLD: 0.5,
        FEEDBACK_DURATION: 500,
        DIRECTION_BINS: 8
    },

    SCORING: {
        COMBO_THRESHOLDS: [1, 2, 3, 4, 5],
        COMBO_MULTIPLIERS: [1, 1.5, 2, 2.5, 3],
        WAVE_BONUS_MULTIPLIER: 500,
        PERFECT_WAVE_BONUS: 1000
    },

    DIFFICULTY: {
        BASE_SPAWN_INTERVAL: 3000,
        MIN_SPAWN_INTERVAL: 700,
        SPAWN_INTERVAL_DECAY: 120,
        BASE_SPEED_MULTIPLIER: 1.0,
        SPEED_INCREMENT_PER_WAVE: 0.05,
        ROBOTS_PER_WAVE: 8,
        WAVE_INCREMENT: 2
    },

    AUDIO: {
        MASTER_VOLUME: 0.5,
        SFX_VOLUME: 0.6,
        MUSIC_VOLUME: 0.3
    },

    PARTICLES: {
        EXPLOSION_COUNT: 20,
        EXPLOSION_SPEED: 200,
        EXPLOSION_LIFE: 500,
        TRAIL_COUNT: 5
    },

    ANIMATION: {
        WIZARD_BOB_SPEED: 0.003,
        WIZARD_BOB_AMOUNT: 5,
        FLASH_DURATION: 100,
        SHAKE_DURATION: 200,
        SHAKE_INTENSITY: 5
    }
};
