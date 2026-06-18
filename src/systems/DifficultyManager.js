window.DifficultyManager = {
    wave: 1,
    spawnInterval: GameConfig.DIFFICULTY.BASE_SPAWN_INTERVAL,
    speedMultiplier: GameConfig.DIFFICULTY.BASE_SPEED_MULTIPLIER,
    robotsRemaining: 0,

    init() {
        this.reset();
    },

    reset() {
        this.wave = 1;
        this.spawnInterval = GameConfig.DIFFICULTY.BASE_SPAWN_INTERVAL;
        this.speedMultiplier = GameConfig.DIFFICULTY.BASE_SPEED_MULTIPLIER;
        this.robotsRemaining = this.getRobotsForWave();
    },

    getRobotsForWave() {
        return GameConfig.DIFFICULTY.ROBOTS_PER_WAVE + Math.floor(this.wave * GameConfig.DIFFICULTY.WAVE_INCREMENT);
    },

    getSpawnInterval() {
        return Math.max(
            GameConfig.DIFFICULTY.MIN_SPAWN_INTERVAL,
            GameConfig.DIFFICULTY.BASE_SPAWN_INTERVAL - (this.wave - 1) * GameConfig.DIFFICULTY.SPAWN_INTERVAL_DECAY
        );
    },

    getSpeedMultiplier() {
        return GameConfig.DIFFICULTY.BASE_SPEED_MULTIPLIER + (this.wave - 1) * GameConfig.DIFFICULTY.SPEED_INCREMENT_PER_WAVE;
    },

    getAvailableRobotTypes() {
        const types = ['drone', 'scout'];
        if (this.wave >= 5) types.push('elite');
        if (this.wave >= 10) types.push('champion');
        if (this.wave % 7 === 0 && this.wave >= 7) types.push('boss');
        return types;
    },

    getRobotsPerWave() {
        return Math.min(this.wave, 6);
    },

    selectRobotType() {
        const available = this.getAvailableRobotTypes();
        return available[MathUtils.randomInt(0, available.length - 1)];
    },

    robotDestroyed() {
        this.robotsRemaining--;
        return this.robotsRemaining <= 0;
    },

    nextWave() {
        this.wave++;
        this.spawnInterval = this.getSpawnInterval();
        this.speedMultiplier = this.getSpeedMultiplier();
        this.robotsRemaining = this.getRobotsForWave();
    },

    getWave() {
        return this.wave;
    },

    getDifficultyInfo() {
        return {
            wave: this.wave,
            spawnInterval: this.spawnInterval,
            speedMultiplier: this.speedMultiplier,
            robotsRemaining: this.robotsRemaining,
            totalRobots: this.getRobotsForWave()
        };
    }
};
