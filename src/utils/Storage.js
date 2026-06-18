window.Storage = {
    PREFIX: 'wizardDefense_',

    save(key, value) {
        try {
            localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.warn('Storage save failed:', e);
            return false;
        }
    },

    load(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.PREFIX + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.warn('Storage load failed:', e);
            return defaultValue;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(this.PREFIX + key);
            return true;
        } catch (e) {
            console.warn('Storage remove failed:', e);
            return false;
        }
    },

    saveHighScore(score) {
        const current = this.getHighScore();
        if (score > current) {
            this.save('highScore', score);
            return true;
        }
        return false;
    },

    getHighScore() {
        return this.load('highScore', 0);
    },

    saveTopScores(scores) {
        this.save('topScores', scores);
    },

    getTopScores() {
        return this.load('topScores', []);
    },

    addTopScore(score, wave) {
        const scores = this.getTopScores();
        scores.push({ score, wave, date: Date.now() });
        scores.sort((a, b) => b.score - a.score);
        this.saveTopScores(scores.slice(0, 10));
    },

    getSettings() {
        return this.load('settings', {
            soundEnabled: true,
            musicEnabled: true
        });
    },

    saveSettings(settings) {
        this.save('settings', settings);
    }
};
