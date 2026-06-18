window.ScoreManager = {
    score: 0,
    combo: 0,
    maxCombo: 0,
    wave: 1,
    robotsKilled: 0,
    misses: 0,

    init() {
        this.reset();
    },

    reset() {
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.wave = 1;
        this.robotsKilled = 0;
        this.misses = 0;
    },

    addKill(points, robotType) {
        const multiplier = this.getComboMultiplier();
        const earnedPoints = Math.floor(points * multiplier);
        this.score += earnedPoints;
        this.robotsKilled++;

        this.combo++;
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }

        return {
            points: earnedPoints,
            combo: this.combo,
            multiplier: multiplier
        };
    },

    miss() {
        this.combo = 0;
        this.misses++;
    },

    addWaveBonus() {
        const waveBonus = GameConfig.SCORING.WAVE_BONUS_MULTIPLIER * this.wave;
        this.score += waveBonus;

        const perfectBonus = this.misses === 0 ? GameConfig.SCORING.PERFECT_WAVE_BONUS : 0;
        this.score += perfectBonus;

        this.wave++;
        this.misses = 0;

        return {
            waveBonus: waveBonus,
            perfectBonus: perfectBonus
        };
    },

    getComboMultiplier() {
        const { COMBO_THRESHOLDS, COMBO_MULTIPLIERS } = GameConfig.SCORING;

        for (let i = COMBO_THRESHOLDS.length - 1; i >= 0; i--) {
            if (this.combo >= COMBO_THRESHOLDS[i]) {
                return COMBO_MULTIPLIERS[i];
            }
        }

        return 1;
    },

    getScore() {
        return this.score;
    },

    getWave() {
        return this.wave;
    },

    getCombo() {
        return this.combo;
    },

    getMultiplier() {
        return this.getComboMultiplier();
    },

    getStats() {
        return {
            score: this.score,
            combo: this.combo,
            maxCombo: this.maxCombo,
            wave: this.wave,
            robotsKilled: this.robotsKilled,
            misses: this.misses
        };
    },

    saveHighScore() {
        return Storage.saveHighScore(this.score);
    },

    getHighScore() {
        return Storage.getHighScore();
    }
};
